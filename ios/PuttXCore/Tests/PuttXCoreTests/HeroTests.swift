// Home's picture of a hole, live (Hero.swift): on every hole there is, the number and the character stand on level
// ground, clear of everything built or moving, in full view, and the demo putt really goes in.
import XCTest
@testable import PuttXCore

final class HeroTests: XCTestCase {
    private var holes: [Hole] { Catalog.shared.allCourses.flatMap { Catalog.shared.holes(course: $0) } }

    func testTheCastStandsClearOnEveryHole() {
        for h in holes {
            let n = Catalog.number(of: h.key), wide = n > 9 ? 1.05 : 0.6
            let s = HeroShot.find(h, wide: wide)
            XCTAssertGreaterThanOrEqual(s.scale, 0.24, h.key)
            for (who, at, half) in [("number", s.number, wide / 2 * s.scale), ("buddy", s.buddy, 0.36 * s.scale)] {
                let r = Vec2(cos(s.yaw), -sin(s.yaw))
                for u in [-1.0, 0, 1] {
                    let x = at.x + r.x * half * u, z = at.z + r.z * half * u
                    for g in h.segs { let p = closestOnSeg(g.ax, g.az, g.bx, g.bz, x, z); XCTAssertGreaterThan(hypot(x - p.0, z - p.1), Sim.WALL_HALF, "\(h.key) \(who) in a wall") }
                    for p in h.data.posts { XCTAssertGreaterThan(hypot(x - p.x, z - p.z), p.r, "\(h.key) \(who) in a post") }
                    XCTAssertFalse(h.inSweep(x, z, 0), "\(h.key) \(who) where something moves")
                    XCTAssertGreaterThan(hypot(x - h.cup.x, z - h.cup.z), Sim.CUP_R, "\(h.key) \(who) over the cup")
                    // on the turf as it lies, or on the ground beside the course
                    if h.onFloor(x, z) { XCTAssertEqual(h.groundH(x, z), at.y, accuracy: 0.05, "\(h.key) \(who) off the ground") } else { XCTAssertEqual(at.y, -0.03, accuracy: 0.03, "\(h.key) \(who) floats") }
                }
            }
            // left and right of the flag, as the camera sees it, and in the picture
            let a = s.seen(s.number), b = s.seen(s.buddy), cup = s.seen(SIMD3(h.cup.x, h.groundH(h.cup.x, h.cup.z), h.cup.z))
            XCTAssertLessThan(a.x, cup.x - 0.1, h.key); XCTAssertGreaterThan(b.x, cup.x + 0.1, h.key)
            for p in [a, b, cup] { XCTAssertLessThan(abs(p.x), 0.95, h.key); XCTAssertLessThan(abs(p.y), 0.95, h.key) }
        }
    }

    /// the whole flag is in the picture on every hole, over the number, and as large as there is room for
    func testTheFlagIsInThePicture() {
        var small = 0
        for h in holes {
            let s = HeroShot.find(h, wide: Catalog.number(of: h.key) > 9 ? 1.05 : 0.6), k = s.flag
            for v in [s, s.turned(by: 0.08, back: 1.04, high: 1.08), s.turned(by: -0.08, back: 0.96, high: 0.92)] { XCTAssertLessThan(v.seen(s.cup + SIMD3(0, AimView.flag * k, 0)).y, 0.88, h.key) }
            XCTAssertLessThanOrEqual(k, 1, h.key); XCTAssertGreaterThan(AimView.flag * k, s.scale, "\(h.key) lower than its number")
            if k < 1 { small += 1; XCTAssertGreaterThan(s.seen(s.cup + SIMD3(0, AimView.flag * k, 0)).y, 0.75, h.key) }
        }
        print("a smaller flag in the picture of \(small) of \(holes.count)")
    }

    /// drawn aside for a ball that comes by, it is still in the picture, clear of the cup and short of the character
    func testTheFlagStepsAsideInThePicture() {
        for h in holes {
            let s = HeroShot.find(h, wide: Catalog.number(of: h.key) > 9 ? 1.05 : 0.6), r = SIMD3(cos(s.yaw), 0, -sin(s.yaw)), to = s.stick(1), tall = AimView.flag * to.size
            let top = s.seen(s.cup + r * (to.right + sin(to.lean) * tall) + SIMD3(0, to.up + cos(to.lean) * tall, 0))
            XCTAssertLessThan(top.y, 0.88, h.key)
            XCTAssertLessThan(top.x, s.seen(s.buddy + SIMD3(0, s.scale * 0.5, 0)).x, "\(h.key) over the character")
            XCTAssertGreaterThan(to.right, Sim.CUP_R + Sim.BALL_R, "\(h.key) in the cup")
        }
    }

