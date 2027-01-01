// A hole's course as RealityKit entities: the exported scenery (static nodes, instanced rocks and
// tufts, movers) and the surfaces grown natively from the sim (turf, collar, zones, skirt, ground),
// lit by the hole's own sun under its own sky.
import Foundation
import RealityKit
import UIKit
import Metal
import PuttXCore

/// what the live view drives each frame
@MainActor
final class CourseRig {
    let root = Entity()
    /// each mover's entity and its sim definition, posed from moverState as the web's updateMovers does
    var movers: [MoverRig] = []
    var ball = ModelEntity()
    /// textures that flow (conveyors): their material slots, and how fast
    var flows: [(ModelEntity, Int, Double)] = []
    /// neon night: the ball glows and the trail runs in neon
    var night = false
    /// after dark: the moon is out
    var dark = false
    /// the scenery that moves between putts
    let anim = SceneAnimator()
    var sunDirection = SIMD3<Float>(0.53, 0.69, -0.48)
    /// the ground plane, whose fog follows the camera
    var ground: ModelEntity?
    /// the gold flag its cup has been dressed with
    var worn: String?
    private(set) var flagAt: Transform?
    /// how much of its own light the flag's cloth gives: after dark, and in space, it would be a shadow on the sky
    var clothGlow: Float = 0
    /// the flagstick back in its cup, as the hole was made
    func stand() { guard let f = anim.named("flag") else { return }; if let t = flagAt { f.transform = t } else { flagAt = f.transform } }
    /// conveyors flow the way their arrows point: RealityKit turns a picture upside down against the web's, so its offset
    /// grows where src/game.js's shrinks
    func flow(_ dt: Double) {
        for (e, _, speed) in flows {
            guard var mat = e.model?.materials.first as? PhysicallyBasedMaterial else { continue }
            var tr = mat.textureCoordinateTransform
            tr.offset.y += Float(dt * 0.4 * min(3, speed))
            mat.textureCoordinateTransform = tr
            e.model?.materials = [mat]
        }
    }
    /// the ground's fog is measured from the camera
    func fog(from c: SIMD3<Float>) {
        guard let g = ground, var m = g.model?.materials.first as? CustomMaterial, abs(m.custom.value.y - c.x) > 0.01 || abs(m.custom.value.z - c.z) > 0.01 else { return }
        m.custom.value.y = c.x; m.custom.value.z = c.z
        g.model?.materials = [m]
    }
    var skyTop = SIMD3<Double>(0.5, 0.7, 0.9), skyHorizon = SIMD3<Double>(1, 1, 1), skyGround = SIMD3<Double>(0.6, 0.5, 0.4)
}

@MainActor
enum CourseBuilder {
    nonisolated static let library: MTLLibrary? = MTLCreateSystemDefaultDevice()?.makeDefaultLibrary()

