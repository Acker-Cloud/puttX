// What happens round the putts, as plain sums the tests can hold: how many steps of the physics a frame is worth (a slow
// ball can be hurried along), the putt that went in played again and again behind the result, how each kind of finish is
// paced, how far up the ten worlds a player is, and what they are nearest to earning.
import Foundation

// MARK: the clock
/// frames into steps. The physics is always the same steps in the same order; this only says how many of them a frame is
/// worth, so a putt ends where it ends whatever the frame rate, in slow motion and hurried alike
public struct Pacer: Sendable {
    /// how much faster a hurried ball goes
    public static let hurry = 3.0
    /// the most steps in one frame: a long hitch never fast-forwards a putt
    public static let most = 64
    /// time not yet stepped, less than a step once a frame is done
    public private(set) var left = 0.0
    private var slow = 1.0, steps = 0
    public init() {}
    /// a frame `dt` long begins. `near`: a slow ball closing on the cup plays in slow motion. `fast`: hurried, which wins
    public mutating func frame(_ dt: Double, near: Bool, fast: Bool = false) {
        slow += ((near && !fast ? 0.7 : 1) - slow) * min(1, dt * 8)
        left += dt * (fast ? Pacer.hurry : slow); steps = 0
    }
    /// whether there is another step to take in this frame
    public mutating func next() -> Bool {
        guard left >= Sim.SIM_DT, steps < Pacer.most else { return false }
        left -= Sim.SIM_DT; steps += 1
        return true
    }
}

/// a ball slow enough that waiting for it is a wait. Once hurried it stays hurried a little faster than that, so a ball on a
/// slope does not stutter between the two
public enum Hurry {
    public static let under = 1.1, over = 1.6
    public static func may(_ b: Ball, already: Bool) -> Bool { b.tube == nil && hypot(b.vx, b.vz) < (already ? over : under) }
}

// MARK: the ball on its way
/// a putt as it is drawn, every sixtieth of a second: round a loop the ball is there to be seen, down a pipe it is not
struct Trail: Sendable {
    /// x, y, z, and 1 down a pipe or 2 round a loop
    private(set) var path: [SIMD4<Double>], speed: [SIMD2<Double>], keys: [Int]
    /// the launch pads that threw it, and when
    private(set) var pads: [(t: Double, x: Double, z: Double)] = []
    private var steps = 0, heard = 0
    init(_ r: PuttRun, _ h: Hole) { path = [Trail.at(r.ball, h)]; speed = [Trail.speed(r.ball)]; keys = [r.ball.keys] }
    mutating func step(_ r: PuttRun, _ h: Hole) {
        steps += 1
        while heard < r.ball.hits.count { if r.ball.hits[heard].kind == .kick { pads.append((r.t, r.ball.x, r.ball.z)) }; heard += 1 }
        if steps % 4 == 0 { path.append(Trail.at(r.ball, h)); speed.append(Trail.speed(r.ball)); keys.append(r.ball.keys) }
    }
    mutating func end(_ r: PuttRun) { path.append(SIMD4(r.ball.x, r.ball.y, r.ball.z, 0)); speed.append(.zero); keys.append(r.ball.keys) }
    private static func at(_ b: Ball, _ h: Hole) -> SIMD4<Double> {
        if let q = h.variant(b.keys).loopSpot(b) { return SIMD4(q.x, q.y, q.z, 2) }
        return SIMD4(b.x, b.y, b.z, b.tube == nil ? 0 : 1)
    }
    private static func speed(_ b: Ball) -> SIMD2<Double> {
        guard let t = b.tube, t.def.loop != 0 else { return SIMD2(b.vx, b.vz) }
        let a = t.def.dir * .pi / 180
        return SIMD2(sin(a), cos(a)) * t.v
    }
    /// `f` sixtieths in. The last piece is shorter than the others, and out of a pipe the ball does not slide across the green
    func spot(_ f: Double, over: Bool) -> (at: SIMD4<Double>, k: Int) {
        let last = path.count - 1, k = min(last, Int(f)), a = path[k], b = path[min(last, k + 1)]
        var q = hypot(b.x - a.x, b.z - a.z) > 0.2 ? a : a + (b - a) * (over ? 1 : min(1, f - Double(k)))
        q.w = a.w
        return (q, k)
    }
    /// a pad that threw it between two moments
    func pad(_ a: Double, _ b: Double) -> (x: Double, z: Double)? { pads.first { $0.t > a && $0.t <= b }.map { ($0.x, $0.z) } }
}

