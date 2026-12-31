// The first minute, taught without a word: which lesson a player needs now, when it is learned, and how the ghost hand
// moves. Pure, so every rule is tested; ios/PuttX/Scenes/Coach.swift draws it.

public enum Lesson: String, CaseIterable, Sendable {
    /// pull back and push through; turn the course; how far a pull rolls; read a slope; wait for the gap
    case swing, aim, pace, slope, time
}

/// what a player has learned, and what to show next on this hole. A lesson is due only while the ball waits, after a pause
/// that somebody who knows already does not leave, and a hole shows each at most three times: a player who will not be
/// shown is left in peace
public struct Lessons: Sendable {
    /// a profile with this many holes behind it knows the game, whatever is noted
    public static let enough = 12, offers = 3
    /// near enough to the cup to say the pace was right, metres
    public static let near = 0.9
    public private(set) var known: Set<Lesson>
    private var shown: [Lesson: Int] = [:], paced = 0, waited = 0

    public init(taught: [String], holes: Int) {
        known = holes >= Lessons.enough ? Set(Lesson.allCases) : Set(taught.compactMap(Lesson.init))
    }
    public var done: Bool { known.count == Lesson.allCases.count }

    /// the ball at rest: how many strokes this hole has had, whether the green tilts on the way, whether something moves across it
    public struct Rest: Sendable {
        public var strokes: Int, first: Bool, tilts: Bool, moving: Bool
        /// first: the profile's first hole
        public init(strokes: Int, first: Bool, tilts: Bool, moving: Bool) { self.strokes = strokes; self.first = first; self.tilts = tilts; self.moving = moving }
    }
    /// how long the ball waits before a lesson shows, seconds: the stroke soon, since without it there is no game
    public static func pause(_ l: Lesson) -> Double { l == .swing ? 1 : 1.8 }
    /// the lesson for this rest, if the player leaves the time for one
    public func due(_ r: Rest) -> Lesson? {
        func wanted(_ l: Lesson) -> Bool {
            if known.contains(l) || shown[l, default: 0] >= Lessons.offers { return false }
            switch l {
            case .swing: return true
            case .time: return r.moving
            // the first putt of all is only for the stroke
            case .aim, .pace: return !(r.first && r.strokes == 0)
            case .slope: return r.tilts
            }
        }
        // without a stroke nothing else can be shown
        if wanted(.swing) { return .swing }
        guard known.contains(.swing) else { return nil }
        return [Lesson.time, .aim, .pace, .slope].first(where: wanted)
    }
    /// it was shown at this rest
    public mutating func offered(_ l: Lesson) { shown[l, default: 0] += 1 }
    /// whether the mark shows how far a pull rolls
    public var marks: Bool { known.contains(.swing) && !known.contains(.pace) }

    // each says what it taught, once
    private mutating func learn(_ l: Lesson, _ yes: Bool = true) -> [Lesson] { yes && known.insert(l).inserted ? [l] : [] }
    /// the aim turned by hand, degrees
    public mutating func turned(_ degrees: Double) -> [Lesson] { learn(.aim, abs(degrees) >= 0.5) }
    public mutating func read() -> [Lesson] { learn(.slope) }
    public mutating func struck() -> [Lesson] { learn(.swing) }
    /// a putt ended `left` metres from the cup. marked: the mark was up for it. gap: something moved across the way, and
    /// whether the ball got by. Right the first time, or after three tries either way
    public mutating func ended(left: Double, marked: Bool, gap: Bool?) -> [Lesson] {
        var new: [Lesson] = []
        if marked { paced += 1; new += learn(.pace, left <= Lessons.near || paced >= 3) }
        if let gap { waited += 1; new += learn(.time, gap || waited >= 3) }
        return new
    }
}