    /// the hole as the web builds it: exported scenery plus natively grown surfaces
    static func exported(_ h: Hole, night: Bool = false) throws -> CourseRig { try exported(h, try SceneStore.shared.hole(h.key, night: night)) }
    static func exported(_ h: Hole, _ hole: SceneHole) throws -> CourseRig {
        let S = SceneStore.shared, rig = CourseRig(), made = S.made.mats ?? Dictionary(uniqueKeysWithValues: paint(h, hole).map { ($0.0, $0.1()) })
        rig.anim.hole = h
        rig.night = hole.env.night; rig.dark = hole.env.dark == true
        let mats = hole.mats.indices.map { made[.plain($0)]! }

        // the scenery, as the web built it
        for n in hole.static {
            let x = matrix(n.x)
            if n.inst != nil {
                // instanced copies (rocks, tufts): merged per tint, a material per tint
                for (tint, j) in copies(n) {
                    let e = ModelEntity(mesh: try S.mesh(j), materials: n.m.list.map { made[.tinted($0, tint)]! })
                    rig.root.addChild(e)
                }
                continue
            }
            // a flat decal on the turf (the tee mat, the cup's shade, painted marks), draped over the turf
            // as it is drawn: on a slope or by a step the turf's grid rises through a flat piece, which the
            // web's polygon offset hides and RealityKit cannot
            if flat(n, hole), let mesh = try S.made.drapes[laid(n)] ?? drape(S.geo(n.g), x, h, over: over(n, hole)) {
                var mat = mats[n.m.list[0]]
                if var p = mat as? PhysicallyBasedMaterial { p.faceCulling = .none; mat = p }
                if var u = mat as? UnlitMaterial { u.faceCulling = .none; mat = u }
                let e = ModelEntity(mesh: mesh, materials: [mat])
                rig.anim.bind(e, materials: n.m.list, hole: hole)
                rig.root.addChild(e)
                continue
            }
            let e = ModelEntity(mesh: try S.mesh(job(n, hole)), materials: n.m.list.map { mats[$0] })
            if !sheared(x) { e.transform = Transform(matrix: x) }
            rig.anim.bind(e, materials: n.m.list, hole: hole)
            rig.root.addChild(e)
        }
        /// a node in its parent's frame
        func part(_ n: SceneNode) throws -> ModelEntity {
            let x = matrix(n.x), e = ModelEntity(mesh: try S.mesh(job(n, hole)), materials: n.m.list.map { mats[$0] })
            if !sheared(x) { e.transform = Transform(matrix: x) }
            rig.anim.bind(e, materials: n.m.list, hole: hole)
            return e
        }
        for (i, parts) in hole.movers.enumerated() where i < h.data.movers.count {
            let m = Entity()
            for n in parts { m.addChild(try part(n)) }
            rig.root.addChild(m)
            rig.movers.append(MoverRig(m, h.data.movers[i], turns: hole.turns?.contains(i) ?? false))
        }
        // what rolls, turns, flaps or comes up on them: a rig comes after the one it hangs on
        var hung: [Entity] = []
        for a in hole.rigs ?? [] where a.i < rig.movers.count {
            let o = rig.movers[a.i].add(a, under: a.up >= 0 ? hung[a.up] : nil)
            for n in a.parts { o.addChild(try part(n)) }
            hung.append(o)
        }
        try rig.anim.build(hole, root: rig.root, mesh: part)

        // the surfaces grown from the sim
        let turf = made[.turf]!
        rig.root.addChild(ModelEntity(mesh: try land(.floor, h, hole), materials: [turf]))
        rig.root.addChild(ModelEntity(mesh: try land(.collar, h, hole), materials: [turf]))
        for (i, z) in hole.native.zones.enumerated() where i < h.data.zones.count {
            let e = ModelEntity(mesh: try land(.zone(i), h, hole), materials: [made[.zone(i)]!])
            if let t = hole.mats[z.m].map, t.flow > 0 { rig.flows.append((e, 0, t.flow)) }
            rig.root.addChild(e)
        }
        rig.root.addChild(ModelEntity(mesh: try land(.skirt, h, hole), materials: [mats[hole.native.skirt.m]]))
        if hole.native.ground != nil {
            let g = ModelEntity(mesh: try land(.ground, h, hole), materials: [made[.ground]!])
            rig.root.addChild(g)
            rig.ground = g
        }

        // particles, as tiny glowing dots: one mesh per cloud, redrawn as it drifts
        for cloud in hole.points ?? [] {
            guard let c = try PointCloud(cloud) else { continue }
            rig.root.addChild(c.entity)
            if c.animated { rig.anim.add(c) }
        }

        light(rig, hole.env)
        rig.clothGlow = glow(hole.env)
        if let f = rig.anim.named("flag") { lit(f, rig.clothGlow) }
        if let e = cupDepth(rig) { e.position = SIMD3(Float(h.cup.x), Float(h.groundH(h.cup.x, h.cup.z)), Float(h.cup.z)); rig.root.addChild(e) }
        // the lamps (three's candela to RealityKit's lumens, 4 pi): over neon night's cup at the scene's scale, after dark as
        // bright against the moon as on the web
        let candela = hole.env.dark == true ? 1400.0 : 120
        for l in hole.lights ?? [] {
            let p = PointLight()
            p.light.color = SceneStore.color(l.color)
            p.light.intensity = Float(l.intensity * 4 * .pi * candela)
            p.light.attenuationRadius = Float(l.distance > 0 ? l.distance : 4)
            p.position = SIMD3(Float(l.pos[0]), Float(l.pos[1]), Float(l.pos[2]))
            rig.root.addChild(p)
        }
        return rig
    }

