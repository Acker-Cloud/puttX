// The pro shop (src/shop.js renderShop): four tabs (putters, balls, mulligan packs, and the gold market,
// whose pieces are in GoldMarketView.swift), a page of cards
// at a time (arrows, dots, or a swipe), and a paper panel where the picked item turns in a little 3D
// studio over its stats: a putter's three forgiveness bars against the one you carry, a ball's
// colours. One big button buys (coins, a lock when short) or equips. Wordless. Boxes from ClubLayout.shop.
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
    private var box: ClubLayout.Shop { ClubLayout(st).shop(tabs: tabs.count, gold: tab == .gold, feat: market.guarded) }
    private func cols(_ t: Tab) -> Int { box.cols(t == .putter ? "putter" : t == .ball ? "ball" : t == .gold ? "gold" : "mull") }
    private func perOf(_ t: Tab) -> Int { t == .mull ? 3 : cols(t) * 2 }
    private var per: Int { perOf(tab) }
    private var ids: [String] { tab == .putter ? shop.putters.map(\.id) : tab == .ball ? shop.balls.map(\.id) : tab == .gold ? market.items.map(\.id) : shop.packs.map(\.id) }
    private var pages: Int { max(1, (ids.count + per - 1) / per) }
    private var current: String {
        tab == .gold ? market.picked : sel[tab] ?? (tab == .mull ? "m10" : app.progress.coinGear(tab == .putter ? "putter" : "ball", shop: shop))
    }

    var body: some View {
        let box = box
        ZStack(alignment: .topLeading) {
            RoomDye(room: Club.room(0))
            ClubButton(glyph: app.shopFrom == .title ? .home : .back, id: "shopBack", label: "back") { app.go(app.shopFrom) }.at(box.back, st)
            Segment(count: tabs.count, on: tabs.firstIndex(of: tab) ?? 0, dark: true) { i, on in
                Button { pick(tabs[i]) } label: { tabIcon(tabs[i]).frame(maxWidth: .infinity, maxHeight: .infinity) }
                    .buttonStyle(SegmentPress())
                    .tag(["shopTabPutters", "shopTabBalls", "shopTabMull", "shopTabGold"][i], ["putters", "balls", "mulligans", "gold ball market"][i])
                    .accessibilityAddTraits(on ? .isSelected : [])
            }
            .at(box.tabs, st)
            Group { if tab == .gold { GoldWallet(market: market).modifier(Shake(n: shake)) } else { wallet } }.fixedSize(horizontal: true, vertical: false).frame(maxWidth: .infinity, alignment: .trailing).at(box.wallet, st)
            stage
            grid.frame(maxHeight: .infinity, alignment: .top).at(box.grid, st)
            if pages > 1 { pager }
        }
        .onAppear {
            market.open(app.marketShot)
            if app.marketShot != nil { pick(.gold) }
            for (t, k) in [(Tab.putter, "putter"), (.ball, "ball")] { let id = app.progress.coinGear(k, shop: shop); sel[t] = id; page[t] = pageOf(t, id) }
        }
    }

    // MARK: pieces
    private var wallet: some View {
        HStack(spacing: st.s(12)) {
            Money(.coin, 36); Rolling(ScoreText.number(app.progress.coins))
            Hair(length: 40).padding(.horizontal, st.s(6))
            Money(.token, 36); Rolling("\(app.progress.mulligans)")
        }
        .chip(st).modifier(Shake(n: shake))
        .accessibilityElement(children: .ignore).tag("shopWallet", "\(app.progress.coins) coins, \(app.progress.mulligans) mulligans")
    }
    @ViewBuilder private func tabIcon(_ t: Tab) -> some View {
        switch t {
        case .putter: Ic(.putter, 40)
        case .ball: Ic(.ballg, 40)
        case .mull: Ic(.rew, 40)
        case .gold: Money(.gold, 40)
        }
    }

    /// the paper panel: the item turning in the studio, its stats, and the buy or equip button
    @ViewBuilder private var stage: some View {
        let box = box
        ZStack(alignment: .topLeading) {
            Color.clear.paperSheet(st).at(box.panel, st)
            Group {
                if tab == .mull, let pk = shop.packs.first(where: { $0.id == current }) { PackArt(n: pk.n, token: min(84, box.view.height * 0.42), ink: Club.brass200) }
                else if tab == .gold && market.item.kind != "putter" { GoldPreview(id: current, ball: market.ball, held: app.marketHeld).id(current + market.ball) }
                else { ShopPreview(id: current, ball: app.progress.coinGear("ball", shop: shop)).id(current + app.progress.coinGear("ball", shop: shop)) }
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity).background(Club.green800)
            .clipShape(RoundedRectangle(cornerRadius: st.s(16), style: .continuous)).at(box.view, st)
            stats.frame(maxWidth: .infinity, maxHeight: .infinity).at(box.stats, st)
            action.at(box.action, st)
        }
        .scaleEffect(nudge % 2 == 1 ? 1.02 : 1, anchor: UnitPoint(x: box.panel.midX / st.w, y: box.panel.midY / st.h))
    }
    @ViewBuilder private var stats: some View {
        if tab == .putter, let it = shop.putter(current), let eq = shop.putter(app.progress.coinGear("putter", shop: shop)) {
            VStack(spacing: st.s(box.stats.height < 130 ? 7 : 20)) {
                ForEach(0..<3, id: \.self) { k in
                    let lv = it.f[k] + 1, was = eq.f[k] + 1
                    HStack(spacing: st.s(18)) {
                        Ic([.spot, .metro, .line][k], 32).foregroundStyle(Club.ink700)
                        HStack(spacing: st.s(6)) {
                            // what it gives over yours is brass, what it gives up is outlined in claret
                            ForEach(1...5, id: \.self) { n in
                                let on = n <= lv, bar = RoundedRectangle(cornerRadius: st.s(3))
                                bar.fill(on ? (n > was ? Club.brass500 : Club.green600) : .clear)
                                    .overlay { if !on { bar.strokeBorder(n <= was ? Club.claret500 : Club.ruleStrong, lineWidth: st.s(n <= was ? 2 : 1.5)) } }
                                    .frame(height: st.s(14))
                            }
                        }
                    }
                    .frame(height: st.s(30))
                    .accessibilityElement(children: .ignore).accessibilityLabel("forgiveness \(lv) of 5")
                }
            }
        } else if tab == .ball, let b = shop.ball(current) {
            let sw = b.pat == "rainbow" || b.pat == "holo" ? ["#ef7d6d", "#ffd66e", "#74c465", "#6fc0df"] : [b.base, b.band, b.mark]
            HStack(spacing: st.s(18)) {
                ForEach(sw.indices, id: \.self) { i in
                    Circle().fill(Color(hex: sw[i]).shadow(.inner(color: .black.opacity(0.18), radius: st.s(6), x: -st.s(5), y: -st.s(6))))
                        .overlay(Circle().strokeBorder(Club.ruleStrong, lineWidth: st.s(1.5))).frame(width: st.s(60), height: st.s(60))
                }
            }
            .accessibilityElement(children: .ignore).accessibilityLabel("colours")
        } else if tab == .mull, let pk = shop.packs.first(where: { $0.id == current }) {
            let now = app.progress.mulligans
            HStack(spacing: st.s(12)) {
                Money(.token, 44); Text("\(now)")
                Ic(.fwd, 32).foregroundStyle(Club.ink500).padding(.horizontal, st.s(2))
                Money(.token, 44); Text("\(min(9999, now + pk.n))").foregroundStyle(Club.green600)
            }
            .font(Club.font(40, .bold, st)).foregroundStyle(Club.ink900).lineLimit(1).minimumScaleFactor(0.6)
        } else if tab == .gold { GoldStats(market: market) }
    }
    @ViewBuilder private var action: some View {
        if tab == .gold { GoldAction(market: market, shake: shake, size: box.action.size) { switch $0 { case .bought: bought(); case .short: poor(); case .worn, .takenOff: break } } } else { coinAction }
    }
    private var coinAction: some View {
        let id = current, own = app.progress.owned.contains(id)
        let eq = app.progress.equipped.values.contains(id)
        let price = tab == .mull ? shop.packs.first { $0.id == id }?.price ?? 0 : shop.price(id) ?? 0
        let poor = !own && app.progress.coins < price
        let kind: ClubButtonStyle.Kind = tab != .mull && eq ? .green : tab != .mull && own ? .paper : poor ? .paper : .brass
        return Button { act(id, price: price) } label: {
            HStack(spacing: st.s(18)) {
                if tab != .mull && (own || eq) { Ic(.check, 48) }
                else {
                    Money(.coin, 48); Text(ScoreText.number(price)).font(Club.font(48, .bold, st))
                    if poor { Ic(.lock, 32) }
                }
            }
            .foregroundStyle(poor ? Club.ink500 : kind == .green ? Club.brass200 : Club.green900)
        }
        .buttonStyle(ClubButtonStyle(kind: kind, size: box.action.size))
        .modifier(Shake(n: poor ? shake : 0))
        .tag("shopAction", tab == .mull ? "buy for \(price)" : eq ? "equipped" : own ? "equip" : "buy for \(price)")
    }

    private var grid: some View {
        let cols = Array(repeating: GridItem(.flexible(), spacing: st.s(10)), count: cols(tab))
        let pg = min(page[tab] ?? 0, pages - 1), slice = Array(ids.dropFirst(pg * per).prefix(per))
        return LazyVGrid(columns: cols, spacing: st.s(box.gap)) {
            ForEach(Array(slice.enumerated()), id: \.element) { j, id in
                Group { if tab == .gold, let g = shop.gold(id) { GoldCard(market: market, item: g, height: box.card(rows: 2)) } else { card(id) } }.popIn(Double(j) * 0.025)
            }
        }
        .id(String(describing: tab) + "\(pg)")
        .contentShape(Rectangle())
        .gesture(DragGesture(minimumDistance: 30).onEnded { g in
            guard tab != .mull, abs(g.translation.width) > st.s(70), abs(g.translation.width) > abs(g.translation.height) * 1.5 else { return }
            turn(g.translation.width < 0 ? 1 : -1)
        })
    }
    private func card(_ id: String) -> some View {
        let selected = id == current, box = box
        if tab == .mull, let pk = shop.packs.first(where: { $0.id == id }) {
            let poor = app.progress.coins < pk.price, h = box.card(rows: 1), w = (box.grid.width - 20) / 3
            return AnyView(Button { sel[.mull] = id; Haptics.select() } label: {
                VStack(spacing: 0) {
                    PackArt(n: pk.n, token: min(92, h * 0.3, (w - 32) / 2.68), ink: Club.ink900).frame(maxWidth: .infinity).frame(height: st.s(h - 72))
                        .background(LinearGradient(colors: [Club.paperCell, Club.paperLow], startPoint: .top, endPoint: .bottom))
                    ShopTag(height: 72, poor: poor) { Money(.coin, 36); Text(ScoreText.number(pk.price)).font(Club.font(36, .bold, st)) }
                }
                .modifier(ShopFace(selected: selected))
            }
            .buttonStyle(PressDown()).tag(id, "\(pk.n) mulligans, costs \(pk.price)").accessibilityAddTraits(selected ? .isSelected : []))
        }
        let own = app.progress.owned.contains(id), eq = app.progress.equipped.values.contains(id)
        let price = shop.price(id) ?? 0, poor = !own && app.progress.coins < price, h = box.card(rows: 2), foot: CGFloat = h < 170 ? 46 : 54
        return AnyView(Button { tap(id); Haptics.select() } label: {
            VStack(spacing: 0) {
                // the head is at the foot of the picture, so a short card loses the top of the shaft
                Club.ivory100.overlay(alignment: .bottom) { Image("shop-" + id).resizable().scaledToFill() }.frame(height: st.s(h - foot)).clipped()
                ShopTag(height: foot, poor: poor, worn: eq) {
                    if own { Ic(.check, 30).foregroundStyle(eq ? Club.brass200 : Club.green600) }
                    else { Money(.coin, tab == .ball ? 24 : 28); Text(ScoreText.number(price)).font(Club.font(tab == .ball ? 24 : 28, .bold, st)) }
                }
            }
            .modifier(ShopFace(selected: selected, premium: price >= shop.premium))
        }
        .buttonStyle(PressDown())
        .tag(id, (tab == .putter ? "putter " : "ball ") + (eq ? "equipped" : own ? "owned" : "costs \(price)")).accessibilityAddTraits(selected ? .isSelected : []))
    }
    @ViewBuilder private var pager: some View {
        let box = box
        ClubButton(glyph: .back, id: "shopPrev", label: "previous page") { turn(-1) }.at(box.prev, st)
        HStack(spacing: st.s(12)) {
            ForEach(0..<pages, id: \.self) { n in
                let on = n == (page[tab] ?? 0)
                Capsule().fill(on ? Club.brass300 : Club.ivory50.opacity(0.42)).frame(width: st.s(on ? 30 : 12), height: st.s(12))
            }
        }
        .position(st.pt(box.grid.midX, box.prev.midY))
        .accessibilityElement(children: .ignore).tag("shopDots", "page \((page[tab] ?? 0) + 1) of \(pages)")
        ClubButton(glyph: .fwd, id: "shopNext", label: "next page") { turn(1) }.at(box.next, st)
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
        let to = (((page[tab] ?? 0) + d) % pages + pages) % pages
        if to != page[tab] { withAnimation(.easeOut(duration: 0.2)) { page[tab] = to }; SFX.tick() }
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

/// a little shake (short of coins); still under reduced motion
struct Shake: GeometryEffect {
    var n: Int
    var animatableData: CGFloat
    init(n: Int) { self.n = n; animatableData = CGFloat(n) }
    func effectValue(size: CGSize) -> ProjectionTransform {
        guard !UIAccessibility.isReduceMotionEnabled else { return ProjectionTransform(.identity) }
        return ProjectionTransform(CGAffineTransform(translationX: 8 * sin(animatableData * .pi * 6), y: 0))
    }
}

/// a mulligan pack: a stack of tokens, more for a bigger pack, and its count
struct PackArt: View {
    @Environment(\.stage) private var st
    /// five tokens stacked are 2.68 of one across
    let n: Int, token: CGFloat, ink: Color
    var body: some View {
        VStack(spacing: st.s(token * 0.2)) {
            HStack(spacing: -st.s(token * 0.58)) {
                ForEach(0..<(n >= 25 ? 5 : n >= 10 ? 3 : 1), id: \.self) { _ in Money(.token, token).shadow(color: Club.green950.opacity(0.35), radius: st.s(3), x: -st.s(3), y: st.s(2)) }
            }
            Text("+\(n)").font(Club.font(min(60, token * 0.66), .bold, st)).foregroundStyle(ink)
        }
    }
}
/// a card on the shelf: its shadow, the ring when picked, a brass frame inside a premium item
struct ShopFace: ViewModifier {
    @Environment(\.stage) private var st
    let selected: Bool
    var premium = false
    func body(content: Content) -> some View {
        let shape = RoundedRectangle(cornerRadius: st.s(Club.rLg), style: .continuous)
        content.background(Club.paperCell).clipShape(shape)
            .overlay { if premium { shape.strokeBorder(Club.brass400, lineWidth: st.s(2)) } }
            .background(shape.fill(Club.paperCell).e2(st))
            .ringed(selected, st, radius: Club.rLg)
    }
}
/// the foot of a card: a price, or a tick, on green when it is the one in use
struct ShopTag<Content: View>: View {
    @Environment(\.stage) private var st
    let height: CGFloat
    var poor = false, worn = false
    @ViewBuilder let content: Content
    var body: some View {
        HStack(spacing: st.s(8)) { content }
            .foregroundStyle(poor ? Club.ink500 : Club.ink900).lineLimit(1).minimumScaleFactor(0.7)
            .padding(.horizontal, st.s(6)).frame(maxWidth: .infinity).frame(height: st.s(height)).background(worn ? Club.green700 : Club.paperCell)
            .overlay(alignment: .top) { if !worn { Hair(color: Club.ruleStrong, across: true) } }
    }
}

/// the studio: the picked putter (with your ball in front of its face) or ball (on a tee), turning
/// slowly under a warm key light, as the web's studioShot frames it
struct ShopPreview: UIViewRepresentable {
    let id: String
    let ball: String
    func makeUIView(context: Context) -> ARView {
        let v = ARView(frame: .zero, cameraMode: .nonAR, automaticallyConfigureSession: false)
        v.environment.background = .color(UIColor(Club.green800))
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
                // frame the head: look along (0.34, 0.42, 0.84), far enough to fit it 1.4 times
                model.orientation = simd_quatf(angle: 0.45, axis: [0, 1, 0])
                var box = BoundingBox.empty
                for e in p.children where e.name == "head" { box = box.union(e.visualBounds(relativeTo: nil)) }
                if box.isEmpty { box = p.visualBounds(relativeTo: nil) }
                let c = box.center, len = simd_length(box.extents), half = Float(15 * Double.pi / 180)
                let dist = len / 2 / sin(half) * 1.4, dir = simd_normalize(SIMD3<Float>(0.34, 0.42, 0.84))
                cam.look(at: c + [0, len * 0.1, 0], from: c + dir * dist, relativeTo: nil)
            } else {
                let b = ModelEntity(mesh: Gear.sphere(radius: R), materials: [Gear.ballMaterial(id) ?? SimpleMaterial()])
                b.position.y = R + 0.002
                model.addChild(b)
                var wood = PhysicallyBasedMaterial(); wood.baseColor = .init(tint: UIColor(red: 0.91, green: 0.72, blue: 0.45, alpha: 1)); wood.roughness = 0.6
                let cup = ModelEntity(mesh: .generateCylinder(height: 0.014, radius: 0.016), materials: [wood]); cup.position.y = -0.007
                let peg = ModelEntity(mesh: .generateCylinder(height: 0.07, radius: 0.0045), materials: [wood]); peg.position.y = -0.049
                model.addChild(cup); model.addChild(peg)
                cam.look(at: [0, 0.03, 0], from: [0, 0.12, 0.36], relativeTo: nil)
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
