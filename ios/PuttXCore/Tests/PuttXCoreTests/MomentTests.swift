// What happens round the putts (Moment.swift): hurrying a ball changes nothing but the wait, the replay never jumps, every
// kind of finish is over quickly, and home points at the right prize.
import Foundation
import Testing
@testable import PuttXCore

@Suite struct Moments {
    private static let some = ["1-1", "3-9", "5-11", "12-8", "16-4", "22-11", "30-18"].compactMap { Catalog.shared.hole($0) }

    /// the same putt in frames of every length, hurried, in slow motion and in fits and starts, is the same to the bit
    @Test func hurryingChangesNothingButTheWait() {
        for h in Moments.some { for (i, s) in h.data.sol.enumerated() where i == 0 {
            let t0 = s.count > 2 ? s[2] : 0, proof = h.simulatePutt(from: h.tee, angle: s[0], power: s[1], t0: t0)
            for way in 0..<5 {
                var run = PuttRun(h, from: h.tee, angle: s[0], power: s[1], t0: t0), p = Pacer(), frames = 0, held = false
                while run.result == nil {
                    frames += 1
                    let near = hypot(run.ball.x - h.cup.x, run.ball.z - h.cup.z) < 0.35
                    switch way {
                    case 0: p.frame(1 / 60, near: near)
                    case 1: held = Hurry.may(run.ball, already: held); p.frame(1 / 60, near: near, fast: held)
                    case 2: p.frame(1 / 120, near: near, fast: true)
                    case 3: p.frame(frames % 7 == 0 ? 0.1 : 0.004, near: near, fast: frames % 3 == 0)
                    default: p.frame(1 / 30, near: true, fast: frames > 40)
                    }
                    while p.next() { if run.step() != nil { break } }
                }
                let r = run.result!
                #expect(r.x == proof.x && r.z == proof.z && r.t == proof.t && r.steps == proof.steps && r.end == proof.end, "\(h.key) way \(way)")
            }
        } }
    }
    @Test func aHurriedFrameIsThreeFrames() {
        func steps(_ fast: Bool, _ dt: Double = 1 / 60, _ frames: Int = 60) -> Int { var p = Pacer(), n = 0; for _ in 0..<frames { p.frame(dt, near: false, fast: fast); while p.next() { n += 1 } }; return n }
        #expect(abs(steps(false) - 240) <= 1 && abs(steps(true) - 720) <= 1 && abs(steps(true, 1 / 120, 120) - 720) <= 1)
        // a hitch is never made up for all at once
        var p = Pacer(), n = 0; p.frame(3, near: false); while p.next() { n += 1 }
        #expect(n == Pacer.most)
        // slow motion near the cup, unless it is hurried
        var q = Pacer(), m = 0; for _ in 0..<120 { q.frame(1 / 60, near: true); while q.next() { m += 1 } }
        #expect(m < 370 && m > 330)
    }
    @Test func onlyASlowBallIsHurried() {
        let h = Catalog.shared.hole("1-1")!
        var b = Ball(h, h.tee.x, h.tee.z)
        b.vx = 2; #expect(!Hurry.may(b, already: false) && !Hurry.may(b, already: true))
        b.vx = 1.3; #expect(!Hurry.may(b, already: false) && Hurry.may(b, already: true))
        b.vx = 0.6; #expect(Hurry.may(b, already: false))
    }