    /// the dark inside the cup, on its liner: the sun comes over the rim and lights the far side only so far down, and the
    /// rest falls away to nothing. (RealityKit lights the liner as evenly as if there were no green round it)
    private static func cupDepth(_ rig: CourseRig) -> ModelEntity? {
        let sun = rig.sunDirection, flat = hypot(sun.x, sun.z), steep = sun.y / max(0.05, flat), W = 64, H = 64
        let r = Float(Sim.CUP_R) - 0.004, top: Float = -0.004, foot = -Float(Sim.CUP_SINK) + 0.002
        var px = [UInt8](repeating: 0, count: W * H * 4)
        for j in 0..<H { for i in 0..<W {
            let a = (Float(i) + 0.5) / Float(W) * 2 * .pi, d = -(top + (foot - top) * (Float(j) + 0.5) / Float(H))
            // how deep the light reaches here: as far as the rim across from it lets it
            let lit = rig.night ? 0.05 : 2 * r * max(0, -(cos(a) * sun.x + sin(a) * sun.z) / max(0.05, flat)) * steep
            let shade = min(1, max(0, (d - lit) / 0.02 + 0.5)), deep = min(1, d / -foot)
            px[(j * W + i) * 4 + 3] = UInt8(255 * min(0.94, 0.42 * shade + 0.62 * deep * deep))
        } }
        let make = px.withUnsafeMutableBytes { CGContext(data: $0.baseAddress, width: W, height: H, bitsPerComponent: 8, bytesPerRow: W * 4, space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)?.makeImage() }
        guard let image = make, let t = try? TextureResource(image: image, options: .init(semantic: .color)) else { return nil }
        let N = 48
        var d = MeshDescriptor(), pos: [SIMD3<Float>] = [], uv: [SIMD2<Float>] = [], idx: [UInt32] = []
        for i in 0...N {
            let u = Float(i) / Float(N), a = u * 2 * .pi
            for (y, v) in [(top, Float(1)), (foot, 0)] { pos.append([cos(a) * r, y, sin(a) * r]); uv.append([u, v]) }
            if i < N { let k = UInt32(i * 2); idx += [k, k + 1, k + 2, k + 2, k + 1, k + 3] }
        }
        d.positions = .init(pos); d.textureCoordinates = .init(uv); d.primitives = .triangles(idx)
        guard let mesh = try? MeshResource.generate(from: [d]) else { return nil }
        var m = UnlitMaterial(applyPostProcessToneMap: false)
        m.color = .init(tint: .white, texture: .init(t)); m.blending = .transparent(opacity: 1.0); m.faceCulling = .none; m.writesDepth = false
        let e = ModelEntity(mesh: mesh, materials: [m]); e.name = "cupDepth"
        return e
    }

    private static func glow(_ e: SceneEnv) -> Float {
        if e.night { return 0.9 }
        if e.dark == true { return 0.55 }
        var c: (CGFloat, CGFloat, CGFloat, CGFloat) = (0, 0, 0, 0); horizon(e.sky).getRed(&c.0, green: &c.1, blue: &c.2, alpha: &c.3)
        return 0.3 * c.0 + 0.6 * c.1 + 0.1 * c.2 < 0.2 ? 0.45 : 0.12
    }
    /// the plain flag: its cloth, and after dark its white stick, a little lit
    private static func lit(_ e: Entity, _ k: Float) {
        if let m = e as? ModelEntity, let was = m.model?.materials {
            m.model?.materials = was.map { x in
                if var c = x as? CustomMaterial { c.custom.value.x = k; return c }
                guard var p = x as? PhysicallyBasedMaterial, k > 0.2 || p.baseColor.texture != nil else { return x }
                p.emissiveColor = .init(color: p.baseColor.texture == nil ? p.baseColor.tint : .black, texture: p.baseColor.texture); p.emissiveIntensity = k * (p.baseColor.texture == nil ? 0.5 : 1)
                return p
            }
        }
        for c in e.children { lit(c, k) }
    }

