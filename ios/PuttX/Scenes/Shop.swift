// The pro shop (docs/design/glass/8-shop.jpg): four tabs (putters, balls, mulligan packs, and the gold market,
// whose pieces are in GoldMarketView.swift), pages of dark cards of one size, as many as the catalog needs (they scroll
// sideways, a page at a time; the ticks under them say which), and at the left
// the picked item on its stage (Studio.swift), with what it does at the stage's foot: a putter's three forgiveness bars
// against the one you carry, a ball's colours. One big button buys (the coins fly to it, and it lands) or equips. Boxes
// from ClubLayout.shop.
import SwiftUI
import PuttXCore

struct ShopView: View {
    @Environment(AppModel.self) private var app
    @Environment(\.displayScale) private var scale
    @Environment(\.stage) private var st
    enum Tab: Hashable { case putter, ball, mull, gold }
    @State private var tab: Tab = .putter
    @State private var sel: [Tab: String] = [:]
    @State private var page: [Tab: Int] = [:]
    /// where the strip lies, whether a finger is moving it, and whether the ticks are
    @State private var place = ScrollPosition()
    @State private var dragged = false
    @State private var turning = false
    @State private var nudge = 0
    @State private var shake = 0
    /// purchases begun, those whose coins are all in, and strokes asked for by VoiceOver
    @State private var lifts = 0
    @State private var lands = 0
    @State private var tries = 0
    /// what is being paid for: its button keeps the price until the coins are in
    @State private var paying: String?
    @State private var market: GoldMarket
    init(_ app: AppModel) { _market = State(initialValue: GoldMarket(app)) }
    private let shop = Shop.shared
    private var tabs: [Tab] { [.putter, .ball, .mull, .gold] }
    private var box: ClubLayout.Shop { ClubLayout(st).shop(tabs: tabs.count) }
    private func perOf(_ t: Tab) -> Int { t == .mull ? ClubLayout.Shop.packs : ClubLayout.Shop.page }
    private var ids: [String] { tab == .putter ? shop.putters.map(\.id) : tab == .ball ? shop.balls.map(\.id) : tab == .gold ? market.shelf.map(\.id) : shop.packs.map(\.id) }
    private var strip: ShopStrip { tab == .mull ? ShopStrip(count: ids.count, cols: ClubLayout.Shop.packs, rows: 1) : tab == .gold ? ShopStrip(count: ids.count, cols: ClubLayout.Shop.cols, rows: 1) : ShopStrip(count: ids.count, cols: ClubLayout.Shop.cols, rows: ClubLayout.Shop.rows) }
    private var pages: Int { strip.pages }
    /// where the cards lie, and how tall one is: the gold market's stand in one row under its kinds
    private var shelf: CGRect { tab == .gold ? box.shelf : box.grid }
    private var tall: CGFloat { tab == .gold ? box.shelfCard : box.card(rows: strip.rows) }
    private var current: String {
        tab == .gold ? market.picked : sel[tab] ?? (tab == .mull ? "m10" : app.progress.coinGear(tab == .putter ? "putter" : "ball", shop: shop))
    }

