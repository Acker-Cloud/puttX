// What moves on a course between putts, replayed from the formulas export-scene wrote (each checked
// there against the look's own tick): bats circling, ships rocking, asteroids and buoys bobbing,
// beacons blinking, mixers turning, the aurora breathing, neon ribs chasing, the clubhouse pennant
// stirring; fireflies, snow and embers drifting. And what moves on the movers themselves: wheels and
// boulders rolling along, legs walking, wings, what comes up out of the ground.
// Everything is a function of the hole's time, so a frame can be posed from scratch. Still under
// reduced motion, as on the web (all but where a mover stands and how far up it is: that is the game).
import Foundation
import RealityKit
import UIKit
import PuttXCore

// MARK: the manifest
/// c + rate * t + sum a * sin(f * t + p), with each sine clipped at 0 when `relu`
struct Channel: Decodable {
    let v: [Double]
    init(from d: Decoder) throws { v = try d.singleValueContainer().decode([Double].self) }
    func at(_ t: Double, relu: Bool = false) -> Double {
        var x = v[0] + v[1] * t
        var i = 2
        while i + 2 < v.count {
            let s = sin(v[i + 1] * t + v[i + 2])
            x += v[i] * (relu ? max(0, s) : s)
            i += 3
        }
        return x
    }
}
struct SceneAnim: Decodable {
    /// the animated ancestor this one rides on (-1: the hole)
    let up: Int
    /// from that ancestor's frame to this object's parent frame
    let px: [Float]
    /// the pose at t = 0: position, rotation (XYZ), scale
    let b: [Double]
    let ch: [String: Channel]
    /// blinking: shown while sin(f * t + p) > threshold
    let vis: [Double]?
    /// a rig the game drives itself ("flag": the flagstick)
    let name: String?
    /// a night floor spot: wheels round (cx, cz) at radius r from angle a, on the ground, shown only over the felt
    let orbit: [Double]?
    let parts: [SceneNode]
}
struct SceneMatAnim: Decodable {
    let m: Int
    /// "g" (the colour's green), "ei" (emissive intensity), "op" (opacity)
    let p: String
    let ch: Channel
    let relu: Int
    /// pulses on neon night's beat: plus this times exp(-5 x the beat's phase)
    let beat: Double?
}
/// a part of a mover that moves on it (the web's moverRoll, moverRise and `ch`)
struct SceneRig: Decodable {
    /// the mover it belongs to, and the rig it hangs on there (-1: the mover itself)
    let i, up: Int
    /// from that frame to this part's parent frame
    let px: [Float]
    /// its own pose: position, rotation (XYZ), scale
    let b: [Double]
    /// rolls along the ground: its radius, and how high it hops each half turn
    let roll: [Double]?
    /// comes up out of the ground: how far, and how wide it is while it is still down
    let rise: [Double]?
    /// turns, bobs or swings to a formula of the time, or (by) of the metres gone
    let ch: [String: Channel]?
    let by: Int?
    let parts: [SceneNode]
}
struct PointsAnim: Decodable {
    let k: String
    let rate: Double
    let off: [Double]
}

// MARK: playback
@MainActor
final class SceneAnimator {
    private struct Rig { let e: Entity; let a: SceneAnim }
    private var rigs: [Rig] = []
    private struct MatTarget { let e: ModelEntity; let slot: Int; let a: SceneMatAnim; let base: SceneMat; var last: Double }
    private var mats: [MatTarget] = []
    private var clouds: [PointCloud] = []
    /// the hole, for the night spots' ground and felt
    var hole: Hole?

    /// a named rig's entity (the flagstick), which the game poses itself
    func named(_ n: String) -> Entity? { rigs.first { $0.a.name == n }?.e }

    var isEmpty: Bool { rigs.isEmpty && mats.isEmpty && clouds.isEmpty }

