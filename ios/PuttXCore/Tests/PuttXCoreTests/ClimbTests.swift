import CoreGraphics
import Foundation
import Testing
@testable import PuttXCore

/// the way up through the ten worlds
@Suite struct ClimbTests {
    @Test func theWorldsGetHarderTheWayTheyWereAskedTo() {
        let steep = (1...10).map(Climb.steep)
        // one to three easy, then noticeably harder, six to eight hard, nine harder, ten past the end of the scale
        #expect(steep.prefix(3).allSatisfy { $0 <= 2 } && steep[2] < steep[4] && steep[4] < steep[5])
        #expect(Set(steep[5...7]).count == 1 && steep[8] > steep[7] && steep[9] == Climb.marks + 1)
        #expect(zip(steep, steep.dropFirst()).allSatisfy { $0 <= $1 })
        // the later courses of a world are never easier than its first, and nothing but world ten leaves the scale
        for w in 1...10 { for k in 0..<3 { let s = Climb.steep(w, course: k); #expect(s >= Climb.steep(w) && (w == 10 || s <= Climb.marks), "\(w) \(k)") } }
    }
    @Test func everyStepIsUpAndNoneIsSmallerThanTheLast() {
        let rise = (1..<10).map { Climb.height($0 + 1) - Climb.height($0) }
        #expect(Climb.height(1) == 0 && rise.allSatisfy { $0 > 0 } && zip(rise, rise.dropFirst()).allSatisfy { $0 <= $1 })
        #expect(rise.last! > rise.first! * 1.8)
    }
    /// the lens goes up with the swipe: at a world it stands level with it, and between two it never turns back
    @Test func theLensFollowsTheGround() {
        for w in 1...10 { #expect(abs(Climb.lens(Double(w)) - Climb.height(w)) < 1e-9) }
        var last = -1.0
        for i in 0...900 { let h = Climb.lens(1 + Double(i) / 100); #expect(h >= last - 1e-9); last = h }
        // held past either end it stays at that end
        #expect(Climb.lens(0.4) == 0 && Climb.lens(10.7) == Climb.height(10))
    }
    @Test func aScreenIsClearestAtItsOwnWorld() {
        #expect(Climb.light(3, at: 3) == 1 && Climb.light(3, at: 4) == 0 && Climb.light(3, at: 2) == 0)
        for i in 0...90 { let p = 1 + Double(i) / 10; #expect((1...10).reduce(0) { $0 + Climb.light($1, at: p) } > 0.99, "\(p)") }
    }
    /// how far it is to a closed world: the holes left in the one before it
    @Test func holesToGo() {
        let c = Catalog.shared; var p = PlayerProgress(catalog: c)
        #expect(Climb.toGo(1, p, c) == 0 && Climb.toGo(2, p, c) == c.courses(ofWorld: 1).reduce(0) { $0 + c.holes(course: $1).count })
        let all = Climb.toGo(2, p, c)
        for h in c.holes(course: 1).prefix(5) { p.record(h.key, score: h.par, par: h.par, catalog: c) }
        #expect(Climb.toGo(2, p, c) == all - 5)
    }
    /// the arc from one flag to the next tee starts and ends there, and goes over the top of both
    @Test func thePathGoesFromFlagToTee() {
        let a = CGPoint(x: 10, y: 200), b = CGPoint(x: 210, y: 120), dots = Climb.path(from: a, to: b, gap: 12)
        #expect(dots.count > 12)
        #expect(abs(dots[0].x - a.x) < 12 && abs(dots.last!.x - b.x) < 12 && dots.map(\.y).min()! < min(a.y, b.y) - 20)
        for (p, q) in zip(dots, dots.dropFirst()) { #expect(abs(hypot(q.x - p.x, q.y - p.y) - 12) < 2.5) }
    }
}
