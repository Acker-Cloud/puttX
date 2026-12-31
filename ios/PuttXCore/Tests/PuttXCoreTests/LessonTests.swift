// The first minute (Lessons.swift): each lesson when it is needed, gone when it is learned, never in the way
import Testing
@testable import PuttXCore

@Suite struct FirstMinute {
    private let tee = Lessons.Rest(strokes: 0, first: true, tilts: false, moving: false)
    private func rest(_ strokes: Int = 1, tilts: Bool = false, moving: Bool = false) -> Lessons.Rest { .init(strokes: strokes, first: false, tilts: tilts, moving: moving) }

    @Test func theStrokeComesFirstAndAlone() {
        var l = Lessons(taught: [], holes: 0)
        #expect(l.due(tee) == .swing && !l.marks)
        #expect(l.due(.init(strokes: 0, first: true, tilts: true, moving: true)) == .swing)
        // three times ignored it leaves them alone, and nothing else takes its place
        for _ in 0..<Lessons.offers { l.offered(.swing) }
        #expect(l.due(tee) == nil && l.due(rest()) == nil)
        #expect(l.struck() == [.swing] && l.struck().isEmpty)
        #expect(l.due(tee) == nil, "nothing more on the first tee")
    }
    @Test func thenAimThenPaceThenSlopeAndAGapWhenThereIsOne() {
        var l = Lessons(taught: ["swing"], holes: 1)
        #expect(l.due(rest(tilts: true)) == .aim)
        #expect(l.due(rest(moving: true)) == .time)
        #expect(l.turned(0.25).isEmpty && l.turned(-1) == [.aim] && l.turned(5).isEmpty)
        #expect(l.due(rest(tilts: true)) == .pace && l.marks)
        #expect(l.ended(left: 3, marked: true, gap: nil).isEmpty)
        #expect(l.ended(left: 0.5, marked: true, gap: nil) == [.pace] && !l.marks)
        #expect(l.due(rest()) == nil && l.due(rest(tilts: true)) == .slope)
        #expect(l.read() == [.slope] && l.due(rest(tilts: true)) == nil)
        #expect(l.ended(left: 3, marked: false, gap: false).isEmpty && l.ended(left: 3, marked: false, gap: true) == [.time])
        #expect(l.done)
    }
    @Test func threeTriesAreEnough() {
        var l = Lessons(taught: ["swing", "aim"], holes: 2)
        #expect(l.ended(left: 3, marked: true, gap: false).isEmpty && l.ended(left: 3, marked: true, gap: false).isEmpty)
        #expect(Set(l.ended(left: 3, marked: true, gap: false)) == [.pace, .time])
    }
    @Test func aPlayerWhoKnowsIsLeftAlone() {
        #expect(Lessons(taught: [], holes: 12).done)
        #expect(Lessons(taught: Lesson.allCases.map(\.rawValue), holes: 0).done)
        // turning the aim before the first stroke: that one is known
        var l = Lessons(taught: [], holes: 0)
        #expect(l.turned(3) == [.aim] && l.struck() == [.swing] && l.due(rest()) == .pace)
    }
    @Test func whatIsLearnedIsKeptAndJoins() {
        var a = PlayerProgress(catalog: .shared), b = a
        #expect(a.learn(.swing) && !a.learn(.swing) && b.learn(.aim))
        #expect(Set(a.merged(with: b).taught) == ["swing", "aim"] && a.lessons.known == [.swing])
    }