    /// the animated objects as entities under `root`, each carrying its meshes
    func build(_ hole: SceneHole, root: Entity, mesh: (SceneNode) throws -> ModelEntity) throws {
        for a in hole.anims ?? [] {
            let parent = Entity()
            parent.transform = Transform(matrix: CourseBuilder.matrix(a.px))
            let holder = a.up >= 0 && a.up < rigs.count ? rigs[a.up].e : root
            holder.addChild(parent)
            let o = Entity()
            parent.addChild(o)
            for n in a.parts { o.addChild(try mesh(n)) }
            rigs.append(Rig(e: o, a: a))
            pose(rigs.count - 1, 0)
            // "gad:kind:on:off:index": a part of the course machinery (src/game.js gadgetGroup)
            if let n = a.name, n.hasPrefix("gad:") {
                let p = n.split(separator: ":").map(String.init)
                if p.count == 5, let on = Int(p[2]), let off = Int(p[3]), let i = Int(p[4]) { gads.append(Gadget(e: o, kind: p[1], on: on, off: off, i: i, base: o.position, up: -1)) }
            }
        }
    }
    /// what the switches turn (src/game.js updateGadgets): doors and bridges come up out of the ground and sink back
    /// into it, a switch goes down as it is pressed, a launch pad springs as it throws the ball
    private struct Gadget { let e: Entity, kind: String, on, off, i: Int, base: SIMD3<Float>; var up: Float; var spring: Float = 0 }
    private var gads: [Gadget] = []
    func machinery(keys: Int, dt: Double, kicked: (x: Double, z: Double)?) {
        for j in gads.indices {
            var g = gads[j]
            func on(_ k: Int) -> Bool { keys >> k & 1 == 1 }
            if g.kind == "key" {
                let to: Float = on(g.i) ? 1 : 0
                g.up = g.up < 0 || dt == 0 ? to : g.up + (to - g.up) * Float(min(1, dt * 18))
                g.e.position.y = g.base.y - 0.017 * g.up
                if on(g.i) != (g.spring > 0) { g.spring = on(g.i) ? 1 : 0; glow(g.e, lit: on(g.i)) }
            } else {
                let to: Float = (g.on < 0 || on(g.on)) && (g.off < 0 || !on(g.off)) ? 1 : 0
                g.up = g.up < 0 || dt == 0 ? to : g.up + max(-Float(dt) * 3, min(Float(dt) * 3, to - g.up))
                let e = g.up * g.up * (3 - 2 * g.up), sink: Float = g.kind == "door" ? 0.24 : g.kind == "bridge" ? 0.35 : g.kind == "pad" ? 0.03 : 0
                if g.e.isEnabled != (g.up > 0.001) { g.e.isEnabled = g.up > 0.001 }
                if g.kind == "pad" {
                    if let k = kicked, hypot(Float(k.x) - g.base.x, Float(k.z) - g.base.z) < 0.4 { g.spring = 1 }
                    g.spring = max(0, g.spring - Float(dt) * 3.5)
                }
                g.e.position.y = g.base.y - sink * (1 - e) + 0.05 * g.spring * g.spring
                if g.kind == "well" { g.e.scale = SIMD3(repeating: max(0.001, e)) }
            }
            gads[j] = g
        }
    }
    /// a pressed switch lights up
    private func glow(_ e: Entity, lit: Bool) {
        for c in [e] + Array(e.children) {
            guard let m = c as? ModelEntity, var list = m.model?.materials else { continue }
            for i in list.indices { if var p = list[i] as? PhysicallyBasedMaterial { p.emissiveIntensity = lit ? 2.2 : 0.35; list[i] = p } }
            m.model?.materials = list
        }
    }
    /// every entity drawn with an animated material
    func bind(_ e: ModelEntity, materials: [Int], hole: SceneHole) {
        for (slot, m) in materials.enumerated() {
            for a in hole.matAnims ?? [] where a.m == m {
                mats.append(MatTarget(e: e, slot: slot, a: a, base: hole.mats[m], last: .nan))
                // an opacity channel fades the entity through its opacity component: the material
                // itself goes fully opaque-capable once, and nothing is rebuilt per frame
                if a.p == "op", var list = e.model?.materials, slot < list.count {
                    if var u = list[slot] as? UnlitMaterial { u.blending = .transparent(opacity: 1.0); list[slot] = u }
                    else if var p = list[slot] as? PhysicallyBasedMaterial { p.blending = .transparent(opacity: 1.0); list[slot] = p }
                    e.model?.materials = list
                }
            }
        }
    }
    func add(_ c: PointCloud) { clouds.append(c) }

