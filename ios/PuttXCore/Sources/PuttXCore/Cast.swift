// The cast (src/cast.js; docs/design/glass/spec.md): every world has numbers cut from its own stuff and a character who
// minds how you did. Here is what each picture measures and how the characters move, as plain sums of time; the app
// lays the pictures as layers (UI/CastStage.swift). Heights are for a number 206 high, the design's own.
import Foundation

public enum CastMood: String, CaseIterable, Sendable { case idle, blink, wave, yay, hop, aww }

/// Resources/Cast/cast.json, written by scripts/export-cast.cjs: px to one unit, how far the ground is above a picture's
/// foot, and each picture's middle and width
public struct CastInfo: Sendable {
    public struct Picture: Sendable { public let middle: Double, width: Double
        /// how wide the number itself stands, in units
        public let wide: Double
    }
    private struct Raw: Decodable { let unit, foot, height: Double, buddy: [Double], numbers: [String: [[Double]]] }
    public let unit: Double, foot: Double, height: Double, buddy: Picture
    private let numbers: [Int: [Picture]]
    public init(_ data: Data) throws {
        let r = try JSONDecoder().decode(Raw.self, from: data)
        unit = r.unit; foot = r.foot; height = r.height; buddy = Picture(middle: r.buddy[0], width: r.buddy[1], wide: 1)
        numbers = Dictionary(uniqueKeysWithValues: r.numbers.compactMap { k, v in Int(k).map { ($0, v.map { Picture(middle: $0[0], width: $0[1], wide: $0[2] / r.unit) }) } })
    }
    /// 1 to 18
    public func number(_ w: Int, _ n: Int) -> Picture? { numbers[w].flatMap { $0.indices.contains(n - 1) ? $0[n - 1] : nil } }

    /// whose cast a course uses: its world's, or an extra's own
    public static func cast(of course: Int, _ c: Catalog) -> Int { c.isExtra(course) ? course : c.world(of: course) }
    public static func number(_ w: Int, _ n: Int) -> String { "n\(w)-\(n)" }
    public static func buddy(_ w: Int, _ m: CastMood) -> String { "b\(w)-\(m.rawValue)" }
    public static func shadow(_ w: Int, _ m: CastMood) -> String { "s\(w)-" + (m == .aww ? "aww" : m == .yay || m == .hop ? "yay" : "idle") }
}

/// how a picture is held at one moment. It grows and leans from the point it stands on
public struct CastPose: Sendable {
    public var mood = CastMood.idle
    /// its size, 0 before it arrives, and how it is stretched
    public var s = 1.0, sx = 1.0, sy = 1.0
    /// over the ground, and leaning, degrees
    public var up = 0.0, rot = 0.0
    public init(mood: CastMood = .idle, s: Double = 1, sx: Double = 1, sy: Double = 1, up: Double = 0, rot: Double = 0) { self.mood = mood; self.s = s; self.sx = sx; self.sy = sy; self.up = up; self.rot = rot }
}

public enum CastMotion {
    public static func spring(_ x: Double) -> Double { x <= 0 ? 0 : 1 - exp(-7.5 * x) * cos(13 * x) }
    public static func ease(_ x: Double) -> Double { 1 - pow(1 - min(1, max(0, x)), 3) }
    /// breathing, a blink now and then, three quick waves now and then. `seed` keeps two characters out of step
    public static func idle(_ t: Double, seed: Double = 0) -> CastPose {
        let b = sin((t + seed) * 2.6), c = (t + seed * 1.7).truncatingRemainder(dividingBy: 3.4), w = (t + seed * 2.3).truncatingRemainder(dividingBy: 5.2)
        let wave = [1.7, 2.1, 2.5].contains { w > $0 && w < $0 + 0.2 }
        return CastPose(mood: c > 2.9 && c < 3.03 ? .blink : wave ? .wave : .idle, sx: 1 - 0.008 * b, sy: 1 + 0.014 * b)
    }
    /// one bounce, `p` 0 to 1: crouch, leap, stretch, land and squash
    public static func hop(_ p: Double, _ height: Double) -> CastPose {
        if p < 0.16 { let q = max(0, p / 0.16); return CastPose(mood: .hop, sx: 1 + 0.09 * q, sy: 1 - 0.13 * q) }
        if p < 0.8 { let q = (p - 0.16) / 0.64, e = abs(1 - 2 * q); return CastPose(mood: q < 0.75 ? .yay : .hop, sx: 1 - 0.05 * e, sy: 1 + 0.09 * e, up: height * 4 * q * (1 - q)) }
        let q = ease((p - 0.8) / 0.2)
        return CastPose(mood: .hop, sx: 1.08 - 0.08 * q, sy: 0.88 + 0.12 * q)
    }
    /// a character `up` over the ground throws a smaller, fainter shadow
    public static func shadow(_ up: Double) -> (wide: Double, dark: Double) { let q = 1 - min(0.45, max(0, up) / 120); return (q, q * q) }
    /// how long a hop takes when a character is touched, and how high it goes
    public static let touch = (0.7, 30.0)
}

