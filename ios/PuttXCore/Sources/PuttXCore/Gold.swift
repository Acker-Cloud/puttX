// The gold market's rules (src/shop.js): what is worn in each slot, what a card and the panel offer.
// Looks only: nothing here reaches the sim, the aim, the power or a par.
import Foundation

/// what the market can do with an item right now
public struct GoldOffer: Sendable, Equatable {
    /// buy it, not yet (gold balls or its feat are missing), put it on, take it off
    public enum Act: Sendable { case buy, short, wear, takeOff }
    public struct Feat: Sendable, Equatable { public let kind: String, n: Int, of: Int, course: Int? }
    public let owned: Bool, worn: Bool
    /// gold balls toward the price, never more than it
    public let have: Int, price: Int
    public let feat: Feat?
    /// its feat is not done yet
    public var locked: Bool { !owned && (feat.map { $0.n < $0.of } ?? false) }
    public var act: Act { worn ? .takeOff : owned ? .wear : locked || have < price ? .short : .buy }
}

extension PlayerProgress {
    /// the gold item worn in a slot (trail, sink, ace, flag); only one that is owned
    public func goldWorn(_ slot: String, shop: Shop) -> ShopGold? {
        guard let id = equipped[slot], gold[id] != nil, let g = shop.gold(id), g.kind == slot else { return nil }
        return g
    }
    /// off again: its slot is left empty
    public mutating func takeOffGold(_ id: String, shop: Shop) {
        guard let g = shop.gold(id), equipped[g.kind] == id else { return }
        equipped[g.kind] = nil
    }
    /// one item you own, on or off. On, it takes the place of what its kind wore: there is one of each kind at a time
    public mutating func toggleGold(_ id: String, _ rack: inout GoldRack, shop: Shop) {
        guard let g = shop.gold(id), gold[id] != nil else { return }
        rack.note(self, shop: shop)
        if goldWorn(g.kind, shop: shop)?.id == id { takeOffGold(id, shop: shop) } else { equip(id, shop: shop) }
    }
    /// any gold is worn
    public func goldOn(_ shop: Shop) -> Bool { GoldRack.slots.contains { goldWorn($0, shop: shop) != nil } }
    /// the market's switch. Any gold worn: all of it off. None worn: every slot you own something for is filled, with what it
    /// last wore, or the dearest
    public mutating func switchGold(_ rack: inout GoldRack, shop: Shop) {
        rack.note(self, shop: shop)
        let off = goldOn(shop)
        for slot in GoldRack.slots {
            if off {
                if let g = goldWorn(slot, shop: shop) { takeOffGold(g.id, shop: shop) }
            } else {
                let mine = shop.gold.filter { $0.kind == slot && gold[$0.id] != nil }
                if let g = mine.first(where: { $0.id == rack.gold[slot] }) ?? mine.max(by: { $0.price < $1.price }) { equip(g.id, shop: shop) }
            }
        }
    }
    public func offer(_ g: ShopGold, shop: Shop, catalog c: Catalog) -> GoldOffer {
        GoldOffer(owned: gold[g.id] != nil, worn: goldWorn(g.kind, shop: shop)?.id == g.id, have: Swift.min(goldLeft(shop, catalog: c), g.price), price: g.price,
                  feat: g.feat.map { f in let d = goldFeat(f, catalog: c); return .init(kind: f.kind, n: d.n, of: d.of, course: d.course) })
    }
}

/// what each slot last wore, so the market's switch can put it back
public struct GoldRack: Codable, Sendable, Equatable {
    static let slots = ["trail", "ace", "sink", "flag"]
    public var gold: [String: String] = [:]
    public init() {}
    public mutating func note(_ p: PlayerProgress, shop: Shop) {
        for slot in GoldRack.slots { if let g = p.goldWorn(slot, shop: shop) { gold[slot] = g.id } }
    }
}

/// what a hole shows of the gold market, and the gold some putters shed and the crown one ball wears: every player of a
/// party shows the profile's, but rolls a ball in their own colour, with no crown on it
public struct GoldWorn: Sendable, Equatable {
    public var trail: GoldTrail?, sink: GoldFX?, ace: GoldFX?
    /// the flag's item id
    public var flag: String?
    /// the putter sheds gold through the stroke
    public var dust = false
    /// the royal ball's crown
    public var crown = false
    public init() {}
    public init(_ p: PlayerProgress, shop: Shop, party: Bool) {
        func style(_ slot: String) -> String? { p.goldWorn(slot, shop: shop)?.style }
        trail = style("trail").flatMap(GoldTrail.init(rawValue:)); sink = style("sink").flatMap(GoldFX.init(rawValue:)); ace = style("ace").flatMap(GoldFX.init(rawValue:))
        flag = p.goldWorn("flag", shop: shop)?.id
        dust = shop.putter(p.coinGear("putter", shop: shop))?.look.dust != nil; crown = !party && shop.ball(p.coinGear("ball", shop: shop))?.crowned == true
    }
}
