// Home's view of a hole, and the moment a hole ends: a low camera on the flag, the hole's number standing on one side and
// the world's character on the other, both on level ground clear of everything built, planted or moving, and nothing in
// front of them. Found for any hole from what is there, so a new hole needs no one to place anything. Also the demo putt:
// the solver's own line, timed again from whatever moment it is.
import Foundation

/// what stands on and around a hole, as a grid seen from above: the lowest and the highest thing in each 5 cm square
public struct Skyline: Sendable {
    public let x0: Double, z0: Double, nx: Int, nz: Int
    public static let cell = 0.05
    private var low: [Float], top: [Float]

    /// the hole's own walls and posts; `fill` adds its scenery
    public init(_ h: Hole, margin: Double = 4) {
        let b = Terrain.bounds(h)
        x0 = b.x0 - margin; z0 = b.z0 - margin
        nx = Int((b.x1 - b.x0 + 2 * margin) / Skyline.cell) + 1; nz = Int((b.z1 - b.z0 + 2 * margin) / Skyline.cell) + 1
        low = Array(repeating: .infinity, count: nx * nz); top = Array(repeating: -.infinity, count: nx * nz)
        for (i, s) in h.segs.enumerated() {
            let n = max(1, Int(hypot(s.bx - s.ax, s.bz - s.az) / Skyline.cell)), t = h.data.segTop[i]
            for k in 0...n { let u = Double(k) / Double(n), x = s.ax + (s.bx - s.ax) * u, z = s.az + (s.bz - s.az) * u; fill(SIMD3(x - Sim.WALL_HALF, t[1], z - Sim.WALL_HALF), SIMD3(x + Sim.WALL_HALF, t[0], z + Sim.WALL_HALF)) }
        }
        for p in h.data.posts { let y = h.groundH(p.x, p.z); fill(SIMD3(p.x - p.r, y, p.z - p.r), SIMD3(p.x + p.r, y + max(0.34, p.top), p.z + p.r)) }
    }
    private func at(_ x: Double, _ z: Double) -> Int? {
        let i = Int(((x - x0) / Skyline.cell).rounded(.down)), j = Int(((z - z0) / Skyline.cell).rounded(.down))
        return i >= 0 && j >= 0 && i < nx && j < nz ? j * nx + i : nil
    }
    public mutating func fill(_ lo: SIMD3<Double>, _ hi: SIMD3<Double>) {
        let i0 = max(0, Int((lo.x - x0) / Skyline.cell)), i1 = min(nx - 1, Int((hi.x - x0) / Skyline.cell)), j0 = max(0, Int((lo.z - z0) / Skyline.cell)), j1 = min(nz - 1, Int((hi.z - z0) / Skyline.cell))
        guard i0 <= i1, j0 <= j1 else { return }
        for j in j0...j1 { for i in i0...i1 { let k = j * nx + i; low[k] = min(low[k], Float(lo.y)); top[k] = max(top[k], Float(hi.y)) } }
    }
    /// a triangle of the scenery, sampled finer than the grid
    public mutating func fill(_ a: SIMD3<Double>, _ b: SIMD3<Double>, _ c: SIMD3<Double>) {
        let long = max(hypot(b.x - a.x, b.z - a.z), hypot(c.x - a.x, c.z - a.z), hypot(c.x - b.x, c.z - b.z))
        // farther out than anyone stands or looks from
        guard at(a.x, a.z) != nil || at(b.x, b.z) != nil || at(c.x, c.z) != nil else { return }
        let n = max(1, min(80, Int((long / Skyline.cell * 1.2).rounded(.up))))
        for i in 0...n { for j in 0...(n - i) {
            let u = Double(i) / Double(n), v = Double(j) / Double(n), p = a + (b - a) * u + (c - a) * v
            if let k = at(p.x, p.z) { low[k] = min(low[k], Float(p.y)); top[k] = max(top[k], Float(p.y)) }
        } }
    }
    /// anything over (x, z) between these two heights
    public func blocked(_ x: Double, _ z: Double, _ y0: Double, _ y1: Double) -> Bool {
        guard let k = at(x, z) else { return false }
        return Double(top[k]) > y0 && Double(low[k]) < y1
    }
    /// nothing stands on the straight line between the two
    public func sees(_ a: SIMD3<Double>, _ b: SIMD3<Double>, short: Double = 0.06) -> Bool {
        let d = b - a, L = hypot(hypot(d.x, d.y), d.z), n = max(1, Int(L / 0.04))
        for i in 1..<max(2, n) {
            let t = Double(i) * 0.04
            if t > L - short { break }
            let p = a + d * (t / L)
            if blocked(p.x, p.z, p.y - 0.005, p.y + 0.005) { return false }
        }
        return true
    }
}

