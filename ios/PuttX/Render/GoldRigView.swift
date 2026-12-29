// Draws a GoldRig: its two sprite clouds, its ribbon, and a view of each running show. The course and the
// shop's little stage both use it, so an item looks the same before and after it is bought.
import Foundation
import RealityKit
import UIKit
import PuttXCore

@MainActor
final class GoldRigView {
    let root = Entity(), rig: GoldRig, look: GoldLook
    private let glow: Cloud, plain: Cloud
    private let band = ModelEntity()
    private var bandMesh: GoldMesh?, bandStyle: GoldTrail?, bandColors: [SIMD4<Float>] = []
    private var shows: [ObjectIdentifier: GoldShowView] = [:]
    /// drawings of shows that are over or still to come: making one takes far longer than a frame
    private var spare: [GoldFX: GoldShowView] = [:]

    init(_ rig: GoldRig, look: GoldLook) {
        self.rig = rig; self.look = look
        glow = Cloud(rig.glow, look.sprites.glow, order: 6); plain = Cloud(rig.plain, look.sprites.plain, order: 5)
        GoldLook.order(band, 4); band.isEnabled = false
        for e in [plain.entity, glow.entity, band] { root.addChild(e) }
    }

    /// makes a show's drawing before it is wanted
    func prepare(_ fx: GoldFX, at: GoldV3, calm: Bool) {
        let r = GoldRig(); r.ground = rig.ground
        let v = GoldShowView(r.play(fx, at: at, calm: calm, delay: 0), look: look, ground: rig.ground)
        spare[fx] = v; root.addChild(v.root)
    }
    /// after the rig has stepped: draw what it says, facing the camera
    func update(camera: simd_float4x4) {
        let right = SIMD3(camera.columns.0.x, camera.columns.0.y, camera.columns.0.z), up = SIMD3(camera.columns.1.x, camera.columns.1.y, camera.columns.1.z)
        glow.update(right, up); plain.update(right, up)
        updateBand()
        var live = Set<ObjectIdentifier>()
        for s in rig.shows {
            let id = ObjectIdentifier(s); live.insert(id)
            if shows[id] == nil {
                if spare[s.fx] == nil { prepare(s.fx, at: s.at, calm: s.calm) }
                shows[id] = spare.removeValue(forKey: s.fx); shows[id]!.draw(s)
            }
            shows[id]!.update()
        }
        for (id, v) in shows where !live.contains(id) { v.root.isEnabled = false; spare[v.show.fx] = v; shows[id] = nil }
    }

    /// up to `cap` quads facing the camera in one draw
    @MainActor private final class Cloud {
        let entity = ModelEntity(), cloud: GoldCloud, mesh: GoldMesh?
        init(_ c: GoldCloud, _ m: CustomMaterial, order: Int32) {
            cloud = c
            mesh = GoldMesh(vertices: c.cap * 4, indices: (0..<UInt32(c.cap)).flatMap { let j = $0 * 4; return [j, j + 1, j + 2, j, j + 2, j + 3] })
            if let mesh { entity.model = ModelComponent(mesh: mesh.resource, materials: [m]) }
            GoldLook.order(entity, order); entity.isEnabled = false
        }
        func update(_ right: SIMD3<Float>, _ up: SIMD3<Float>) {
            let list = cloud.sprites
            entity.isEnabled = !list.isEmpty
            guard let mesh, !list.isEmpty else { return }
            var lo = SIMD3<Float>(repeating: .greatestFiniteMagnitude), hi = -lo
            // the web cuts each sprite 0.48 of its cell from the middle
            let corners: [SIMD2<Float>] = [[-0.48, -0.48], [0.48, -0.48], [0.48, 0.48], [-0.48, 0.48]]
            mesh.vertices { out in
                for (i, p) in list.enumerated() {
                    let at = p.at.f, s = Float(p.size), c = Float(cos(p.turn)), n = Float(sin(p.turn))
                    let cell = SIMD2<Float>(Float(p.cell % 4) + 0.5, Float(p.cell / 4) + 0.5), col = SIMD4<Float>(p.color.f, Float(p.alpha))
                    lo = simd_min(lo, at - s); hi = simd_max(hi, at + s)
                    for (k, q) in corners.enumerated() {
                        // the picture turns by `turn` under the point, so its corners turn the other way (y runs down)
                        let x = (c * q.x + n * q.y) * s, y = (c * q.y - n * q.x) * s
                        out[i * 4 + k] = .init(at: at + right * x - up * y, normal: SIMD3(0, 1, 0), color: col, uv: (cell + q) / 4)
                    }
                }
            }
            mesh.draw(list.count * 6, bounds: BoundingBox(min: lo, max: hi))
        }
    }

