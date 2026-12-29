// The pro shop (docs/design/glass/8-shop.jpg): four tabs (putters, balls, mulligan packs, and the gold market,
// whose pieces are in GoldMarketView.swift), pages of dark cards of one size, as many as the catalog needs (they scroll
// sideways, a page at a time; the ticks under them say which), and at the left
// the picked item turning in a little 3D studio over its stats: a putter's three forgiveness bars against the one
// you carry, a ball's colours. One big button buys (coins, a lock when short) or equips. Boxes from ClubLayout.shop.
import SwiftUI
import RealityKit
import Combine
import PuttXCore

struct ShopView: View {
    @Environment(AppModel.self) private var app
    @Environment(\.stage) private var st
    enum Tab: Hashable { case putter, ball, mull, gold }
    @State private var tab: Tab = .putter
    @State private var sel: [Tab: String] = [:]
    @State private var page: [Tab: Int] = [:]
    @State private var nudge = 0
    @State private var shake = 0
    @State private var market: GoldMarket
    init(_ app: AppModel) { _market = State(initialValue: GoldMarket(app)) }
    private let shop = Shop.shared
    private var tabs: [Tab] { [.putter, .ball, .mull, .gold] }
    private var box: ClubLayout.Shop { ClubLayout(st).shop(tabs: tabs.count) }
    private func cols(_ t: Tab) -> Int { box.cols(t == .putter ? "putter" : t == .ball ? "ball" : t == .gold ? "gold" : "mull") }
    private func perOf(_ t: Tab) -> Int { t == .mull ? 3 : cols(t) * box.rows }
    private var per: Int { perOf(tab) }
    private var ids: [String] { tab == .putter ? shop.putters.map(\.id) : tab == .ball ? shop.balls.map(\.id) : tab == .gold ? market.items.map(\.id) : shop.packs.map(\.id) }
    private var pages: Int { max(1, (ids.count + per - 1) / per) }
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
                    .buttonStyle(SegmentPress())
                    .tag(["shopTabPutters", "shopTabBalls", "shopTabMull", "shopTabGold"][i], ["putters", "balls", "mulligans", "gold ball market"][i])
                    .accessibilityAddTraits(on ? .isSelected : [])
            }
            .glass(st).at(box.tabs, st)
            wallet
            stage
            grid
            if pages > 1 { pager }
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
                Amount(.coin, app.progress.coins)
                if tab == .mull { Amount(.token, app.progress.mulligans) } else { Amount(.gold, market.left) }
            }
        }
        .environment(\.figScale, box.k).foregroundStyle(.white).plate(box.wallet, st).modifier(Shake(n: shake))
        .accessibilityElement(children: .ignore)
        .tag(tab == .gold ? "goldWallet" : "shopWallet", tab == .gold ? "\(market.left) gold balls to spend, \(market.found) found, \(market.coins) coins" : tab == .mull ? "\(app.progress.coins) coins, \(app.progress.mulligans) mulligans" : "\(app.progress.coins) coins, \(market.left) gold balls")
    }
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
            Group {
                if tab == .mull, let pk = shop.packs.first(where: { $0.id == current }) { PackArt(n: pk.n, token: min(110, box.view.height * 0.42)) }
                else if tab == .gold && market.item.kind != "putter" { GoldPreview(id: current, ball: market.ball, held: app.marketHeld).id(current + market.ball) }
                else { ShopPreview(id: current, ball: app.progress.coinGear("ball", shop: shop)).id(current + app.progress.coinGear("ball", shop: shop)) }
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity).background(Club.stage)
            .clipShape(RoundedRectangle(cornerRadius: st.s(Club.rBar), style: .continuous)).at(box.view, st)
            stats.frame(maxWidth: .infinity, maxHeight: .infinity).at(box.stats, st)
            action.at(box.action, st)
        }
        .foregroundStyle(.white)
        .scaleEffect(nudge % 2 == 1 ? 1.02 : 1, anchor: UnitPoint(x: box.view.midX / st.w, y: box.view.midY / st.h))
    }
    @ViewBuilder private var stats: some View {
        if tab == .putter, let it = shop.putter(current), let eq = shop.putter(app.progress.coinGear("putter", shop: shop)) {
            VStack(spacing: box.stats.height < 130 ? 4 : 16) {
                ForEach(0..<3, id: \.self) { k in
                    let lv = it.f[k] + 1, was = eq.f[k] + 1
                    HStack(spacing: 16) { Ic([.spot, .metro, .line][k], 27.5).frame(width: st.s(27.5)); ForgiveBar(level: lv, was: was) }
                        .accessibilityElement(children: .ignore).accessibilityLabel("forgiveness \(lv) of 5" + (lv == was ? "" : ", yours has \(was)"))
                }
            }
        } else if tab == .ball, let b = shop.ball(current) {
            let sw = b.pat == "rainbow" || b.pat == "holo" ? ["#ef7d6d", "#ffd66e", "#74c465", "#6fc0df"] : [b.base, b.band, b.mark]
            HStack(spacing: 16) { ForEach(sw.indices, id: \.self) { i in Circle().fill(Color(hex: sw[i])).overlay(Circle().strokeBorder(.white.opacity(0.4), lineWidth: 1.5)).frame(width: st.s(55), height: st.s(55)) } }
                .accessibilityElement(children: .ignore).accessibilityLabel("colours")
        } else if tab == .mull, let pk = shop.packs.first(where: { $0.id == current }) {
            let now = app.progress.mulligans
            Snug {
                HStack(spacing: 16) { Amount(.token, now); Ic(.fwd, 33).foregroundStyle(Club.quiet); HStack(spacing: 8) { Money(.token); Fig(min(9999, now + pk.n), Club.fig).foregroundStyle(Club.earned) } }
            }
        } else if tab == .gold { GoldStats(market: market) }
    }
    @ViewBuilder private var action: some View {
        if tab == .gold { GoldAction(market: market, shake: shake) { switch $0 { case .bought: bought(); case .short: poor(); case .worn, .takenOff: break } } } else { coinAction }
    }
    private var coinAction: some View {
        let id = current, own = app.progress.owned.contains(id), eq = app.progress.equipped.values.contains(id)
        let price = tab == .mull ? shop.packs.first { $0.id == id }?.price ?? 0 : shop.price(id) ?? 0
        let poor = !own && app.progress.coins < price
        return Button { act(id, price: price) } label: { ShopFace(own: tab != .mull && own, worn: tab != .mull && eq, poor: poor, money: .coin, price: price) }
            .buttonStyle(ClubButtonStyle(kind: own || eq || poor ? .glass : .accent))
            .modifier(Shake(n: poor ? shake : 0))
            .tag("shopAction", tab == .mull ? "buy for \(price)" : eq ? "equipped" : own ? "equip" : "buy for \(price)")
    }

    /// the cards, a page wide of the grid each. The strip runs 8 past the grid on every side, so a ring is never cut
    private var grid: some View {
        let box = box, per = per, cols = cols(tab), ids = ids, out: CGFloat = 8, w = st.s(box.grid.width), gap = st.s(box.gap)
        let one = (w - gap * CGFloat(cols - 1)) / CGFloat(cols)
        return ScrollView(.horizontal) {
            LazyHStack(alignment: .top, spacing: 0) {
                ForEach(0..<pages, id: \.self) { pg in
                    let slice = Array(ids.dropFirst(pg * per).prefix(per))
                    VStack(alignment: .leading, spacing: gap) {
                        ForEach(Array(stride(from: 0, to: slice.count, by: cols)), id: \.self) { from in
                            HStack(spacing: gap) {
                                ForEach(slice[from..<min(slice.count, from + cols)], id: \.self) { id in
                                    Group { if tab == .gold, let g = shop.gold(id) { GoldCard(market: market, item: g, height: box.card(rows: box.rows)) } else { card(id) } }.frame(width: one)
                                }
                            }
                        }
                    }
                    .padding(out).frame(width: w + 2 * out, alignment: .topLeading)
                }
            }
            .scrollTargetLayout()
        }
        .scrollTargetBehavior(.paging).scrollIndicators(.hidden).scrollBounceBehavior(.basedOnSize)
        .scrollPosition(id: Binding { page[tab] ?? 0 } set: { to in if let to, to != page[tab] { page[tab] = to; SFX.tick() } })
        .id(tab)
        // and no further: a page beyond the edge would show under the screen's side
        .frame(width: w + 2 * out, height: st.s(box.grid.height) + 2 * out).clipped()
        .position(x: st.s(box.grid.midX), y: st.s(box.grid.midY))
    }
    @ViewBuilder private func card(_ id: String) -> some View {
        let selected = id == current, box = box
        if tab == .mull, let pk = shop.packs.first(where: { $0.id == id }) {
            let h = box.card(rows: 1), w = (box.grid.width - 2 * box.gap) / 3
            Button { sel[.mull] = id; Haptics.select() } label: {
                ShopCard(height: h, selected: selected) { PackArt(n: pk.n, token: min(110, h * 0.3, (w - 32) / 2.68)).padding(.bottom, st.s(44)) } foot: { Money(.coin, 33); Fig(pk.price, 44) }
            }
            .buttonStyle(CardPress()).tag(id, "\(pk.n) mulligans, costs \(pk.price)").accessibilityAddTraits(selected ? .isSelected : [])
        } else {
            let own = app.progress.owned.contains(id), eq = app.progress.equipped.values.contains(id), price = shop.price(id) ?? 0
            Button { tap(id); Haptics.select() } label: {
                ShopCard(height: box.card(rows: box.rows), selected: selected) { ShopPicture(id: id) } foot: {
                    if own { CheckMark(33).foregroundStyle(eq ? Club.accent : .white) } else { Money(.coin, 25); Fig(price, 35.5) }
                }
            }
            .buttonStyle(CardPress())
            .tag(id, (tab == .putter ? "putter " : "ball ") + (eq ? "equipped" : own ? "owned" : "costs \(price)")).accessibilityAddTraits(selected ? .isSelected : [])
        }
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
    private func pick(_ t: Tab) {
        guard t != tab else { return }
        tab = t
        if t == .gold { page[t] = (market.items.firstIndex { $0.id == market.picked } ?? 0) / perOf(t) }
        else if t != .mull { let id = app.progress.coinGear(t == .putter ? "putter" : "ball", shop: shop); sel[t] = id; page[t] = pageOf(t, id) }
    }
    private func turn(_ d: Int) {
        let to = min(max((page[tab] ?? 0) + d, 0), pages - 1)
        if to != page[tab] ?? 0 { withAnimation(.easeOut(duration: 0.2)) { page[tab] = to }; SFX.tick() }
    }
    private func tap(_ id: String) {
        sel[tab] = id
        if app.progress.owned.contains(id) {
            if !app.progress.equipped.values.contains(id) { app.progress.equip(id, shop: shop); app.save() }
        }
    }
    private func act(_ id: String, price: Int) {
        if tab == .mull {
            if app.progress.buyPack(id, shop: shop) { app.save(); bought() } else { poor() }
            return
        }
        guard !app.progress.owned.contains(id) else { SFX.tap(); return }
        if app.progress.buy(id, shop: shop) { app.save(); bought() } else { poor() }
    }
    private func bought() {
        SFX.coin(); DispatchQueue.main.asyncAfter(deadline: .now() + 0.16) { SFX.star(2) }
        Haptics.knock(1)
        guard !UIAccessibility.isReduceMotionEnabled else { return }
        withAnimation(Club.ease(Club.state)) { nudge += 1 }
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.25) { withAnimation(Club.ease(Club.state)) { nudge += 1 } }
    }
    private func poor() {
        SFX.boink()
        withAnimation(.linear(duration: 0.4)) { shake += 1 }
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
            if own { CheckMark(47).foregroundStyle(worn ? Club.accent : .white) }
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
/// an item's own picture (scripts/export-gear.cjs), on the card's dark. The head is low in it, so it stands a little high
private struct ShopPicture: View {
    @Environment(\.stage) private var st
    let id: String
    var body: some View {
        GeometryReader { g in
            // it fills a phone's card; in an iPad's tall one it stops at 1.3 cards wide, so the whole head shows. A
            // putter hangs from the top, where its shaft leaves the picture
            let img = UIImage(named: "shop-" + id) ?? UIImage(), a = img.size.width / max(img.size.height, 1), room = g.size.height - st.s(34), h = min(room, g.size.width * 1.3 / max(a, 0.1))
            Image(uiImage: img).resizable().frame(width: h * a, height: h).position(x: g.size.width / 2, y: Shop.shared.putter(id) != nil ? h / 2 : room / 2)
        }
    }
}
/// a card goes down a little under the finger
struct CardPress: ButtonStyle {
    @Environment(\.accessibilityReduceMotion) private var still
    func makeBody(configuration: Configuration) -> some View {
        configuration.label.scaleEffect(configuration.isPressed && !still ? 0.96 : 1).animation(Club.ease(Club.press, still), value: configuration.isPressed)
            .onChange(of: configuration.isPressed) { _, down in if down { SFX.tap(); Haptics.tap() } }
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

/// the studio: the picked putter (with your ball in front of its face) or ball (on a tee), turning
/// slowly under a warm key light, as the web's studioShot frames it
struct ShopPreview: UIViewRepresentable {
    let id: String
    let ball: String
    func makeUIView(context: Context) -> ARView {
        let v = ARView(frame: .zero, cameraMode: .nonAR, automaticallyConfigureSession: false)
        v.environment.background = .color(UIColor(Club.stage))
        v.renderOptions.formUnion([.disableMotionBlur, .disableDepthOfField])
        context.coordinator.build(v, id: id, ball: ball)
        return v
    }
    func updateUIView(_ v: ARView, context: Context) {}
    static func dismantleUIView(_ v: ARView, coordinator: Coordinator) { coordinator.sub?.cancel() }
    func makeCoordinator() -> Coordinator { Coordinator() }

    @MainActor final class Coordinator {
        var sub: Cancellable?
        private let model = Entity()
        private var t = 0.0
        func build(_ v: ARView, id: String, ball: String) {
            let anchor = AnchorEntity(world: .zero), cam = PerspectiveCamera()
            cam.camera.fieldOfViewInDegrees = 30; cam.camera.near = 0.01
            anchor.addChild(cam); anchor.addChild(model)
            let key = DirectionalLight(); key.light.intensity = 2600; key.light.color = UIColor(red: 1, green: 0.89, blue: 0.72, alpha: 1)
            key.look(at: .zero, from: [1.2, 2, 2], relativeTo: nil); anchor.addChild(key)
            let rim = DirectionalLight(); rim.light.intensity = 700; rim.light.color = UIColor(red: 0.81, green: 0.93, blue: 1, alpha: 1)
            rim.look(at: .zero, from: [-2, 1, -1.5], relativeTo: nil); anchor.addChild(rim)
            v.scene.addAnchor(anchor)
            let isPutter = Shop.shared.putter(id) != nil || Shop.shared.gold(id)?.kind == "putter", R = Float(Sim.BALL_R)
            if isPutter, let p = Gear.putter(id) {
                model.addChild(p)
                let b = ModelEntity(mesh: Gear.sphere(radius: R), materials: [Gear.ballMaterial(ball) ?? SimpleMaterial()])
                b.position = [-Float(PlayProps.HEAD_W) * 0.42, R, R + 0.055]; b.orientation = simd_quatf(angle: -0.6, axis: [0, 1, 0])
                model.addChild(b)
                // frame the head: look along (0.34, 0.42, 0.84), far enough to fit it 1.1 times
                model.orientation = simd_quatf(angle: 0.45, axis: [0, 1, 0])
                var box = BoundingBox.empty
                for e in p.children where e.name == "head" { box = box.union(e.visualBounds(relativeTo: nil)) }
                if box.isEmpty { box = p.visualBounds(relativeTo: nil) }
                let c = box.center, len = simd_length(box.extents), half = Float(15 * Double.pi / 180)
                let dist = len / 2 / sin(half) * 1.1, dir = simd_normalize(SIMD3<Float>(0.34, 0.42, 0.84))
                cam.look(at: c + [0, len * 0.1, 0], from: c + dir * dist, relativeTo: nil)
            } else {
                let b = ModelEntity(mesh: Gear.sphere(radius: R), materials: [Gear.ballMaterial(id) ?? SimpleMaterial()])
                b.position.y = R + 0.002
                model.addChild(b)
                var wood = PhysicallyBasedMaterial(); wood.baseColor = .init(tint: UIColor(red: 0.91, green: 0.72, blue: 0.45, alpha: 1)); wood.roughness = 0.6
                let cup = ModelEntity(mesh: .generateCylinder(height: 0.014, radius: 0.016), materials: [wood]); cup.position.y = -0.007
                let peg = ModelEntity(mesh: .generateCylinder(height: 0.07, radius: 0.0045), materials: [wood]); peg.position.y = -0.049
                model.addChild(cup); model.addChild(peg)
                cam.look(at: [0, 0.012, 0], from: [0, 0.07, 0.2], relativeTo: nil)
            }
            let still = UIAccessibility.isReduceMotionEnabled
            sub = v.scene.subscribe(to: SceneEvents.Update.self) { [weak self] e in
                MainActor.assumeIsolated {
                    guard let self, !still else { return }
                    self.t += e.deltaTime
                    let spin = isPutter ? sin(self.t * 0.7) * 0.35 : sin(self.t * 0.7) * 1.6 + self.t * 0.4
                    self.model.orientation = simd_quatf(angle: Float((isPutter ? 0.45 : -0.35) + spin), axis: [0, 1, 0])
                }
            }
        }
    }
}
