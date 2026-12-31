// Saves as the app of 30 December 2026 read, merged and wrote them, frozen: the new code must live beside it on another
// device, and the tests show what it loses. A copy of PlayerProgress and repairGear at 52e4b365. Do not update it.
import Foundation
@testable import PuttXCore

struct TodaysSave: Sendable, Codable, Equatable {
    struct HoleRecord: Sendable, Codable, Equatable { var best: Int, stars: Int }
    var v = 2
    var holes: [String: HoleRecord] = [:]
    var worlds: [Int]
    var sound = true
    var hand = "R"
    var neon = false
    /// how many are playing, 1 to 4, chosen in the options: with two or more a course tees off as pass and play
    var players = 1
    var mulligans = 5
    var coins = 0
    /// all coins and tokens ever spent: they only grow, so two devices' saves merge without a refund
    /// (earned is balance + spent, the merge keeps the most earned and the most spent)
    var coinsSpent = 0
    /// birdies, eagles, albatrosses and aces, counted for life
    var tally: [String: Int] = [:]
    var mulligansSpent = 0
    var owned: [String] = []
    var equipped: [String: String] = [:]
    /// the gold market's receipts: item id -> gold balls paid (Shop.swift); the found ones stay in `lost`
    var gold: [String: Int] = [:]
    /// lost balls found (key -> 1), goals met (key -> bits), the daily hole
    var lost: [String: Int] = [:]
    var obj: [String: Int] = [:]
    var daily: DailyRecord?
    /// each hole's best run as putt inputs (angle, power, hole time), replayed as the ghost; inputs only
    /// mean the same run under the same physics, so a new physics version drops them
    var ghosts: [String: [[Double]]] = [:]
    /// holes that already paid the first-clear bonus (nil in a save from before the shop: every hole
    /// finished by then counts as paid)
    var firsts: [String]?
    var phys = TodaysSave.physVersion
    static let physVersion = 6

    static let coinMax = 999_999

    /// a profile in use: a hole finished, or a party set up (a party saves no holes)
    var started: Bool { !holes.isEmpty || players > 1 }

    init() { firsts = []; worlds = [1]; repairGear(Shop.shared) }

    /// a save from any version: anything missing takes its default, so old saves always load
    init(from d: Decoder) throws {
        let c = try d.container(keyedBy: CodingKeys.self)
        v = try c.decodeIfPresent(Int.self, forKey: .v) ?? 2
        holes = try c.decodeIfPresent([String: HoleRecord].self, forKey: .holes) ?? [:]
        worlds = try c.decodeIfPresent([Int].self, forKey: .worlds) ?? [1]
        sound = try c.decodeIfPresent(Bool.self, forKey: .sound) ?? true
        hand = try c.decodeIfPresent(String.self, forKey: .hand) ?? "R"
        neon = try c.decodeIfPresent(Bool.self, forKey: .neon) ?? false
        players = ((try? c.decodeIfPresent(Int.self, forKey: .players)) ?? nil) ?? 1
        if !(1...4).contains(players) { players = 1 }
        mulligans = try c.decodeIfPresent(Int.self, forKey: .mulligans) ?? 5
        coins = try c.decodeIfPresent(Int.self, forKey: .coins) ?? 0
        coinsSpent = max(0, (try? c.decodeIfPresent(Int.self, forKey: .coinsSpent)) ?? 0)
        tally = ((try? c.decodeIfPresent([String: Int].self, forKey: .tally)) ?? [:]).filter { ["birdie", "eagle", "alb", "ace"].contains($0.key) && $0.value >= 0 }
        mulligansSpent = max(0, (try? c.decodeIfPresent(Int.self, forKey: .mulligansSpent)) ?? 0)
        owned = try c.decodeIfPresent([String].self, forKey: .owned) ?? []
        // entry by entry: one bad value costs that item (repairGear puts the starter back), never the save
        equipped = ((try? c.decodeIfPresent([String: Worn].self, forKey: .equipped)) ?? [:]).compactMapValues(\.id)
        // one bad receipt must not take the others with it: read as 0, repairGear sets the list price
        gold = ((try? c.decodeIfPresent([String: Receipt].self, forKey: .gold)) ?? [:]).mapValues(\.paid)
        lost = (try? c.decodeIfPresent([String: Int].self, forKey: .lost)) ?? [:]
        obj = (try? c.decodeIfPresent([String: Int].self, forKey: .obj)) ?? [:]
        daily = try? c.decodeIfPresent(DailyRecord.self, forKey: .daily)
        ghosts = (try? c.decodeIfPresent([String: [[Double]]].self, forKey: .ghosts)) ?? [:]
        firsts = (try? c.decodeIfPresent([String].self, forKey: .firsts)) ?? nil
        phys = (try? c.decodeIfPresent(Int.self, forKey: .phys)) ?? 0
        if phys != TodaysSave.physVersion { ghosts = [:]; phys = TodaysSave.physVersion }
        // repairExtras: tokens in range, goal bits in range
        if mulligans < 0 { mulligans = 5 }
        mulligans = Swift.min(mulligans, 9999)
        lost = lost.filter { $0.value == 1 }
        obj = obj.filter { (1...7).contains($0.value) }
        if let d = daily, !(1...99).contains(d.best) || d.streak < 1 { daily = nil }
    }