    /// the trail's ribbon, each point `bands` wide, lying on the green right across
    private func updateBand() {
        let e = rig.ribbon.edges
        band.isEnabled = rig.ribbon.quads > 0
        guard band.isEnabled, let style = rig.ribbon.style else { return }
        if bandStyle != style {
            bandStyle = style
            // the web's ribbon texture runs from the right side to the left
            bandColors = style.bands.reversed().map { b in let c = UIColor(gold: b.0); var r: CGFloat = 0, g: CGFloat = 0, bl: CGFloat = 0, a: CGFloat = 0; c.getRed(&r, green: &g, blue: &bl, alpha: &a); return SIMD4(Float(r), Float(g), Float(bl), Float(b.1)) }
            let n = UInt32(bandColors.count)
            // every quad of every pair of points; the ones across a jump collapse to nothing
            bandMesh = GoldMesh(vertices: GoldRibbon.cap * Int(n), indices: (1..<UInt32(GoldRibbon.cap)).flatMap { i in (0..<(n - 1)).flatMap { k -> [UInt32] in let a = (i - 1) * n + k, b = i * n + k; return [a, a + 1, b, a + 1, b + 1, b] } })
            if let m = bandMesh { band.model = ModelComponent(mesh: m.resource, materials: [look.ribbon]) }
        }
        guard let mesh = bandMesh else { return }
        let n = bandColors.count
        var lo = SIMD3<Float>(repeating: .greatestFiniteMagnitude), hi = -lo
        mesh.vertices { out in
            for (i, p) in e.enumerated() {
                let mid = (p.left + p.right) / 2
                let y = [p.left, mid, p.right].map { q in Float(GoldRigView.lay(q, over: mid.y, rig.ground)) }
                // a jump: the point joins nothing, so what would cross the gap shows nothing
                let gap = !p.joined || (i + 1 < e.count && !e[i + 1].joined)
                for k in 0..<n {
                    let u = Float(k) / Float(n - 1), q = p.left + (p.right - p.left) * Double(u)
                    let h = u < 0.5 ? y[0] + (y[1] - y[0]) * u * 2 : y[1] + (y[2] - y[1]) * (u - 0.5) * 2, at = SIMD3(Float(q.x), h, Float(q.z))
                    var c = bandColors[k]; c.w *= gap ? 0 : Float(p.alpha)
                    out[i * n + k] = .init(at: at, normal: SIMD3(0, 1, 0), color: c, uv: .zero)
                    lo = simd_min(lo, at); hi = simd_max(hi, at)
                }
            }
        }
        mesh.draw(max(0, e.count - 1) * (n - 1) * 6, bounds: BoundingBox(min: lo, max: hi))
    }
    /// on the green at (x, z), a little over it as RealityKit has no polygon offset; a side hanging over a wall
    /// or a drop stays level with the ball's line
    static func lay(_ p: GoldV3, over y: Double, _ ground: ((Double, Double) -> Double)?) -> Double {
        guard let g = ground.map({ $0(p.x, p.z) }), abs(g + 0.005 - y) < 0.03 else { return y }
        return g + 0.007
    }
}

/// one running show: the item's meshes under their nodes, posed as the show says
@MainActor
final class GoldShowView {
    let root = Entity()
    private(set) var show: GoldShow
    private let ground: ((Double, Double) -> Double)?
    /// a flat ring laid on the green: its corners as made, and the mesh they are written to
    private struct Decal { let mesh: GoldMesh, flat: [GoldV3], uv: [SIMD2<Float>] }
    private struct Bit { var node: GoldNode; let entity: Entity, models: [ModelEntity], own: [Float], live: GoldMesh?, swarm: Swarm?, decal: Decal?; var alpha = -1.0, glow = -1.0, scroll = 0.0, color = GoldV3.zero }
    private struct Swarm { let mesh: GoldMesh, pos: [SIMD3<Float>], nor: [SIMD3<Float>], count: Int }
    private var bits: [Bit] = []
    private static let far = BoundingBox(min: SIMD3(repeating: -2), max: SIMD3(repeating: 3))

    /// the item whose show it is
    static func item(_ fx: GoldFX) -> String { Shop.shared.gold.first { ($0.kind == "sink" || $0.kind == "ace") && $0.style == fx.rawValue }?.id ?? "" }