extension PlayerProgress {
    public var lessons: Lessons { Lessons(taught: taught, holes: holes.count) }
    /// noted for good; false if it was already
    public mutating func learn(_ l: Lesson) -> Bool {
        if taught.contains(l.rawValue) { return false }
        taught.append(l.rawValue); taught.sort()
        return true
    }
}

// MARK: what the course says
extension Hole {
    /// where a true putt from here at this power stops, or the cup
    public func rest(from p: Vec2, angle: Double, power: Double, t0: Double, keys: Int = 0) -> (at: Vec2, holed: Bool) {
        let r = simulatePutt(from: p, angle: angle, power: power, t0: t0, keys: keys)
        return r.end == .sunk ? (cup, true) : (Vec2(r.x, r.z), false)
    }
    /// whether the green tilts enough to turn a ball, anywhere on the straight way to the cup; not the cup's own dish, which
    /// every hole has
    public func tilts(from p: Vec2) -> Bool {
        let dx = cup.x - p.x, dz = cup.z - p.z, far = hyp(dx, dz), n = max(1, Int(far / 0.1))
        return (1..<n).contains { i in
            let k = Double(i) / Double(n), x = p.x + dx * k, z = p.z + dz * k
            guard onFloor(x, z), hyp(x - cup.x, z - cup.z) > Sim.DISH_R else { return false }
            let g = groundGrad(x, z)
            return hyp(g.0, g.1) > 0.03
        }
    }
    /// the pull whose putt along this aim ends nearest the cup, and where
    public func pace(from p: Vec2, angle: Double, t0: Double, keys: Int = 0) -> (power: Double, at: Vec2) {
        var best = (power: 0.5, at: p), left = Double.infinity
        for i in 4...20 {
            let w = Double(i) / 20, r = rest(from: p, angle: angle, power: w, t0: t0, keys: keys), d = r.holed ? 0 : hyp(r.at.x - cup.x, r.at.z - cup.z)
            if d < left - 0.02 { left = d; best = (w, r.at) }
        }
        return best
    }
    private func getsBy(from p: Vec2, angle: Double, power: Double, t0: Double, keys: Int) -> Bool {
        !simulatePutt(from: p, angle: angle, power: power, t0: t0, keys: keys).hits.contains { $0.kind == .mover }
    }
    /// the next moment, `after` or later, when the way opens: a putt along this aim is stopped just before and gets by
    /// from then on for a while. nil when nothing that moves is in the way of it, or never lets it by
    public func opening(from p: Vec2, angle: Double, after: Double, keys: Int = 0, powers: [Double] = [0.8, 1, 0.6]) -> (at: Double, power: Double)? {
        if data.movers.isEmpty { return nil }
        let step = 0.06
        for w in powers {
            var shut = false, open = 0
            for i in 0..<150 {
                let t = after + Double(i) * step
                if !getsBy(from: p, angle: angle, power: w, t0: t, keys: keys) { shut = true; open = 0; continue }
                if !shut { continue }
                open += 1
                // three in a row, and the middle one: a gap a person can hit
                if open == 3 { return (t - step, w) }
            }
        }
        return nil
    }
}

// MARK: the ghost hand
/// One pull and push of the ghost hand on the pad, timed from the moment the putter meets the ball: down on the ball, back
/// to `depth`, held for a moment, through the ball and off
public struct Pull: Sendable {
    /// how far back, 0...1 of a full swing
    public let depth: Double
    public static let land = 0.35, hold = 0.3, push = 0.2, off = 0.35
    /// how far through the ball it goes, stage px
    public static let through = 56.0
    /// how long it takes back, and how much longer it is held there for a gap to open, seconds
    public let back, wait: Double
    public init(depth: Double, back: Double = 0.95, wait: Double = 0) { self.depth = depth; self.back = back; self.wait = wait }
    /// from the touch to the ball
    public var lead: Double { back + Pull.hold + Pull.push + wait }
    /// and from its first showing
    public var before: Double { Pull.land + lead }

