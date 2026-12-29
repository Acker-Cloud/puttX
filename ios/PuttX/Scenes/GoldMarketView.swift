// The gold market tab's pieces, drawn with the shop's own parts: a card, the panel's slot discs, feat meter
// and button, and the gold wallet. What they show and do is Model/GoldMarket.swift.
import SwiftUI
import PuttXCore

/// gold balls to spend out of all ever found, then coins
struct GoldWallet: View {
    @Environment(\.stage) private var st
    let market: GoldMarket
    var body: some View {
        HStack(spacing: st.s(12)) {
            Money(.gold, 36)
            HStack(alignment: .firstTextBaseline, spacing: st.s(5)) { Rolling("\(market.left)"); Den(market.found) }
            Hair(length: 40).padding(.horizontal, st.s(4))
            Money(.coin, 36); Text(ScoreText.number(market.coins))
        }
        .chip(st, pad: 18)
        .accessibilityElement(children: .ignore).tag("goldWallet", "\(market.left) gold balls to spend, \(market.found) found, \(market.coins) coins")
    }
}

/// an effect in its dark case, with what kind it is, and its price, tick or feat below
struct GoldCard: View {
    @Environment(\.stage) private var st
    let market: GoldMarket, item: ShopGold, height: CGFloat
    var body: some View {
        let o = market.offer(item), selected = market.picked == item.id, foot: CGFloat = height < 170 ? 46 : 54
        Button { market.pick(item.id); Haptics.select() } label: {
            VStack(spacing: 0) {
                Club.green900.overlay(alignment: item.kind == "putter" ? .bottom : item.kind == "flag" || item.kind == "ace" ? .top : .center) { Image("shop-" + item.id).resizable().scaledToFill().saturation(o.locked ? 0.3 : 1).opacity(o.locked ? 0.38 : 1) }
                    .frame(height: st.s(height - foot)).clipped()
                    .overlay(alignment: .topLeading) { Ic(GoldSlot.glyph(item.kind), 26).foregroundStyle(Club.brass300).frame(width: st.s(38), height: st.s(38)).background(Circle().fill(Club.smoke)).padding(st.s(6)) }
                    .overlay { if o.locked { Ic(.lock, 32).foregroundStyle(Club.brass300).frame(width: st.s(60), height: st.s(60)).background(Circle().fill(Club.smokeSolid)) } }
                ShopTag(height: foot, poor: o.act == .short && !o.locked, worn: o.worn) {
                    if o.owned { Ic(.check, 30).foregroundStyle(o.worn ? Club.brass200 : Club.green600) }
                    else if o.locked, let f = o.feat { FeatGlyph(feat: f, size: 26); FeatCount(feat: f, size: 24) }
                    else { Money(.gold, 28); Text("\(o.price)").font(Club.font(28, .bold, st)) }
                }
                .overlay(alignment: .bottomLeading) {
                    if o.locked, let f = o.feat { GeometryReader { g in Club.brass500.frame(width: g.size.width * f.part, height: st.s(5)).frame(maxHeight: .infinity, alignment: .bottom) } }
                }
            }
            .modifier(ShopFace(selected: selected))
        }
        .buttonStyle(PressDown()).tag(item.id, market.label(item)).accessibilityAddTraits(selected ? .isSelected : [])
    }
}

/// which slot the picked item fills, and how far along its feat is while one guards it
struct GoldStats: View {
    @Environment(\.stage) private var st
    let market: GoldMarket
    var body: some View {
        // six in a row with air between them, 48 where the panel is wide enough
        let o = market.offer(market.item), d = min(48, (ClubLayout(st).shop(tabs: 4, gold: true).stats.width - 40) / 6)
        VStack(spacing: st.s(8)) {
            HStack(spacing: 0) {
                ForEach(Array(GoldSlot.all.enumerated()), id: \.element) { i, k in
                    let on = k == market.item.kind
                    if i > 0 { Spacer(minLength: 0) }
                    Ic(GoldSlot.glyph(k), d * 0.58).foregroundStyle(on ? Club.brass200 : Club.ink500).frame(width: st.s(d), height: st.s(d))
                        .background { if on { Circle().fill(Club.greenFace) } else { Circle().strokeBorder(Club.ruleStrong, lineWidth: st.s(2)) } }
                }
            }
            .accessibilityElement(children: .ignore).accessibilityLabel(GoldMarket.spoken[market.item.kind] ?? market.item.kind)
            if market.guarded, let f = o.feat {
                HStack(spacing: st.s(12)) {
                    FeatGlyph(feat: f, size: 34).foregroundStyle(Club.ink700)
                    Capsule().fill(Club.brass700.opacity(0.2)).overlay { GeometryReader { g in Club.brass500.frame(width: g.size.width * f.part) } }.clipShape(Capsule()).frame(height: st.s(10))
                    FeatCount(feat: f, size: 26).foregroundStyle(Club.ink900).fixedSize()
                }
                .frame(height: st.s(48))
                .accessibilityElement(children: .ignore).accessibilityLabel("done \(f.n) of \(f.of)")
            }
        }
    }
}

/// the big button: buy, put on, or (a tick on green) take off
struct GoldAction: View {
    @Environment(\.stage) private var st
    let market: GoldMarket, shake: Int, size: CGSize, done: (GoldMarket.Outcome) -> Void
    var body: some View {
        let o = market.offer(market.item), poor = o.act == .short
        Button { done(market.act()) } label: {
            HStack(spacing: st.s(18)) {
                if o.owned { Ic(.check, 48) }
                else { Money(.gold, 48); Text("\(o.price)").font(Club.font(48, .bold, st)); if poor { Ic(.lock, 32) } }
            }
            .foregroundStyle(poor ? Club.ink500 : o.worn ? Club.brass200 : Club.green900)
        }
        .buttonStyle(ClubButtonStyle(kind: o.worn ? .green : o.owned || poor ? .paper : .brass, size: size))
        .modifier(Shake(n: poor ? shake : 0))
        .tag("shopAction", market.actLabel)
    }
}

/// what an item is: a trail, a hole in one, a cup celebration, a flag, a ball or a putter
enum GoldSlot {
    static let all = ["trail", "ace", "sink", "flag", "ball", "putter"]
    static func glyph(_ kind: String) -> ClubGlyph { switch kind { case "trail": .trail; case "ace": .burst; case "sink": .sink; case "flag": .flag; case "ball": .ballg; default: .putter } }
}
/// what a feat asks for: holes in one, holes with all three goals, every gold ball of a course or of a world
private struct FeatGlyph: View {
    @Environment(\.stage) private var st
    let feat: GoldOffer.Feat, size: CGFloat
    var body: some View {
        switch feat.kind {
        case "ace": Ic(.target, size)
        case "goals": Ic(.trophy, size)
        default: HStack(spacing: st.s(4)) { Money(.gold, size); Ic(feat.kind == "course" ? .flag : feat.course.map { .emblem(course: $0) } ?? .flag, size) }
        }
    }
}
private struct FeatCount: View {
    @Environment(\.stage) private var st
    let feat: GoldOffer.Feat, size: CGFloat
    var body: some View {
        HStack(alignment: .firstTextBaseline, spacing: st.s(4)) {
            Text("\(feat.n)").font(Club.font(size, .bold, st))
            Text("/ \(feat.of)").font(Club.font(size * 0.85, .medium, st)).foregroundStyle(Club.ink500)
        }
    }
}
private extension GoldOffer.Feat { var part: CGFloat { of > 0 ? min(1, CGFloat(n) / CGFloat(of)) : 1 } }