    var body: some View {
        let box = box
        ZStack(alignment: .topLeading) {
            ShopRoom()
            ClubButton(glyph: app.shopFrom == .title ? .home : .back, id: "shopBack", label: "back") { app.go(app.shopFrom) }.at(box.back, st)
            Segment(count: tabs.count, on: tabs.firstIndex(of: tab) ?? 0, bare: true) { i, on in
                Button { pick(tabs[i]) } label: { tabIcon(tabs[i], on: on).frame(maxWidth: .infinity, maxHeight: .infinity) }
                    .buttonStyle(ClubButtonStyle(kind: .clear, feel: .toggle))
                    .tag(["shopTabPutters", "shopTabBalls", "shopTabMull", "shopTabGold"][i], ["putters", "balls", "mulligans", "gold ball market"][i])
                    .accessibilityAddTraits(on ? .isSelected : [])
            }
            .glass(st).at(box.tabs, st)
            wallet
            if tab == .gold && market.owns { GoldSwitch(market: market).at(box.gold, st) }
            stage
            if tab == .gold { GoldKinds(market: market) { market.show($0); page[.gold] = shelfPage(); SFX.tick() }.glass(st).at(box.kinds, st) }
            grid
            if pages > 1 { pager }
            CoinFlight(kind: tab == .gold ? .gold : .coin, n: lifts, from: purse, to: CGPoint(x: box.view.midX, y: box.view.minY + (box.stats.minY - box.view.minY) * 0.62))
        }
        // the shop belongs to no world: what is picked is ringed in the accent
        .environment(\.worldTint, Club.accent)
        .onAppear {
            market.open(app.marketShot)
            if app.marketShot != nil { pick(.gold) }
            for (t, k) in [(Tab.putter, "putter"), (.ball, "ball")] { let id = app.progress.coinGear(k, shop: shop); sel[t] = id; page[t] = pageOf(t, id) }
        }
    }

    // MARK: pieces
    /// coins, and beside them what the tab adds to: mulligans, or the gold balls there are to spend
    private var wallet: some View {
        Snug {
            HStack(spacing: 16) {
                purseOf(.coin, app.progress.coins)
                if tab == .mull { purseOf(.token, app.progress.mulligans) } else { purseOf(.gold, market.left) }
            }
        }
        .environment(\.figScale, box.k).foregroundStyle(.white).plate(box.wallet, st).modifier(Shake(n: shake))
        .accessibilityElement(children: .ignore)
        .tag(tab == .gold ? "goldWallet" : "shopWallet", tab == .gold ? "\(market.left) gold balls to spend, \(market.found) found, \(market.coins) coins" : tab == .mull ? "\(app.progress.coins) coins, \(app.progress.mulligans) mulligans" : "\(app.progress.coins) coins, \(market.left) gold balls")
    }
    private func purseOf(_ kind: Money.Kind, _ n: Int) -> some View { HStack(spacing: 8) { Money(kind, Club.icon); Counting(value: Double(n)) } }
    /// where the coins leave from
    private var purse: CGPoint { CGPoint(x: box.wallet.minX + box.wallet.width * (tab == .gold ? 0.68 : 0.22), y: box.wallet.midY) }
    @ViewBuilder private func tabIcon(_ t: Tab, on: Bool) -> some View {
        switch t {
        case .putter: Ic(.putter)
        case .ball: Ic(.ballg)
        case .mull: Ic(.rew)
        case .gold: Money(.gold, 33).rimmed(on)
        }
    }