    // MARK: what each piece is made from, worked out the same way ahead (ScenePrep) and here
    /// a mesh in its own frame, or with its matrix baked in: a sheared one (a turned child in a stretched group: the sky
    /// islands' rock roots, some tee mats) cannot be a RealityKit transform, which keeps only scale, turn and place.
    /// RealityKit has no polygon offset either, so what lies on something is lifted 2 mm
    nonisolated static func job(_ n: SceneNode, _ hole: SceneHole) -> MeshJob {
        let x = matrix(n.x)
        return MeshJob(g: n.g, materials: n.m.list.count, lift: hole.mats[n.m.list[0]].polygonOffset != nil ? 0.002 : 0, at: [sheared(x) ? x : matrix_identity_float4x4])
    }
    /// instanced copies, merged per tint (rounded to a tenth)
    nonisolated static func copies(_ n: SceneNode) -> [(SIMD3<Float>, MeshJob)] {
        let x = matrix(n.x)
        var buckets: [SIMD3<Float>: [simd_float4x4]] = [:]
        for e in n.inst ?? [] {
            let t = e.count >= 19 ? SIMD3(e[16], e[17], e[18]) : SIMD3<Float>(1, 1, 1)
            buckets[(t * 10).rounded(.toNearestOrAwayFromZero) / 10, default: []].append(x * matrix(Array(e.prefix(16))))
        }
        return buckets.map { ($0.key, MeshJob(g: n.g, materials: n.m.list.count, lift: 0, at: $0.value)) }
    }
    /// a painted piece that lies on the turf and may be draped over it
    nonisolated static func flat(_ n: SceneNode, _ hole: SceneHole) -> Bool { n.inst == nil && hole.mats[n.m.list[0]].polygonOffset != nil && n.m.list.count == 1 }
    /// in the neon the walls' glow lies where the tee mat does, on a narrow lane: the mat, solid, goes on top
    nonisolated static func over(_ n: SceneNode, _ hole: SceneHole) -> Float { hole.env.night && hole.mats[n.m.list[0]].transparent != true ? 0.001 : 0 }
    /// that piece where it lies: a drape belongs to its place
    nonisolated static func laid(_ n: SceneNode) -> MeshJob { MeshJob(g: n.g, materials: 1, lift: -1, at: [matrix(n.x)]) }
    /// a surface grown from the sim
    enum Land: Hashable, Sendable { case floor, collar, zone(Int), skirt, ground }
    nonisolated static func grow(_ l: Land, _ h: Hole, _ hole: SceneHole) -> MeshData {
        switch l {
        case .floor: return Terrain.floor(h)
        case .collar: return Terrain.collar(h)
        case .zone(let i): return Terrain.zone(h, i)
        case .skirt: return Terrain.skirt(h, bottom: hole.native.skirt.bottom)
        case .ground:
            var m = Terrain.ground(cutting: h)
            // the night's grid to the horizon: unlit, its 40 x 40 repeat laid into the mesh's uvs
            if hole.env.night, let r = hole.native.ground.flatMap({ hole.mats[$0].map?.rep }) { for i in stride(from: 0, to: m.uvs.count - 1, by: 2) { m.uvs[i] *= Float(r[0]); m.uvs[i + 1] *= Float(r[1]) } }
            return m
        }
    }
    private static func land(_ l: Land, _ h: Hole, _ hole: SceneHole) throws -> MeshResource { try SceneStore.shared.made.lands[l] ?? lowMesh(grow(l, h, hole)) }