    init(_ show: GoldShow, look: GoldLook, ground: ((Double, Double) -> Double)?) {
        self.show = show; self.ground = ground
        root.position = show.at.f; root.orientation = show.lean.quat; root.isEnabled = false
        let model = look.model(GoldShowView.item(show.fx)), waves = GoldRig.waves(show.fx)
        var byName: [String: Entity] = [:]
        for n in show.nodes {
            let e = Entity(); var models: [ModelEntity] = [], live: GoldMesh?, swarm: Swarm?, decal: Decal?
            if n.name.hasPrefix("wave"), let i = Int(n.name.dropFirst(4)), i < waves.count {
                decal = GoldShowView.decal(0, 1)
                if let d = decal { models = [ModelEntity(mesh: d.mesh.resource, materials: [look.flat(UIColor(gold: waves[i].color), glow: waves[i].glow, map: look.ripples)])]; GoldLook.order(models[0], 4) }
            } else if n.name == "rim" {
                models = [ModelEntity(mesh: GoldLook.ring(inner: Float(Sim.CUP_R - 0.001), outer: Float(Sim.CUP_R + 0.008)), materials: [look.flat(.white, glow: false)])]
                GoldLook.order(models[0], 4)
            } else if n.name == "net" {
                let S = GoldRig.seams
                live = GoldMesh(vertices: S.points.count, indices: S.quads.flatMap { $0.map(UInt32.init) })
                live?.vertices { out in for (i, p) in S.points.enumerated() { out[i] = .init(at: GoldShowView.laid(p, show, ground)) } }
                if let l = live { models = [ModelEntity(mesh: l.resource, materials: [look.flat(.white, glow: false)])]; GoldLook.order(models[0], 4) }
            }
            for p in model?.parts(of: n.name) ?? [] {
                let sm = model!.mats[p.mat], mat = model!.material(p.mat, driven: n.alpha != nil, look: look), m: ModelEntity
                if n.name == "rime" || n.name == "halo" {
                    let r = p.geo.positions.map { simd_length($0) }
                    guard let d = GoldShowView.decal(Double(r.min() ?? 0), Double(r.max() ?? 1)) else { continue }
                    decal = d; m = ModelEntity(mesh: d.mesh.resource, materials: [mat])
                } else if !n.swarm.isEmpty || GoldShowView.swarms.contains(n.name) && show.fx != .ghost {
                    let count = show.fx == .treasure ? 46 : 58, nv = p.geo.positions.count
                    guard let g = GoldMesh(vertices: nv * count, indices: (0..<count).flatMap { c in p.geo.indices.map { $0 + UInt32(c * nv) } }) else { continue }
                    swarm = Swarm(mesh: g, pos: p.geo.positions, nor: p.geo.normals, count: count)
                    m = ModelEntity(mesh: g.resource, materials: [mat])
                } else if n.part != nil || n.name.hasPrefix("run") {
                    guard let g = GoldMesh(vertices: p.geo.positions.count, indices: p.geo.indices) else { continue }
                    g.vertices { out in for i in p.geo.positions.indices { out[i] = .init(at: p.geo.positions[i], normal: p.geo.normals[i], uv: p.geo.uvs?[i] ?? .zero) } }
                    live = g; m = ModelEntity(mesh: g.resource, materials: [mat])
                } else { m = ModelEntity(mesh: p.mesh, materials: [mat]) }
                m.transform = Transform(matrix: p.x)
                if sm.transparent { GoldLook.order(m, n.name == "rime" || n.name == "halo" ? 3 : 4) }
                models.append(m)
            }
            for m in models { e.addChild(m) }
            byName[n.name] = e
            ((n.parent.flatMap { byName[$0] }) ?? root).addChild(e)
            // each see-through part's own opacity, for the ones the show does not set but fades
            bits.append(Bit(node: n, entity: e, models: models, own: models.map { n.alpha != nil ? 1 : ($0.model?.materials.first as? CustomMaterial)?.custom.value.z ?? 1 }, live: live, swarm: swarm, decal: decal))
        }
    }
    /// takes on another run of the same show at the same cup: the parts are the same, in the same order
    func draw(_ s: GoldShow) {
        show = s
        for i in bits.indices { bits[i].node = s.nodes[i] }
    }
    private static let swarms: Set<String> = ["coins", "body", "fins", "belly"]