    /// the item turning in the studio, its stats, and the buy or equip button
    @ViewBuilder private var stage: some View {
        let box = box
        ZStack(alignment: .topLeading) {
            let shape = RoundedRectangle(cornerRadius: st.s(Club.rBar), style: .continuous), clear = box.view.maxY - box.stats.minY
            Group {
                if tab == .mull, let pk = shop.packs.first(where: { $0.id == current }) { PackArt(n: pk.n, token: min(110, (box.view.height - clear) * 0.42)).frame(maxWidth: .infinity, maxHeight: .infinity).padding(.bottom, st.s(clear)).background(RadialGradient(colors: [Color(hex: "#3A3F48"), Club.stage], center: UnitPoint(x: 0.46, y: 0.34), startRadius: 0, endRadius: st.s(box.view.height * 0.8))) }
                else if tab == .gold && market.item.kind != "putter" { GoldPreview(id: current, ball: market.ball, held: app.marketHeld, foot: Double(clear / box.view.height)).id(current + market.ball) }
                else {
                    Studio(id: current, ball: app.progress.coinGear("ball", shop: shop), wide: Float(box.view.width / box.view.height), lifts: lifts, lands: lands, tries: tries)
                        .accessibilityElement().accessibilityAddTraits(.isButton).tag("shopStage", "try it").accessibilityAction { tries += 1 }
                }
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity).background(Club.stage)
            .overlay(alignment: .bottom) { LinearGradient(colors: [Club.ink.opacity(0), Club.ink.opacity(0.72)], startPoint: .top, endPoint: UnitPoint(x: 0.5, y: 0.6)).frame(height: st.s(clear + 32)).allowsHitTesting(false) }
            .clipShape(shape).overlay(shape.strokeBorder(.white.opacity(0.12), lineWidth: 1).allowsHitTesting(false)).at(box.view, st)
            stats.frame(maxWidth: .infinity, maxHeight: .infinity).allowsHitTesting(false).at(box.stats, st)
            action.at(box.action, st)
        }
        .foregroundStyle(.white)
        .scaleEffect(nudge % 2 == 1 ? 1.03 : 1, anchor: UnitPoint(x: box.view.midX / st.w, y: box.view.midY / st.h))
    }
    @ViewBuilder private var stats: some View {
        if tab == .putter, let it = shop.putter(current), let eq = shop.putter(app.progress.coinGear("putter", shop: shop)) {
            VStack(spacing: box.stats.height < 130 ? 4 : 16) {
                ForEach(0..<3, id: \.self) { k in
                    let lv = it.f[k] + 1, was = eq.f[k] + 1
                    HStack(spacing: 16) { Ic([.spot, .metro, .line][k], 27.5).frame(width: st.s(27.5), height: st.s(24)); ForgiveBar(level: lv, was: was) }
                        .accessibilityElement(children: .ignore).accessibilityLabel("forgiveness \(lv) of 5" + (lv == was ? "" : ", yours has \(was)"))
                }
            }
        } else if tab == .ball, let b = shop.ball(current) {
            let sw = b.pat == "rainbow" || b.pat == "holo" ? ["#ef7d6d", "#ffd66e", "#74c465", "#6fc0df"] : [b.base, b.band, b.mark]
            HStack(spacing: 16) { ForEach(sw.indices, id: \.self) { i in Circle().fill(Color(hex: sw[i])).overlay(Circle().strokeBorder(.white.opacity(0.4), lineWidth: 1.5)).frame(width: st.s(44), height: st.s(44)) } }
                .accessibilityElement(children: .ignore).accessibilityLabel("colours")
        } else if tab == .mull, let pk = shop.packs.first(where: { $0.id == current }) {
            let now = app.progress.mulligans
            Snug {
                HStack(spacing: 16) { Amount(.token, now); Ic(.fwd, 33).foregroundStyle(Club.quiet); HStack(spacing: 8) { Money(.token); Fig(min(9999, now + pk.n), Club.fig).foregroundStyle(Club.earned) } }
            }
        } else if tab == .gold { GoldStats(market: market) }
    }
    @ViewBuilder private var action: some View {
        if tab == .gold { GoldAction(market: market, shake: shake, pay: pay) { switch $0 { case .bought: bought(market.picked); case .short: poor(); case .worn, .takenOff: break } } } else { coinAction }
    }
    private var coinAction: some View {
        let id = current, own = app.progress.owned.contains(id), eq = app.progress.equipped.values.contains(id)
        let price = tab == .mull ? shop.packs.first { $0.id == id }?.price ?? 0 : shop.price(id) ?? 0
        let wait = paying == id, poor = !own && !wait && app.progress.coins < price
        return Button { act(id, price: price) } label: { ShopFace(own: tab != .mull && own && !wait, worn: tab != .mull && eq, poor: poor, money: .coin, price: price) }
            .buttonStyle(ClubButtonStyle(kind: wait || !(own || eq || poor) ? .accent : .glass))
            .modifier(Shake(n: poor ? shake : 0))
            .tag("shopAction", tab == .mull ? "buy for \(price)" : eq ? "equipped" : own ? "equip" : "buy for \(price)")
    }