    /// every material a hole wears, by what wears it
    enum Coat: Hashable, Sendable { case plain(Int), tinted(Int, SIMD3<Float>), turf, zone(Int), ground }
    static func paint(_ h: Hole, _ hole: SceneHole) -> [(Coat, @MainActor () -> any Material)] {
        let S = SceneStore.shared
        var out: [(Coat, @MainActor () -> any Material)] = [], seen: Set<Coat> = []
        func coat(_ c: Coat, _ make: @escaping @MainActor () -> any Material) { if seen.insert(c).inserted { out.append((c, make)) } }
        for (i, m) in hole.mats.enumerated() { coat(.plain(i)) { S.material(m) } }
        for n in hole.static where n.inst != nil { for (tint, _) in copies(n) { for i in n.m.list { coat(.tinted(i, tint)) { S.material(hole.mats[i], tint: tint) } } } }
        let along = simd_normalize(SIMD2(Float(h.cup.x - h.tee.x), Float(h.cup.z - h.tee.z))), night = hole.env.night
        // at night the carpet is black-light paint: it glows from its own picture, and the light over it still models every slope
        let turf = hole.mats[hole.native.floor]
        coat(.turf) { night ? S.material(turf) : (try? turfMaterial(turf, along: along, stripes: 0.13)) ?? S.material(turf) }
        for (i, z) in hole.native.zones.enumerated() where i < h.data.zones.count {
            let zm = hole.mats[z.m], zd = h.data.zones[i]
            coat(.zone(i)) { (night || zd.push != nil ? nil : zd.surf.flatMap { try? zoneMaterial($0, zm, sky: hole.env.sky) }) ?? S.material(zm) }
        }
        if let gi = hole.native.ground {
            let gm = hole.mats[gi]
            // the pirate cove's worlds (5, 15, 25) stand in a lagoon: their ground is the sea
            let sea = !night && (Int(h.key.split(separator: "-")[0]) ?? 0) % 10 == 5
            coat(.ground) { night ? glow(gm) : (try? sea ? seaMaterial(gm, fog: hole.env.fog, sky: hole.env.sky) : groundMaterial(gm, fog: hole.env.fog)) ?? S.material(gm) }
        }
        return out
    }
    /// the app's own surface shaders, compiled in the background before the first hole needs them: made on the spot, the
    /// first of each holds the main thread for a quarter of a second
    private(set) static var programs: [String: CustomMaterial.Program] = [:]
    private static var warming: Task<Void, Never>?
    /// One after another, and begun here on the main thread: RealityKit's engine comes up with the first of them and stops the
    /// app if that is on any other thread, and two at once, each bringing in the same library, took it down at launch
    static func warm() async {
        if warming == nil {
            warming = Task { @MainActor in
                guard let lib = library else { return }
                var d = CustomMaterial.Program.Descriptor(); d.lightingModel = .lit
                for name in ["turfSurface", "groundSurface", "zoneSurface", "seaSurface", "flagSurface"] {
                    programs[name] = try? await CustomMaterial.Program(surfaceShader: .init(named: name, in: lib), geometryModifier: name == "flagSurface" ? .init(named: "flagWave", in: lib) : nil, descriptor: d)
                }
            }
        }
        await warming!.value
    }
    private static func own(_ name: String) throws -> CustomMaterial {
        if let p = programs[name] { return CustomMaterial(program: p) }
        guard let lib = library else { throw CocoaError(.featureUnsupported) }
        return try CustomMaterial(surfaceShader: CustomMaterial.SurfaceShader(named: name, in: lib), lightingModel: .lit)
    }

    // MARK: light and sky
    static func light(_ rig: CourseRig, _ env: SceneEnv) {
        let d = SIMD3(Float(env.sun.dir[0]), Float(env.sun.dir[1]), Float(env.sun.dir[2]))
        rig.sunDirection = simd_normalize(d)
        let sun = DirectionalLight()
        sun.light.color = SceneStore.color(env.sun.color)
        sun.light.intensity = Float(env.sun.intensity) * 1400
        sun.shadow = DirectionalLightComponent.Shadow(maximumDistance: 18, depthBias: 1.5)
        sun.look(at: .zero, from: rig.sunDirection * 12, relativeTo: nil)
        rig.root.addChild(sun)
        func lin(_ hex: String) -> SIMD3<Double> {
            let v = UInt64(hex.dropFirst(), radix: 16) ?? 0
            func l(_ c: UInt64) -> Double { let s = Double(c) / 255; return s <= 0.04045 ? s / 12.92 : pow((s + 0.055) / 1.055, 2.4) }
            return SIMD3(l((v >> 16) & 0xff), l((v >> 8) & 0xff), l(v & 0xff))
        }
        rig.skyTop = lin(env.sky[0]); rig.skyHorizon = lin(env.sky[1]); rig.skyGround = lin(env.sky[1])
    }

    static func addBall(_ rig: CourseRig) {
        var m = PhysicallyBasedMaterial()
        m.baseColor = .init(tint: UIColor(red: 1, green: 0.99, blue: 0.97, alpha: 1))
        m.roughness = 0.45; m.clearcoat = 1.0; m.clearcoatRoughness = 0.07
        rig.ball = ModelEntity(mesh: .generateSphere(radius: Float(Sim.BALL_R)), materials: [m])
        rig.root.addChild(rig.ball)
    }