/// what a picture does, from the moment its screen opens
public enum CastAct: Equatable, Sendable {
    /// a number grows from the ground
    case rise(delay: Double)
    /// a character leaps in, then stands
    case leap(delay: Double, seed: Double)
    /// a character grows into its tile and stands; the one that is yours hops twice, `hops` high
    case stand(delay: Double, seed: Double, hops: Double)
    /// grows into its tile and never moves again: a locked world's
    case statue(delay: Double)
    /// under par: hop after hop, a little lower after three seconds
    case cheer(delay: Double, height: Double, beat: Double)
    /// over par: lands, then sags
    case slump(delay: Double)
    /// a score: falls from `from` units up, hits the ground at `at`, and stands, or is left leaning (degrees)
    case drop(at: Double, from: Double, lean: Double)

    public func pose(_ t: Double) -> CastPose {
        func gone() -> CastPose { CastPose(s: 0) }
        switch self {
        case .rise(let d): return CastPose(s: CastMotion.spring((t - d) * 1.15))
        case .statue(let d): return CastPose(s: CastMotion.spring((t - d) * 1.3))
        case .leap(let d, let seed):
            let q = t - d
            if q <= 0 { return gone() }
            if q < 0.75 { var p = CastMotion.hop(min(0.999, 0.1 + q / 0.75 * 0.9), 30); p.s = CastMotion.ease(q / 0.22); return p }
            return CastMotion.idle(t, seed: seed)
        case .stand(let d, let seed, let hops):
            let q = t - d
            if q <= 0 { return gone() }
            if hops > 0, t > 1.6, t < 3 { return CastMotion.hop(((t - 1.6) / 0.7).truncatingRemainder(dividingBy: 1), hops) }
            var p = CastMotion.idle(t, seed: seed); p.s = CastMotion.spring(q * 1.3); return p
        case .cheer(let d, let height, let beat):
            let q = t - d
            if q <= 0 { return gone() }
            // a hop keeps the height it began with
            var p = CastMotion.hop((q / beat).truncatingRemainder(dividingBy: 1), (q / beat).rounded(.down) * beat < 3 ? height : height * 0.55)
            p.s = CastMotion.ease(q / 0.2); p.rot = 4 * sin(q * 4.6 + d * 9)
            return p
        case .slump(let d):
            let q = t - d
            if q <= 0 { return gone() }
            if q < 0.55 { var p = CastMotion.idle(0); p.s = CastMotion.ease(q / 0.22); return p }
            let z = q - 0.55
            return CastPose(mood: .aww, sy: 1.05 - 0.05 * CastMotion.spring(z * 1.2) + 0.008 * sin(t * 1.8), rot: 2.5 * sin(t * 1.5) * CastMotion.ease(z / 0.6))
        case .drop(let at, let from, let lean):
            // a third of a second in the air, faster and faster
            let q = t - at, air = 0.34
            if q <= -air { return gone() }
            if q < 0 { let u = 1 + q / air; return CastPose(sx: 1 - 0.05 * u, sy: 1 + 0.09 * u, up: from * 206 * (1 - u * u)) }
            // flat as it hits, then up again past itself, and still
            let k = q > 1.2 ? 0 : exp(-7 * q) * cos(17 * q)
            return CastPose(sx: 1 + 0.12 * k, sy: 1 - 0.2 * k, rot: lean * CastMotion.spring(q * 0.8))
        }
    }
    /// under Reduce Motion: there, in its last state
    public var rest: CastPose {
        switch self { case .cheer: CastPose(mood: .yay); case .slump: CastPose(mood: .aww); case .drop(_, _, let lean): CastPose(rot: lean); default: CastPose() }
    }
    /// it has arrived and will not move again
    public func still(_ t: Double) -> Bool { switch self { case .rise(let d), .statue(let d), .drop(let d, _, _): t > d + 1.5; default: false } }
}

/// one piece of the confetti that flies once from both sides of the flag, in points at 956 across: x from the flag, y from
/// the ground it leaves (up is less than 0)
public struct Confetti: Sendable {
    public static let count = 110, length = 5.0
    public let size: (w: Double, h: Double), color: Int
    private let i: Double, r: (Double, Double, Double, Double)
    private static let dice: [Double] = { var r = 7, a: [Double] = []; for _ in 0..<900 { r = r * 16807 % 2147483647; a.append(Double(r) / 2147483647) }; return a }()
    public init(_ n: Int) {
        let d = { (k: Int) in Confetti.dice[k % 900] }
        size = (7 + d(n * 5) * 6, 10 + d(n * 5 + 1) * 7); color = n % 6; i = Double(n); r = (d(n + 400), d(n * 7), d(n * 7 + 1), d(n))
    }
    /// nil before it leaves and once it has come down
    public func at(_ t: Double) -> (x: Double, y: Double, turn: Double, flat: Double)? {
        let q = t - 0.35 - r.0 * 0.5
        guard q > 0, t < Confetti.length else { return nil }
        let side = Int(i) % 2 == 1 ? 1.0 : -1.0, vx = side * (60 + r.1 * 330), vy = -(330 + r.2 * 330)
        let y = vy * (1 - exp(-1.7 * q)) / 1.7 + 55.8 * q * q + 30 * q
        guard y <= 0 else { return nil }
        return (side * 120 + vx * (1 - exp(-1.5 * q)) + 14 * sin(q * 4 + i), y, r.3 * 360 + q * 260 * side, cos(q * 7 + i))
    }
}