    func update(_ t: Double) {
        for i in rigs.indices where rigs[i].a.name == nil { pose(i, t) }
        for i in mats.indices { paint(i, t) }
        for c in clouds { c.update(t) }
    }

    private func pose(_ i: Int, _ t: Double) {
        let r = rigs[i], a = r.a, b = a.b
        func v(_ k: String, _ base: Double) -> Float { Float(a.ch[k]?.at(t) ?? base) }
        r.e.position = SIMD3(v("px", b[0]), v("py", b[1]), v("pz", b[2]))
        // three's XYZ order: x, then y, then z, about the object's own axes
        let qx = simd_quatf(angle: v("rx", b[3]), axis: [1, 0, 0]), qy = simd_quatf(angle: v("ry", b[4]), axis: [0, 1, 0]), qz = simd_quatf(angle: v("rz", b[5]), axis: [0, 0, 1])
        r.e.orientation = qx * qy * qz
        r.e.scale = SIMD3(Float(b[6]), Float(b[7]), Float(b[8]))
        if let s = a.vis { r.e.isEnabled = sin(s[0] * t + s[1]) > s[2] }
        // a night spot wheeling over the carpet, set on the ground, hidden off the felt
        if let o = a.orbit, o.count == 4, let h = hole {
            let ang = o[0] + t * 0.35, x = cos(ang) * o[1], z = sin(ang) * o[1], wx = o[2] + x, wz = o[3] + z
            r.e.position = SIMD3(Float(x), Float(h.groundH(wx, wz) + 0.006), Float(z))
            r.e.isEnabled = h.onFloor(wx, wz)
        }
    }

    private func paint(_ i: Int, _ t: Double) {
        let x = mats[i], beat = x.a.beat.map { $0 * exp(-5 * (t * SFX.bpm / 60).truncatingRemainder(dividingBy: 1)) } ?? 0
        let val = x.a.ch.at(t, relu: x.a.relu != 0) + beat
        if x.a.p == "op" { x.e.components.set(OpacityComponent(opacity: Float(max(0, min(1, val))))); return }
        // colour and glow: rebuilt only when the change would show
        if abs(val - x.last) < 0.01 { return }
        mats[i].last = val
        guard var list = x.e.model?.materials, x.slot < list.count else { return }
        let m = list[x.slot]
        switch x.a.p {
        case "g":
            let c = SceneStore.color([x.base.color[0], val, x.base.color[2]])
            if var p = m as? PhysicallyBasedMaterial { p.baseColor.tint = c; list[x.slot] = p }
            else if var u = m as? UnlitMaterial { u.color.tint = c; list[x.slot] = u }
        case "ei":
            if var p = m as? PhysicallyBasedMaterial { p.emissiveIntensity = Float(val); list[x.slot] = p }
        case "op":
            if var p = m as? PhysicallyBasedMaterial { p.blending = .transparent(opacity: .init(floatLiteral: Float(val))); list[x.slot] = p }
            else if var u = m as? UnlitMaterial { u.blending = .transparent(opacity: .init(floatLiteral: Float(val))); list[x.slot] = u }
        default: return
        }
        x.e.model?.materials = list
    }
}

// MARK: the movers
/// a mover on the course: its model, and the parts of it that roll, turn, flap or come up
@MainActor
final class MoverRig {
    let e: Entity
    private let m: Mover
    /// it faces the way it goes and turns round at each end
    private let turns: Bool
    private var parts: [(e: Entity, a: SceneRig)] = []

    init(_ e: Entity, _ m: Mover, turns: Bool) { self.e = e; self.m = m; self.turns = turns }

    /// the entity a rig hangs on: the rig before it in the file, or the mover
    func add(_ a: SceneRig, under up: Entity?) -> Entity {
        let frame = Entity(), o = Entity()
        frame.transform = Transform(matrix: CourseBuilder.matrix(a.px))
        (up ?? e).addChild(frame)
        frame.addChild(o)
        parts.append((o, a))
        return o
    }

