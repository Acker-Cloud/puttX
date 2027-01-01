// The gold market (the shop's fourth tab). Over it a strip of tiles: all of it on or off, and what each of the six kinds
// has in use, by name. Under the strip the open kind: the item playing, and every choice there is, the first of them off
// (or your own ball or putter). One choice is always in use, so no two can clash. Boxes from ClubLayout.gold; what a tap
// does is Model/GoldMarket.swift.
import SwiftUI
import PuttXCore

struct GoldMarketView: View {
    @Environment(AppModel.self) private var app
    @Environment(\.stage) private var st
    @Environment(\.accessibilityReduceMotion) private var still
    /// the choices have been scrolled
    @State private var moved = false
    let market: GoldMarket, shake: Int, lifts: Int, lands: Int, tries: Int, nudge: Int
    let buy: () -> Void, tryIt: () -> Void
    private var box: ClubLayout.Gold { ClubLayout(st).gold }

    var body: some View {
        let box = box
        ZStack(alignment: .topLeading) {
            all.at(box.all, st)
            ForEach(Array(GoldMarket.kinds.enumerated()), id: \.element) { i, k in tile(k).at(box.slots[i], st) }
            preview.scaleEffect(nudge % 2 == 1 ? 1.03 : 1).at(market.looking == nil ? box.view : box.over, st)
            if let g = market.looking { buyButton(g).at(box.buy, st).transition(.opacity) }
            shelf
        }
        .foregroundStyle(.white)
    }

    // MARK: the strip
    private var all: some View {
        let on = market.on
        return Button { ease { market.flip() }; SFX.tick(); Haptics.select() } label: {
            VStack(spacing: 12) { Fig(Lab.Word.all.rawValue, 35); GoldKnob(on: on) }.frame(maxWidth: .infinity, maxHeight: .infinity)
        }
        .buttonStyle(ClubButtonStyle(kind: .glass, radius: Club.rCard, feel: .toggle)).disabled(!market.owns).opacity(market.owns ? 1 : 0.4)
        .tag("goldAll", "all gold items").accessibilityValue(on ? "on" : "off")
    }
    /// a kind: what is in use, and its name, lit on the open one
    private func tile(_ k: String) -> some View {
        let open = market.kind == k, g = market.worn(k), foot: CGFloat = 40
        return Button { ease { market.show(k) }; SFX.tick(); Haptics.select() } label: {
            VStack(spacing: 0) {
                ZStack {
                    if let g { Group { if k == "ball" { WholePicture(id: g.id) } else { GoldPicture(id: g.id) } }.transition(.scale(scale: 0.8).combined(with: .opacity)) }
                    else if let own = market.own(k) { OwnPicture(id: own, putter: k == "putter") }
                    else { Fig(Lab.Word.off.rawValue, 35).foregroundStyle(Club.quiet) }
                }
                .frame(maxWidth: .infinity, maxHeight: .infinity).clipped()
                Fig(GoldMarket.name(k).rawValue, 27.5).foregroundStyle(open ? Club.onAccent : .white)
                    .frame(maxWidth: .infinity).frame(height: st.s(foot)).background(open ? Club.accent : Club.ink.opacity(0.6))
            }
            .background(Club.card).pictureCard(st, on: open)
        }
        .buttonStyle(ClubButtonStyle(kind: .clear, feel: .card)).tag("gold-" + k, market.said(k)).accessibilityAddTraits(open ? .isSelected : [])
    }