    // MARK: native meshes
    /// a terrain mesh with its baked shade in uv1, for the surface shaders
    static func lowMesh(_ m: MeshData) throws -> MeshResource { try lowMesh(PackedMesh(m)) }
    static func lowMesh(_ m: PackedMesh) throws -> MeshResource {
        typealias V = PackedMesh.V
        var d = LowLevelMesh.Descriptor()
        d.vertexAttributes = [
            .init(semantic: .position, format: .float3, offset: MemoryLayout<V>.offset(of: \.p)!),
            .init(semantic: .normal, format: .float3, offset: MemoryLayout<V>.offset(of: \.n)!),
            .init(semantic: .tangent, format: .float3, offset: MemoryLayout<V>.offset(of: \.t)!),
            .init(semantic: .uv0, format: .float2, offset: MemoryLayout<V>.offset(of: \.uv0)!),
            .init(semantic: .uv1, format: .float2, offset: MemoryLayout<V>.offset(of: \.uv1)!),
        ]
        d.vertexLayouts = [.init(bufferIndex: 0, bufferStride: MemoryLayout<V>.stride)]
        d.vertexCapacity = max(1, m.vertices.count)
        d.indexCapacity = max(3, m.indices.count)
        d.indexType = .uint32
        let mesh = try LowLevelMesh(descriptor: d)
        mesh.withUnsafeMutableBytes(bufferIndex: 0) { raw in m.vertices.withUnsafeBytes { raw.copyMemory(from: $0) } }
        mesh.withUnsafeMutableIndices { raw in m.indices.withUnsafeBytes { raw.copyMemory(from: $0) } }
        mesh.parts.replaceAll([LowLevelMesh.Part(indexCount: m.indices.count, topology: .triangle, bounds: BoundingBox(min: m.lo, max: m.hi))])
        return try MeshResource(from: mesh)
    }

    // MARK: native materials
    static func turfMaterial(_ m: SceneMat, along: SIMD2<Float>, stripes: Float) throws -> any Material {
        var c = try own("turfSurface")
        if let t = m.map, let r = try? SceneStore.shared.texture(t) { c.baseColor = .init(tint: SceneStore.color(m.color), texture: .init(r)) }
        if let t = m.normalMap, let r = try? SceneStore.shared.texture(t, normal: true) { c.normal = .init(texture: .init(r)) }
        c.roughness = .init(scale: Float(m.roughness ?? 0.93))
        c.custom.value = SIMD4(along.x, along.y, stripes, 0.7)
        if let sc = m.sheenColor { c.emissiveColor = .init(color: SceneStore.color(sc)) }
        return c
    }
    /// a self-lit surface (black-light paint): its texture as it is, no light needed
    static func glow(_ m: SceneMat) -> any Material {
        guard let t = m.map, let r = try? SceneStore.shared.texture(t) else { return SceneStore.shared.material(m) }
        var u = UnlitMaterial()
        u.color = .init(tint: .white, texture: SceneStore.param(t, r))
        return u
    }
    static func groundMaterial(_ m: SceneMat, fog: SceneEnv.Fog?) throws -> any Material {
        var c = try own("groundSurface")
        if let t = m.map, let r = try? SceneStore.shared.texture(t) { c.baseColor = .init(tint: SceneStore.color(m.color), texture: .init(r)) }
        if let t = m.normalMap, let r = try? SceneStore.shared.texture(t, normal: true) { c.normal = .init(texture: .init(r)) }
        c.custom.value = SIMD4(Float(m.map?.rep[0] ?? 48), 0, 0, Float(fog?.far ?? 0))
        if let f = fog { c.emissiveColor = .init(color: SceneStore.color(f.color)) }
        return c
    }