// MARK: the putt again
/// the putt that went in, over and over: the hole runs backwards to the moment it was struck, the ball out of the cup and
/// back along its line, and then it is played as it was. The movers' own time goes with it and never jumps
public struct PuttReplay: Sendable {
    public struct Now: Sendable {
        /// the hole's time, for the movers
        public let time: Double
        public let ball: SIMD3<Double>, v: SIMD2<Double>
        /// how far down the cup it is, 0 to 1
        public let down: Double
        public let hidden: Bool
        /// the switches pressed by then
        public let keys: Int
        /// the way it is going: back to the start, or played
        public let back: Bool
    }
    public static let rewind = 1.15, drop = 0.22, wait = 2.4
    public let start: Double, end: Double
    /// a long putt is over in three and a half seconds
    public let rate: Double
    private let trail: Trail, begin: Double

    /// `begin`: the hole's time now. nil when the putt does not go in
    public init?(_ h: Hole, from: Vec2, angle: Double, power: Double, t0: Double, begin: Double, keys: Int = 0) {
        var run = PuttRun(h, from: from, angle: angle, power: power, t0: t0, keys: keys), trail = Trail(run, h)
        while run.result == nil { run.step(); trail.step(run, h) }
        guard let r = run.result, r.end == .sunk else { return nil }
        trail.end(run)
        self.trail = trail; self.begin = max(begin, r.t)
        start = t0; end = r.t; rate = max(1, (r.t - t0) / 3.5)
    }
    private var play: Double { (end - start) / rate + PuttReplay.drop }
    /// one time round
    public var lap: Double { PuttReplay.rewind + play + PuttReplay.wait }

    /// the launch pad that threw it between two of the hole's times
    public func pad(_ a: Double, _ b: Double) -> (x: Double, z: Double)? { trail.pad(a, b) }
    /// `s` seconds after it was asked for
    public func at(_ s: Double) -> Now {
        let n = (max(0, s) / lap).rounded(.down), x = max(0, s) - n * lap, tail = PuttReplay.drop * rate
        if x < PuttReplay.rewind {
            let u = x / PuttReplay.rewind, k = u * u * (3 - 2 * u), from = n == 0 ? begin : end + tail + PuttReplay.wait
            return now(from + (start - from) * k, back: true)
        }
        if x < PuttReplay.rewind + play { return now(start + (x - PuttReplay.rewind) * rate, back: false) }
        return now(end + tail + x - PuttReplay.rewind - play, back: false)
    }
    private func now(_ t: Double, back: Bool) -> Now {
        let (q, k) = trail.spot(max(0, min(t, end) - start) * 60, over: t >= end), v = trail.speed[k]
        return Now(time: t, ball: SIMD3(q.x, q.y, q.z), v: t >= end || t < start ? .zero : back ? -v : v, down: min(1, max(0, (t - end) / (PuttReplay.drop * rate))), hidden: q.w == 1, keys: trail.keys[k], back: back)
    }
}

