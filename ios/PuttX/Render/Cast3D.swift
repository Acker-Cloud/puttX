// The cast in the round (Scene/cast, made by scripts/export-cast3d.cjs): a hole's number and the world's character as
// real things that stand on the course, in its light, throwing its shadows. They move by the same sums as their pictures
// do (PuttXCore/Cast.swift). One unit is a number's height.
import Foundation
import RealityKit
import UIKit
import PuttXCore

/// Scene/cast/n<world>.json and b<world>.json
private struct CastFile: Decodable {
    struct Figure: Decodable { let wide: Double, parts: [SceneNode] }
    let figures: [String: Figure]?, poses: [String: [SceneNode]]?
    let mats: [SceneMat]
}

/// a figure's meshes, read and joined away from the main thread: one mesh for all that it always wears, and one for what
/// each of its poses adds
private struct CastPrep: @unchecked Sendable {
    struct Piece { let mesh: [MeshDescriptor], mats: [Int], moods: Set<CastMood> }
    var pieces: [Piece] = [], pictures: [(SceneStore.Picture, CGImage)] = []
    let mats: [SceneMat], wide: Double

    private static func file(_ name: String) throws -> CastFile {
        guard let u = Bundle.main.url(forResource: name, withExtension: "json", subdirectory: "Scene/cast") else { throw CocoaError(.fileNoSuchFile) }
        return try JSONDecoder().decode(CastFile.self, from: Data(contentsOf: u))
    }
    /// a number, its figures side by side about their middle
    init(number n: Int, world: Int, have: Set<String>) throws {
        let f = try CastPrep.file("n\(world)"), signs = String(n).compactMap { f.figures?[String($0)] }
        mats = f.mats; wide = signs.reduce(0) { $0 + $1.wide }
        var x = -wide / 2, parts: [(SceneNode, simd_float4x4)] = []
        for s in signs { var m = matrix_identity_float4x4; m.columns.3.x = Float(x + s.wide / 2); parts += s.parts.map { ($0, m) }; x += s.wide }
        if let p = try CastPrep.join(parts) { pieces = [Piece(mesh: p.0, mats: p.1, moods: Set(CastMood.allCases))] }
        paint(have)
    }
    /// the character, in every pose
    init(buddy world: Int, have: Set<String>) throws {
        let f = try CastPrep.file("b\(world)")
        mats = f.mats; wide = 0.72
        // what is the same in several poses is made once
        var worn: [String: (SceneNode, Set<CastMood>)] = [:], order: [String] = []
        for m in CastMood.allCases { for n in f.poses?[m.rawValue] ?? [] {
            let k = "\(n.g) \(n.m.list) \(n.x) \(n.inst?.count ?? 0)"
            if worn[k] == nil { worn[k] = (n, []); order.append(k) }
            worn[k]!.1.insert(m)
        } }
        var sets: [Set<CastMood>: [SceneNode]] = [:]
        for k in order { sets[worn[k]!.1, default: []].append(worn[k]!.0) }
        for (moods, nodes) in sets { if let p = try CastPrep.join(nodes.map { ($0, matrix_identity_float4x4) }) { pieces.append(Piece(mesh: p.0, mats: p.1, moods: moods)) } }
        paint(have)
    }
    private mutating func paint(_ have: Set<String>) {
        var asked: Set<SceneStore.Picture> = []
        for m in mats { asked.formUnion(SceneStore.pictures(of: m)) }
        for w in asked where !have.contains(w.key) { if let i = try? SceneStore.read(w) { pictures.append((w, i)) } }
    }
    /// parts as one mesh, a piece of it for each material
    private static func join(_ parts: [(SceneNode, simd_float4x4)]) throws -> ([MeshDescriptor], [Int])? {
        struct Bin { var pos: [SIMD3<Float>] = [], nor: [SIMD3<Float>] = [], uv: [SIMD2<Float>] = [], idx: [UInt32] = [] }
        var bins: [Int: Bin] = [:], order: [Int] = [], geos: [String: SceneGeo] = [:]
        for (n, at) in parts {
            let g: SceneGeo
            if let k = geos[n.g] { g = k } else { g = try SceneStore.read(geo: n.g); geos[n.g] = g }
            let list = n.m.list, x = at * CourseBuilder.matrix(n.x), places = n.inst.map { $0.map { x * CourseBuilder.matrix(Array($0.prefix(16))) } } ?? [x]
            let groups = g.groups.isEmpty || list.count < 2 ? [(start: 0, count: g.indices.count, material: 0)] : g.groups
            for m in places {
                let nm = simd_float3x3(SIMD3(m.columns.0.x, m.columns.0.y, m.columns.0.z), SIMD3(m.columns.1.x, m.columns.1.y, m.columns.1.z), SIMD3(m.columns.2.x, m.columns.2.y, m.columns.2.z)).inverse.transpose
                let flip = simd_determinant(m) < 0
                for gr in groups {
                    let mat = list[min(gr.material, list.count - 1)]
                    if bins[mat] == nil { bins[mat] = Bin(); order.append(mat) }
                    var map: [UInt32: UInt32] = [:]
                    let ids = g.indices[gr.start..<min(g.indices.count, gr.start + gr.count)]
                    var out: [UInt32] = []; out.reserveCapacity(ids.count)
                    for i in ids {
                        if let j = map[i] { out.append(j); continue }
                        let k = Int(i), q = m * SIMD4(g.positions[k], 1), j = UInt32(bins[mat]!.pos.count)
                        bins[mat]!.pos.append(SIMD3(q.x, q.y, q.z)); bins[mat]!.nor.append(simd_normalize(nm * g.normals[k])); bins[mat]!.uv.append(g.uvs?[k] ?? .zero)
                        map[i] = j; out.append(j)
                    }
                    if flip { for t in stride(from: 0, to: out.count - 2, by: 3) { out.swapAt(t, t + 1) } }
                    bins[mat]!.idx += out
                }
            }
        }
        guard !order.isEmpty else { return nil }
        return (order.enumerated().map { i, m in
            let b = bins[m]!
            var d = MeshDescriptor()
            d.positions = .init(b.pos); d.normals = .init(b.nor); d.textureCoordinates = .init(b.uv)
            d.primitives = .triangles(b.idx); d.materials = .allFaces(UInt32(i))
            return d
        }, order)
    }
}