    private struct Receipt: Decodable {
        let paid: Int
        init(from d: Decoder) throws { paid = (try? d.singleValueContainer().decode(Int.self)) ?? 0 }
    }

    private struct Worn: Decodable {
        let id: String?
        init(from d: Decoder) throws { id = try? d.singleValueContainer().decode(String.self) }
    }

    /// two saves of the same profile, merged with nothing lost: bests only go down, stars only go up,
    /// open courses only grow. Order does not matter, so two devices always agree (iCloud).
    func merged(with o: TodaysSave) -> TodaysSave {
        var m = self
        for (k, r) in o.holes {
            if let a = m.holes[k] { m.holes[k] = HoleRecord(best: Swift.min(a.best, r.best), stars: Swift.max(a.stars, r.stars)) } else { m.holes[k] = r }
        }
        m.worlds = Array(Set(worlds).union(o.worlds)).sorted()
        // nothing bought on one device comes back on the other, and nothing earned is lost
        let earned = Swift.max(coins + coinsSpent, o.coins + o.coinsSpent), spent = Swift.max(coinsSpent, o.coinsSpent)
        m.coinsSpent = spent; m.coins = Swift.max(0, Swift.min(TodaysSave.coinMax, earned - spent))
        let got = Swift.max(mulligans + mulligansSpent, o.mulligans + o.mulligansSpent), used = Swift.max(mulligansSpent, o.mulligansSpent)
        m.mulligansSpent = used; m.mulligans = Swift.max(0, Swift.min(9999, got - used))
        m.owned = Array(Set(owned).union(o.owned)).sorted()
        // a receipt is the item and the spending in one, so neither can be lost or counted twice
        m.gold.merge(o.gold) { Swift.max($0, $1) }
        m.lost.merge(o.lost) { a, _ in a }
        m.obj.merge(o.obj) { $0 | $1 }
        m.tally.merge(o.tally) { Swift.max($0, $1) }
        // the ghost of the better run (fewer putts) wins
        if firsts != nil || o.firsts != nil { m.firsts = Array(Set(firsts ?? []).union(o.firsts ?? [])).sorted() }
        m.ghosts.merge(o.ghosts) { a, b in b.count < a.count ? b : a }
        if let b = o.daily {
            if let a = m.daily, a.d == b.d { m.daily = DailyRecord(d: a.d, best: Swift.min(a.best, b.best), streak: Swift.max(a.streak, b.streak)) }
            else if m.daily == nil || b.d > m.daily!.d { m.daily = b }
        }
        return m
    }

    /// shopRepair: the starter gear is always owned, equipped gear is owned gear of its kind
    mutating func repairGear(_ shop: Shop) {
        let sp = shop.starter["putter"] ?? "p1", sb = shop.starter["ball"] ?? "b1"
        var seen = Set<String>(), list: [String] = []
        for id in [sp, sb] + owned where shop.price(id) != nil && seen.insert(id).inserted { list.append(id) }
        owned = list
        // gold receipts: 1 to the list price, anything odd was bought at the list price. An id this version
        // does not know is a newer build's purchase: kept, and still spent, so no older build erases or refunds it
        gold = gold.reduce(into: [:]) { out, r in
            if let g = shop.gold(r.key) { out[r.key] = r.value >= 1 ? Swift.min(r.value, g.price) : g.price }
            else if TodaysSave.isGoldId(r.key) && r.value >= 1 { out[r.key] = Swift.min(r.value, 9999) }
        }
        for (slot, id) in equipped where !["putter", "ball"].contains(slot) && !(gold[id] != nil && shop.gold(id)?.kind == slot) { equipped[slot] = nil }
        func worn(_ slot: String) -> Bool { equipped[slot].map { gold[$0] != nil && shop.gold($0)?.kind == slot } ?? false }
        if !worn("putter") && !(equipped["putter"].map { owned.contains($0) && shop.putter($0) != nil } ?? false) { equipped["putter"] = sp }
        if !worn("ball") && !(equipped["ball"].map { owned.contains($0) && shop.ball($0) != nil } ?? false) { equipped["ball"] = sb }
        coins = Swift.max(0, Swift.min(TodaysSave.coinMax, coins))
    }
    static func isGoldId(_ id: String) -> Bool { id.utf8.count > 1 && id.utf8.first == 103 && id.utf8.dropFirst().allSatisfy { (48...57).contains($0) } }
}