    /// where the model stands, which way it looks and how far it has gone (the web's moverPose: metres, to
    /// and fro for one that never turns round)
    private func place(_ h: Hole, _ s: MoverState, _ t: Double) -> (at: SIMD3<Double>, yaw: Double, go: Double) {
        if m.kind == .spin { return (SIMD3(m.x!, h.groundH(m.x!, m.z!), m.z!), s.th, s.th) }
        let at = SIMD3(s.x, h.moverFoot(m, s.x, s.z), s.z), ang = (m.ang ?? 0) * .pi / 180
        switch m.kind {
        case .swing: return (at, s.th, s.th)
        case .gate, .pop: return (at, ang, 0)
        case .orbit: return (at, atan2(s.vx, s.vz), abs(m.w!) * (m.rx! + (m.rz ?? m.rx!)) / 2 * t)
        default: break
        }
        let ax = m.ax!, az = m.az!, bx = m.bx!, bz = m.bz!
        let len = hypot(bx - ax, bz - az), L = len == 0 ? 1 : len, on = hypot(s.x - ax, s.z - az)
        let c = t / m.period! + m.phase / (2 * .pi), n = c.rounded(.down), u = (c - n) * 2, back = u >= 1, v = back ? u - 1 : u
        let yaw = atan2(bx - ax, bz - az)
        if !turns { return (at, yaw, on) }
        func e(_ q: Double) -> Double { let q = max(0, min(1, q)); return q * q * (3 - 2 * q) }
        let rest = m.rest ?? 0
        let k = rest > 0 ? 1 - e((v - rest * 0.1) / (rest * 0.8)) : v < 0.12 ? 0.5 - 0.5 * e(v / 0.12) : v > 0.88 ? -0.5 * e((v - 0.88) / 0.12) : 0
        return (at, yaw + (back ? 1 - k : k) * .pi, n * 2 * L + (back ? 2 * L - on : on))
    }

    /// updateMovers: under reduced motion a mover still goes about its way, and still comes up, but nothing on it stirs
    func pose(_ h: Hole, _ t: Double, still: Bool) {
        let s = m.state(at: t), p = place(h, s, t)
        e.position = SIMD3<Float>(p.at)
        e.orientation = simd_quatf(angle: Float(p.yaw), axis: [0, 1, 0])
        for (o, a) in parts {
            var at = SIMD3(a.b[0], a.b[1], a.b[2]), turn = SIMD3(a.b[3], a.b[4], a.b[5])
            if let r = a.rise {
                let w = Float(r[1] + (1 - r[1]) * s.up)
                at.y -= r[0] * (1 - s.up)
                o.scale = [w, 1, w]
                o.isEnabled = s.up > 0
            } else { o.scale = SIMD3(Float(a.b[6]), Float(a.b[7]), Float(a.b[8])) }
            if !still {
                if let r = a.roll { turn.x = p.go / r[0]; at.y += r[1] * abs(sin(turn.x / 2)) }
                if let ch = a.ch {
                    let q = a.by == 1 ? p.go : t
                    if let c = ch["px"] { at.x = c.at(q) }
                    if let c = ch["py"] { at.y = c.at(q) }
                    if let c = ch["pz"] { at.z = c.at(q) }
                    if let c = ch["rx"] { turn.x = c.at(q) }
                    if let c = ch["ry"] { turn.y = c.at(q) }
                    if let c = ch["rz"] { turn.z = c.at(q) }
                }
            }
            o.position = SIMD3<Float>(at)
            o.orientation = simd_quatf(angle: Float(turn.x), axis: [1, 0, 0]) * simd_quatf(angle: Float(turn.y), axis: [0, 1, 0]) * simd_quatf(angle: Float(turn.z), axis: [0, 0, 1])
        }
    }
}