    /// back out of the cup, along the line, and in again: no jump of the ball or of the movers, lap after lap
    @Test func theReplayNeverJumps() {
        var tried = 0
        for h in Moments.some {
            let sol = h.data.sol
            // the last putt of the proof, from where the one before it stopped
            var from = h.tee
            for s in sol.dropLast() { let r = h.simulatePutt(from: from, angle: s[0], power: s[1], t0: s.count > 2 ? s[2] : 0); from = Vec2(r.x, r.z) }
            let s = sol.last!, t0 = s.count > 2 ? s[2] : 0
            guard let r = PuttReplay(h, from: from, angle: s[0], power: s[1], t0: t0, begin: t0 + 60) else { continue }
            tried += 1
            let first = r.at(0), struck = r.at(PuttReplay.rewind)
            #expect(first.time == t0 + 60 && first.down == 1, "\(h.key)")
            #expect(abs(struck.time - t0) < 1e-9 && hypot(struck.ball.x - from.x, struck.ball.z - from.z) < 1e-6 && struck.down == 0, "\(h.key)")
            var was = first, slowest = 0.0
            for i in 1...Int(r.lap * 2.5 * 60) {
                let n = r.at(Double(i) / 60), d = hypot(n.ball.x - was.ball.x, n.ball.z - was.ball.z)
                // back takes a second or so however long it was; forward it is real time or a little faster
                // (in the one frame it turns back in, it may still have gone on by less than a frame)
                #expect(n.back && was.back ? n.time <= was.time + 1e-9 : n.time - was.time <= r.rate / 60 + 1e-6, "\(h.key) \(i)")
                if !n.back, !was.back, !n.hidden, !was.hidden { slowest = max(slowest, d) }
                #expect(abs(n.down - was.down) <= 1, "\(h.key)")
                was = n
            }
            #expect(slowest < 0.21 * max(1, r.rate), "\(h.key) \(slowest)")
            #expect(r.lap < PuttReplay.rewind + 3.5 + PuttReplay.drop + PuttReplay.wait + 1e-9)
        }
        #expect(tried >= 4)
        // a putt that stays out is not shown
        let h = Catalog.shared.hole("1-1")!
        #expect(PuttReplay(h, from: h.tee, angle: 0, power: 0.02, t0: 0, begin: 3) == nil)
    }

    @Test func everyFinishIsItsOwnAndSoonOver() {
        #expect(Finish(score: 1, par: 2) == .ace && Finish(score: 1, par: 4) == .ace && Finish(score: 2, par: 4) == .eagle && Finish(score: 2, par: 6) == .eagle)
        #expect(Finish(score: 3, par: 4) == .birdie && Finish(score: 4, par: 4) == .par && Finish(score: 5, par: 4) == .bogey && Finish(score: 6, par: 4) == .double && Finish(score: 8, par: 4) == .double)
        for f in Finish.allCases {
            let b = f.beats
            // the number, what it means, the stars, the pay: one after the other
            #expect(b.land < b.chip && b.chip < b.star && b.star + 2 * b.step < b.coins, "\(f)")
            #expect(b.land < b.camera && b.over(stars: 3, paid: true) < (f == .ace ? 4 : f == .eagle ? 3.2 : 2.6), "\(f)")
        }
        #expect(Set(Finish.allCases.map { "\($0.beats) \($0.fall) \($0.shake) \($0.crowd) \($0.bursts)" }).count == Finish.allCases.count)
    }