/// a low view of the flag with the hole's number on its left and the world's character on its right
public struct HeroShot: Sendable, Equatable {
    /// the way the camera looks, radians (0 is +z, as the aim), how far it stands from the cup and how high over it
    public let yaw: Double, back: Double, high: Double
    /// metres to one unit of the cast: the height of a number
    public let scale: Double
    /// where each stands, on the ground
    public let number: SIMD3<Double>, buddy: SIMD3<Double>
    public let cup: SIMD3<Double>
    /// how good it is, 0 to about 4 (for the tests and for tuning)
    public let score: Double

    /// degrees from the picture's foot to its top
    public static let fov = 30.0
    /// a phone held sideways
    public static let aspect = 2.16
    /// where the cup sits in the picture: a little under the middle, over the glass
    static let cupAt = -0.36

    public var eye: SIMD3<Double> { HeroShot.eye(cup, yaw, back, high) }
    static func eye(_ c: SIMD3<Double>, _ yaw: Double, _ back: Double, _ high: Double) -> SIMD3<Double> { SIMD3(c.x - sin(yaw) * back, c.y + high, c.z - cos(yaw) * back) }
    /// the camera's pitch, down from level: the cup at `cupAt`
    var pitch: Double { atan2(high, back) - atan(-HeroShot.cupAt * tan(HeroShot.fov * .pi / 360)) }
    /// a point ahead of the camera, for it to look at
    public var look: SIMD3<Double> { eye + SIMD3(sin(yaw) * cos(pitch), -sin(pitch), cos(yaw) * cos(pitch)) * hypot(back, high) }
    /// the same view from a little to one side, nearer or higher: the camera's drift
    public func turned(by a: Double, back k: Double = 1, high u: Double = 1) -> HeroShot { HeroShot(yaw: yaw + a, back: back * k, high: high * u, scale: scale, number: number, buddy: buddy, cup: cup, score: score) }
    /// how much of its size the flag is drawn at, so that all of it is in the picture, under what is
    /// written along its top: from close by, the stick alone would fill it
    public var flag: Double {
        let top = 0.78 * tan(HeroShot.fov * .pi / 360), up = high + back * (top * cos(pitch) - sin(pitch)) / (cos(pitch) + top * sin(pitch))
        return min(1, up / AimView.flag)
    }
    /// the flagstick in the picture (1), in play (0) or between: its size, how far it steps aside for a ball that comes by, in
    /// metres, and how far it leans then. In the picture there is no room over it, so it does not go up
    public func stick(_ posed: Double) -> (size: Double, right: Double, up: Double, lean: Double) {
        let size = 1 + (flag - 1) * posed
        return (size, 0.32 * size, 0.14 * (1 - posed), 0.25 * size)
    }
    /// where a point is in the picture: -1 to 1, right and up
    public func seen(_ p: SIMD3<Double>) -> (x: Double, y: Double) {
        let d = p - eye, along = d.x * sin(yaw) + d.z * cos(yaw), right = -(d.x * cos(yaw) - d.z * sin(yaw))
        let f = along * cos(pitch) - d.y * sin(pitch), u = along * sin(pitch) + d.y * cos(pitch), t = tan(HeroShot.fov * .pi / 360)
        return (right / (f * t * HeroShot.aspect), u / (f * t))
    }