    /// the cards in one strip, a page of it in the grid at a time. It runs 8 past the grid on every side, so a ring is
    /// never cut
    private var grid: some View {
        let box = box, strip = strip, ids = ids, out: CGFloat = 8, area = shelf, tall = tall, w = st.s(area.width), gap = st.s(box.gap)
        let one = (w - gap * CGFloat(strip.cols - 1)) / CGFloat(strip.cols), step = one + gap, stops = (0..<strip.pages).map { CGFloat(strip.start($0)) * step }
        return ScrollView(.horizontal) {
            LazyHStack(alignment: .top, spacing: gap) {
                ForEach(0..<strip.pages, id: \.self) { pg in
                    VStack(alignment: .leading, spacing: gap) {
                        ForEach(strip.blocks[pg], id: \.self) { row in
                            HStack(spacing: gap) {
                                ForEach(row, id: \.self) { i in
                                    let id = ids[i]
                                    Group { if tab == .gold, let g = shop.gold(id) { GoldCard(market: market, item: g, height: tall) } else { card(id) } }.frame(width: one, height: st.s(tall))
                                }
                            }
                        }
                    }
                }
            }
            .padding(out).frame(maxHeight: .infinity, alignment: .top)
        }
        // the pages either side are ready before they are turned to
        .task(id: "\(tab)\(market.kind)\(page[tab] ?? 0)") {
            guard tab != .mull else { return }
            let at = page[tab] ?? 0, wide = ShopArt.width(on: CGSize(width: one, height: st.s(tall)), foot: st.s(44), tab)
            for pg in [at, at + 1, at - 1] where strip.blocks.indices.contains(pg) { for i in strip.blocks[pg].joined() { await ShopArt.load(ids[i], wide * scale) } }
        }
        .scrollTargetBehavior(PageStops(stops: stops)).scrollIndicators(.hidden).scrollBounceBehavior(.basedOnSize)
        .scrollPosition($place)
        .onScrollGeometryChange(for: Int.self) { strip.page(at: Double($0.contentOffset.x / step)) } action: { _, to in
            // only a finger turns the page here: a tap on the ticks has already said where it goes
            if dragged, to != page[tab] ?? 0 { page[tab] = to; SFX.tick() }
        }
        .onScrollPhaseChange { _, now in if now == .interacting { dragged = true } else if now == .idle { dragged = false } }
        .onChange(of: page[tab] ?? 0, initial: true) { _, to in
            guard !dragged else { return }
            withAnimation(turning ? .easeOut(duration: 0.2) : nil) { place.scrollTo(x: stops[min(to, stops.count - 1)]) }
            turning = false
        }
        .id(tab == .gold ? "gold" + market.kind : "\(tab)")
        // and no further: a page beyond the edge would show under the screen's side
        .frame(width: w + 2 * out, height: st.s(area.height) + 2 * out).clipped()
        .position(x: st.s(area.midX), y: st.s(area.midY))
    }
    @ViewBuilder private func card(_ id: String) -> some View {
        let selected = id == current, box = box
        if tab == .mull, let pk = shop.packs.first(where: { $0.id == id }) {
            let h = box.card(rows: 1), w = (box.grid.width - 2 * box.gap) / 3
            Button { sel[.mull] = id; Haptics.select() } label: {
                ShopCard(height: h, selected: selected) { PackArt(n: pk.n, token: min(110, h * 0.3, (w - 32) / 2.68)).padding(.bottom, st.s(44)) } foot: { Money(.coin, 33); Fig(pk.price, 44) }
            }
            .buttonStyle(ClubButtonStyle(kind: .clear, feel: .card)).tag(id, "\(pk.n) mulligans, costs \(pk.price)").accessibilityAddTraits(selected ? .isSelected : [])
        } else {
            let own = app.progress.owned.contains(id) && paying != id, eq = app.progress.equipped.values.contains(id), price = shop.price(id) ?? 0
            Button { tap(id); Haptics.select() } label: {
                ShopCard(height: box.card(rows: ClubLayout.Shop.rows), selected: selected) { ShopPicture(id: id, putter: tab == .putter) } foot: {
                    if own { CheckMark(33).foregroundStyle(eq ? Club.accent : .white) } else { Money(.coin, 25); Fig(price, 35.5) }
                }
            }
            .buttonStyle(ClubButtonStyle(kind: .clear, feel: .card))
            .tag(id, said(id) + (eq ? "equipped" : own ? "owned" : "costs \(price)")).accessibilityAddTraits(selected ? .isSelected : [])
        }
    }
    /// what it looks like, what it is, and where in the shop: "dragon putter, 50 of 50, "
    private func said(_ id: String) -> String {
        let look = tab == .putter ? shop.putter(id)?.look.style ?? "" : shop.ball(id)?.pat ?? ""
        return "\(look) \(tab == .putter ? "putter" : "ball"), \((ids.firstIndex(of: id) ?? 0) + 1) of \(ids.count), "
    }
    /// which page this is: ticks under the cards, never a target. VoiceOver turns the page with its up and down
    private var pager: some View {
        let at = page[tab] ?? 0
        return Ticks((0..<pages).map { $0 == at }).frame(width: CGFloat(pages) * 36).frame(maxWidth: .infinity, maxHeight: .infinity).at(box.ticks, st)
            .accessibilityElement(children: .ignore).tag("shopDots", "page \(at + 1) of \(pages)")
            .accessibilityAdjustableAction { d in turn(d == .increment ? 1 : -1) }
    }