// MARK: how a hole ends
/// what a score is worth making a fuss of
public enum Finish: String, Sendable, CaseIterable {
    case ace, eagle, birdie, par, bogey, double
    public init(score: Int, par: Int) {
        let d = score - par
        self = score == 1 ? .ace : d <= -2 ? .eagle : d == -1 ? .birdie : d == 0 ? .par : d == 1 ? .bogey : .double
    }
    /// seconds from the result to each thing: the camera's way round to the flag, the number hitting the ground, what it
    /// makes against par, the first star and the wait between two, the coins and how long they count
    public struct Beats: Sendable { public let camera, land, chip, star, step, coins, count: Double
        /// everything has happened
        public func over(stars: Int, paid: Bool) -> Double { max(chip, star + step * Double(max(0, stars - 1)), paid ? coins + count : 0) + 0.3 }
    }
    public var beats: Beats {
        switch self {
        // the longer it is to be enjoyed, the longer the camera takes over it
        case .ace: Beats(camera: 1.9, land: 1.25, chip: 1.6, star: 1.95, step: 0.24, coins: 2.6, count: 0.9)
        case .eagle: Beats(camera: 1.6, land: 1.0, chip: 1.3, star: 1.6, step: 0.2, coins: 2.1, count: 0.7)
        case .birdie: Beats(camera: 1.3, land: 0.8, chip: 1.05, star: 1.3, step: 0.17, coins: 1.7, count: 0.5)
        case .par: Beats(camera: 1.15, land: 0.7, chip: 0.9, star: 1.1, step: 0.15, coins: 1.45, count: 0.4)
        case .bogey: Beats(camera: 1.15, land: 0.8, chip: 1.05, star: 1.2, step: 0.15, coins: 1.55, count: 0.4)
        case .double: Beats(camera: 1.3, land: 1.05, chip: 1.4, star: 1.52, step: 0.15, coins: 1.86, count: 0.4)
        }
    }
    /// how high the number falls from, in units, how much it shakes the ground, and how many characters come
    public var fall: Double { switch self { case .ace: 2.2; case .eagle: 1.9; case .birdie: 1.5; case .par: 1.1; case .bogey: 0.8; case .double: 1.7 } }
    public var shake: Double { switch self { case .ace: 1; case .eagle: 0.8; case .birdie: 0.5; case .par: 0.3; case .bogey: 0.25; case .double: 0.9 } }
    public var crowd: Int { switch self { case .ace, .eagle: 3; default: 1 } }
    /// bursts of confetti over the flag, seconds after the number lands
    public var bursts: [Double] { switch self { case .ace: [0, 0.55, 1.1, 1.65, 2.4]; case .eagle: [0, 0.6, 1.3]; case .birdie: [0]; default: [] } }
}

// MARK: the climb
/// how far up the ten worlds a player has come
public struct Ascent: Sendable, Equatable {
    /// how much of each world's holes is done, 0 to 1, in the worlds' order
    public let done: [Double]
    /// the world they are on
    public let at: Int
    public init(_ p: PlayerProgress, world: Int, catalog c: Catalog) {
        let order = c.worldOrder.filter { w in c.courses(ofWorld: w).contains { !c.isExtra($0) } }
        done = order.map { w in
            let all = c.courses(ofWorld: w).flatMap { c.holes(course: $0) }
            return all.isEmpty ? 0 : Double(all.count { p.holes[$0.key] != nil }) / Double(all.count)
        }
        at = order.firstIndex(of: world) ?? 0
    }
}

/// the one thing in the shop a player is nearest to: the next they cannot pay for yet, or the best of what they can when
/// there is nothing dearer left
public struct NearestPrize: Sendable, Equatable {
    public let id: String, putter: Bool, have: Int, price: Int
    public var share: Double { price > 0 ? min(1, Double(have) / Double(price)) : 1 }
    public var ready: Bool { have >= price }
    public static func of(_ p: PlayerProgress, shop: Shop) -> NearestPrize? {
        let left = (shop.putters.map { ($0.id, true, $0.price) } + shop.balls.map { ($0.id, false, $0.price) }).filter { $0.2 > 0 && !p.owned.contains($0.0) }
        let next = left.filter { $0.2 > p.coins }.min { $0.2 < $1.2 } ?? left.max { $0.2 < $1.2 }
        return next.map { NearestPrize(id: $0.0, putter: $0.1, have: p.coins, price: $0.2) }
    }
}
