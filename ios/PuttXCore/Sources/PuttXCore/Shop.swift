// The pro shop (src/shop.js), its stock read from shop.json (export-ios writes it from shop.js):
// putters change how a swing gesture becomes a putt (Feel), never the physics; balls are looks.
// Coins come from finishing holes and only ever go down by buying.

import Foundation

public struct ShopPutter: Sendable, Codable, Identifiable {
    public struct Look: Sendable, Codable { public let head: String, shaft: String, grip: String, metal: Double; public let shape: String?, style: String?; /// it sheds a little gold through the stroke
        public let dust: Int? }
    public let id: String, price: Int
    /// forgiveness levels 0...4: contact, tempo, line
    public let f: [Int]
    public let look: Look
}
public struct ShopBall: Sendable, Codable, Identifiable {
    public let id: String, price: Int
    public let base: String, band: String, mark: String, pat: String
    public let rough: Double?, metal: Double?, glow: Double?, pulse: Int?
    /// the one with a crown over it
    public var crowned: Bool { pat == "royal" }
}
/// the gold market: effects paid for in gold balls (the hidden lost balls); `feat` must be done as well
public struct ShopGold: Sendable, Codable, Identifiable {
    /// kind ace (holes with a best of 1), goals (holes with all three goals), course or world (one of them swept)
    public struct Feat: Sendable, Codable { public let kind: String, n: Int? }
    public let id: String, kind: String, style: String, price: Int
    public let feat: Feat?
}
public struct ShopPack: Sendable, Codable, Identifiable { public let id: String, n: Int, price: Int }

public final class Shop: Sendable {
    public struct Coin: Sendable, Codable { public let finish: Int, under: Int, ace: Int, first: Int }
    public let coin: Coin
    public let premium: Int
    public let starter: [String: String]
    public let putters: [ShopPutter]
    public let balls: [ShopBall]
    public let packs: [ShopPack]
    public let gold: [ShopGold]

    private struct File: Codable { let coin: Coin; let premium: Int; let starter: [String: String]; let putters: [ShopPutter]; let balls: [ShopBall]; let packs: [ShopPack]; let gold: [ShopGold] }
    public init(json: Data) throws {
        let f = try JSONDecoder().decode(File.self, from: json)
        coin = f.coin; premium = f.premium; starter = f.starter; putters = f.putters; balls = f.balls; packs = f.packs; gold = f.gold
    }
    public static let shared: Shop = {
        let u = Bundle.module.url(forResource: "shop", withExtension: "json")!
        return try! Shop(json: Data(contentsOf: u))
    }()

    public func putter(_ id: String) -> ShopPutter? { putters.first { $0.id == id } }
    public func ball(_ id: String) -> ShopBall? { balls.first { $0.id == id } }
    public func gold(_ id: String) -> ShopGold? { gold.first { $0.id == id } }
    public func price(_ id: String) -> Int? { putter(id)?.price ?? ball(id)?.price }

    /// coins for one finished hole: 5, 10 a stroke under par, 25 for an ace, 10 the first time
    public func coinsFor(score: Int, par: Int, first: Bool) -> Int {
        guard score >= 1 else { return coin.finish }
        let p = par > 0 ? par : score
        return coin.finish + coin.under * max(0, p - score) + (score == 1 ? coin.ace : 0) + (first ? coin.first : 0)
    }
    /// the stroke feel a putter gives: each level is 10% kinder (sweet and tempoDead grow, the rest shrink)
    public func feel(_ putterId: String) -> Feel {
        let f = putter(putterId)?.f ?? [0, 0, 0], base = Feel()
        if f.allSatisfy({ $0 == 0 }) { return base }
        func up(_ l: Int) -> Double { 1 + 0.1 * Double(min(4, max(0, l))) }
        var o = base
        o.sweet = base.sweet * up(f[0]); o.toeLoss = base.toeLoss / up(f[0]); o.twist = base.twist / up(f[0])
        o.tempoDead = base.tempoDead * up(f[1])
        o.pathK = base.pathK / up(f[2])
        return o
    }
}

