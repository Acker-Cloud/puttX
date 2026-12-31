// A hole's course made ready away from the main thread. Reading its manifest, unpacking its meshes, growing its turf and
// decoding its pictures is nearly all of the work of opening a hole, and none of it needs the main thread: it is done
// here, in the background, RealityKit makes its resources from it, and the main thread only puts them together. So a hole
// can be made while another is played without a dropped frame, and home never waits for one.
import Foundation
import RealityKit
import UIKit
import PuttXCore

/// one mesh the scenery needs: which geometry, how many materials it wears, how far it is lifted, and where its copies stand
struct MeshJob: Hashable, @unchecked Sendable {
    let g: String, materials: Int, lift: Float, at: [simd_float4x4]
    func hash(into k: inout Hasher) { k.combine(g); k.combine(at.count); if let m = at.first { k.combine(m.columns.3); k.combine(m.columns.0) } }
    static func == (a: MeshJob, b: MeshJob) -> Bool { a.g == b.g && a.materials == b.materials && a.lift == b.lift && a.at == b.at }
}

/// a terrain mesh as the graphics chip takes it
struct PackedMesh: Sendable {
    struct V: Sendable { var p: SIMD3<Float>, n: SIMD3<Float>, t: SIMD3<Float>, uv0: SIMD2<Float>, uv1: SIMD2<Float> }
    let vertices: [V], indices: [UInt32], lo: SIMD3<Float>, hi: SIMD3<Float>
    init(_ m: MeshData) {
        var out: [V] = [], lo = SIMD3<Float>(repeating: .greatestFiniteMagnitude), hi = -lo
        out.reserveCapacity(m.vertexCount)
        for i in 0..<m.vertexCount {
            let p = SIMD3(m.positions[i * 3], m.positions[i * 3 + 1], m.positions[i * 3 + 2])
            let n = m.normals.count == m.positions.count ? SIMD3(m.normals[i * 3], m.normals[i * 3 + 1], m.normals[i * 3 + 2]) : SIMD3<Float>(0, 1, 0)
            // uvs run with world x, so the tangent is x laid onto the surface
            let t = simd_normalize(SIMD3<Float>(1, 0, 0) - n * n.x + SIMD3(0, 0, 1e-5))
            out.append(V(p: p, n: n, t: t, uv0: SIMD2(m.uvs[i * 2], m.uvs[i * 2 + 1]), uv1: SIMD2(m.shade?[i] ?? 1, 0)))
            lo = simd_min(lo, p); hi = simd_max(hi, p)
        }
        vertices = out; indices = m.indices; self.lo = lo; self.hi = hi
    }
}

struct ScenePrep: @unchecked Sendable {
    /// what the store holds already
    struct Hands: @unchecked Sendable { let geos: [String: SceneGeo], textures: Set<String>, means: Set<String> }
    /// the resources made from a prep, for `CourseBuilder.exported` to put together
    struct Made { var meshes: [MeshJob: MeshResource] = [:], drapes: [MeshJob: MeshResource] = [:], lands: [CourseBuilder.Land: MeshResource] = [:], mats: [CourseBuilder.Coat: any Material]? }

    let hole: SceneHole
    fileprivate var geos: [String: SceneGeo] = [:], means: [String: SIMD3<Double>] = [:]
    fileprivate var meshes: [(MeshJob, [MeshDescriptor])] = [], drapes: [(MeshJob, MeshDescriptor)] = [], lands: [(CourseBuilder.Land, PackedMesh)] = []
    fileprivate var pictures: [(SceneStore.Picture, CGImage)] = []
    /// every picture the hole uses, in hand already or not
    fileprivate var used: Set<String> = []
    /// what stands on the hole, and home's view of it
    let sky: Skyline, hero: HeroShot

