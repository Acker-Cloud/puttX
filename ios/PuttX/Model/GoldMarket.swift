// The gold market's logic, apart from how it looks (Scenes/GoldMarketView.swift draws it): which kind is open, which
// of its choices is in use or being looked at, what a tap does, and what to call things for VoiceOver.
import Foundation
import Observation
import PuttXCore

@MainActor @Observable
final class GoldMarket {
    /// the six kinds, in the order a hole shows them, and what each is called on its tile
    static let kinds = ["trail", "sink", "flag", "ace", "ball", "putter"]
    static func name(_ kind: String) -> Lab.Word { switch kind { case "trail": .streak; case "sink": .cup; case "flag": .flag; case "ace": .ace; case "ball": .ball; default: .putter } }

    /// the kind whose choices are out
    private(set) var kind = kinds[0]
    /// one of them that is not yours yet: it plays in the preview, and can be bought
    private(set) var looking: ShopGold?
    @ObservationIgnored private let app: AppModel

    init(_ app: AppModel) { self.app = app }
    /// it opens on the first kind. `shot`: on this item, for a screenshot
    func open(_ shot: String?) {
        app.noteGold()
        guard let g = shot.flatMap({ Shop.shared.gold($0) }) else { return }
        kind = g.kind; looking = owned(g) ? nil : g
    }

    var left: Int { app.progress.goldLeft(.shared, catalog: app.catalog) }
    var found: Int { app.progress.goldFound(app.catalog) }
    var coins: Int { app.progress.coins }
    func offer(_ g: ShopGold) -> GoldOffer { app.progress.offer(g, shop: .shared, catalog: app.catalog) }
    private func owned(_ g: ShopGold) -> Bool { app.progress.gold[g.id] != nil }

    // MARK: what is in use
    /// the gold a kind wears. None: it is off, or it is your own ball or putter
    func worn(_ kind: String) -> ShopGold? { app.progress.goldWorn(kind, shop: .shared) }
    /// your own ball or putter, the choice that is not gold. The other kinds have none: theirs is off
    func own(_ kind: String) -> String? { kind == "ball" || kind == "putter" ? app.ownGear(kind) : nil }
    /// all of it: on while any gold is worn. Nothing to switch until something is owned
    var owns: Bool { !app.progress.gold.isEmpty && Shop.shared.gold.contains(where: owned) }
    var on: Bool { app.progress.goldOn(.shared) }
    func flip() { looking = nil; app.switchGold() }

    // MARK: the open kind
    var choices: [ShopGold] { Shop.shared.gold.filter { $0.kind == kind } }
    /// what the preview plays: the one looked at, else the one in use
    var shown: ShopGold? { looking ?? worn(kind) }
    func show(_ k: String) { kind = k; looking = nil }
    /// the first choice: off, or your own
    func chooseNone() { looking = nil; if let g = worn(kind) { app.toggleGold(g.id) } }
    /// yours: it is in use at once, in the place of what was. Not yours: seen and heard
    func choose(_ g: ShopGold) {
        guard owned(g) else { looking = g; GoldSounds.play(g.style); return }
        looking = nil
        if worn(kind)?.id != g.id { app.toggleGold(g.id) }
    }
    /// buys the one looked at, and it is in use
    func buy() -> Bool {
        guard let g = looking, app.progress.buyGold(g.id, shop: .shared, catalog: app.catalog) else { return false }
        app.save(); GoldSounds.play(g.style); looking = nil
        return true
    }

    // MARK: read aloud
    static let spoken = ["trail": "ball streak", "sink": "cup celebration", "ace": "hole in one celebration"]
    func label(_ g: ShopGold) -> String {
        let o = offer(g)
        return "\(g.style) \(GoldMarket.spoken[g.kind] ?? g.kind)" + (o.worn ? ", in use" : o.owned ? ", yours" : ", costs \(o.price) gold balls") + (o.owned ? "" : o.feat.map { ", done \($0.n) of \($0.of)" } ?? "")
    }
    func said(_ kind: String) -> String { (GoldMarket.spoken[kind] ?? kind) + ", " + (worn(kind)?.style ?? (own(kind) == nil ? "off" : "your own")) }
}