    /// sand, mud and water as they look in the world: the zone's colour, the detail made in the shader
    static func zoneMaterial(_ surf: Surface, _ m: SceneMat, sky: [String]) throws -> (any Material)? {
        let kind: Float
        switch surf { case .sand: kind = 0; case .mud: kind = 1; case .water: kind = 2; default: return nil }
        var c = try own("zoneSurface")
        c.baseColor = .init(tint: averageColor(m))
        c.custom.value = SIMD4(kind, 0, 0, 0)
        if surf == .water { c.emissiveColor = .init(color: horizon(sky)) }
        return c
    }
    static func seaMaterial(_ m: SceneMat, fog: SceneEnv.Fog?, sky: [String]) throws -> any Material {
        var c = try own("seaSurface")
        c.baseColor = .init(tint: averageColor(m))
        c.custom.value = SIMD4(0, 0, 0, Float(fog?.far ?? 0))
        c.emissiveColor = .init(color: fog.map { SceneStore.color($0.color) } ?? horizon(sky))
        return c
    }
    /// the sky's colour overhead, which water mirrors
    static func horizon(_ sky: [String]) -> UIColor {
        let hex = sky.first ?? "#ffffff", v = UInt64(hex.dropFirst(hex.hasPrefix("#") ? 1 : 0), radix: 16) ?? 0
        return UIColor(red: CGFloat((v >> 16) & 0xff) / 255, green: CGFloat((v >> 8) & 0xff) / 255, blue: CGFloat(v & 0xff) / 255, alpha: 1)
    }
    /// a material's colour as it reads from afar: its tint times its texture's mean
    static func averageColor(_ m: SceneMat) -> UIColor {
        var k = SIMD3<Double>(m.color[0], m.color[1], m.color[2])
        if let t = m.map, let mean = SceneStore.shared.meanColor(t) { k *= mean }
        return SceneStore.color([k.x, k.y, k.z])
    }

