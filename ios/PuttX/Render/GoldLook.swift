// What the gold effects are drawn with: the sprite clouds and the ribbon (one live mesh and one draw
// each), the materials that add light instead of covering, and the exported meshes, kept once loaded.
// What they do is GoldFX.swift in PuttXCore; this only draws it.
import Foundation
import RealityKit
import UIKit
import PuttXCore

@MainActor
final class GoldLook {
    let sprites: (glow: CustomMaterial, plain: CustomMaterial), ribbon: CustomMaterial
    /// the ripples an opening ring is painted with
    let ripples: TextureResource?
    private let add: CustomMaterial, over: CustomMaterial
    private var models: [String: GoldModel] = [:]

    private static var loading: Task<GoldLook?, Never>?
    /// its shaders are made once, off the main thread
    static func load() async -> GoldLook? {
        if loading == nil { loading = Task { try? await GoldLook() } }
        return await loading!.value
    }
    /// what goldPaint (Shaders.metal) draws
    enum Paint: Float { case sprite, corners, picture, plain }
    private init() async throws {
        await CourseBuilder.warm()
        guard let lib = CourseBuilder.library else { throw CocoaError(.featureUnsupported) }
        let surface = CustomMaterial.SurfaceShader(named: "goldPaint", in: lib)
        func program(_ b: MaterialParameterTypes.BlendMode) async throws -> CustomMaterial {
            var d = CustomMaterial.Program.Descriptor(); d.lightingModel = .unlit; d.blendMode = b
            var m = CustomMaterial(program: try await CustomMaterial.Program(surfaceShader: surface, descriptor: d))
            m.blending = .transparent(opacity: 1.0); m.faceCulling = .none; m.writesDepth = false
            m.custom.value = SIMD4(Paint.plain.rawValue, b == .add ? 1 : 0, 1, 0)
            return m
        }
        add = try await program(.add); over = try await program(.alpha)
        var glow = add, plain = over, rib = over
        glow.custom.value.x = Paint.sprite.rawValue; plain.custom.value.x = Paint.sprite.rawValue; rib.custom.value.x = Paint.corners.rawValue
        let gold = try? SceneStore.shared.gear("gold")
        ripples = gold.flatMap { g in g.parts?.first { p in p.n.flatMap { g.nodes?[$0].n } == "wave" }.flatMap { g.mats[$0.m.list[0]].map } }.flatMap { try? SceneStore.shared.texture($0) }
        if let g = gold, let t = g.mats[0].map, let tex = try? SceneStore.shared.texture(t) {
            glow.baseColor = .init(tint: .white, texture: .init(tex)); plain.baseColor = .init(tint: .white, texture: .init(tex))
        }
        sprites = (glow, plain); ribbon = rib
    }

    /// a flat colour or picture as the web draws it, covering or adding light
    func flat(_ c: UIColor, glow: Bool, opacity: Double = 1, map: TextureResource? = nil) -> CustomMaterial {
        var m = glow ? add : over
        m.baseColor = .init(tint: c, texture: map.map { .init($0) })
        if map != nil { m.custom.value.x = Paint.picture.rawValue }
        m.custom.value.z = Float(opacity)
        return m
    }
    /// an exported material; `driven`: its opacity is set as it plays
    func material(_ m: SceneMat, driven: Bool) -> any Material {
        guard m.type == "MeshBasicMaterial", m.transparent else {
            let p = SceneStore.shared.material(m)
            if driven, var q = p as? PhysicallyBasedMaterial, m.transparent { q.blending = .transparent(opacity: 1.0); return q }
            return p
        }
        var u = flat(SceneStore.color(m.color), glow: m.add == 1, opacity: driven ? 1 : m.opacity, map: m.map.flatMap { try? SceneStore.shared.texture($0) })
        u.faceCulling = m.side == "double" ? .none : m.side == "back" ? .front : .back
        return u
    }
    func model(_ id: String) -> GoldModel? {
        if let m = models[id] { return m }
        guard let g = try? SceneStore.shared.gear(id), let m = try? GoldModel(g) else { return nil }
        models[id] = m; return m
    }

    /// see-through things are drawn in the web's order, not by distance: decals, rings and ribbon, then sprites
    private static let group = ModelSortGroup(depthPass: nil)
    static func order(_ e: Entity, _ n: Int32) { e.components.set(ModelSortGroupComponent(group: group, order: n)) }

    /// a flat ring facing +z, as three's RingGeometry
    static func ring(inner: Float, outer: Float) -> MeshResource {
        var pos: [SIMD3<Float>] = [], idx: [UInt32] = [], n: UInt32 = 56
        for i in 0..<Int(n) { let a = Float(i) / Float(n) * 2 * .pi; pos += [SIMD3(cos(a) * inner, sin(a) * inner, 0), SIMD3(cos(a) * outer, sin(a) * outer, 0)] }
        for i in 0..<n { let j = i * 2, k = (i + 1) % n * 2; idx += [j, j + 1, k, j + 1, k + 1, k] }
        n = 0
        var d = MeshDescriptor(); d.positions = MeshBuffers.Positions(pos); d.normals = MeshBuffers.Normals(Array(repeating: SIMD3(0, 0, 1), count: pos.count)); d.primitives = .triangles(idx)
        return (try? MeshResource.generate(from: [d])) ?? .generatePlane(width: outer, height: outer)
    }
}