    /// `wide`: how wide the number is, in units. `sun`: which way the light comes from. `ground`: there is ground beside the
    /// course to stand on (not among the clouds)
    public static func find(_ h: Hole, wide: Double, skyline: Skyline? = nil, sun: Vec2 = Vec2(0.53, -0.48), ground: Bool = true) -> HeroShot {
        let sky = skyline ?? Skyline(h), cy = h.groundH(h.cup.x, h.cup.z), cup = SIMD3(h.cup.x, cy, h.cup.z), b = Terrain.bounds(h)
        let sunL = max(1e-6, hypot(sun.x, sun.z)), S = Vec2(sun.x / sunL, sun.z / sunL)
        // the course to see behind the flag: its turf on a coarse grid, and what moves counts for more
        var sights: [(SIMD3<Double>, Double)] = []
        for x in stride(from: b.x0, through: b.x1, by: 0.4) { for z in stride(from: b.z0, through: b.z1, by: 0.4) where h.onFloor(x, z) { sights.append((SIMD3(x, h.groundH(x, z), z), 1)) } }
        for m in h.data.movers { let s = m.state(at: 0); sights.append((SIMD3(m.x ?? s.x, 0.1, m.z ?? s.z), 6)) }
        let all = max(1, sights.reduce(0) { $0 + $1.1 })

        // a switch, a launch pad, a pull or a loop is there, or comes up once a switch is pressed
        let states = [h.data] + h.data.variants
        func busy(_ x: Double, _ z: Double) -> Bool { states.contains { d in
            let near = { (px: Double, pz: Double, r: Double) in hypot(x - px, z - pz) < r }
            return d.keys.contains { near($0.x, $0.z, $0.r + 0.03) } || d.kicks.contains { near($0.x, $0.z, $0.r + 0.03) } || d.wells.contains { near($0.x, $0.z, $0.r) }
                || d.tubes.contains { $0.loop != 0 && (near($0.a.x, $0.a.z, $0.loop + 0.1) || near($0.b.x, $0.b.z, $0.loop + 0.1)) }
        } }
        // where something moves, on the skyline's grid
        let mx = Int((b.x1 - b.x0) / Skyline.cell) + 1, mz = Int((b.z1 - b.z0) / Skyline.cell) + 1
        var moves = [Bool](repeating: false, count: h.data.movers.isEmpty ? 0 : mx * mz)
        for k in moves.indices { moves[k] = h.inSweep(b.x0 + (Double(k % mx) + 0.5) * Skyline.cell, b.z0 + (Double(k / mx) + 0.5) * Skyline.cell, 0.07) }
        /// something comes by between the two, low as such things are
        func crossed(_ a: SIMD3<Double>, _ c: SIMD3<Double>) -> Bool {
            if moves.isEmpty { return false }
            let d = c - a, n = max(1, Int(hypot(d.x, d.z) / Skyline.cell))
            for i in 1..<max(2, n) {
                let p = a + d * (Double(i) / Double(n)), u = Int((p.x - b.x0) / Skyline.cell), v = Int((p.z - b.z0) / Skyline.cell)
                if p.x >= b.x0, p.z >= b.z0, u < mx, v < mz, moves[v * mx + u], p.y < h.groundH(p.x, p.z) + 0.55 { return true }
            }
            return false
        }
        /// level, clear ground for something this wide and deep, its middle at (x, z) and its front to the camera; its height
        func stand(_ x: Double, _ z: Double, _ yaw: Double, half: Double, deep: Double, tall: Double) -> Double? {
            let r = Vec2(cos(yaw), -sin(yaw)), f = Vec2(sin(yaw), cos(yaw)), on = h.onFloor(x, z)
            if !on && !ground { return nil }
            let y = on ? h.groundH(x, z) : -0.03
            if abs(y - cy) > 0.3 { return nil }
            // closer together than a wall is thick
            let n = max(2, Int((half * 2.3 / 0.08).rounded(.up)))
            for i in 0...n { for v in [-1.0, 0, 1] {
                let u = (Double(i) / Double(n) * 2 - 1) * 1.15
                let px = x + r.x * half * u + f.x * deep * v, pz = z + r.z * half * u + f.z * deep * v
                if h.onFloor(px, pz) != on { return nil }
                if on && abs(h.groundH(px, pz) - y) > 0.025 { return nil }
                if hypot(px - h.cup.x, pz - h.cup.z) < Sim.CUP_R + 0.06 { return nil }
                if let z = h.zoneAt(px, pz), on, z.surf == .water || z.push != nil { return nil }
                if h.inSweep(px, pz, 0.04) || busy(px, pz) { return nil }
                if sky.blocked(px, pz, y + 0.02, y + tall) { return nil }
            } }
            return y
        }

        var best: HeroShot?
        // a tight corner is looked at from higher up, over its walls
        for (scale, lift) in [(0.62, 1.0), (0.54, 1.0), (0.47, 1.0), (0.4, 1.15), (0.34, 1.3), (0.34, 2.0), (0.28, 2.0), (0.24, 2.6)] {
            // nearer to small ones: they fill the picture as large ones do
            let back = 2.45 * scale / 0.62, high = 0.42 * scale / 0.62 * lift
            for k in 0..<32 {
                let yaw = Double(k) / 32 * 2 * .pi, e = eye(cup, yaw, back, high), f = Vec2(sin(yaw), cos(yaw)), r = Vec2(-cos(yaw), sin(yaw))
                // room for the camera, here and a little to each side, where it drifts
                func free(_ e: SIMD3<Double>) -> Bool {
                    let floor = h.onFloor(e.x, e.z) ? h.groundH(e.x, e.z) : -0.03
                    guard e.y > floor + 0.12, !h.inSweep(e.x, e.z, 0.15) else { return false }
                    for (dx, dz) in [(0.0, 0.0), (0.1, 0.0), (-0.1, 0.0), (0.0, 0.1), (0.0, -0.1)] where sky.blocked(e.x + dx, e.z + dz, e.y - 0.1, e.y + 0.1) { return false }
                    return true
                }
                let sides = [-0.1, 0.1].map { eye(cup, yaw + $0, back, high) }
                guard free(e), sides.allSatisfy(free), sky.sees(e, cup + SIMD3(0, 0.03, 0)), sky.sees(e, cup + SIMD3(0, 0.5, 0)) else { continue }
                /// the best place on one side: as near the flag's own depth and a third of the way across as there is room
                func place(_ side: Double, half: Double, tall: Double) -> (SIMD3<Double>, Double)? {
                    var top: (SIMD3<Double>, Double)?
                    for deep in [0.0, 0.12, 0.28, -0.15, 0.5, 0.8, 1.15] { for out in [0.0, 0.1, -0.08, 0.22] {
                        let d = back + deep * scale / 0.62, across = side * (0.5 + out) * d * tan(fov * .pi / 360) * aspect
                        let x = e.x + f.x * d + r.x * across, z = e.z + f.z * d + r.z * across, cost = abs(deep) * 0.5 + abs(out) * 1.2
                        if let t = top, t.1 >= 1 - cost { continue }
                        guard let y = stand(x, z, yaw, half: half, deep: 0.15 * scale, tall: tall) else { continue }
                        let feet = SIMD3(x, y, z)
                        // seen whole, from where the camera is and from where it drifts to
                        var seen = 0.0, n = 0.0, passed = 0.0
                        for eye in [e] + sides { for u in [-0.8, 0, 0.8] { for v in [0.12, 0.5, 0.9] { n += 1; if sky.sees(eye, SIMD3(x - r.x * half * u, y + tall * v, z - r.z * half * u)) { seen += 1 } } } }
                        let q = seen / n
                        if q < 0.8 { continue }
                        for u in [-0.8, 0, 0.8] { for v in [0.12, 0.5, 0.9] where crossed(e, SIMD3(x - r.x * half * u, y + tall * v, z - r.z * half * u)) { passed += 1 } }
                        let v = 1 - cost - (1 - q) * 2 - abs(y - cy) * 1.5 - passed / 9 * 1.8
                        if top == nil || v > top!.1 { top = (feet, v) }
                    } }
                    return top
                }
                guard let a = place(-1, half: wide / 2 * scale, tall: scale), let c = place(1, half: 0.36 * scale, tall: scale * 0.95) else { continue }
                // lit from the front and a little to one side, and the hole itself behind the flag
                let front = -(f.x * S.x + f.z * S.z), light = 1 - abs(front - 0.65)
                let trial = HeroShot(yaw: yaw, back: back, high: high, scale: scale, number: a.0, buddy: c.0, cup: cup, score: 0)
                let view = sights.reduce(0) { s, p in let d = (p.0.x - e.x) * f.x + (p.0.z - e.z) * f.z; guard d > back else { return s }; let q = trial.seen(p.0); return abs(q.x) < 0.9 && abs(q.y) < 1 ? s + p.1 : s } / all
                let v = a.1 + c.1 + light * 0.45 + view * 0.9 + (scale - 0.34) * 1.6
                if v > (best?.score ?? -.infinity) { best = HeroShot(yaw: yaw, back: back, high: high, scale: scale, number: a.0, buddy: c.0, cup: cup, score: v) }
            }
            // a smaller cast only when the larger one finds no good place
            if let b = best, b.score > 2.2 { break }
        }
        return best ?? tight(h, cup, wide)
    }