    /// a flat piece laid in the world by `x`, cut until no edge is longer than 2.5 cm wherever the turf bends under it, lying 2 mm over the
    /// turf (6 mm over a zone, which lies 4 mm up) as the turf is drawn; nil for anything not flat
    /// and lying (more than 2 cm of height in it, or tipped up), which is left as it is
    /// `over`: this much higher again
    static func drape(_ g: SceneGeo, _ x: simd_float4x4, _ h: Hole, over: Float = 0) -> MeshResource? { draped(g, x, h, over: over).flatMap { try? MeshResource.generate(from: [$0]) } }
    nonisolated static func draped(_ g: SceneGeo, _ x: simd_float4x4, _ h: Hole, over: Float = 0) -> MeshDescriptor? {
        let w = g.positions.map { p -> SIMD3<Float> in let q = x * SIMD4(p, 1); return SIMD3(q.x, q.y, q.z) }
        guard let lo = w.map(\.y).min(), let hi = w.map(\.y).max(), hi - lo < 0.02, g.indices.count >= 3 else { return nil }
        let up = simd_normalize(SIMD3(x.columns.1.x, x.columns.1.y, x.columns.1.z)), out = simd_normalize(SIMD3(x.columns.2.x, x.columns.2.y, x.columns.2.z))
        // a plane faces along its local z, anything else along its local y: either must point up
        guard max(abs(up.y), abs(out.y)) > 0.9 else { return nil }
        let uv0 = g.uvs
        var pos: [SIMD3<Float>] = [], uvs: [SIMD2<Float>] = [], idx: [UInt32] = []
        let folds = Terrain.folds(h), brinks = Terrain.brinks(h)
        func turf(_ p: SIMD3<Float>) -> Float { Float(Terrain.floorHeight(h, Double(p.x), Double(p.z)) + (h.zoneAt(Double(p.x), Double(p.z)) != nil ? 0.006 : 0.002)) + over }
        /// true all over once its corners are: on one slope, and not half off the floor unless the two halves lie alike
        func level(_ a: SIMD3<Float>, _ b: SIMD3<Float>, _ c: SIMD3<Float>) -> Bool? {
            let lo = simd_min(simd_min(a, b), c), hi = simd_max(simd_max(a, b), c)
            func meets(_ p: Terrain.Patch) -> Bool { p.meets(Double(lo.x), Double(lo.z), Double(hi.x), Double(hi.z)) }
            let whole = !brinks.contains(where: meets)
            if whole, !h.onFloor(Double(a.x), Double(a.z)) { return false }
            if folds.contains(where: meets) { return nil }
            if whole { return false }
            return [a, b, c].allSatisfy { abs($0.y - turf($0)) < 0.015 } ? true : nil
        }
        /// `on`: as if on the floor, wherever it is. The pieces round a point share it
        var had: [[SIMD4<Float>: UInt32]] = [[:], [:]]
        func put(_ p: SIMD3<Float>, _ u: SIMD2<Float>, on: Bool = false) -> UInt32 {
            let key = SIMD4(p.x, p.z, u.x, u.y)
            if let i = had[on ? 1 : 0][key] { return i }
            let floor = turf(p)
            // lying on the turf (within 1.5 cm of it): follows it up and down; held up off it on purpose: kept,
            // only never under it
            let y = !on && !h.onFloor(Double(p.x), Double(p.z)) ? p.y : abs(p.y - floor) < 0.015 ? floor : max(p.y, floor)
            pos.append(SIMD3(p.x, y, p.z)); uvs.append(u)
            had[on ? 1 : 0][key] = UInt32(pos.count - 1)
            return UInt32(pos.count - 1)
        }
        func tri(_ a: SIMD3<Float>, _ b: SIMD3<Float>, _ c: SIMD3<Float>, _ ua: SIMD2<Float>, _ ub: SIMD2<Float>, _ uc: SIMD2<Float>, _ depth: Int) {
            let e = max(simd_distance(SIMD2(a.x, a.z), SIMD2(b.x, b.z)), simd_distance(SIMD2(b.x, b.z), SIMD2(c.x, c.z)), simd_distance(SIMD2(a.x, a.z), SIMD2(c.x, c.z)))
            if e < 0.025 || depth >= 6 { idx += [put(a, ua), put(b, ub), put(c, uc)]; return }
            if let on = level(a, b, c) { idx += [put(a, ua, on: on), put(b, ub, on: on), put(c, uc, on: on)]; return }
            let ab = (a + b) / 2, bc = (b + c) / 2, ca = (c + a) / 2, uab = (ua + ub) / 2, ubc = (ub + uc) / 2, uca = (uc + ua) / 2
            tri(a, ab, ca, ua, uab, uca, depth + 1); tri(ab, b, bc, uab, ub, ubc, depth + 1); tri(ca, bc, c, uca, ubc, uc, depth + 1); tri(ab, bc, ca, uab, ubc, uca, depth + 1)
        }
        for t in stride(from: 0, to: g.indices.count - 2, by: 3) {
            let i = Int(g.indices[t]), j = Int(g.indices[t + 1]), k = Int(g.indices[t + 2])
            // it is lit from above, so it is wound to face up: RealityKit turns a back face's normal over (the gravel round the lanes)
            let up = (w[j].z - w[i].z) * (w[k].x - w[i].x) - (w[j].x - w[i].x) * (w[k].z - w[i].z) > 0, (m, n) = up ? (j, k) : (k, j)
            tri(w[i], w[m], w[n], uv0?[i] ?? .zero, uv0?[m] ?? .zero, uv0?[n] ?? .zero, 0)
        }
        guard pos.count < 400_000 else { return nil }
        var d = MeshDescriptor()
        d.positions = MeshBuffers.Positions(pos)
        d.normals = MeshBuffers.Normals(Array(repeating: SIMD3<Float>(0, 1, 0), count: pos.count))
        if uv0 != nil { d.textureCoordinates = MeshBuffers.TextureCoordinates(uvs) }
        d.primitives = .triangles(idx)
        return d
    }

    /// whether a matrix's axes have been pushed off square (a non-uniform scale over a turn)
    nonisolated static func sheared(_ m: simd_float4x4) -> Bool {
        let a = simd_normalize(SIMD3(m.columns.0.x, m.columns.0.y, m.columns.0.z)), b = simd_normalize(SIMD3(m.columns.1.x, m.columns.1.y, m.columns.1.z)), c = simd_normalize(SIMD3(m.columns.2.x, m.columns.2.y, m.columns.2.z))
        return abs(simd_dot(a, b)) > 1e-3 || abs(simd_dot(b, c)) > 1e-3 || abs(simd_dot(a, c)) > 1e-3
    }

    nonisolated static func matrix(_ e: [Float]) -> simd_float4x4 {
        simd_float4x4(SIMD4(e[0], e[1], e[2], e[3]), SIMD4(e[4], e[5], e[6], e[7]), SIMD4(e[8], e[9], e[10], e[11]), SIMD4(e[12], e[13], e[14], e[15]))
    }
}