    // MARK: actions
    private func pageOf(_ t: Tab, _ id: String) -> Int {
        let list = t == .putter ? shop.putters.map(\.id) : shop.balls.map(\.id), n = perOf(t)
        return max(0, (list.firstIndex(of: id) ?? 0) / n)
    }
    private func shelfPage() -> Int { (market.shelf.firstIndex { $0.id == market.picked } ?? 0) / ClubLayout.Shop.cols }
    private func pick(_ t: Tab) {
        guard t != tab else { return }
        tab = t
        if t == .gold { page[t] = shelfPage() }
        else if t != .mull { let id = app.progress.coinGear(t == .putter ? "putter" : "ball", shop: shop); sel[t] = id; page[t] = pageOf(t, id) }
    }
    private func turn(_ d: Int) {
        let to = min(max((page[tab] ?? 0) + d, 0), pages - 1)
        if to != page[tab] ?? 0 { turning = true; page[tab] = to; SFX.tick() }
    }
    private func tap(_ id: String) {
        sel[tab] = id
        if app.progress.owned.contains(id) {
            if !app.progress.equipped.values.contains(id) { app.progress.equip(id, shop: shop); app.save() }
        }
    }
    private func act(_ id: String, price: Int) {
        if tab == .mull {
            if pay({ app.progress.buyPack(id, shop: shop) }) { app.save(); bought(id) } else { poor() }
            return
        }
        // yours already: try it instead
        guard !app.progress.owned.contains(id) else { tries += 1; return }
        if pay({ app.progress.buy(id, shop: shop) }) { app.save(); bought(id) } else { poor() }
    }
    /// the wallet counts down while the coins leave it
    private func pay(_ buy: () -> Bool) -> Bool { withAnimation(UIAccessibility.isReduceMotionEnabled ? nil : .easeOut(duration: CoinFlight.whole)) { buy() } }
    private func bought(_ id: String) {
        guard !UIAccessibility.isReduceMotionEnabled else { lands += 1; SFX.coin(); SFX.star(2); Haptics.knock(1); return }
        lifts += 1; paying = id
        DispatchQueue.main.asyncAfter(deadline: .now() + CoinFlight.whole) {
            withAnimation(.spring(duration: 0.3, bounce: 0.35)) { if paying == id { paying = nil } }
            lands += 1
            // a pack and an effect have no fall of their own
            guard tab == .mull || (tab == .gold && market.item.kind != "putter") else { return }
            SFX.star(2); Haptics.knock(1)
            withAnimation(Club.ease(0.1)) { nudge += 1 }
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.1) { withAnimation(.spring(duration: 0.4, bounce: 0.5)) { nudge += 1 } }
        }
    }
    private func poor() {
        SFX.boink()
        withAnimation(.linear(duration: 0.4)) { shake += 1 }
    }
}

