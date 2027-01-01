import Foundation
import Testing
@testable import PuttXCore

/// the pro shop's rules against src/shop.js (export-ios writes shopgold.json from it)
@Suite struct ShopRules {
    struct G: Decodable { let coins: [[Coded]]; let feel: [String: Feel]; let gold: [GoldCase] }
    struct Save: Decodable { let lost: [String: Int], obj: [String: Int], holes: [String: HoleRecord], gold: [String: Int] }
    struct GoldCase: Decodable { let save: Save; let found: Int, spent: Int, left: Int; let feats: [[Int]]; let met: [Bool] }
    enum Coded: Decodable { case i(Int), b(Bool)
        init(from d: Decoder) throws { let c = try d.singleValueContainer(); if let b = try? c.decode(Bool.self) { self = .b(b) } else { self = .i(try c.decode(Int.self)) } }
        var int: Int { if case .i(let v) = self { v } else { 0 } }
        var bool: Bool { if case .b(let v) = self { v } else { false } }
    }
    let g: G = try! JSONDecoder().decode(G.self, from: Data(contentsOf: Bundle.module.url(forResource: "shopgold", withExtension: "json")!))
    let shop = Shop.shared

    @Test func coinsPerFinish() {
        for c in g.coins { #expect(shop.coinsFor(score: c[0].int, par: c[1].int, first: c[2].bool) == c[3].int) }
    }
    @Test func everyPuttersFeel() {
        #expect(g.feel.count == shop.putters.count)
        for (id, f) in g.feel {
            let s = shop.feel(id)
            #expect(s.sweet.bitPattern == f.sweet.bitPattern && s.tempoDead.bitPattern == f.tempoDead.bitPattern && s.tempoK.bitPattern == f.tempoK.bitPattern
                    && s.pathK.bitPattern == f.pathK.bitPattern && s.toeLoss.bitPattern == f.toeLoss.bitPattern && s.twist.bitPattern == f.twist.bitPattern, Comment(rawValue: id))
        }
    }
    @Test func buyingAndPaying() {
        var p = PlayerProgress(catalog: Catalog.shared)
        p.repairGear(shop)
        #expect(p.owned == ["p1", "b1"] && p.equipped["putter"] == "p1")
        #expect(p.payFinish("1-1", score: 1, par: 2, shop: shop) == 50)
        #expect(p.payFinish("1-1", score: 1, par: 2, shop: shop) == 40)
        #expect(!p.buy("p30", shop: shop) && p.coins == 90)
        #expect(p.buy("p2", shop: shop) && p.coins == 50 && p.equipped["putter"] == "p2")
        #expect(p.buyPack("m3", shop: shop) == false)
    }
}