    /// the mark is for the deepest pull, as the stroke is: it does not come back with the putter
    @Test func theMarkStaysWhereTheDeepestPullPutIt() {
        let p = Pull(depth: 0.85, back: 1.7)
        #expect(p.reach(-p.lead) == nil && p.reach(-p.before) == nil)
        var last = 0.0
        for i in 0...400 { let t = -p.lead + Double(i) * 0.01, r = p.reach(t) ?? 0; #expect(r >= last); last = r }
        #expect(abs(last - 0.85) < 1e-9 && abs(p.reach(-0.01)! - 0.85) < 1e-9 && abs(p.reach(1.5)! - 0.85) < 1e-9)
    }
    @Test func theHandGoesBackAndThroughTheBall() {
        let p = Pull(depth: 0.5)
        #expect(p.pose(-p.before).fade < 1e-9 && p.pose(-p.lead) == .init(y: 0, press: 1, fade: 1))
        #expect(p.pose(-Pull.push - 0.01).y == 120 && abs(p.pose(0).y) < 1e-9)
        var was = p.pose(-Pull.push)
        for i in 1...40 { let now = p.pose(-Pull.push + Double(i) * 0.02); #expect(now.y <= was.y); was = now }
        #expect(was == .init(y: -Pull.through, press: 0, fade: 0))
        // nothing jumps: no more than a finger can do between two frames
        var y = 0.0
        for i in 0..<400 { let q = p.pose(-p.before + Double(i) / 120).y; #expect(abs(q - y) < 12); y = q }
        // held for a gap, it waits at the back
        let w = Pull(depth: 0.5, wait: 2)
        #expect(w.pose(-2).y == 120 && abs(w.before - p.before - 2) < 1e-9)
        #expect(Set([-w.before, -1, 0.1].map { w.still($0).y }) == [0, 120, -Pull.through])
    }
    @Test func theSweepLeavesTheAimWhereItWas() {
        #expect(Sweep.pose(0).x == 0 && Sweep.pose(Sweep.length).x == 0 && Sweep.pose(Sweep.length).fade == 0)
        let xs = (0...330).map { Sweep.pose(Double($0) / 100).x }
        #expect(xs.max()! == Sweep.wide && xs.min()! == -Sweep.wide)
        #expect(zip(xs, xs.dropFirst()).allSatisfy { abs($0 - $1) < 4 })
    }
    /// and what it shows is a real stroke, dead on
    @Test func theHandsStrokeIsClean() {
        for depth in [0.3, 0.5, 0.8, 1] {
            let p = Pull(depth: depth), s = (0..<240).map { i -> PadSample in let t = -p.lead + Double(i) / 120; return PadSample(t: t, x: 60, y: 96 + p.pose(t).y) }
            let got = Stroke.from(s)
            #expect(got?.clean == true && abs((got?.power ?? 0) - depth) < 0.01, "\(depth): \(String(describing: got))")
        }
    }

    private func hole(_ k: String) -> Hole { Catalog.shared.hole(k)! }
    @Test func aHoleTiltsOrDoesNot() {
        #expect(hole("1-3").tilts(from: hole("1-3").tee))
        #expect(!hole("1-14").tilts(from: hole("1-14").tee), "level, but for the dish round its cup")
    }
    @Test func theMarkIsWhereTheBallStops() {
        let h = hole("1-1"), p = h.pace(from: h.tee, angle: 0, t0: 0), r = h.simulatePutt(from: h.tee, angle: 0, power: p.power)
        #expect(r.end == .sunk || (abs(r.x - p.at.x) < 1e-9 && abs(r.z - p.at.z) < 1e-9))
        #expect(h.rest(from: h.tee, angle: 22, power: 1, t0: 0).holed == (h.simulatePutt(from: h.tee, angle: 22, power: 1).end == .sunk))
    }
    @Test func theGapIsRealAndHasToBeWaitedFor() throws {
        // the first hole with something turning across the way
        let h = hole("1-5"), o = try #require(h.opening(from: h.tee, angle: 0, after: 2))
        #expect(o.at > 2)
        func by(_ t: Double) -> Bool { !h.simulatePutt(from: h.tee, angle: 0, power: o.power, t0: t).hits.contains { $0.kind == .mover } }
        #expect(by(o.at) && by(o.at - 0.06) && by(o.at + 0.06) && !by(o.at - 0.13))
        #expect(hole("1-1").opening(from: hole("1-1").tee, angle: 0, after: 0) == nil)
        // straight away from it, nothing is in the way
        #expect(h.opening(from: h.tee, angle: 90, after: 0) == nil)
    }

    private func stroke(_ x: Double, tempo: Double = 1) -> Stroke {
        // pulled 120 back in 1 s, and through the touch at `tempo` of a pendulum's pace, `x` px to the side by the ball
        let n = 24, T = Swing.TEMPO_T / tempo
        let back = (0...60).map { PadSample(t: Double($0) / 60, x: 0, y: 120 * Double($0) / 60) }
        let push = (1...n).map { PadSample(t: 1 + T * 1.2 * Double($0) / Double(n), x: x * 1.2 * Double($0) / Double(n), y: 120 - 144 * Double($0) / Double(n)) }
        return Stroke.from(back + push)!
    }
    @Test func aSlipSaysTheOneThingThatWasWrong() {
        #expect(Slip.of(stroke(0)) == nil)
        #expect(Slip.of(stroke(30))?.kind == .right && Slip.of(stroke(-30))?.kind == .left)
        #expect(Slip.of(stroke(0, tempo: 0.4))?.kind == .soft && Slip.of(stroke(0, tempo: 2.4))?.kind == .hard)
    }
    @Test func aMissThatWasNotTheStrokesIsNotBlamedOnIt() {
        let h = hole("1-9"), wild = stroke(36)
        // the same slip: a true stroke would have ended by the cup, or nowhere near it either
        let p = h.pace(from: h.tee, angle: 0, t0: 0)
        let s = Stroke(length: 0, base: p.power, tempo: 0, tempoMul: 1, off: 1, contactMul: 1, path: 0, power: p.power, turn: wild.turn, clean: false)
        let near = hyp(p.at.x - h.cup.x, p.at.z - h.cup.z)
        #expect(Slip.of(s, on: h, from: h.tee, aim: 0, t0: 0, left: max(1, near) + 1) != nil)
        #expect(Slip.of(s, on: h, from: h.tee, aim: 0, t0: 0, left: 0.5) == nil)
        #expect(Slip.of(s, on: h, from: h.tee, aim: 170, t0: 0, left: 2) == nil)
    }
}
