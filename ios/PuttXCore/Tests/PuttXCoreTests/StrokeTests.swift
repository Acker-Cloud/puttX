// The stroke and the putt log's rounding against the web's own (play.json, from scripts/export-ios.cjs).
import Foundation
import Testing
@testable import PuttXCore

private struct GStroke: Decodable { let power: Double, turn: Double, clean: Bool }
private struct GCase: Decodable { let feel: Int, samples: [[Double]], stroke: GStroke? }
private struct GFixed: Decodable {
    let x: Double, f: Int, want: Double
    init(from d: Decoder) throws {
        var c = try d.unkeyedContainer(); x = try c.decode(Double.self); f = try c.decode(Int.self)
        want = (try? c.decode(Double.self)) ?? -0.0   // "-0": JSON has no negative zero
    }
}
private struct GPlay: Decodable { let feels: [Feel], strokes: [GCase], fixed: [GFixed] }

private let play: GPlay = {
    let url = Bundle.module.url(forResource: "play", withExtension: "json")!
    return try! JSONDecoder().decode(GPlay.self, from: Data(contentsOf: url))
}()

@Suite struct Strokes {
    @Test func strokesMatchTheWeb() {
        var bad: [String] = []
        for (i, c) in play.strokes.enumerated() {
            let s = Stroke.from(c.samples.map { PadSample(t: $0[0], x: $0[1], y: $0[2]) }, feel: play.feels[c.feel])
            switch (s, c.stroke) {
            case (nil, nil): continue
            case let (s?, g?):
                // log2 and atan2 may differ from V8 in the last bit; the putt log rounds far coarser than that
                if s.clean != g.clean || abs(s.power - g.power) > 1e-12 || abs(s.turn - g.turn) > 1e-9 { bad.append("\(i): \(s.power) \(s.turn) \(s.clean) != \(g.power) \(g.turn) \(g.clean)") }
            default: bad.append("\(i): contact \(s != nil) != \(c.stroke != nil)")
            }
        }
        let same = bad.isEmpty
        #expect(same, Comment(rawValue: "\(bad.count) strokes differ:\n" + bad.prefix(10).joined(separator: "\n")))
    }

    @Test func toFixedMatchesJS() {
        let bad = play.fixed.filter { jsFixed($0.x, $0.f).bitPattern != $0.want.bitPattern }.map { "\($0.x) \($0.f): \(jsFixed($0.x, $0.f)) != \($0.want)" }
        let same = bad.isEmpty
        #expect(same, Comment(rawValue: bad.prefix(10).joined(separator: "\n")))
    }

    @Test func letGoBeforeContactIsNoStroke() {
        let pull = (0...10).map { PadSample(t: Double($0) / 120, x: 60, y: 120 + Double($0) * 10) }
        #expect(Stroke.from(pull) == nil)
    }

    /// castle stairs (tests/mech-holes.cjs m-6): a ball that stops under a deck's face comes out from it, and the camera climbs until it sees the ball
    @Test func aBallUnderAStep() {
        let h = GMech.hole("m-6"), x = -0.6, z = 4.6 - Sim.BALL_R - 0.004, at = h.restSpot(x, z)
        #expect(at.x == x && z - at.z > 0.11, "\(at)")
        let y = h.groundH(at.x, at.z), want = h.clearOf(back: 1.1, high: 1.2, x: at.x, y: y, z: at.z, ux: 0, uz: -1), flat = h.clearOf(back: 1.1, high: 1.2, x: 0, y: 0, z: 1.2, ux: 0, uz: 1)
        #expect(flat.back == 1.1 && flat.high == 1.2)
        // the line from the camera to the ball clears the deck's edge
        let far = z + Sim.BALL_R + 0.004 - at.z, over = y + Sim.BALL_R * 1.2 + (want.high - Sim.BALL_R * 1.2) / want.back * far
        #expect(over >= h.groundH(at.x, 4.62), "\(want)")
        #expect(abs(hypot(want.back, want.high) - hypot(1.1, 1.2)) < Sim.BALL_R * 1.3)
    }
}
