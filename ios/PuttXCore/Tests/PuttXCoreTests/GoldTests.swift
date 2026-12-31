import Foundation
import Testing
@testable import PuttXCore

/// the gold market's rules: what is worn, what is for sale, what a tap may skip
@Suite struct GoldMarket {
    let shop = Shop.shared, c = Catalog.shared
    /// a save with this many gold balls found and these holes in one
    func save(found: Int, aces: Int = 0) -> PlayerProgress {
        var p = PlayerProgress(catalog: c)
        let keys = c.allCourses.flatMap { c.holes(course: $0).map(\.key) }
        for k in keys.prefix(found) { p.lost[k] = 1 }
        for k in keys.prefix(aces) { p.holes[k] = HoleRecord(best: 1, stars: 3) }
        p.repairGear(shop)
        return p
    }

    @Test func eachSlotWearsOneAndTakingOffEmptiesIt() {
        var p = save(found: 200, aces: 40)
        for id in ["g1", "g4", "g2", "g6", "g3"] { let ok = p.buyGold(id, shop: shop, catalog: c); #expect(ok) }
        #expect(p.goldWorn("trail", shop: shop)?.id == "g4" && p.goldWorn("sink", shop: shop)?.id == "g6" && p.goldWorn("flag", shop: shop)?.id == "g3" && p.goldWorn("ace", shop: shop) == nil)
        p.equip("g1", shop: shop)
        #expect(p.goldWorn("trail", shop: shop)?.id == "g1")
        p.takeOffGold("g1", shop: shop)
        #expect(p.goldWorn("trail", shop: shop) == nil && p.gold["g1"] == 3 && p.goldWorn("sink", shop: shop)?.id == "g6")
        // an item that is not worn has nothing to take off
        p.takeOffGold("g2", shop: shop)
        #expect(p.goldWorn("sink", shop: shop)?.id == "g6")
    }
    @Test func takingOffGoldGearPutsTheStarterBack() {
        var p = save(found: 200)
        p.coins = 500
        let bought = p.buy("p2", shop: shop), a = p.buyGold("g15", shop: shop, catalog: c), b = p.buyGold("g16", shop: shop, catalog: c)
        #expect(bought && a && b && p.wornGear("putter", shop: shop) == "g15" && p.wornGear("ball", shop: shop) == "g16")
        // the coin tabs still show the starter as the one behind it
        #expect(p.coinGear("putter", shop: shop) == "p1")
        p.takeOffGold("g15", shop: shop); p.takeOffGold("g16", shop: shop)
        #expect(p.equipped["putter"] == "p1" && p.equipped["ball"] == "b1" && p.wornGear("putter", shop: shop) == "p1" && p.wornGear("ball", shop: shop) == "b1")
        p.equip("p2", shop: shop)
        #expect(p.wornGear("putter", shop: shop) == "p2")
    }
    /// the market's switch: all of it off, and all of it on again
    @Test func theSwitchTakesAllGoldOffAndPutsTheSameBack() {
        var p = save(found: 200), rack = GoldRack()
        p.coins = 5000
        let coin = p.buy("p2", shop: shop) && p.buy("b2", shop: shop)
        #expect(coin && !p.goldOn(shop))
        rack.note(p, shop: shop)
        for id in ["g1", "g4", "g3", "g15", "g16"] { let ok = p.buyGold(id, shop: shop, catalog: c); #expect(ok) }
        p.equip("g1", shop: shop)
        let worn = p.equipped, bought = p.gold
        #expect(p.goldOn(shop))
        p.switchGold(&rack, shop: shop)
        // your own putter and ball come back, not the starters
        #expect(!p.goldOn(shop) && p.equipped == ["putter": "p2", "ball": "b2"] && p.gold == bought)
        p.switchGold(&rack, shop: shop)
        #expect(p.equipped == worn && p.gold == bought)
    }
    /// one item on or off: it takes the place of what its kind wore, and leaves every other kind alone
    @Test func oneOfAKindIsWornAndEachGoesOnAndOffAlone() {
        var p = save(found: 0), rack = GoldRack()
        p.coins = 5000
        let coin = p.buy("b2", shop: shop); #expect(coin)
        for g in shop.gold { p.gold[g.id] = g.price }
        for g in shop.gold {
            let before = p.equipped
            p.toggleGold(g.id, &rack, shop: shop)
            #expect(p.goldWorn(g.kind, shop: shop)?.id == g.id)
            #expect(p.equipped.filter { $0.key != g.kind } == before.filter { $0.key != g.kind })
            #expect(shop.gold.filter { p.offer($0, shop: shop, catalog: c).worn && $0.kind == g.kind }.count == 1)
        }
        let flag = p.equipped["flag"]
        // the choice that is not gold: your own ball and putter, never one you do not have
        #expect(p.ownGear("ball", rack, shop: shop) == "b2" && p.ownGear("putter", rack, shop: shop) == "p1")
        var odd = rack; odd.coin = ["ball": "b9", "putter": "b2"]
        #expect(p.ownGear("ball", odd, shop: shop) == "b1" && p.ownGear("putter", odd, shop: shop) == "p1")
        p.toggleGold(p.equipped["ball"]!, &rack, shop: shop)
        #expect(p.equipped["ball"] == "b2" && p.equipped["flag"] == flag)
        p.toggleGold(flag!, &rack, shop: shop)
        #expect(p.equipped["flag"] == nil && p.goldOn(shop))
        // not yours: nothing happens
        p.gold["g1"] = nil; let was = p.equipped
        p.toggleGold("g1", &rack, shop: shop)
        #expect(p.equipped == was)
    }
    @Test func theSwitchFillsEverySlotYouOwnSomethingFor() {
        var p = save(found: 200), rack = GoldRack()
        p.switchGold(&rack, shop: shop)
        #expect(!p.goldOn(shop) && p.equipped == ["putter": "p1", "ball": "b1"])
        for id in ["g1", "g9", "g4", "g2", "g15"] { p.gold[id] = shop.gold(id)!.price }
        // never worn: the dearest of each kind
        p.switchGold(&rack, shop: shop)
        #expect(p.equipped == ["trail": "g9", "sink": "g2", "putter": "g15", "ball": "b1"])
    }
    @Test func theSwitchNeverWearsWhatIsNotYours() {
        var p = save(found: 0), rack = GoldRack()
        rack.gold = ["trail": "g12", "flag": "g1", "sink": "g999"]
        p.gold = ["g1": 3, "g16": 30]
        p.switchGold(&rack, shop: shop)
        #expect(p.equipped == ["trail": "g1", "ball": "g16", "putter": "p1"])
        rack.coin = ["putter": "p9", "ball": "p1"]
        p.switchGold(&rack, shop: shop)
        #expect(p.equipped == ["putter": "p1", "ball": "b1"])
    }
    @Test func wornGoldThatIsNotOwnedIsNeverDrawn() {
        var p = save(found: 0)
        p.equipped["trail"] = "g1"; p.equipped["ball"] = "g16"
        #expect(p.goldWorn("trail", shop: shop) == nil && p.goldWorn("ball", shop: shop) == nil && p.wornGear("ball", shop: shop) == "b1")
    }

    /// what a hole shows: the profile's trail, celebrations, flag and putter for every player of a party, whose
    /// balls are the players' own colours and wear no crown
    @Test func aPartyKeepsTheLooksButNotTheBall() {
        var p = save(found: 200, aces: 40)
        #expect(GoldWorn(p, shop: shop, party: false) == GoldWorn())
        for id in ["g12", "g13"] { p.gold[id] = shop.gold(id)!.price; p.equip(id, shop: shop) }
        for id in ["g3", "g7", "g15", "g16"] { let ok = p.buyGold(id, shop: shop, catalog: c); #expect(ok) }
        let alone = GoldWorn(p, shop: shop, party: false), party = GoldWorn(p, shop: shop, party: true)
        #expect(alone.trail == .fire && alone.sink == .treasure && alone.ace == .fireworks && alone.flag == "g3" && alone.putter && alone.crown)
        #expect(party.trail == .fire && party.sink == .treasure && party.ace == .fireworks && party.flag == "g3" && party.putter && !party.crown)
        #expect(p.wornGear("ball", shop: shop) == "g16")
    }

    /// the crown is the royal ball's alone: no other gold ball wears it, on a hole or in the shop
    @Test func onlyTheRoyalBallWearsTheCrown() {
        for g in shop.gold where g.kind == "ball" {
            var p = save(found: 0); p.gold[g.id] = g.price; p.equip(g.id, shop: shop)
            let st = GoldStage(kind: g.kind, style: g.style, calm: false); st.step(0.02)
            #expect(GoldWorn(p, shop: shop, party: false).crown == (g.style == "royal") && (st.crown != nil) == (g.style == "royal"), "\(g.id)")
        }
    }
    @Test func offersFollowTheWallet() {
        var p = save(found: 4)
        let g1 = shop.gold("g1")!, g2 = shop.gold("g2")!
        #expect(p.offer(g1, shop: shop, catalog: c).act == .buy && p.offer(g2, shop: shop, catalog: c).act == .short)
        #expect(p.offer(g2, shop: shop, catalog: c).have == 4 && p.offer(g1, shop: shop, catalog: c).have == 3)
        let ok = p.buyGold("g1", shop: shop, catalog: c)
        #expect(ok && p.offer(g1, shop: shop, catalog: c).act == .takeOff)
        p.takeOffGold("g1", shop: shop)
        #expect(p.offer(g1, shop: shop, catalog: c).act == .wear && p.offer(g1, shop: shop, catalog: c).owned)
    }
    @Test func aFeatLocksUntilItIsDone() {
        let g7 = shop.gold("g7")!
        let two = save(found: 100, aces: 2).offer(g7, shop: shop, catalog: c)
        #expect(two.act == .short && two.locked && two.feat?.n == 2 && two.feat?.of == 3)
        let three = save(found: 100, aces: 3).offer(g7, shop: shop, catalog: c)
        #expect(three.act == .buy && !three.locked)
        // the feat alone is not enough, and it is not shown as a lock when only gold balls are missing
        let broke = save(found: 2, aces: 3).offer(g7, shop: shop, catalog: c)
        #expect(broke.act == .short && !broke.locked && broke.have == 2)
    }
    @Test func aSweepNamesItsBestCourse() {
        var p = PlayerProgress(catalog: c)
        let world = c.playableWorlds[2], course = c.courses(ofWorld: world)[1]
        for h in c.holes(course: course).prefix(5) { p.lost[h.key] = 1 }
        let f = p.goldFeat(shop.gold("g13")!.feat!, catalog: c), w = p.goldFeat(shop.gold("g17")!.feat!, catalog: c)
        #expect(f.n == 5 && f.course == course && w.n == 5 && c.world(of: w.course!) == world)
        #expect(p.goldFeat(shop.gold("g7")!.feat!, catalog: c).course == nil)
    }

    @Test func theCupIsHeldUntilAnAceIsOver() {
        #expect(GoldFX.fireworks.hold == 0.3 + 3 - 1.45 && GoldFX.dragon.hold > GoldFX.volcano.hold)
        // every ace ends inside its hold: nothing is cut off by the done card
        for f in GoldFX.allCases where f.isAce { #expect(1.45 + f.hold >= GoldFX.aceDelay + f.dur - 1e-9) }
    }
    @Test func everyItemHasItsEffect() {
        for g in shop.gold {
            switch g.kind {
            case "trail": #expect(GoldTrail(rawValue: g.style) != nil)
            case "sink": #expect(GoldFX(rawValue: g.style).map { !$0.isAce } == true)
            case "ace": #expect(GoldFX(rawValue: g.style)?.isAce == true)
            default: #expect(["flag", "putter", "ball"].contains(g.kind))
            }
        }
    }
}

/// the effects against the web's own (export-gear writes goldfx.json from src/shop.js): every sprite cloud,
/// every pose and every ribbon at set moments, with the same dice
@Suite struct GoldEffects {
    struct Node: Decodable { let on: Bool, x: [Double]; let a: Double?, e: Double?, d: Int?, v: Double?, c: [Double]?, i: [Double]? }
    struct Shot: Decodable { let f: Int, live: Bool, glow: [Double], plain: [Double]; let nodes: [String: Node] }
    struct Show: Decodable { let kind: String, dur: Double, hero: Double, lean: [Double], run: [Shot], calm: [Shot] }
    struct TrailShot: Decodable { let f: Int, glow: [Double], plain: [Double], rib: [Double] }
    struct Band: Decodable { let hex: String, a: Double; init(from d: Decoder) throws { var u = try d.unkeyedContainer(); hex = try u.decode(String.self); a = try u.decode(Double.self) } }
    struct Trail: Decodable { let gap: Double, w: Double, life: Double, bands: [Band], run: [TrailShot], calm: [TrailShot] }
    struct Clouds: Decodable { let glow: [Double], plain: [Double] }
    struct View: Decodable { let k: Double, up: Double }
    struct Web: Decodable { let rng: [Double], shows: [String: Show], trails: [String: Trail], hold: [String: Double], view: [String: View], cams: [String: [[Double]]], flame: Clouds, crown: [Double], stage: [String: Stage] }
    struct Stage: Decodable { let run: [[Double]], quads: Int }
    let web = try! JSONDecoder().decode(Web.self, from: Data(contentsOf: Bundle.module.url(forResource: "goldfx", withExtension: "json")!))

    func sums(_ c: GoldCloud) -> [Double] {
        c.sprites.reduce(into: [Double(c.sprites.count)] + [Double](repeating: 0, count: 10)) { s, p in
            for (i, v) in [p.at.x, p.at.y, p.at.z, p.size, p.turn, p.alpha, Double(p.cell), p.color.x, p.color.y, p.color.z].enumerated() { s[i + 1] += v }
        }
    }
    /// the web's sums are of 32-bit floats, so a share of the size is allowed
    func same(_ a: [Double], _ b: [Double]) -> Bool { a.count == b.count && zip(a, b).allSatisfy { abs($0 - $1) <= 2e-5 * max(1, abs($1)) } }

    @Test func theDiceAreTheWebs() {
        var r = GoldDice(11)
        for v in web.rng { #expect(r.next() == v) }
    }
    @Test func timingMatchesTheWeb() {
        #expect(Set(web.shows.keys) == Set(GoldFX.allCases.map(\.rawValue)) && Set(web.trails.keys) == Set(GoldTrail.allCases.map(\.rawValue)))
        for (k, s) in web.shows { let f = GoldFX(rawValue: k)!; #expect(f.dur == s.dur && f.hero == s.hero && f.isAce == (s.kind == "ace")) }
        for (k, h) in web.hold { #expect(GoldFX(rawValue: k)!.hold == h) }
        for (k, t) in web.trails { let g = GoldTrail(rawValue: k)!; #expect(g.gap == t.gap && g.width == t.w && g.life == t.life && g.bands.map(\.0) == t.bands.map(\.hex) && g.bands.map(\.1) == t.bands.map(\.a)) }
        let a = GoldFX.view(ace: true, sink: true), s = GoldFX.view(ace: false, sink: true), n = GoldFX.view(ace: false, sink: false)
        #expect(a.k == web.view["ace"]!.k && a.up == web.view["ace"]!.up && s.k == web.view["sink"]!.k && s.up == web.view["sink"]!.up && n.k == 1 && n.up == 0)
        for (k, v) in web.cams { let cam = GoldStage.camera(k); #expect([cam.at.x, cam.at.y, cam.at.z] == v[0] && [cam.look.x, cam.look.y, cam.look.z] == v[1]) }
    }
    @Test(arguments: GoldFX.allCases, [false, true]) func showsMatchTheWeb(_ fx: GoldFX, calm: Bool) {
        let want = web.shows[fx.rawValue]!, ground: (Double, Double) -> Double = { 0.1 + 0.06 * $0 - 0.04 * $1 }
        let rig = GoldRig(); rig.eye = GoldV3(0.5, 0.8, 1.2); rig.ground = ground
        let show = rig.play(fx, at: GoldV3(0.3, ground(0.3, -0.2), -0.2), calm: calm, delay: fx.isAce ? 0.3 : 0)
        let up = show.lean.act(GoldV3(0, 1, 0))
        #expect(same([up.x, up.y, up.z], want.lean))
        let shots = calm ? want.calm : want.run
        #expect(!shots.isEmpty)
        for f in 1...(shots.last!.f) {
            rig.step(1 / 60)
            guard let s = shots.first(where: { $0.f == f }) else { continue }
            #expect(same(sums(rig.glow), s.glow) && same(sums(rig.plain), s.plain), "sprites of \(fx.rawValue) at \(f)")
            #expect((rig.shows.contains { $0 === show } && show.up) == s.live)
            if s.live { #expect(Set(show.nodes.map(\.name)) == Set(s.nodes.keys)) }
            for n in show.nodes { guard let w = s.nodes[n.name] else { continue }
                #expect(n.on == w.on, "\(fx.rawValue) \(n.name) shown at \(f)")
                #expect(same(n.pose.matrix, w.x), "\(fx.rawValue) \(n.name) placed at \(f)")
                if let a = n.alpha { #expect(w.a.map { same([a], [$0]) } ?? false, "\(fx.rawValue) \(n.name) faded at \(f)") }
                if let e = n.glow { #expect(w.e.map { same([e], [$0]) } ?? false, "\(fx.rawValue) \(n.name) lit at \(f)") }
                if let d = n.part { #expect(d == w.d, "\(fx.rawValue) \(n.name) drawn at \(f)") }
                if let v = n.scroll { #expect(w.v.map { same([v], [$0]) } ?? false) }
                if let c = n.color { #expect(w.c.map { same([c.x, c.y, c.z], $0) } ?? false) }
                if let i = w.i { #expect(same(n.swarm.reduce([Double](repeating: 0, count: 16)) { zip($0, $1.matrix).map(+) }, i), "\(fx.rawValue) \(n.name) swarm at \(f)") }
            }
        }
    }
    @Test(arguments: GoldTrail.allCases, [false, true]) func trailsMatchTheWeb(_ trail: GoldTrail, calm: Bool) {
        let want = calm ? web.trails[trail.rawValue]!.calm : web.trails[trail.rawValue]!.run, rig = GoldRig()
        for f in 0...150 {
            let t = Double(f) / 60, v = min(t, 1.6) * 2.1
            rig.trail(trail, on: t < 1.6, at: GoldV3(sin(v) * 0.4, 0.02 * v, sin(v * 2) * 0.22), vx: cos(v) * 0.84, vz: cos(v * 2) * 0.92, calm: calm)
            rig.step(1 / 60)
            guard f > 0, let s = want.first(where: { $0.f == f }) else { continue }
            #expect(same(sums(rig.glow), s.glow) && same(sums(rig.plain), s.plain), "\(trail.rawValue) sprites at \(f)")
            let e = rig.ribbon.edges
            #expect(same([Double(e.count), Double(e.isEmpty ? 0 : rig.ribbon.quads * 6), e.reduce(0) { $0 + $1.left.x + $1.right.x }, e.reduce(0) { $0 + $1.left.z + $1.right.z }, e.reduce(0) { $0 + $1.alpha }], s.rib), "\(trail.rawValue) ribbon at \(f)")
        }
    }
    @Test func theTorchAndTheCrownMatchTheWeb() {
        let rig = GoldRig()
        for _ in 0..<60 { rig.flame(at: GoldV3(0.1, 0.99, 0.3), dt: 1 / 60); rig.step(1 / 60) }
        #expect(same(sums(rig.glow), web.flame.glow) && same(sums(rig.plain), web.flame.plain))
        #expect(same(GoldRig.crown(over: GoldV3(0.1, 0.2, 0.3), t: 1.7).matrix, web.crown))
    }

    @Test func aShowEndsAndLeavesNothing() {
        for fx in GoldFX.allCases {
            let rig = GoldRig(); rig.play(fx, at: .zero, calm: false, delay: 0)
            for _ in 0..<Int(fx.dur * 60) - 2 { rig.step(1 / 60) }
            #expect(rig.shows.count == 1)
            for _ in 0..<150 { rig.step(1 / 60) }
            #expect(rig.shows.isEmpty && rig.idle, Comment(rawValue: fx.rawValue))
        }
    }
    @Test func aSkipClearsEverythingAtOnce() {
        let rig = GoldRig(); rig.play(.dragon, at: .zero, calm: false, delay: 0)
        for i in 0..<90 { rig.trail(.fire, on: true, at: GoldV3(Double(i) * 0.01, 0, 0), vx: 1, vz: 0, calm: false); rig.step(1 / 60) }
        #expect(!rig.idle)
        rig.clear()
        #expect(rig.idle && rig.shows.isEmpty && rig.glow.sprites.isEmpty && rig.plain.sprites.isEmpty && rig.ribbon.edges.isEmpty)
    }
    /// Reduce Motion: a celebration is one picture; nothing in it moves between showing and going
    @Test func calmIsOneStillPicture() {
        for fx in GoldFX.allCases {
            let rig = GoldRig(); let s = rig.play(fx, at: .zero, calm: true, delay: 0)
            rig.step(1 / 60)
            let poses = s.nodes.map(\.pose.matrix), at = (rig.glow.sprites + rig.plain.sprites).map(\.at)
            for _ in 0..<40 { rig.step(1 / 60) }
            #expect(s.nodes.map(\.pose.matrix) == poses && (rig.glow.sprites + rig.plain.sprites).map(\.at) == at && !at.isEmpty)
        }
    }
    @Test func calmTrailIsARibbonOnly() {
        let rig = GoldRig()
        for i in 0..<60 { rig.trail(.comet, on: true, at: GoldV3(Double(i) * 0.01, 0, 0), vx: 1, vz: 0, calm: true); rig.step(1 / 60) }
        #expect(rig.glow.sprites.isEmpty && rig.plain.sprites.isEmpty && rig.ribbon.quads > 10)
    }

    /// the shop's stage: the ball rolls in, drops, the show plays, and round again
    @Test func theStageRollsDropsAndLoops() {
        let st = GoldStage(kind: "sink", style: "splash", calm: false)
        for _ in 0..<30 { st.step(1 / 60) }
        #expect(st.ballShown && st.ball.x < 0 && st.ball.y == Sim.BALL_R && st.rig.shows.isEmpty && st.cupOpen)
        for _ in 0..<18 { st.step(1 / 60) }
        #expect(st.ball.x == 0 && st.ball.y < Sim.BALL_R && st.rig.shows.count == 1 && !st.shadowShown)
        for _ in 0..<Int((GoldFX.splash.dur + 0.7) * 60) { st.step(1 / 60) }
        #expect(st.ball.x < 0 && st.rig.shows.isEmpty)
        // and the second round waits for the drop as well
        while st.ball.x < 0 { #expect(st.rig.shows.isEmpty); st.step(1 / 60) }
        for _ in 0..<12 { st.step(1 / 60) }
        #expect(st.rig.shows.count == 1)
    }
    @Test func theStageMatchesTheWeb() {
        // a flag stands still on the web's stage and a putter has the studio, so none of them is recorded there
        let recorded = Set(Shop.shared.gold.filter { $0.kind != "flag" && $0.kind != "putter" }.map(\.id))
        #expect(Set(web.stage.keys) == recorded)
        for g in Shop.shared.gold where recorded.contains(g.id) { let want = web.stage[g.id]!
            let st = GoldStage(kind: g.kind, style: g.style, calm: false)
            // on the web the second round's show starts with the ball still rolling in (goldStageStep tests the time
            // from before its reset); here it waits for the drop every round, so the shows are compared for one round
            let round = GoldFX(rawValue: g.style).map { Int(($0.dur + 1.3) * 60) } ?? 300
            for f in 1...300 {
                st.step(1 / 60)
                guard let w = want.run.first(where: { Int($0[0]) == f }) else { continue }
                let counts = [st.rig.shows.count, st.shadowShown ? 1 : 0, st.rig.glow.sprites.count, st.rig.plain.sprites.count]
                #expect(same([st.ball.x, st.ball.y, st.ball.z], Array(w[1...3])), "\(g.id) ball at \(f)")
                if f <= round { #expect(counts == w[4...].map { Int($0) }, "\(g.id) shown at \(f): \(counts) not \(w[4...])") }
            }
        }
    }
    @Test func theStageIsStillUnderReduceMotion() {
        for g in Shop.shared.gold where g.kind != "putter" {
            let st = GoldStage(kind: g.kind, style: g.style, calm: true)
            st.step(0)
            let ball = st.ball, n = st.rig.glow.sprites.count + st.rig.plain.sprites.count, q = st.rig.ribbon.quads
            for _ in 0..<200 { st.step(1 / 60) }
            #expect(st.ball == ball && st.rig.glow.sprites.count + st.rig.plain.sprites.count == n && st.rig.ribbon.quads == q, Comment(rawValue: g.id))
            if g.kind != "flag" { #expect(q == web.stage[g.id]!.quads, Comment(rawValue: g.id)) }
            if g.kind == "sink" || g.kind == "ace" { #expect(n > 0 && st.rig.shows.count == 1 && !st.ballShown) }
        }
    }
}

/// a glowing picture in its colour: three multiplies the two in linear light
@Suite struct GlowTests {
    @Test func whiteLeavesThePictureAlone() {
        var px: [UInt8] = [0, 1, 128, 255, 200, 40, 9, 77]
        let was = px
        Glow.tint(&px, by: [1, 1, 1])
        #expect(px == was)
    }
    @Test func aColourMultipliesInLinearLight() {
        // mid grey 188 is 0.503 linear; half of it is 0.2516, which is 137 again
        var px: [UInt8] = [188, 255, 255, 10]
        Glow.tint(&px, by: [0.5, 0.5, 0])
        #expect(abs(Int(px[0]) - 137) <= 1 && px[1] == 188 && px[2] == 0 && px[3] == 10)
    }
}

/// a hole's ending, driven the way HolePlay drives it: every way out, counting the results given out
@Suite struct HoleEndTests {
    /// steps at 60 a second until something happens; how long that took, and what
    private func run(_ e: inout HoleEnd, swallowAt: Double? = nil) -> (t: Double, next: HoleEnd.Next) {
        for i in 1...1200 {
            let t = Double(i) / 60
            if let s = swallowAt, t >= s { e.swallow() }
            let n = e.step(1 / 60)
            if n != .wait { return (t, n) }
        }
        return (20, .wait)
    }
    /// every way out tried again after the end: nothing more is banked
    private func isOver(_ e: inout HoleEnd) -> Bool {
        let skip = e.skip(), replayed = e.replayed(), leave = e.leave()
        e.drop(ace: .dragon)
        return !skip && !replayed && !leave && e.step(9) == .wait && e.stage == .done && !e.canSkip
    }

    @Test func aPlainDropEndsOnTime() {
        var e = HoleEnd()
        #expect(!e.canSkip && !e.skip())
        e.drop()
        let r = run(&e)
        #expect(r.next == .bank && abs(r.t - 1.45) < 0.04 && isOver(&e))
    }
    @Test func theCupIsHeldForAWornAce() {
        for fx in GoldFX.allCases where fx.isAce {
            var e = HoleEnd(); e.drop(ace: fx)
            let r = run(&e)
            #expect(r.next == .bank && r.t >= GoldFX.aceDelay + fx.dur - 1e-6 && r.t < GoldFX.aceDelay + fx.dur + 0.04, "\(fx)")
            #expect(isOver(&e))
        }
    }
    @Test func aReplayFollowsAndBanksOnce() {
        var e = HoleEnd(); e.drop(ace: .ufo, replay: true)
        let r = run(&e)
        #expect(r.next == .replay && e.stage == .replay && !e.canSkip && !e.skip() && e.step(9) == .wait)
        let first = e.replayed()
        #expect(first && isOver(&e))
    }
    @Test func aTapSkipsTheDropAndItsReplay() {
        var e = HoleEnd(); e.drop(ace: .dragon, sink: .treasure, replay: true)
        _ = e.step(1)
        #expect(e.canSkip && e.ace)
        let first = e.skip()
        #expect(first && isOver(&e))
        // nor does any other drop keep a player waiting who taps: a worn sink, a plain one, an ace with its replay to come
        for start in [{ (e: inout HoleEnd) in e.drop(sink: .treasure) }, { $0.drop() }, { $0.drop(replay: true) }] {
            var s = HoleEnd(); start(&s); _ = s.step(0.2)
            let out = s.canSkip && s.skip()
            #expect(out && isOver(&s))
        }
    }
    /// going home, or the app going to the background, at any moment: banked then, and not again on the way back
    @Test func leavingBanksOnceAtAnyMoment() {
        var open = HoleEnd(), a = open.leave()
        #expect(a && isOver(&open))
        var mid = HoleEnd(); mid.drop(ace: .volcano, replay: true); _ = mid.step(1); a = mid.leave()
        #expect(a && isOver(&mid))
        var re = HoleEnd(); re.drop(replay: true); _ = run(&re); a = re.leave()
        #expect(a && isOver(&re))
        var after = HoleEnd(); after.drop(); _ = run(&after)
        #expect(isOver(&after))
    }
    /// a course's last hole swallows the ball: with nothing worn the round is over there and then, but a
    /// worn celebration plays out in full, as on the web (updateBall: sunkT > 1.45 + goldHold)
    @Test func theLastHoleLetsAWornCelebrationFinish() {
        var plain = HoleEnd(); plain.drop()
        #expect(abs(run(&plain, swallowAt: 0.9).t - 0.9) < 0.02)
        var sink = HoleEnd(); sink.drop(sink: .kintsugi)
        #expect(abs(run(&sink, swallowAt: 0.9).t - 1.45) < 0.04)
        var ace = HoleEnd(); ace.drop(ace: .dragon)
        #expect(run(&ace, swallowAt: 0.9).t >= GoldFX.aceDelay + GoldFX.dragon.dur - 1e-6)
    }
}
