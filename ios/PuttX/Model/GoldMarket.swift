// The gold market's logic, apart from how it looks (Scenes/GoldMarketView.swift draws it): the picked item,
// what a tap on a card and on the big button do, and what to call things for VoiceOver.
import Foundation
import Observation
import PuttXCore

@MainActor @Observable
final class GoldMarket {
    /// what the button did, for the shop to answer
    enum Outcome { case bought, short, worn, takenOff }

    let items = Shop.shared.gold
    private(set) var picked = Shop.shared.gold[0].id
    @ObservationIgnored private let app: AppModel

    init(_ app: AppModel) { self.app = app }
    /// it opens on something worn, else on the first item. `shot`: on this one, for a screenshot
    func open(_ shot: String?) {
        app.noteGold()
        let p = app.progress
        picked = shot.flatMap { Shop.shared.gold($0)?.id } ?? items.first { p.goldWorn($0.kind, shop: .shared)?.id == $0.id }?.id ?? items[0].id
    }

    var item: ShopGold { items.first { $0.id == picked } ?? items[0] }
    var coins: Int { app.progress.coins }
    var left: Int { app.progress.goldLeft(.shared, catalog: app.catalog) }
    var found: Int { app.progress.goldFound(app.catalog) }
    /// the picked item waits on a feat, done or not, until it is bought
    var guarded: Bool { let o = offer(item); return !o.owned && o.feat != nil }
    /// the ball that rolls in the preview
    var ball: String { app.progress.wornGear("ball", shop: .shared) }
    func offer(_ g: ShopGold) -> GoldOffer { app.progress.offer(g, shop: .shared, catalog: app.catalog) }

    /// the switch over the stage: all the gold you own on, or all of it off. There is none until something is owned
    var owns: Bool { items.contains { app.progress.gold[$0.id] != nil } }
    var on: Bool { app.progress.goldOn(.shared) }
    func wears(_ slot: String) -> Bool { app.progress.goldWorn(slot, shop: .shared) != nil }
    func flip() { app.switchGold() }

    /// a card: pick it, hear it before it is bought, and put it on if it is yours
    func pick(_ id: String) {
        guard let g = Shop.shared.gold(id) else { return }
        picked = id
        let o = offer(g)
        if !o.owned { GoldSounds.play(g.style) } else if !o.worn { app.progress.equip(id, shop: .shared); app.save() }
    }
    /// the big button: buy it, put it on, or take it off
    func act() -> Outcome {
        let g = item
        switch offer(g).act {
        case .takeOff: app.progress.takeOffGold(g.id, shop: .shared); app.save(); return .takenOff
        case .wear: app.progress.equip(g.id, shop: .shared); app.save(); return .worn
        case .buy, .short:
            guard app.progress.buyGold(g.id, shop: .shared, catalog: app.catalog) else { return .short }
            app.save(); GoldSounds.play(g.style)
            return .bought
        }
    }

    func label(_ g: ShopGold) -> String {
        let o = offer(g)
        return "gold \(GoldMarket.spoken[g.kind] ?? g.kind), \(g.style)" + (o.worn ? ", equipped" : o.owned ? ", owned" : ", costs \(o.price) gold balls") + (o.owned ? "" : o.feat.map { ", done \($0.n) of \($0.of)" } ?? "")
    }
    var actLabel: String { switch offer(item).act { case .takeOff: "take off"; case .wear: "equip"; case .buy, .short: "buy for \(item.price) gold balls" } }
    static let spoken = ["sink": "cup celebration", "ace": "hole in one celebration"]
}