    /// nothing drifts across the number or the character, but on the few holes that leave no other view
    func testNothingMovesInFrontOfTheCast() {
        var hid: [String] = [], moving = 0
        for h in holes where !h.data.movers.isEmpty {
            moving += 1
            let wide = Catalog.number(of: h.key) > 9 ? 1.05 : 0.6, s = HeroShot.find(h, wide: wide), r = Vec2(cos(s.yaw), -sin(s.yaw))
            var covered = 0.0, n = 0.0
            for (at, half) in [(s.number, wide / 2 * s.scale), (s.buddy, 0.36 * s.scale)] { for u in [-0.8, 0, 0.8] { for v in [0.12, 0.5, 0.9] {
                let to = SIMD3(at.x + r.x * half * u, at.y + s.scale * v, at.z + r.z * half * u)
                n += 1
                if (1..<40).contains(where: { let p = s.eye + (to - s.eye) * (Double($0) / 40); return p.y < h.groundH(p.x, p.z) + 0.5 && h.inSweep(p.x, p.z, 0.05) }) { covered += 1 }
            } } }
            if covered / n > 0.15 { hid.append("\(h.key) \(Int(100 * covered / n))%") }
        }
        print("in front of the cast: \(hid.count) of \(moving): \(hid)")
        XCTAssertLessThan(Double(hid.count), Double(moving) * 0.04, "\(hid)")
    }

    /// what the scenery fills is left alone, and seen past
    func testTheSkylineIsKeptClear() {
        let h = Catalog.shared.hole("1-1")!, plain = HeroShot.find(h, wide: 0.6)
        var sky = Skyline(h)
        // a hut right where the number would stand
        sky.fill(SIMD3(plain.number.x - 0.2, 0, plain.number.z - 0.2), SIMD3(plain.number.x + 0.2, 1, plain.number.z + 0.2))
        let s = HeroShot.find(h, wide: 0.6, skyline: sky)
        XCTAssertGreaterThan(max(abs(s.number.x - plain.number.x), abs(s.number.z - plain.number.z)), 0.2)
        XCTAssertFalse(sky.blocked(s.number.x, s.number.z, 0.05, 0.6))
        // and nothing stands between the camera and either of them
        for at in [s.number, s.buddy] { XCTAssertTrue(sky.sees(s.eye, at + SIMD3(0, s.scale * 0.6, 0))) }
    }

    func testTheDemoPuttGoesIn() {
        // started at any moment, movers and all: the line is the solver's, timed again
        // (a few holes ask for a moment that does not come round in time: home shows no putt on those)
        var none: [String] = [], proved = 0
        for h in holes {
            let key = h.key
            // a hole whose own proof does not go in may have nothing to show (everySolSinksWithinPar says so of it), but
            // what is shown goes in
            let proof = sinks(h)
            if proof { proved += 1 }
            guard let d = DemoLine.plan(h, after: 7.3) else { if proof { none.append(key) }; continue }
            XCTAssertGreaterThanOrEqual(d.start, 7.3, key)
            let last = d.ball(at: d.end)
            XCTAssertLessThan(hypot(last.at.x - h.cup.x, last.at.z - h.cup.z), Sim.CUP_R, key)
            XCTAssertEqual(d.ball(at: d.start).at.x, h.tee.x, accuracy: 0.05, key)
            // it rolls: no jump longer than a ball can cover in a sixtieth, outside a tube
            for p in d.putts { for (a, b) in zip(p.path, p.path.dropFirst()) where a.w == 0 && b.w == 0 { XCTAssertLessThan(hypot(a.x - b.x, a.z - b.z), 0.2, key) } }
        }
        XCTAssertLessThan(Double(none.count), Double(proved) * 0.08, "no demo: \(none)")
        XCTAssertGreaterThan(proved, 100)
    }
    private func sinks(_ h: Hole) -> Bool {
        var round = Round(h)
        for s in h.data.sol where !round.done {
            let from = round.at
            var run = PuttRun(h, from: from, angle: s[0], power: s[1], t0: s.count > 2 ? s[2] : 0, keys: round.keys)
            while run.step() == nil {}
            if round.resolvePutt(run.raw!, from: from) == .sunk { return true }
        }
        return false
    }
}