    // MARK: the open kind
    /// the item as it plays on a hole
    private var preview: some View {
        let shape = RoundedRectangle(cornerRadius: st.s(Club.rCard), style: .continuous), size = (market.looking == nil ? box.view : box.over).size, own = market.own("ball") ?? "b1"
        return Group {
            if let g = market.shown, g.kind != "putter" {
                let ball = market.worn("ball")?.id ?? own
                GoldShow(id: g.id, ball: ball, held: app.marketHeld).id(g.id + ball)
            } else if let id = market.shown?.id ?? market.own(market.kind) {
                Studio(id: id, ball: own, wide: Float(size.width / size.height), lifts: lifts, lands: lands, tries: tries).id(size.height)
                    .accessibilityElement().accessibilityAddTraits(.isButton).tag("shopStage", "try it").accessibilityAction(.default, tryIt)
            } else { NoGold(kind: market.kind, size: 110) }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity).background(Club.stage).clipShape(shape)
        .overlay(shape.strokeBorder(.white.opacity(0.13), lineWidth: 1).allowsHitTesting(false))
    }
    /// its price, or what it waits on
    private func buyButton(_ g: ShopGold) -> some View {
        let o = market.offer(g), ready = o.act == .buy
        return Button(action: buy) {
            Snug {
                HStack(spacing: 8) {
                    if o.locked, let f = o.feat { Ic(.lock, 33); FeatGlyph(feat: f, size: 38.5); Fig("\(f.n)/\(f.of)", 41) }
                    else { if ready { Fig(Lab.Word.buy.rawValue, Club.fig) } else { Ic(.lock, 33) }; Money(.gold).rimmed(ready); Fig(o.price, Club.fig) }
                }
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)
        }
        .buttonStyle(ClubButtonStyle(kind: ready ? .accent : .glass, radius: Club.rCard)).modifier(Shake(n: ready ? 0 : shake))
        .tag("shopAction", "buy for \(o.price) gold balls")
    }
    /// off (or your own), then every gold one. A ring and a tick on the one in use, a white ring on one only looked at
    private var shelf: some View {
        let box = box, out: CGFloat = 8, items = market.choices, w = ClubLayout.choice(items.count + 1, in: box.shelf.size, gap: box.gap), using = market.worn(market.kind)
        return ScrollViewReader { to in
            ScrollView(.horizontal) {
                HStack(spacing: st.s(box.gap)) {
                    choice("none", on: using == nil, seen: false, label: market.own(market.kind) == nil ? "off" : "your own \(market.kind)") { market.chooseNone() } picture: {
                        if let own = market.own(market.kind) { OwnPicture(id: own, putter: market.kind == "putter") } else { NoGold(kind: market.kind, size: 71.5) }
                    } foot: { EmptyView() }
                    .frame(width: st.s(w))
                    ForEach(items, id: \.id) { g in
                        let o = market.offer(g)
                        choice(g.id, on: o.worn, seen: market.looking?.id == g.id, label: market.label(g)) { market.choose(g) } picture: {
                            GoldPicture(id: g.id, foot: o.owned ? 0 : 60).saturation(o.locked ? 0.4 : 1).colorMultiply(Color(white: o.locked ? 0.62 : 1))
                        } foot: {
                            if o.locked, let f = o.feat { FeatGlyph(feat: f, size: 30); Fig("\(f.n)/\(f.of)", 33) }
                            else if !o.owned { Money(.gold, 30); Fig(o.price, 38.5) }
                        }
                        .overlay(alignment: .topTrailing) { if o.locked { Ic(.lock, 27.5).foregroundStyle(.white).padding(st.s(12)) } }
                        .frame(width: st.s(w))
                    }
                }
                .padding(st.s(out))
            }
            .scrollIndicators(.hidden).scrollBounceBehavior(.basedOnSize)
            .onScrollGeometryChange(for: Bool.self) { $0.contentOffset.x > 4 } action: { _, m in moved = m }
            // what has gone by fades out before the stage beside it; ahead they run on under the screen's edge
            .mask { HStack(spacing: 0) { LinearGradient(colors: [moved ? .clear : .black, .black], startPoint: .leading, endPoint: .trailing).frame(width: st.s(44)); Color.black.padding(.trailing, -400) }.padding(.vertical, -st.s(8)) }
            .onAppear { if let id = market.shown?.id { to.scrollTo(id, anchor: .center) } }
        }
        .id(market.kind)
        // 8 past the shelf on every side, so a ring is never cut
        .at(box.shelf.insetBy(dx: -out, dy: -out), st)
    }
    private func choice<P: View, F: View>(_ id: String, on: Bool, seen: Bool, label: String, _ act: @escaping () -> Void, @ViewBuilder picture: () -> P, @ViewBuilder foot: () -> F) -> some View {
        Button { ease(act); Haptics.select() } label: {
            ShopCard(height: box.shelf.height, selected: on || seen, picture: picture, foot: foot)
                .overlay(alignment: .topLeading) {
                    if on { CheckMark(30).foregroundStyle(Club.onAccent).frame(width: st.s(44), height: st.s(44)).background(Circle().fill(Club.accent)).padding(st.s(8)).transition(.scale.combined(with: .opacity)) }
                }
        }
        .environment(\.worldTint, seen ? .white : Club.accent)
        .buttonStyle(ClubButtonStyle(kind: .clear, feel: .card)).id(id).tag(id == "none" ? "goldNone" : id, label).accessibilityAddTraits(on ? .isSelected : [])
    }
    private func ease(_ change: () -> Void) { withAnimation(still ? nil : .spring(duration: 0.28, bounce: 0.2), change) }
}