    /// y: stage px back from where it touched (less than nothing: through the ball). press: 0 lifted, 1 down. fade: how much it shows
    public struct Pose: Sendable, Equatable { public let y, press, fade: Double }
    public func pose(_ t: Double) -> Pose {
        let D = depth * Swing.FULL
        func ease(_ k: Double) -> Double { let u = clamp(k, 0, 1); return u * u * (3 - 2 * u) }
        let touch = -lead
        if t < touch { let k = ease((t - touch + Pull.land) / Pull.land); return Pose(y: 0, press: k * k, fade: k) }
        if t < -Pull.push { return Pose(y: D * ease((t - touch) / back), press: 1, fade: 1) }
        // through at a steady pace, as a good stroke goes
        let y = -t / Pull.push * D
        if y > -Pull.through { return Pose(y: y, press: 1, fade: 1) }
        let past = -Pull.through / D * -Pull.push, k = ease((t - past) / Pull.off)
        return Pose(y: -Pull.through, press: 1 - k, fade: 1 - k)
    }
    /// how much of a full swing the pull has reached, once it is one: it stays there as the putter comes through
    public func reach(_ t: Double) -> Double? {
        if t >= -Pull.push { return depth }
        let y = pose(t).y
        return y >= Swing.DEAD ? y / Swing.FULL : nil
    }
    /// the same in three still pictures, for Reduce Motion: on the ball, back, through
    public func still(_ t: Double) -> Pose {
        if t < -lead + 0.1 { return Pose(y: 0, press: 1, fade: 1) }
        if t < 0 { return Pose(y: depth * Swing.FULL, press: 1, fade: 1) }
        return Pose(y: -Pull.through, press: 0, fade: t < Pull.off + 0.4 ? 1 : 0)
    }
}

/// The ghost hand turning the course: a drag one way, the other, and back to where it began, so the aim is as it was
public enum Sweep {
    public static let wide = 72.0, length = 3.3
    /// x: stage px from where it touched
    public static func pose(_ t: Double) -> (x: Double, press: Double, fade: Double) {
        func ease(_ a: Double, _ b: Double) -> Double { let u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u) }
        let k = ease(0, 0.35) - ease(length - 0.35, length)
        return (wide * (ease(0.45, 1.05) - 2 * ease(1.15, 2.05) + ease(2.15, 2.75)), k, k)
    }
}

// MARK: what went wrong
/// The one thing about a stroke that spoiled its putt, if it was the stroke
public struct Slip: Sendable, Equatable {
    public enum Kind: Sendable { case left, right, soft, hard }
    public let kind: Kind
    /// degrees off the aim (more is left, as the aim), and the power it had for the power it was pulled for
    public let turn: Double, got, pulled: Double

    /// what is worth saying: 2.5 degrees is a hand's width at two metres, an eighth of the power a stride. The bigger of the two
    public static func of(_ s: Stroke) -> Slip? {
        let side = abs(s.turn) / 2.5, lost = (s.power - s.base) / max(0.05, s.base), pace = abs(lost) / 0.12
        if max(side, pace) < 1 { return nil }
        let kind: Kind = side >= pace ? (s.turn > 0 ? .left : .right) : lost < 0 ? .soft : .hard
        return Slip(kind: kind, turn: s.turn, got: s.power, pulled: s.base)
    }
    /// the same, only when it was the stroke that did it: a true one with this pull and aim would have ended much nearer
    public static func of(_ s: Stroke, on h: Hole, from p: Vec2, aim: Double, t0: Double, keys: Int = 0, left: Double) -> Slip? {
        guard left > Lessons.near, let slip = Slip.of(s) else { return nil }
        let r = h.rest(from: p, angle: aim, power: s.base, t0: t0, keys: keys), was = r.holed ? 0 : hyp(r.at.x - h.cup.x, r.at.z - h.cup.z)
        return was < left - 0.4 ? slip : nil
    }
}