/// one of the cast on a course
@MainActor
final class CastFigure {
    /// its feet
    let root = Entity()
    let wide: Double
    private let body = Entity(), shade: ModelEntity
    private var pieces: [(e: ModelEntity, moods: Set<CastMood>)] = []
    private var mood: CastMood?
    fileprivate init(_ made: Made) {
        wide = made.wide
        root.addChild(body)
        for p in made.pieces { let e = ModelEntity(mesh: p.mesh, materials: p.mats); body.addChild(e); pieces.append((e, p.moods)) }
        shade = CastFigure.contact(wide)
        root.addChild(shade)
        pose(CastPose())
    }
    /// stood on the ground, `yaw` the way it faces, `scale` metres high
    func stand(at p: SIMD3<Double>, yaw: Double, scale: Double) {
        root.position = SIMD3<Float>(p)
        root.orientation = simd_quatf(angle: Float(yaw), axis: [0, 1, 0])
        root.scale = SIMD3(repeating: Float(scale))
    }
    func pose(_ o: CastPose) {
        root.isEnabled = o.s > 0.01
        guard root.isEnabled else { return }
        body.scale = SIMD3(Float(o.s * o.sx), Float(o.s * o.sy), Float(o.s * o.sx))
        body.position.y = Float(o.up / 206)
        body.orientation = simd_quatf(angle: Float(-o.rot * .pi / 180), axis: [0, 0, 1])
        let q = CastMotion.shadow(o.up)
        shade.scale = SIMD3(repeating: Float(o.s * q.wide)); shade.components.set(OpacityComponent(opacity: Float(q.dark * min(1, o.s))))
        if mood != o.mood { mood = o.mood; for p in pieces { p.e.isEnabled = p.moods.contains(o.mood) } }
    }

    /// what a figure is made of, kept for the next one like it
    fileprivate struct Made { let pieces: [(mesh: MeshResource, mats: [any Material], moods: Set<CastMood>)], wide: Double }

    /// the dark where it meets the ground, which the sun's own shadow is too coarse to draw
    private static func contact(_ wide: Double) -> ModelEntity {
        var m = UnlitMaterial(color: .black)
        if let t = soft { m.color = .init(tint: .white, texture: .init(t)) }
        m.blending = .transparent(opacity: 0.85); m.writesDepth = false
        let e = ModelEntity(mesh: .generatePlane(width: Float(wide) * 1.25, depth: 0.5), materials: [m])
        e.position.y = 0.006
        return e
    }
    private static let soft = try? TextureResource.generate(from: PlayProps.softDisc(), options: .init(semantic: .color))
}