/// a gold item's exported meshes, by node
@MainActor
final class GoldModel {
    struct Part { let node: String, mat: Int, x: simd_float4x4, geo: SceneGeo, mesh: MeshResource, cloth: Int, inst: Bool }
    let parts: [Part], mats: [SceneMat], flame: Double, num: SceneGear.Number?
    init(_ g: SceneGear) throws {
        let S = SceneStore.shared
        mats = g.mats; flame = g.flame ?? 0; num = g.num
        parts = try (g.parts ?? []).map { p in
            let geo = try S.geo(p.g), x = CourseBuilder.matrix(p.x), node = p.n.flatMap { n in g.nodes?[n].n } ?? ""
            let copies = p.inst?.map { x * CourseBuilder.matrix($0) }
            // a sheared matrix cannot be a transform: baked in, as the course does
            let bake = copies != nil || CourseBuilder.sheared(x)
            let mesh = try S.mesh(geo, transforms: copies ?? [bake ? x : matrix_identity_float4x4])
            return Part(node: node, mat: p.m.list[0], x: bake ? matrix_identity_float4x4 : x, geo: geo, mesh: mesh, cloth: p.cloth ?? 0, inst: copies != nil)
        }
    }
    func parts(of node: String) -> [Part] { parts.filter { $0.node == node } }
    /// its materials as drawn, each made once: making one takes over a millisecond, and a dragon's head has 29 parts
    private var made: [Int: any Material] = [:]
    func material(_ i: Int, driven: Bool, look: GoldLook) -> any Material {
        let key = i * 2 + (driven ? 1 : 0)
        if let m = made[key] { return m }
        let m = look.material(mats[i], driven: driven)
        made[key] = m; return m
    }
}

/// a mesh rewritten in place: its corners each frame, or only how much of it is drawn
@MainActor
final class GoldMesh {
    struct Vertex { var at = SIMD3<Float>.zero, normal = SIMD3<Float>(0, 1, 0), color = SIMD4<Float>(repeating: 1), uv = SIMD2<Float>.zero }
    let low: LowLevelMesh, resource: MeshResource
    private var drawn = -1, box = BoundingBox()
    init?(vertices: Int, indices: [UInt32]) {
        var d = LowLevelMesh.Descriptor()
        d.vertexAttributes = [.init(semantic: .position, format: .float3, offset: MemoryLayout<Vertex>.offset(of: \.at)!), .init(semantic: .normal, format: .float3, offset: MemoryLayout<Vertex>.offset(of: \.normal)!),
                              .init(semantic: .color, format: .float4, offset: MemoryLayout<Vertex>.offset(of: \.color)!), .init(semantic: .uv0, format: .float2, offset: MemoryLayout<Vertex>.offset(of: \.uv)!)]
        d.vertexLayouts = [.init(bufferIndex: 0, bufferStride: MemoryLayout<Vertex>.stride)]
        d.vertexCapacity = vertices; d.indexCapacity = indices.count; d.indexType = .uint32
        guard let m = try? LowLevelMesh(descriptor: d), let r = try? MeshResource(from: m) else { return nil }
        low = m; resource = r
        m.withUnsafeMutableIndices { raw in let out = raw.bindMemory(to: UInt32.self); for (i, v) in indices.enumerated() { out[i] = v } }
    }
    func vertices(_ f: (UnsafeMutableBufferPointer<Vertex>) -> Void) { low.withUnsafeMutableBytes(bufferIndex: 0) { f($0.bindMemory(to: Vertex.self)) } }
    /// how many indices to draw, and the box they stay in
    func draw(_ n: Int, bounds: BoundingBox) {
        if n == drawn && bounds == box { return }
        drawn = n; box = bounds
        low.parts.replaceAll(n > 0 ? [LowLevelMesh.Part(indexCount: n, topology: .triangle, bounds: bounds)] : [])
    }
}

extension SIMD3 where Scalar == Double { var f: SIMD3<Float> { SIMD3<Float>(Float(x), Float(y), Float(z)) } }
extension GoldPose {
    var transform: Transform { Transform(scale: scale.f, rotation: turn.quat, translation: at.f) }
}
extension GoldTurn { var quat: simd_quatf { simd_quatf(ix: Float(x), iy: Float(y), iz: Float(z), r: Float(w)) } }
extension UIColor { convenience init(gold h: String) { let n = Int(h.dropFirst(), radix: 16) ?? 0; self.init(red: CGFloat(n >> 16) / 255, green: CGFloat(n >> 8 & 255) / 255, blue: CGFloat(n & 255) / 255, alpha: 1) } }