    /// off the main thread: read, unpack and grow everything
    /// `wide`: how wide the hole's number is, in its own heights
    init(_ h: Hole, night: Bool, wide: Double, hands: Hands) throws {
        let hole = try SceneStore.read(h.key, night: night)
        var known = hands.geos, mine: [String: SceneGeo] = [:]
        func geo(_ g: String) throws -> SceneGeo { if let x = known[g] { return x }; let x = try SceneStore.read(geo: g); known[g] = x; mine[g] = x; return x }
        self.hole = hole
        var seen: Set<MeshJob> = [], jobs: [MeshJob] = []
        func want(_ j: MeshJob) { if seen.insert(j).inserted { jobs.append(j) } }
        for n in hole.static {
            if n.inst != nil { for (_, j) in CourseBuilder.copies(n) { want(j) }; continue }
            if CourseBuilder.flat(n, hole), let d = CourseBuilder.draped(try geo(n.g), CourseBuilder.matrix(n.x), h, over: CourseBuilder.over(n, hole)) { drapes.append((CourseBuilder.laid(n), d)); continue }
            want(CourseBuilder.job(n, hole))
        }
        let parts = hole.movers.flatMap { $0 } + (hole.rigs ?? []).flatMap(\.parts) + (hole.anims ?? []).flatMap(\.parts)
        for n in parts { want(CourseBuilder.job(n, hole)) }
        for j in jobs { meshes.append((j, SceneStore.descriptors(try geo(j.g), materials: j.materials, lift: j.lift, transforms: j.at))) }
        // who may stand where, and what the camera must clear
        var sky = Skyline(h)
        for n in hole.static where !CourseBuilder.flat(n, hole) {
            let g = try geo(n.g), x = CourseBuilder.matrix(n.x)
            for m in n.inst.map({ $0.map { x * CourseBuilder.matrix(Array($0.prefix(16))) } }) ?? [x] {
                let p = g.positions.map { v -> SIMD3<Double> in let q = m * SIMD4(v, 1); return SIMD3(Double(q.x), Double(q.y), Double(q.z)) }
                for t in stride(from: 0, to: g.indices.count - 2, by: 3) { sky.fill(p[Int(g.indices[t])], p[Int(g.indices[t + 1])], p[Int(g.indices[t + 2])]) }
            }
        }
        self.sky = sky
        hero = HeroShot.find(h, wide: wide, skyline: sky, sun: Vec2(hole.env.sun.dir[0], hole.env.sun.dir[2]), ground: hole.native.ground != nil)
        geos = mine
        var all: [CourseBuilder.Land] = [.floor, .collar, .skirt] + (0..<min(hole.native.zones.count, h.data.zones.count)).map { .zone($0) }
        if hole.native.ground != nil { all.append(.ground) }
        for l in all { lands.append((l, PackedMesh(CourseBuilder.grow(l, h, hole)))) }
        var asked: [SceneStore.Picture] = []
        for m in hole.mats { asked += SceneStore.pictures(of: m) }
        used = Set(asked.map(\.key))
        for w in Set(asked) where !hands.textures.contains(w.key) { if let img = try? SceneStore.read(w) { pictures.append((w, img)) } }
        for m in hole.native.zones.map({ hole.mats[$0.m] }) + (hole.native.ground.map { [hole.mats[$0]] } ?? []) { if let t = m.map, !hands.means.contains(t.t), means[t.t] == nil { means[t.t] = SceneStore.mean(t) } }
    }
}

/// a course ready to show: its scene and its sky
@MainActor
final class LoadedCourse {
    let hole: Hole, night: Bool, rig: CourseRig, sky: EnvironmentResource?
    let pictures: Set<String>
    let line: Skyline, hero: HeroShot
    init(_ h: Hole, night: Bool, rig: CourseRig, sky: EnvironmentResource?, pictures: Set<String>, line: Skyline, hero: HeroShot) { hole = h; self.night = night; self.rig = rig; self.sky = sky; self.pictures = pictures; self.line = line; self.hero = hero }
    static func id(_ key: String, night: Bool) -> String { key + (night ? "n" : "") }
    var id: String { LoadedCourse.id(hole.key, night: night) }
    /// a cup dressed with one gold flag cannot be undressed: it serves only who wears the same
    func fits(_ flag: String?) -> Bool { rig.worn == nil || rig.worn == flag }
}

extension CourseBuilder {
    /// a hole's course, made in the background; the main thread is held for no more than a frame at a time
    static func load(_ h: Hole, night: Bool) async throws -> LoadedCourse {
        let S = SceneStore.shared, hands = S.hands
        let n = Catalog.number(of: h.key), wide = CastStore.shared.info?.number(CastInfo.cast(of: Catalog.course(of: h.key), .shared), n)?.wide ?? (n > 9 ? 1.05 : 0.6)
        let prep = try await Task.detached(priority: .userInitiated) { try ScenePrep(h, night: night, wide: wide, hands: hands) }.value
        try Task.checkCancellation()
        S.keep(geos: prep.geos, means: prep.means)
        // each resource takes RealityKit about a frame to hand back, however small: all are asked for at once
        await S.take(prep.pictures)
        var made = ScenePrep.Made()
        try await withThrowingTaskGroup(of: (Int, MeshResource).self) { g in
            for (i, m) in prep.meshes.enumerated() { let d = m.1; g.addTask { (i, try await MeshResource(from: d)) } }
            for (i, m) in prep.drapes.enumerated() { let d = [m.1]; g.addTask { (-1 - i, try await MeshResource(from: d)) } }
            for try await (i, m) in g { if i >= 0 { made.meshes[prep.meshes[i].0] = m } else { made.drapes[prep.drapes[-1 - i].0] = m } }
        }
        for (l, m) in prep.lands { made.lands[l] = try lowMesh(m); await Task.yield() }
        try Task.checkCancellation()
        // a few materials to a frame
        await warm()
        var mats: [Coat: any Material] = [:], mark = CACurrentMediaTime()
        for (c, make) in paint(h, prep.hole) {
            mats[c] = make()
            if CACurrentMediaTime() - mark > 0.004 { try await Task.sleep(for: .milliseconds(1)); mark = CACurrentMediaTime() }
        }
        made.mats = mats
        try Task.checkCancellation()
        S.made = made
        defer { S.made = .init() }
        let rig = try exported(h, prep.hole)
        let (top, horizon, ground, sun, dark) = (rig.skyTop, rig.skyHorizon, rig.skyGround, rig.sunDirection, rig.dark)
        let img = await Task.detached(priority: .userInitiated) { Sky.image(top: top, horizon: horizon, ground: ground, sun: sun, dark: dark) }.value
        return LoadedCourse(h, night: night, rig: rig, sky: try? await EnvironmentResource(equirectangular: img), pictures: prep.used, line: prep.sky, hero: prep.hero)
    }
}