/// a gold item playing, over its picture until the first of it is drawn: the stage is never empty
private struct GoldShow: View {
    let id: String, ball: String, held: Double?
    @State private var ready = false
    var body: some View {
        GoldPreview(id: id, ball: ball, held: held) { withAnimation(.easeOut(duration: 0.2)) { ready = true } }
            .overlay { GoldPicture(id: id).background(Club.stage).opacity(ready ? 0 : 1).allowsHitTesting(false) }
    }
}
/// a kind with nothing on: its glyph struck out, and OFF
private struct NoGold: View {
    @Environment(\.stage) private var st
    let kind: String, size: CGFloat
    var body: some View {
        VStack(spacing: size * 0.22) {
            Ic(glyph, size).foregroundStyle(Club.faint)
            Fig(Lab.Word.off.rawValue, size * 0.55).foregroundStyle(.white)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }
    private var glyph: ClubGlyph { switch kind { case "trail": .trail; case "ace": .burst; case "sink": .sink; case "flag": .flag; case "ball": .ballg; default: .putter } }
}
/// a gold ball on a low tile: all of it, crown and all, its picture's sides melting into the tile
private struct WholePicture: View {
    let id: String
    var body: some View {
        GeometryReader { g in
            ShopImage(id: id, width: g.size.height * ShopArt.shape)
                .mask(LinearGradient(stops: [.init(color: .clear, location: 0), .init(color: .black, location: 0.2), .init(color: .black, location: 0.8), .init(color: .clear, location: 1)], startPoint: .leading, endPoint: .trailing))
                .position(x: g.size.width / 2, y: g.size.height / 2)
        }
    }
}
/// your own ball or putter on its card
private struct OwnPicture: View {
    let id: String, putter: Bool
    var body: some View {
        GeometryReader { g in
            let w = min(g.size.width * (putter ? 1 : 1.36), g.size.height * ShopArt.shape * (putter ? 1 : 1.12))
            ShopImage(id: id, width: w).position(x: g.size.width / 2, y: g.size.height / 2)
        }
    }
}

/// a gold item in the market's dusk: the picture fills the card. On a tall one it keeps to the head, as wide as the card's
/// middle needs, and fades out into the card below
private struct GoldPicture: View {
    @Environment(\.stage) private var st
    let id: String
    /// how much of the card its price takes
    var foot: CGFloat = 0
    var body: some View {
        GeometryReader { g in
            let h = min(g.size.height - st.s(foot), g.size.width * 1.25), tall = g.size.height > h + 1
            Color.clear.overlay { ShopImage(id: id, width: ShopArt.width(on: CGSize(width: g.size.width, height: h), foot: 0, .gold)) }.frame(width: g.size.width, height: h).clipped()
                .mask(LinearGradient(stops: [.init(color: .black, location: tall ? 0.7 : 1), .init(color: tall ? .clear : .black, location: 1)], startPoint: .top, endPoint: .bottom))
        }
    }
}

/// a switch's face
private struct GoldKnob: View {
    @Environment(\.stage) private var st
    let on: Bool
    var body: some View {
        Capsule().fill(on ? Club.accent : Club.ink.opacity(0.7)).overlay(Capsule().strokeBorder(.white.opacity(on ? 0.3 : 0.5), lineWidth: 1.5))
            .overlay(alignment: on ? .trailing : .leading) { Money(.gold, 36).saturation(on ? 1 : 0).padding(.horizontal, st.s(4)) }
            .frame(width: st.s(80), height: st.s(44))
    }
}
/// what a feat asks for: holes in one, holes with all three goals, every gold ball of a course or of a world
private struct FeatGlyph: View {
    @Environment(\.stage) private var st
    let feat: GoldOffer.Feat, size: CGFloat
    var body: some View {
        switch feat.kind {
        case "ace": Fig(Lab.Word.ace.rawValue, size)
        case "goals": Ic(.trophy, size)
        default: HStack(spacing: 4) { Money(.gold, size * 0.85); Ic(feat.kind == "course" ? .flag : feat.course.map { .emblem(course: $0) } ?? .flag, size) }
        }
    }
}
