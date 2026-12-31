import CoreGraphics
import Testing
@testable import PuttXCore

/// how one screen turns into the next: the thing they share is in one place in both, all the way
@Suite struct PassageTests {
    private let mid = CGPoint(x: 400, y: 180)
    /// where a point of a screen lies, `t` of the way from as it is to `m`
    private func at(_ x: CGPoint, _ m: Passage.Move, _ t: CGFloat) -> CGPoint {
        let s = 1 + (m.scale - 1) * t
        return CGPoint(x: mid.x + (x.x - mid.x) * s + m.offset.width * t, y: mid.y + (x.y - mid.y) * s + m.offset.height * t)
    }
    @Test func sharedThingStaysTogether() {
        let a = Passage.Spot(CGPoint(x: 330, y: 210), 370), b = Passage.Spot(CGPoint(x: 140, y: 240), 230), p = Passage(from: a, to: b), out = p.leaving(about: mid), new = p.arriving(about: mid)
        for t in stride(from: CGFloat(0), through: 1, by: 0.125) {
            let was = at(a.mid, out, t), now = at(b.mid, new, 1 - t)
            #expect(abs(was.x - now.x) < 1e-6 && abs(was.y - now.y) < 1e-6, "\(t)")
            // and as wide
            #expect(abs(a.width * (1 + (out.scale - 1) * t) - b.width * (1 + (new.scale - 1) * (1 - t))) < 1e-6, "\(t)")
        }
        let end = at(a.mid, out, 1)
        #expect(abs(end.x - b.mid.x) < 1e-6 && abs(end.y - b.mid.y) < 1e-6)
    }
    @Test func theWayBackIsTheSameWay() {
        let a = Passage.Spot(CGPoint(x: 330, y: 210), 370), b = Passage.Spot(CGPoint(x: 140, y: 240), 230)
        let there = Passage(from: a, to: b), back = Passage(from: b, to: a)
        #expect(there.leaving(about: mid) == back.arriving(about: mid) && there.arriving(about: mid) == back.leaving(about: mid))
    }
    /// a small thing does not blow its screen up beyond reading
    @Test func neverFurtherThanItsMost() {
        let p = Passage(from: .init(CGPoint(x: 100, y: 100), 40), to: .init(mid, 800), most: 2.4)
        #expect(p.leaving(about: mid).scale == 2.4 && abs(p.arriving(about: mid).scale - 1 / 2.4) < 1e-9)
    }
}