/// a swipe turns one page and stops where that page starts
private struct PageStops: ScrollTargetBehavior {
    let stops: [CGFloat]
    func updateTarget(_ target: inout ScrollTarget, context: TargetContext) {
        func near(_ x: CGFloat) -> Int { stops.indices.min { abs(stops[$0] - x) < abs(stops[$1] - x) } ?? 0 }
        let from = near(context.originalTarget.rect.minX), to = near(target.rect.minX)
        target.rect.origin.x = stops[min(max(to, from - 1), from + 1)]
    }
}
/// a dark room with one soft light, over the picked item
private struct ShopRoom: View {
    var body: some View {
        GeometryReader { g in
            RadialGradient(stops: [.init(color: Color(hex: "#34383F"), location: 0), .init(color: Color(hex: "#15171A"), location: 0.52), .init(color: Club.ink, location: 1)], center: UnitPoint(x: 0.24, y: 0.46), startRadius: 0, endRadius: max(g.size.width * 0.76, g.size.height) * 1.1)
        }
        .ignoresSafeArea().accessibilityHidden(true)
    }
}
/// one of a putter's three bars: five slanted ticks. What it gives over yours is filled, what it gives up an outline
private struct ForgiveBar: View {
    @Environment(\.stage) private var st
    let level: Int, was: Int
    var body: some View {
        HStack(spacing: 4) {
            ForEach(1...5, id: \.self) { n in
                let on = n <= level
                Slant(round: st.s(1)).fill(on ? Club.earned : .white.opacity(0.24)).overlay { if !on && n <= was { Slant(round: st.s(1)).stroke(.white, lineWidth: 1.5) } }
            }
        }
        .frame(height: st.s(11))
    }
}
/// what the big button says: a price (and a lock when it is out of reach), or a tick, in the accent on the one in use
struct ShopFace: View {
    @Environment(\.stage) private var st
    let own: Bool, worn: Bool, poor: Bool, money: Money.Kind, price: Int
    var body: some View {
        HStack(spacing: 8) {
            if own { CheckMark(47).foregroundStyle(worn ? Club.accent : .white).transition(.scale(scale: 0.4).combined(with: .opacity)) }
            else { Money(money).rimmed(!poor); Fig(price, Club.line); if poor { Ic(.lock).padding(.leading, 8) } }
        }
    }
}
/// a card on the shelf: its picture, and its price or tick on the fade at the foot
struct ShopCard<Picture: View, Foot: View>: View {
    @Environment(\.stage) private var st
    let height: CGFloat, selected: Bool
    @ViewBuilder let picture: Picture
    @ViewBuilder let foot: Foot
    var body: some View {
        Club.card.overlay { picture }.clipped()
            .overlay(alignment: .bottom) { LinearGradient(colors: [Club.ink.opacity(0), Club.ink.opacity(0.82)], startPoint: .top, endPoint: .bottom).frame(height: st.s(82)) }
            .overlay(alignment: .bottomLeading) { Snug { HStack(spacing: 4) { foot } }.frame(maxWidth: .infinity, alignment: .leading).padding(.horizontal, 8).padding(.bottom, 12) }
            .foregroundStyle(.white).frame(height: st.s(height)).pictureCard(st, on: selected)
    }
}
/// the one place that knows where an item's picture (scripts/export-gear.cjs) is kept: decoded off the main thread at
/// about the size it is shown, and kept
@MainActor enum ShopArt {
    /// every picture is this shape
    static let shape: CGFloat = 800.0 / 708
    private static let kept: NSCache<NSString, UIImage> = { let c = NSCache<NSString, UIImage>(); c.totalCostLimit = 48 << 20; return c }()
    private static var coming: [String: Task<UIImage?, Never>] = [:]
    /// `px`: how many pixels wide it is on the screen
    private static func share(_ px: CGFloat) -> Int { px <= 400 ? 400 : px <= 560 ? 560 : 800 }
    static func now(_ id: String, _ px: CGFloat) -> UIImage? { kept.object(forKey: "\(id)@\(share(px))" as NSString) }
    /// how wide a picture is drawn on a card this size, whose foot takes `foot`. A putter reaches its picture's sides; a
    /// ball has room round it, and on a tall card grows into that; a gold item fills the card's head from side to side
    static func width(on card: CGSize, foot: CGFloat, _ kind: ShopView.Tab) -> CGFloat {
        if kind == .gold { return max(card.width, min(card.height, card.width * 1.25) * shape) }
        return min(card.width * (kind == .putter ? 1 : 1.36), (card.height - foot) * shape * 1.12)
    }
    @discardableResult static func load(_ id: String, _ px: CGFloat) async -> UIImage? {
        let wide = share(px), key = "\(id)@\(wide)"
        if let i = kept.object(forKey: key as NSString) { return i }
        if let t = coming[key] { return await t.value }
        let t = Task.detached(priority: .userInitiated) { decode(id, wide) }
        coming[key] = t
        let i = await t.value
        coming[key] = nil
        if let i, let c = i.cgImage { kept.setObject(i, forKey: key as NSString, cost: c.bytesPerRow * c.height) }
        return i
    }
    nonisolated private static func decode(_ id: String, _ wide: Int) -> UIImage? {
        guard let u = Bundle.main.url(forResource: "shop-" + id, withExtension: "webp", subdirectory: "Gear"), let src = CGImageSourceCreateWithURL(u as CFURL, nil) else { return nil }
        let o: [CFString: Any] = [kCGImageSourceCreateThumbnailFromImageAlways: true, kCGImageSourceShouldCacheImmediately: true, kCGImageSourceThumbnailMaxPixelSize: wide]
        return CGImageSourceCreateThumbnailAtIndex(src, 0, o as CFDictionary).map { UIImage(cgImage: $0) }
    }
}
/// an item's picture, `width` points wide
struct ShopImage: View {
    @Environment(\.displayScale) private var scale
    let id: String, width: CGFloat
    @State private var image: UIImage?
    var body: some View {
        let px = width * scale
        ZStack { if let i = image ?? ShopArt.now(id, px) { Image(uiImage: i).resizable() } }
            .frame(width: width, height: width / ShopArt.shape)
            .task(id: id) { image = await ShopArt.load(id, px) }
    }
}
/// an item on its card, over the price. A putter's shaft runs out of the picture's top: on a card no taller than the
/// picture that is the card's edge, and on a tall one the shaft fades out
struct ShopPicture: View {
    @Environment(\.stage) private var st
    let id: String, putter: Bool
    var body: some View {
        GeometryReader { g in
            let room = g.size.height - st.s(44), w = ShopArt.width(on: g.size, foot: st.s(44), putter ? .putter : .ball), h = w / ShopArt.shape, tall = room - h > 24
            ShopImage(id: id, width: w)
                .mask(LinearGradient(stops: [.init(color: putter && tall ? .clear : .black, location: 0), .init(color: .black, location: 0.24)], startPoint: .top, endPoint: .bottom))
                .position(x: g.size.width / 2, y: putter && !tall ? h / 2 : room / 2)
        }
    }
}
/// a mulligan pack: a stack of chips, more for a bigger pack, and its count
private struct PackArt: View {
    @Environment(\.stage) private var st
    /// five chips stacked are 2.68 of one across
    let n: Int, token: CGFloat
    var body: some View {
        VStack(spacing: st.s(token * 0.26)) {
            HStack(spacing: -st.s(token * 0.58)) {
                ForEach(0..<(n >= 25 ? 5 : n >= 10 ? 3 : 1), id: \.self) { _ in Money(.token, token).shadow(color: .black.opacity(0.45), radius: st.s(4), x: -st.s(3), y: st.s(2)) }
            }
            Fig("+\(n)", min(82, token * 0.86)).foregroundStyle(.white)
        }
    }
}