extension ShopRules {
    @Test func goldSumsMatchTheWeb() {
        let c = Catalog.shared
        #expect(g.gold.count == 7 && shop.gold.count == 20 && Set(shop.gold.map(\.kind)) == ["trail", "sink", "flag", "ace"])
        for k in g.gold {
            var p = PlayerProgress(catalog: c)
            p.lost = k.save.lost; p.obj = k.save.obj; p.holes = k.save.holes; p.gold = k.save.gold
            #expect(p.goldFound(c) == k.found && p.goldSpent(shop) == k.spent && p.goldLeft(shop, catalog: c) == k.left)
            #expect(shop.gold.compactMap(\.feat).map { let f = p.goldFeat($0, catalog: c); return [f.n, f.of] } == k.feats)
            #expect(shop.gold.map { p.goldMet($0, catalog: c) } == k.met)
        }
    }
    @Test func goldBuysOnceAndNeverOverspends() {
        let c = Catalog.shared, a = shop.gold("g1")!, b = shop.gold("g2")!
        var p = PlayerProgress(catalog: c); p.coins = 9999
        for h in c.holes(course: 1).prefix(a.price + 1) { _ = p.findLost(h.key) }
        let coins = p.coins, lost = p.lost
        let poor = p.buyGold(b.id, shop: shop, catalog: c), forCoins = p.buy(a.id, shop: shop)
        #expect(!poor && !forCoins && p.gold.isEmpty)
        let once = p.buyGold(a.id, shop: shop, catalog: c), twice = p.buyGold(a.id, shop: shop, catalog: c)
        #expect(once && !twice)
        #expect(p.goldLeft(shop, catalog: c) == 1 && p.lost == lost && p.coins == coins && p.equipped[a.kind] == a.id)
        // rich, but its feat is not done
        for h in c.allCourses.flatMap(c.holes(course:)).dropLast(60) where Catalog.number(of: h.key) != 9 { p.lost[h.key] = 1 }
        for it in shop.gold where it.feat != nil {
            let left = p.goldLeft(shop, catalog: c), got = p.buyGold(it.id, shop: shop, catalog: c)
            #expect(left >= it.price && !got, Comment(rawValue: it.id))
        }
    }
    @Test func goldSavesRepairAndRoundTrip() throws {
        let a = shop.gold[0], b = shop.gold[1]
        let json = #"{"gold":{"\#(a.id)":"free","\#(b.id)":1,"g999":4},"equipped":{"\#(a.kind)":"\#(a.id)","hat":"g1","putter":"\#(b.id)"}}"#
        var p = try JSONDecoder().decode(PlayerProgress.self, from: Data(json.utf8)); p.repairGear(shop)
        #expect(p.gold == [a.id: a.price, b.id: 1, "g999": 4] && p.equipped == ["putter": "p1", "ball": "b1", a.kind: a.id])
        #expect(try JSONDecoder().decode(PlayerProgress.self, from: JSONEncoder().encode(p)).gold == p.gold)
        for junk in ["[1,2]", "7", "null", "\"x\""] { #expect(try JSONDecoder().decode(PlayerProgress.self, from: Data("{\"gold\":\(junk)}".utf8)).gold.isEmpty) }
    }
    /// the market sold two putters and two balls once. Bought there, they are yours in the coin tabs, worn if they were, and
    /// their gold balls are back; the receipt stays, so a build that still sells them knows
    @Test func gearTheMarketOnceSoldStaysYoursAndIsPaidBack() throws {
        let c = Catalog.shared
        for (id, slot, was) in [("g15", "putter", 28), ("g16", "ball", 30), ("g23", "putter", 24), ("g24", "ball", 26)] {
            #expect(shop.gold(id) == nil && (shop.price(id) ?? 0) >= 1000, "\(id)")
            var p = PlayerProgress(catalog: c); p.coins = 9999
            for h in c.holes(course: 1) + c.holes(course: 2) { _ = p.findLost(h.key) }
            let g1 = p.buyGold("g1", shop: shop, catalog: c); #expect(g1)
            p.gold[id] = was; p.equipped[slot] = id
            p = try JSONDecoder().decode(PlayerProgress.self, from: JSONEncoder().encode(p)); p.repairGear(shop)
            #expect(p.owned.contains(id) && p.equipped[slot] == id && p.coinGear(slot, shop: shop) == id && p.gold == ["g1": 3, id: was], "\(id)")
            #expect(p.goldSpent(shop) == 3 && p.goldLeft(shop, catalog: c) == p.goldFound(c) - 3, "\(id)")
            // not for sale a second time, for either money
            let coins = p.coins, again = p.buy(id, shop: shop), gold = p.buyGold(id, shop: shop, catalog: c)
            #expect(!again && !gold && p.coins == coins, "\(id)")
            // off and on again like any other, and the same after another look and a join with a save that never had it
            p.equip(slot == "ball" ? "b1" : "p1", shop: shop); #expect(p.coinGear(slot, shop: shop) != id)
            p.equip(id, shop: shop); #expect(p.coinGear(slot, shop: shop) == id)
            let twice = { var q = p; q.repairGear(self.shop); return q }(), joined = p.merged(with: PlayerProgress(catalog: c))
            #expect(twice == p && joined.owned.contains(id) && joined.gold[id] == was && joined.goldSpent(shop) == 3 && joined.coins == coins, "\(id)")
        }
        // a receipt that is junk still owns it; bought for coins, there is no receipt and no gold spent
        var odd = try JSONDecoder().decode(PlayerProgress.self, from: Data(#"{"gold":{"g23":"free"}}"#.utf8)); odd.repairGear(shop)
        #expect(odd.owned.contains("g23") && odd.goldSpent(shop) == 0)
        // but only the four were ever sold for gold balls: a receipt for anything else that costs coins is nothing, as on the web
        odd = try JSONDecoder().decode(PlayerProgress.self, from: Data(#"{"gold":{"p30":5,"b9":3}}"#.utf8)); odd.repairGear(shop)
        #expect(odd.owned == ["p1", "b1"] && odd.gold.isEmpty)
        var p = PlayerProgress(catalog: c); p.coins = 5000
        let ok = p.buy("g24", shop: shop)
        #expect(ok && p.coins == 5000 - shop.price("g24")! && p.gold.isEmpty && p.equipped["ball"] == "g24")
    }
    /// a newer build's purchase: kept, counted as spent, never worn
    @Test func aNewerBuildsReceiptIsKeptAndSpent() throws {
        let c = Catalog.shared
        var p = try JSONDecoder().decode(PlayerProgress.self, from: Data(#"{"gold":{"g900":7,"g901":0,"g902":2.5,"g904":9000000000000000000,"g905":9000000000000000000,"x5":3},"equipped":{"trail":"g900"}}"#.utf8))
        #expect(p.goldSpent(shop) > 0)
        p.repairGear(shop)
        #expect(p.gold == ["g900": 7, "g904": 9999, "g905": 9999] && p.equipped == ["putter": "p1", "ball": "b1"])
        p.gold = ["g900": 7]; for h in c.holes(course: 1).prefix(9) { _ = p.findLost(h.key) }
        #expect(p.goldLeft(shop, catalog: c) == 2 && p.merged(with: PlayerProgress(catalog: c)).goldLeft(shop, catalog: c) == 2)
    }
    /// one bad worn item must cost that item only, never the save
    @Test func aBadEquippedValueDoesNotLoseTheSave() throws {
        for (bad, trail) in [(#"{"putter":7,"ball":null,"trail":"g1","sink":["g2"]}"#, true), ("5", false), ("[1]", false), ("null", false)] {
            var p = try JSONDecoder().decode(PlayerProgress.self, from: Data(#"{"holes":{"1-1":{"best":1,"stars":3}},"coins":40,"gold":{"g1":3},"equipped":\#(bad)}"#.utf8))
            p.repairGear(shop)
            #expect(p.holes["1-1"]?.best == 1 && p.coins == 40 && p.gold == ["g1": 3] && p.equipped["putter"] == "p1" && p.equipped["ball"] == "b1" && (p.equipped["trail"] == "g1") == trail, Comment(rawValue: bad))
        }
    }
}

@Suite struct CloudMerge {
    /// gold: receipts are united, so nothing bought is lost, refunded or paid for twice, in any order
    @Test func goldSpendingSurvivesAnyMerge() {
        let c = Catalog.shared, shop = Shop.shared, ids = ["g1", "g4"], keys = c.holes(course: 1).map(\.key)
        var base = PlayerProgress(catalog: c); for k in keys.prefix(9) { _ = base.findLost(k) }
        var a = base, b = base
        let gotA = a.buyGold(ids[0], shop: shop, catalog: c)          // 3
        #expect(a.merged(with: base).goldLeft(shop, catalog: c) == 6 && base.merged(with: a).goldLeft(shop, catalog: c) == 6)
        let gotB = b.buyGold(ids[1], shop: shop, catalog: c)          // 8: the same nine gold balls spent again
        #expect(gotA && gotB)
        _ = b.findLost(keys[9])
        let m = a.merged(with: b), n = b.merged(with: a)
        #expect(m.gold == n.gold && m.gold == [ids[0]: 3, ids[1]: 8] && m.goldFound(c) == 10 && m.goldLeft(shop, catalog: c) == 0)
        #expect(m.merged(with: a).merged(with: b).merged(with: base) == m)
        // the debt is paid off by finding more, then there is gold to spend again
        var later = m; for k in keys[10..<14] { _ = later.findLost(k) }
        #expect(later.goldLeft(shop, catalog: c) == 3 && later.merged(with: b).goldLeft(shop, catalog: c) == 3)
        // the same item bought on both devices is paid for once
        var d = base; _ = d.buyGold(ids[0], shop: shop, catalog: c)
        #expect(a.merged(with: d).goldSpent(shop) == 3)
    }
    /// what is owned, spent and worn never depends on which device merges
    @Test func ownershipAndWhatIsWornMergeTheSameBothWays() {
        let c = Catalog.shared, shop = Shop.shared
        var a = PlayerProgress(catalog: c); a.coins = 500
        for h in c.holes(course: 1) { _ = a.findLost(h.key) }
        var b = a
        let bought = [a.buyGold("g1", shop: shop, catalog: c), a.buy("p2", shop: shop), b.buyGold("g4", shop: shop, catalog: c), b.buy("b2", shop: shop)]
        b.gold["g900"] = 2
        #expect(bought.allSatisfy { $0 })
        let m = a.merged(with: b), n = b.merged(with: a)
        #expect(m.gold == n.gold && m.gold == ["g1": 3, "g4": 8, "g900": 2] && Set(m.owned) == Set(n.owned) && Set(m.owned).isSuperset(of: ["p2", "b2"]))
        #expect(m.goldSpent(shop) == 13 && n.goldSpent(shop) == 13 && m.goldLeft(shop, catalog: c) == n.goldLeft(shop, catalog: c) && m.coins == n.coins && m.coinsSpent == n.coinsSpent)
        #expect(a.equipped != b.equipped && m.equipped == n.equipped)
    }
    @Test func aPurchaseIsNotRefundedByAnOlderCopy() {
        var old = PlayerProgress(catalog: Catalog.shared)
        _ = old.payFinish("1-1", score: 1, par: 3, shop: Shop.shared)   // 60 coins
        var now = old
        let bought = now.buy("p2", shop: Shop.shared)                   // spends 40
        #expect(bought)
        _ = now.spendMulligan()
        let m = now.merged(with: old), n = old.merged(with: now)
        #expect(m.coins == 20 && n.coins == 20 && m.owned.contains("p2"))
        #expect(m.mulligans == old.mulligans - 1 && n.mulligans == m.mulligans)
        // earnings on both sides since the split are kept
        var a = now, b = old
        _ = a.payFinish("1-2", score: 2, par: 3, shop: Shop.shared)
        _ = b.payFinish("1-3", score: 2, par: 3, shop: Shop.shared)
        #expect(a.merged(with: b).coins >= a.coins)
    }
}