    /// nowhere is right: small, close to the flag, wherever each stands clear of the walls
    private static func tight(_ h: Hole, _ cup: SIMD3<Double>, _ wide: Double) -> HeroShot {
        let scale = 0.24, back = 1.1, high = 0.5
        var top: HeroShot?, most = -Double.infinity
        for k in 0..<48 {
            let yaw = Double(k) / 48 * 2 * .pi, r = Vec2(-cos(yaw), sin(yaw)), f = Vec2(sin(yaw), cos(yaw))
            func clear(_ x: Double, _ z: Double, _ half: Double) -> Double {
                guard h.onFloor(x, z) else { return -1 }
                var m = Double.infinity
                for u in [-1.0, 0, 1] {
                    let px = x + r.x * half * u, pz = z + r.z * half * u
                    for s in h.segs { let p = closestOnSeg(s.ax, s.az, s.bx, s.bz, px, pz); m = min(m, hypot(px - p.0, pz - p.1) - Sim.WALL_HALF - 0.01) }
                    for p in h.data.posts { m = min(m, hypot(px - p.x, pz - p.z) - p.r - 0.01) }
                    for g in h.data.movers { m = min(m, g.sweepGap(px, pz) - 0.01) }
                    m = min(m, hypot(px - h.cup.x, pz - h.cup.z) - Sim.CUP_R - 0.02, 0.04 - abs(h.groundH(px, pz) - h.groundH(x, z)))
                    if !h.onFloor(px, pz) { m = min(m, -0.5) }
                }
                return m
            }
            for la in [0.22, 0.26, 0.32, 0.4, 0.5, 0.62] { for lb in [0.22, 0.26, 0.32, 0.4, 0.5, 0.62] { for da in [0.0, 0.2, 0.4] { for db in [0.0, 0.2, 0.4] {
                let ax = cup.x - r.x * la + f.x * da, az = cup.z - r.z * la + f.z * da, bx = cup.x + r.x * lb + f.x * db, bz = cup.z + r.z * lb + f.z * db
                let m = min(clear(ax, az, wide / 2 * scale), clear(bx, bz, 0.36 * scale))
                // all of each in the picture, as near as it can be
                let off = max((la + wide / 2 * scale) / (back + da), (lb + 0.36 * scale) / (back + db)) / (tan(fov * .pi / 360) * aspect)
                let v = min(m, 0.01) * 400 - la - lb - da - db - max(0, off - 0.86) * 30
                if v > most { most = v; top = HeroShot(yaw: yaw, back: back, high: high, scale: scale, number: SIMD3(ax, h.groundH(ax, az), az), buddy: SIMD3(bx, h.groundH(bx, bz), bz), cup: cup, score: 0) }
            } } } }
        }
        return top!
    }
}