    /// it falls, hits the ground at the moment that was asked for, squashes and stands
    @Test func theNumberLands() {
        for lean in [0.0, -9] {
            let a = CastAct.drop(at: 0.8, from: 1.5, lean: lean)
            #expect(a.pose(0).s == 0 && a.pose(0.79).up > 0 && a.pose(0.8).up < 1)
            // not there until it falls, a third of a second before it lands; then only down
            #expect(a.pose(0.45).s == 0 && a.pose(0.47).s == 1 && a.pose(0.47).up > 250)
            var was = a.pose(0.47).up
            for i in 1...33 { let u = a.pose(0.47 + Double(i) * 0.01).up; #expect(u <= was + 1e-9); was = u }
            #expect(a.pose(0.82).sy < 0.88 && a.pose(4).sy == 1 && a.pose(4).up == 0 && abs(a.pose(4).rot - lean) < 0.2)
            #expect(a.rest.rot == lean && a.rest.s == 1)
        }
    }

    /// what a putt is drawn from: round a loop the ball climbs it, down a pipe it is out of sight, and the switches it has
    /// pressed and the pads that threw it are there at the moment they happened
    @Test func theTrailOfAPutt() throws {
        struct One: Decodable { let hole: HoleData, putts: [Shot] }
        struct Shot: Decodable { let from: Vec2, a: Double, p: Double, t0: Double, k0: Int? }
        struct File: Decodable { let mech: [One] }
        let file = try JSONDecoder().decode(File.self, from: Data(contentsOf: Bundle.module.url(forResource: "mech", withExtension: "json")!))
        var loops = 0, pipes = 0, thrown = 0, pressed = 0
        for one in file.mech {
            let h = Hole(one.hole)
            for s in one.putts {
                var run = PuttRun(h, from: s.from, angle: s.a, power: s.p, t0: s.t0, keys: s.k0 ?? 0), trail = Trail(run, h)
                while run.result == nil { run.step(); trail.step(run, h) }
                trail.end(run)
                let r = run.result!, name = "\(h.key) \(s.a) \(s.p)"
                #expect(trail.path.count == trail.speed.count && trail.path.count == trail.keys.count)
                #expect(trail.keys.first == s.k0 ?? 0 && trail.keys.last == r.keys, "\(name)")
                #expect(zip(trail.keys, trail.keys.dropFirst()).allSatisfy { $0 & $1 == $0 }, "a switch stays pressed: \(name)")
                pressed += trail.keys.last! != trail.keys.first! ? 1 : 0
                let kicks = r.hits.count { $0.kind == .kick }
                #expect(trail.pads.count == kicks, "\(name)"); thrown += kicks
                for q in trail.pads { #expect(trail.pad(q.t - 0.001, q.t) != nil && h.variant(r.keys).data.kicks.contains { hypot($0.x - q.x, $0.z - q.z) < $0.r + 0.05 }, "\(name)") }
                let round = trail.path.filter { $0.w == 2 }, down = trail.path.filter { $0.w == 1 }
                #expect(round.isEmpty == !r.hits.contains { $0.kind == .loop } && down.isEmpty == !r.hits.contains { $0.kind == .tubeIn }, "\(name)")
                // a slow ball climbs a little of it and slides back; a fast one goes over the top
                if let y = round.map(\.y).max(), h.data.tubes.contains(where: { $0.loop != 0 && y > $0.loop * 1.9 }) { loops += 1 }
                #expect(round.allSatisfy { $0.y > -0.001 }, "\(name)")
                pipes += down.isEmpty ? 0 : 1
            }
        }
        #expect(loops > 0 && pipes > 0 && thrown > 0 && pressed > 0)
    }
    @Test func theClimb() {
        let c = Catalog.shared
        var p = PlayerProgress(catalog: c)
        #expect(Ascent(p, world: 1, catalog: c).done == [Double](repeating: 0, count: 10) && Ascent(p, world: 1, catalog: c).at == 0)
        for k in c.courses(ofWorld: 1) { for h in c.holes(course: k) { p.holes[h.key] = HoleRecord(best: 3, stars: 2) } }
        for h in c.holes(course: 2) { p.holes[h.key] = HoleRecord(best: 3, stars: 2) }
        let k = Ascent(p, world: 2, catalog: c)
        #expect(k.at == 1 && k.done[0] == 1 && k.done[1] > 0.3 && k.done[1] < 0.4 && k.done[2] == 0)
    }
    @Test func thePrizeIsTheNextOneOutOfReach() {
        let shop = Shop.shared
        var p = PlayerProgress(catalog: .shared)
        let prices = (shop.putters.map(\.price) + shop.balls.map(\.price)).filter { $0 > 0 }.sorted()
        #expect(NearestPrize.of(p, shop: shop)?.price == prices[0] && NearestPrize.of(p, shop: shop)?.ready == false)
        p.coins = prices[0]
        let n = NearestPrize.of(p, shop: shop)!
        #expect(n.price > prices[0] && !n.ready && n.share < 1 && !p.owned.contains(n.id))
        // more than anything costs: the best of what there is
        p.coins = 9_999_999
        #expect(NearestPrize.of(p, shop: shop)?.price == prices.last && NearestPrize.of(p, shop: shop)?.ready == true)
        p.owned = shop.putters.map(\.id) + shop.balls.map(\.id)
        #expect(NearestPrize.of(p, shop: shop) == nil)
    }
}
