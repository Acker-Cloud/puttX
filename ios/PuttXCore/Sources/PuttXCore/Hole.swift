// A hole, as the sim sees it: the resolved data scripts/export-ios.cjs writes from courses/cNN.sim.js,
// plus the derived wall segments and their broad-phase boxes (src/game.js makeHole).

public struct Vec2: Hashable, Sendable, Codable {
    public var x: Double, z: Double
    public init(_ x: Double, _ z: Double) { self.x = x; self.z = z }
    public init(from d: Decoder) throws {
        var c = try d.unkeyedContainer()
        x = try c.decode(Double.self); z = try c.decode(Double.self)
    }
    public func encode(to e: Encoder) throws { var c = e.unkeyedContainer(); try c.encode(x); try c.encode(z) }
}

/// A closed polygon in the x-z plane with its bounding box (padded by 1e-6 in x, as the sim's polyBox).
public struct Poly: Sendable, Codable {
    public let pts: [Vec2]
    public let bb: (x0: Double, x1: Double, z0: Double, z1: Double)
    public init(_ pts: [Vec2]) {
        self.pts = pts
        var x0 = Double.infinity, x1 = -Double.infinity, z0 = Double.infinity, z1 = -Double.infinity
        for p in pts { x0 = Swift.min(x0, p.x); x1 = Swift.max(x1, p.x); z0 = Swift.min(z0, p.z); z1 = Swift.max(z1, p.z) }
        bb = (x0 - 1e-6, x1 + 1e-6, z0, z1)
    }
    public init(from d: Decoder) throws { self.init(try [Vec2](from: d)) }
    public func encode(to e: Encoder) throws { try pts.encode(to: e) }