/// the solver's own putts, one after another, each struck at a moment when it ends as it should
public struct DemoLine: Sendable {
    public struct Putt: Sendable {
        public let start: Double, end: Double, angle: Double, power: Double
        let trail: Trail
        /// the ball every sixtieth of a second: x, y, z, and 1 down a pipe or 2 round a loop
        public var path: [SIMD4<Double>] { trail.path }
    }
    public let putts: [Putt]
    public var start: Double { putts[0].start }
    public var end: Double { putts[putts.count - 1].end }

    public struct Now: Sendable { public let at: SIMD3<Double>, v: SIMD2<Double>, hidden: Bool, loop: Bool, keys: Int, putt: Int }
    /// where the ball is at a moment, how it moves, whether a pipe has it or a loop, and the switches it has pressed
    public func ball(at t: Double) -> Now {
        let i = putts.lastIndex { $0.start <= t } ?? 0, p = putts[i]
        let (q, k) = p.trail.spot(max(0, min(t, p.end) - p.start) * 60, over: t >= p.end), rest = t >= p.end || t < p.start
        return Now(at: SIMD3(q.x, q.y, q.z), v: rest ? .zero : p.trail.speed[k], hidden: q.w == 1, loop: q.w == 2, keys: p.trail.keys[k], putt: i)
    }
    /// the launch pad that threw it between two moments
    public func pad(_ a: Double, _ b: Double) -> (x: Double, z: Double)? { putts.lazy.compactMap { $0.trail.pad(a, b) }.first }