    /// a ring facing +z, as three's RingGeometry, in enough rows to follow the green's dip to the cup
    private static func decal(_ inner: Double, _ outer: Double) -> Decal? {
        let n = 48, rows = 7
        var flat: [GoldV3] = [], uv: [SIMD2<Float>] = [], idx: [UInt32] = []
        for i in 0..<rows { for j in 0...n {
            let r = inner + (outer - inner) * Double(i) / Double(rows - 1), a = Double(j) / Double(n) * 2 * .pi, p = GoldV3(cos(a) * r, sin(a) * r, 0)
            flat.append(p); uv.append(SIMD2(Float(p.x / outer + 1) / 2, Float(p.y / outer + 1) / 2))
        } }
        for i in 0..<(rows - 1) { for j in 0..<n { let a = UInt32(i * (n + 1) + j), b = a + UInt32(n + 1); idx += [a, b, a + 1, b, b + 1, a + 1] } }
        return GoldMesh(vertices: flat.count, indices: idx).map { Decal(mesh: $0, flat: flat, uv: uv) }
    }
    /// writes the ring where its pose puts it, every corner as high over the green as the pose is over the cup
    private func lay(_ d: Decal, _ pose: GoldPose) {
        let s = show, back = GoldTurn(x: -s.lean.x, y: -s.lean.y, z: -s.lean.z, w: s.lean.w)
        d.mesh.vertices { out in
            for (i, p) in d.flat.enumerated() {
                var q = pose.at + pose.turn.act(p * pose.scale)
                // past an edge or a step it stays level with the cup
                if let ground { let w = s.at + s.lean.act(q), y = ground(w.x, w.z) - s.at.y; q = back.act(GoldV3(w.x - s.at.x, (abs(y) < 0.15 ? y : 0) + pose.at.y, w.z - s.at.z)) }
                out[i] = .init(at: q.f, uv: d.uv[i])
            }
        }
        d.mesh.draw(d.mesh.low.descriptor.indexCapacity, bounds: GoldShowView.far)
    }

    /// a point of the show laid on the green under it: it lies along every slope and dip
    private static func laid(_ p: GoldV3, _ s: GoldShow, _ ground: ((Double, Double) -> Double)?) -> SIMD3<Float> {
        guard let ground else { return p.f }
        let q = s.at + s.lean.act(p), y = ground(q.x, q.z) + 0.006, back = GoldTurn(x: -s.lean.x, y: -s.lean.y, z: -s.lean.z, w: s.lean.w)
        return back.act(GoldV3(q.x - s.at.x, (abs(y - q.y) < 0.05 ? y : q.y) - s.at.y, q.z - s.at.z)).f
    }

    func update() {
        root.isEnabled = show.up
        guard show.up else { return }
        for i in bits.indices {
            let n = bits[i].node, e = bits[i].entity
            e.isEnabled = n.on
            guard n.on else { continue }
            if let d = bits[i].decal { lay(d, n.pose) } else { e.transform = n.pose.transform }
            let a = (n.alpha ?? 1) * n.fade
            if abs(a - bits[i].alpha) > 0.002 {
                bits[i].alpha = a
                for (m, own) in zip(bits[i].models, bits[i].own) {
                    // goldPaint needs to know its opacity to mix as the web does; a lit part at full strength keeps out of the see-through pass
                    if var p = m.model?.materials.first as? CustomMaterial { p.custom.value.z = Float(a) * own; m.model?.materials = [p] }
                    else if a >= 0.999 && n.alpha == nil { m.components.remove(OpacityComponent.self) }
                    else { m.components.set(OpacityComponent(opacity: Float(a))) }
                }
            }
            if let g = n.glow, abs(g - bits[i].glow) > 0.04 { bits[i].glow = g; repaint(bits[i]) { (m: inout PhysicallyBasedMaterial) in m.emissiveIntensity = Float(g) } }
            if let c = n.color, simd_length((c - bits[i].color).f) > 0.004 { bits[i].color = c; repaint(bits[i]) { (m: inout CustomMaterial) in m.baseColor.tint = SceneStore.color([c.x, c.y, c.z]) } }
            if let v = n.scroll, v != bits[i].scroll { bits[i].scroll = v; repaint(bits[i]) { (m: inout CustomMaterial) in m.custom.value.w = Float(v.truncatingRemainder(dividingBy: 1)) } }
            if let l = bits[i].live { l.draw(n.part ?? l.low.descriptor.indexCapacity, bounds: GoldShowView.far) }
            if let s = bits[i].swarm { pose(s, n.swarm) }
        }
    }
    private func repaint<M: Material>(_ b: Bit, _ f: (inout M) -> Void) {
        for m in b.models { if var x = m.model?.materials.first as? M { f(&x); m.model?.materials = [x] } }
    }
    /// every copy written into one mesh: one draw for the lot
    private func pose(_ s: Swarm, _ list: [GoldPose]) {
        let nv = s.pos.count
        s.mesh.vertices { out in
            s.pos.withUnsafeBufferPointer { pos in s.nor.withUnsafeBufferPointer { nor in
                for (c, p) in list.prefix(s.count).enumerated() {
                    let r = simd_float3x3(p.turn.quat), at = p.at.f, k = p.scale.f, inv = 1 / simd_max(k, SIMD3(repeating: 1e-6))
                    for i in 0..<nv { out[c * nv + i].at = at + r * (pos[i] * k); out[c * nv + i].normal = simd_normalize(r * (nor[i] * inv)) }
                }
            } }
        }
        s.mesh.draw(min(list.count, s.count) * (s.mesh.low.descriptor.indexCapacity / s.count), bounds: GoldShowView.far)
    }
}