    public func contains(_ x: Double, _ z: Double) -> Bool {
        if z < bb.z0 || z > bb.z1 || x < bb.x0 || x > bb.x1 { return false }
        var inside = false
        var j = pts.count - 1
        for i in 0..<pts.count {
            let xi = pts[i].x, zi = pts[i].z, xj = pts[j].x, zj = pts[j].z
            if (zi > z) != (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi { inside.toggle() }
            j = i
        }
        return inside
    }
}

public struct Bump: Sendable, Codable { public let x, z, r, h: Double }
public struct Drain: Sendable, Codable { public let x, z, r, depth, flat: Double }
public struct Ramp: Sendable, Codable {
    public enum Axis: String, Sendable, Codable { case x, z }
    public let x0, z0, x1, z1: Double, axis: Axis, h0, h1: Double
    @inline(__always) func contains(_ x: Double, _ z: Double) -> Bool { x >= x0 && x <= x1 && z >= z0 && z <= z1 }
}
public struct Tier: Sendable, Codable { public let poly: Poly, h, sx, sz: Double }
public enum Surface: String, Sendable, Codable, CaseIterable { case felt, ice, sand, mud, fast, water }
public struct Zone: Sendable, Codable { public let poly: Poly, surf: Surface?, push: Vec2? }
public struct Post: Sendable, Codable {
    public let x, z, r, top: Double
    /// restitution; 0 means the default post bounce
    public let e: Double
    public let look: String?
}
public struct Mover: Sendable, Codable {
    public enum Kind: String, Sendable, Codable { case spin, slide, gate, orbit, swing, pop }
    public let kind: Kind
    // spin: hub, arm half-length, angular speed (rad/s), blades through the hub. An orbit runs a disc round
    // the same hub, at rx (across) and rz (along); a swing hinges its arm there, amp degrees either side of ang
    // (both: it reaches out both ways); a pop comes up there and stands for `up` of its period
    public let x, z, w: Double?
    public let rx, rz, amp, up: Double?
    public let both: Bool?
    public let blades: Int?
    // slide and gate: eases a -> b and back every `period` seconds; a slide is a disc of radius r,
    // a gate a bar of half-length len held at heading ang degrees. rest: the share of each way it waits first
    public let ax, az, bx, bz, period, r, ang: Double?
    public let len, rest: Double?
    /// a gate at the foot of a deck stands this much taller, to the deck (the web's gateRise, exported)
    public let rise: Double?
    /// the height a gate or a disc keeps where its travel runs past the edge of its floor (the web's pathFoot, exported)
    public let foot: Double?
    public let phase: Double
    public let look: String?
}
/// a way out of a sorter: a ball slower than `under` leaves here
public struct TubeOut: Sendable, Codable { public let under: Double, b: Vec2, dir: Double }
/// a pipe; with `loop` (its radius) a loop-the-loop that takes `min` m/s to go over; with `outs` a sorter
public struct Tube: Sendable, Codable {
    public let a: Vec2
    public internal(set) var b: Vec2, dir: Double
    public let keep, add: Double, color: String?, loop, min: Double, outs: [TubeOut]
}
/// a launch pad: throws a rolling ball up at `up` m/s, at its own speed and heading unless it has a `v` and a `dir`
public struct Kick: Sendable, Codable { public let x, z, r, up, v: Double, dir: Double? }
/// pulls a rolling ball toward its middle (a > 0) or pushes it away, hardest half way out
public struct Well: Sendable, Codable { public let x, z, r, a: Double }
/// a switch: pressed by a ball rolling over it, for the rest of the hole
public struct HoleKey: Sendable, Codable { public let x, z, r: Double }

public struct HoleData: Sendable, Codable {
    /// 2 once the hole has been rebuilt since it shipped, and so on (courses/editions.json); none is the first
    public let ed: Int?
    public let key: String, par: Int, g, feltMu: Double, open: Bool
    public let tee: Vec2, cup: Vec2, aim0: Double?, crazy: Bool, auto: Bool
    /// the solver's proof: (angle degrees, power 0...1, start time) per putt
    public let sol: [[Double]]
    public let floors: [Poly], walls: [[Vec2]]
    /// per wall segment: the wall's top and the ground's lowest point along it
    public let segTop: [[Double]]
    public let bumps: [Bump], drains: [Drain], ramps: [Ramp], tiers: [Tier], zones: [Zone]
    public let posts: [Post], movers: [Mover], tubes: [Tube]
    public let kicks: [Kick], wells: [Well], keys: [HoleKey], doors: [[Vec2]]
    /// the hole as it stands with switches pressed: one for each set of them (bit k for switch k), from 1 up
    public let variants: [HoleData]
}

public struct Seg: Sendable { public let ax, az, bx, bz: Double }

public final class Hole: Sendable {
    public let data: HoleData
    public let segs: [Seg]
    public let segBox: [(x0: Double, x1: Double, z0: Double, z1: Double)]
    private let variants: [Hole]
    /// the hole as it stands with these switches pressed (bit k for switch k)
    @inline(__always) public func variant(_ keys: Int) -> Hole { keys == 0 || variants.isEmpty ? self : variants[keys - 1] }
    public var key: String { data.key }
    public var par: Int { data.par }
    public var tee: Vec2 { data.tee }
    public var cup: Vec2 { data.cup }

    public init(_ d: HoleData) {
        data = d
        var s: [Seg] = []
        variants = d.variants.map { Hole($0) }
        for w in d.walls + d.doors where w.count > 1 { for i in 0..<(w.count - 1) { s.append(Seg(ax: w[i].x, az: w[i].z, bx: w[i + 1].x, bz: w[i + 1].z)) } }
        segs = s
        let R = Sim.BALL_R + Sim.WALL_HALF + 0.01
        segBox = s.map { (Swift.min($0.ax, $0.bx) - R, Swift.max($0.ax, $0.bx) + R, Swift.min($0.az, $0.bz) - R, Swift.max($0.az, $0.bz) + R) }
        precondition(d.segTop.count == s.count, "\(d.key): segTop does not match the walls")
    }
}