    /// from `after` on, waiting no more than `within` seconds for each putt's moment. The movers turn the first one away
    /// now and then, so it is tried a tenth of a second later, and so on; nil when none goes in
    public static func plan(_ h: Hole, after: Double, within: Double = 25) -> DemoLine? {
        var out: [Putt] = [], at = h.tee, t = after, keys = 0
        for (i, s) in h.data.sol.enumerated() {
            let last = i == h.data.sol.count - 1
            // where the solver's own ball ended: the next putt leaves from near it, or it is a different line
            let proof = h.simulatePutt(from: at, angle: s[0], power: s[1], t0: s.count > 2 ? s[2] : 0, keys: keys)
            var found: Putt?, stopped = at, pressed = keys
            let tries = h.data.movers.isEmpty ? 1 : Int(within * 10)
            for k in 0..<tries where found == nil && !Task.isCancelled {
                let t0 = t + Double(k) * 0.1
                var run = PuttRun(h, from: at, angle: s[0], power: s[1], t0: t0, keys: keys), trail = Trail(run, h)
                while run.result == nil { run.step(); trail.step(run, h) }
                guard let r = run.result else { continue }
                if last ? r.end == .sunk : r.end == .stop && hypot(r.x - proof.x, r.z - proof.z) < 0.04 {
                    trail.end(run)
                    found = Putt(start: t0, end: r.t, angle: s[0], power: s[1], trail: trail)
                    stopped = Vec2(r.x, r.z); pressed = r.keys
                }
            }
            guard let f = found else { return nil }
            out.append(f); at = stopped; keys = pressed; t = f.end + 1.1
        }
        return out.isEmpty ? nil : DemoLine(putts: out)
    }
}