extension PlayerProgress {
    /// shopRepair: the starter gear is always owned, equipped gear is owned gear of its kind
    public mutating func repairGear(_ shop: Shop) {
        let sp = shop.starter["putter"] ?? "p1", sb = shop.starter["ball"] ?? "b1"
        var seen = Set<String>(), list: [String] = []
        // an id this version does not know is a newer build's purchase: kept
        // a putter or ball bought when the gold market sold them (only those ever had a gold item's id) has a receipt: it is owned like any other
        let moved = gold.keys.filter { PlayerProgress.isGoldId($0) && shop.price($0) != nil }.sorted()
        for id in [sp, sb] + owned + moved where (shop.price(id) != nil || PlayerProgress.isItemId(id)) && seen.insert(id).inserted { list.append(id) }
        owned = list
        // gold receipts: 1 to the list price, anything odd was bought at the list price. An id this version
        // does not know is a newer build's purchase: kept, and still spent, so no older build erases or refunds it
        gold = gold.reduce(into: [:]) { out, r in
            if let g = shop.gold(r.key) { out[r.key] = r.value >= 1 ? Swift.min(r.value, g.price) : g.price }
            // and that receipt stays, for a build that still sells them there
            else if moved.contains(r.key) { out[r.key] = Swift.max(1, Swift.min(r.value, PlayerProgress.goldMax)) }
            else if PlayerProgress.isGoldId(r.key) && r.value >= 1 { out[r.key] = Swift.min(r.value, PlayerProgress.goldMax) }
        }
        for (slot, id) in equipped where !["putter", "ball"].contains(slot) && !(gold[id] != nil && shop.gold(id)?.kind == slot) { equipped[slot] = nil }
        if !(equipped["putter"].map { owned.contains($0) && shop.putter($0) != nil } ?? false) { equipped["putter"] = sp }
        if !(equipped["ball"].map { owned.contains($0) && shop.ball($0) != nil } ?? false) { equipped["ball"] = sb }
        coins = Swift.max(0, Swift.min(PlayerProgress.coinMax, coins))
    }
    /// a finished hole's coins (onHoleFinished): the first-clear bonus once per hole
    public mutating func payFinish(_ key: String, score: Int, par: Int, shop: Shop) -> Int {
        let first = firsts.map { !$0.contains(key) } ?? (holes[key] == nil)
        if firsts == nil { firsts = Array(holes.keys).filter { $0 != key }.sorted() }
        if first { firsts!.append(key) }
        let n = shop.coinsFor(score: score, par: par, first: first)
        coins = Swift.min(PlayerProgress.coinMax, coins + n)
        return n
    }
    /// buy (and wear) an item; short of coins nothing changes
    public mutating func buy(_ id: String, shop: Shop) -> Bool {
        guard let price = shop.price(id), !owned.contains(id), coins >= price else { return false }
        coins -= price; coinsSpent += price; owned.append(id)
        equip(id, shop: shop)
        return true
    }
    public mutating func equip(_ id: String, shop: Shop) {
        if gold[id] != nil, let g = shop.gold(id) { equipped[g.kind] = id; return }
        guard owned.contains(id) else { return }
        if shop.putter(id) != nil { equipped["putter"] = id } else if shop.ball(id) != nil { equipped["ball"] = id }
    }
    /// a pack of mulligan tokens for coins
    public mutating func buyPack(_ id: String, shop: Shop) -> Bool {
        guard let p = shop.packs.first(where: { $0.id == id }), coins >= p.price else { return false }
        coins -= p.price; coinsSpent += p.price; mulligans = Swift.min(9999, mulligans + p.n)
        return true
    }

    /// the putter or ball in use; the starter for one this build does not know
    public func coinGear(_ slot: String, shop: Shop) -> String {
        if let id = equipped[slot], slot == "putter" ? shop.putter(id) != nil : shop.ball(id) != nil { return id }
        return shop.starter[slot] ?? (slot == "putter" ? "p1" : "b1")
    }

    // MARK: the gold market (src/shop.js): `lost` is what was found and never goes down, `gold` holds a
    // receipt for each item bought, and what is left to spend is the difference
    public func goldFound(_ c: Catalog) -> Int { lost.filter { $0.value == 1 && c.hole($0.key) != nil }.count }
    /// (a putter or ball it once sold is a coin item now: that receipt is not spent any more)
    public func goldSpent(_ shop: Shop) -> Int {
        gold.reduce(0) { $0 + (shop.price($1.key) == nil && PlayerProgress.isGoldId($1.key) ? Swift.max(0, Swift.min(PlayerProgress.goldMax, $1.value)) : 0) }
    }
    /// a gold item's id, known to this build or not: g and a number
    static func isGoldId(_ id: String) -> Bool { id.utf8.count > 1 && id.utf8.first == 103 && id.utf8.dropFirst().allSatisfy { (48...57).contains($0) } }
    /// any item's id, known to this build or not: a letter or two and a number
    static func isItemId(_ id: String) -> Bool {
        let a = id.utf8.prefix { (97...122).contains($0) }.count, n = id.utf8.dropFirst(a)
        return (1...2).contains(a) && (1...5).contains(n.count) && n.allSatisfy { (48...57).contains($0) }
    }
    static let goldMax = 9999
    /// two devices that both spent the same gold balls can owe more than was found: 0 left, never less
    public func goldLeft(_ shop: Shop, catalog c: Catalog) -> Int { Swift.max(0, goldFound(c) - goldSpent(shop)) }
    /// how far along a feat is; for a course or a world, the best one's count and which it is
    public func goldFeat(_ feat: ShopGold.Feat, catalog c: Catalog) -> (n: Int, of: Int, course: Int?) {
        let want = feat.n ?? 0
        if feat.kind == "ace" { return (Swift.min(want, holes.filter { $0.value.aced && c.hole($0.key) != nil }.count), want, nil) }
        if feat.kind == "goals" { return (Swift.min(want, obj.filter { $0.value == 7 && c.hole($0.key) != nil }.count), want, nil) }
        var best: (n: Int, of: Int, course: Int?)?
        for w in c.playableWorlds {
            for cs in feat.kind == "world" ? [c.courses(ofWorld: w)] : c.courses(ofWorld: w).map({ [$0] }) {
                let hs = cs.flatMap(c.holes(course:)), n = hs.filter { lost[$0.key] == 1 || (obj[$0.key] ?? 0) & 4 != 0 }.count
                if best == nil || Double(n) / Double(hs.count) > Double(best!.n) / Double(best!.of) { best = (n, hs.count, cs[0]) }
            }
        }
        return best ?? (0, 1, nil)
    }
    public func goldMet(_ g: ShopGold, catalog c: Catalog) -> Bool { g.feat.map { let f = goldFeat($0, catalog: c); return f.n >= f.of } ?? true }
    /// buy (and wear) a gold item; short of gold balls or of its feat nothing changes
    public mutating func buyGold(_ id: String, shop: Shop, catalog c: Catalog) -> Bool {
        guard let g = shop.gold(id), gold[id] == nil, goldLeft(shop, catalog: c) >= g.price, goldMet(g, catalog: c) else { return false }
        gold[id] = g.price
        equip(id, shop: shop)
        return true
    }
}