/// a particle cloud as tiny diamonds (one per point), drifting as the web's tick drifts it
@MainActor
final class PointCloud {
    let entity: ModelEntity
    private let mesh: LowLevelMesh
    private let base: [SIMD3<Double>]
    private let anim: PointsAnim?
    private let r: Float
    private static let dirs: [SIMD3<Float>] = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]
    private static let faces: [UInt32] = [0, 2, 4, 2, 1, 4, 1, 3, 4, 3, 0, 4, 2, 0, 5, 1, 2, 5, 3, 1, 5, 0, 3, 5]

    init?(_ c: ScenePoints) throws {
        var pts: [SIMD3<Double>] = []
        for i in stride(from: 0, to: c.pts.count - 2, by: 3) { pts.append(SIMD3(Double(c.pts[i]), Double(c.pts[i + 1]), Double(c.pts[i + 2]))) }
        guard !pts.isEmpty else { return nil }
        base = pts; anim = c.anim; r = Float(c.size) * 0.5
        var d = LowLevelMesh.Descriptor()
        d.vertexAttributes = [.init(semantic: .position, format: .float3, offset: 0)]
        d.vertexLayouts = [.init(bufferIndex: 0, bufferStride: MemoryLayout<SIMD3<Float>>.stride)]
        d.vertexCapacity = pts.count * 6
        d.indexCapacity = pts.count * 24
        d.indexType = .uint32
        mesh = try LowLevelMesh(descriptor: d)
        mesh.withUnsafeMutableIndices { raw in
            let out = raw.bindMemory(to: UInt32.self)
            for p in 0..<pts.count { for (k, f) in Self.faces.enumerated() { out[p * 24 + k] = f + UInt32(p * 6) } }
        }
        var m = UnlitMaterial(color: SceneStore.color(c.color))
        if c.opacity < 1 { m.blending = .transparent(opacity: .init(floatLiteral: Float(c.opacity))); m.writesDepth = false }
        entity = ModelEntity(mesh: try MeshResource(from: mesh), materials: [m])
        write(0)
    }

    var animated: Bool { anim != nil }

    func update(_ t: Double) { if anim != nil { write(t) } }

    private func write(_ t: Double) {
        var lo = SIMD3<Float>(repeating: .greatestFiniteMagnitude), hi = -lo
        mesh.withUnsafeMutableBytes(bufferIndex: 0) { raw in
            let out = raw.bindMemory(to: SIMD3<Float>.self)
            for (i, p0) in base.enumerated() {
                let p = at(p0, i, t), c = SIMD3(Float(p.x), Float(p.y), Float(p.z))
                for (k, d) in Self.dirs.enumerated() { out[i * 6 + k] = c + d * r }
                lo = simd_min(lo, c); hi = simd_max(hi, c)
            }
        }
        mesh.parts.replaceAll([LowLevelMesh.Part(indexCount: base.count * 24, topology: .triangle, bounds: BoundingBox(min: lo - r, max: hi + r))])
    }

    /// export-scene's ptAt: the tick's frame-by-frame drift in closed form
    private func at(_ w: SIMD3<Double>, _ i: Int, _ t: Double) -> SIMD3<Double> {
        guard let a = anim, t != 0 else { return w }
        let off = SIMD3(a.off[0], a.off[1], a.off[2]), fi = Double(i)
        var x = w.x - off.x, y = w.y - off.y, z = w.z - off.z
        func wrapped(_ v: Double, _ lo: Double, _ hi: Double, _ F: (Double) -> Double) {
            let L = hi - lo, Y = y + v * t
            let n = v > 0 ? max(0, ((Y - hi) / L).rounded(.up)) : max(0, ((lo - Y) / L).rounded(.up))
            let yy = v > 0 ? Y - n * L : Y + n * L, a = v > 0 ? hi : lo, b = v > 0 ? lo : hi
            x += n == 0 ? F(yy) - F(y) : F(a) - F(y) + (n - 1) * (F(a) - F(b)) + F(yy) - F(b)
            y = yy
        }
        switch a.k {
        case "flies":
            y += 0.12 / 1.3 * (cos(fi) - cos(1.3 * t + fi))
            x += 0.08 / 0.9 * (sin(0.9 * t + 1.7 * fi) - sin(1.7 * fi))
        case "snow": wrapped(-0.45, 0.6, 6.6) { 0.05 / 0.9 * cos(2 * $0 + fi) }
        case "embers": wrapped(0.25, 0.3, 5) { -0.03 / (0.25 * 1.7) * cos(1.7 * $0 + fi) }
        case "spin":
            // the whole cloud turns about the hole's vertical axis
            let ang = a.rate * t, c = cos(ang), s = sin(ang), wx = w.x, wz = w.z
            return SIMD3(wx * c + wz * s, w.y, -wx * s + wz * c)
        default: break
        }
        return SIMD3(x, y, z) + off
    }
}