/// makes the cast, and keeps one world's
@MainActor
enum Cast3D {
    private static var kept: [String: CastFigure.Made] = [:], coming: [String: Task<CastFigure.Made?, Never>] = [:]
    static func number(_ n: Int, world: Int) async -> CastFigure? { await figure("n\(world)-\(n)", world) { try CastPrep(number: n, world: world, have: $0) } }
    static func buddy(_ world: Int) async -> CastFigure? { await figure("b\(world)", world) { try CastPrep(buddy: world, have: $0) } }

    private static func figure(_ key: String, _ world: Int, _ read: @escaping @Sendable (Set<String>) throws -> CastPrep) async -> CastFigure? {
        if let m = kept[key] { return CastFigure(m) }
        if coming[key] == nil {
            coming[key] = Task {
                let S = SceneStore.shared, have = S.hands.textures
                guard let prep = try? await Task.detached(priority: .userInitiated, operation: { try read(have) }).value else { return nil }
                await S.take(prep.pictures)
                var meshes: [Int: MeshResource] = [:]
                await withTaskGroup(of: (Int, MeshResource?).self) { g in
                    for (i, p) in prep.pieces.enumerated() { let d = p.mesh; g.addTask { (i, try? await MeshResource(from: d)) } }
                    for await (i, m) in g { meshes[i] = m }
                }
                let mats = prep.mats.map { S.material($0) }
                return CastFigure.Made(pieces: prep.pieces.enumerated().compactMap { i, p in meshes[i].map { ($0, p.mats.map { mats[$0] }, p.moods) } }, wide: prep.wide)
            }
        }
        let m = await coming[key]!.value
        coming[key] = nil
        guard let m else { return nil }
        // another world's cast is let go
        let mine = ["n\(world)-", "b\(world)"]
        kept = kept.filter { k, _ in k.hasPrefix(mine[0]) || k == mine[1] }
        kept[key] = m
        return CastFigure(m)
    }
}

/// who stands on the course now, and what each of them is doing
@MainActor
final class Troupe {
    let root = Entity()
    private struct Member { let f: CastFigure; var act: CastAct; var t = 0.0; var hop: Double?; var gone: Double? }
    private var on: [String: Member] = [:]
    /// Reduce Motion: they stand as they will end
    var still = false
    /// neon night: they glow a little, or the black light leaves them dark
    var night = false

    func enter(_ id: String, _ f: CastFigure, _ act: CastAct) {
        on[id]?.f.root.removeFromParent()
        on[id] = Member(f: f, act: act); root.addChild(f.root)
        if night { PlayProps.litInTheDark(f.root, 0.6) }
        f.pose(still ? act.rest : act.pose(0))
    }
    /// what one of them does from now on
    func act(_ id: String, _ a: CastAct) { on[id]?.act = a; on[id]?.t = 0 }
    /// everyone is where they will end up, now
    func arrive() { for k in on.keys { on[k]!.t = max(on[k]!.t, 30) } }
    func hop(_ id: String) { if !still, on[id] != nil { on[id]!.hop = 0 } }
    /// they drop out of sight, and are gone
    func leave() { for k in on.keys { leave(k) } }
    func leave(_ id: String) { if on[id] != nil, on[id]!.gone == nil { on[id]!.gone = 0 } }
    /// everyone off at once; who they were, for the stage to let go of when it can
    func clear() -> Any { let gone = on; for m in on.values { m.f.root.removeFromParent() }; on = [:]; return gone }
    var isEmpty: Bool { on.isEmpty }
    /// where one of them stands, and how high it reaches
    func stand(_ id: String) -> (feet: SIMD3<Float>, height: Float, wide: Float)? { on[id].map { ($0.f.root.position, $0.f.root.scale.y, Float($0.f.wide) * $0.f.root.scale.x) } }

    func step(_ dt: Double) {
        for k in on.keys {
            on[k]!.t += dt
            let m = on[k]!
            var o = still ? m.act.rest : m.act.pose(m.t)
            if let h = m.hop {
                let q = h / CastMotion.touch.0
                if q < 1 { let s = o.s; o = CastMotion.hop(q, CastMotion.touch.1); o.s = s; on[k]!.hop = h + dt } else { on[k]!.hop = nil }
            }
            if let g = m.gone {
                let q = min(1, g / 0.22); o.s *= 1 - q * q; on[k]!.gone = g + dt
                if q >= 1 || still { m.f.root.removeFromParent(); on[k] = nil; continue }
            }
            m.f.pose(o)
        }
    }
}
