// The gold market tab's pieces, drawn with the shop's own parts: a card, the panel's slot marks and feat meter, and
// the button. What they show and do is Model/GoldMarket.swift.
import SwiftUI
import PuttXCore

/// an effect on its dark card, with what kind it is, and its price, tick or feat below
struct GoldCard: View {
    @Environment(\.stage) private var st
    let market: GoldMarket, item: ShopGold, height: CGFloat
    var body: some View {
        let o = market.offer(item), selected = market.picked == item.id
        Button { market.pick(item.id); Haptics.select() } label: {
            ShopCard(height: height, selected: selected) {
                GoldPicture(item: item).saturation(o.locked ? 0.25 : 1).colorMultiply(Color(white: o.locked ? 0.5 : 1))
            } foot: {
                if o.owned { CheckMark(33).foregroundStyle(o.worn ? Club.accent : .white) }
                else if o.locked, let f = o.feat { FeatGlyph(feat: f, size: 27.5); Fig(f.n, 35.5); Of(f.of, 24) }
                else { Money(.gold, 25); Fig(o.price, 35.5) }
            }
            .overlay(alignment: .topLeading) { Ic(GoldSlot.glyph(item.kind), 27.5).foregroundStyle(.white).padding(8).shadow(color: .black.opacity(0.6), radius: st.s(5)) }
            .overlay(alignment: .topTrailing) { if o.locked { Ic(.lock, 27.5).foregroundStyle(.white).padding(8) } }
        }
        .buttonStyle(CardPress()).tag(item.id, market.label(item)).accessibilityAddTraits(selected ? .isSelected : [])
    }
}

/// a ball or a putter stands on its card as the coin shop's do; an effect's scene fills the card, or its head on a tall
/// one, and fades out below
private struct GoldPicture: View {
    @Environment(\.stage) private var st
    let item: ShopGold
    var body: some View {
        GeometryReader { g in
            if item.kind == "ball" || item.kind == "putter" { ShopArt.image(item.id).resizable().scaledToFit().frame(width: g.size.width, height: g.size.height - st.s(38)) }
            else {
                let h = min(g.size.height, g.size.width * 1.25), tall = g.size.height > h + 1
                Color.clear.overlay(alignment: item.kind == "flag" || item.kind == "ace" ? .top : .center) { ShopArt.image(item.id).resizable().scaledToFill() }.frame(width: g.size.width, height: h).clipped()
                    .mask(LinearGradient(stops: [.init(color: .black, location: tall ? 0.7 : 1), .init(color: tall ? .clear : .black, location: 1)], startPoint: .top, endPoint: .bottom))
            }
        }
    }
}

/// which slot the picked item fills, and how far along its feat is while one guards it
struct GoldStats: View {
    @Environment(\.stage) private var st
    let market: GoldMarket
    var body: some View {
        let o = market.offer(market.item)
        VStack(spacing: market.guarded ? 8 : 0) {
            HStack(spacing: 0) {
                ForEach(Array(GoldSlot.all.enumerated()), id: \.element) { i, k in
                    if i > 0 { Spacer(minLength: 0) }
                    Ic(GoldSlot.glyph(k)).foregroundStyle(k == market.item.kind ? Club.accent : Club.faint)
                }
            }
            .accessibilityElement(children: .ignore).accessibilityLabel(GoldMarket.spoken[market.item.kind] ?? market.item.kind)
            if market.guarded, let f = o.feat {
                let steps = min(f.of, 18)
                HStack(spacing: 8) {
                    FeatGlyph(feat: f, size: 33)
                    Ticks(steps * f.n / max(f.of, 1), of: steps)
                    Fig(f.n, 38.5); Of(f.of, 27.5)
                }
                .accessibilityElement(children: .ignore).accessibilityLabel("done \(f.n) of \(f.of)")
            }
        }
        .padding(.horizontal, 4)
    }
}

/// the big button: buy, put on, or (an accent tick) take off
struct GoldAction: View {
    let market: GoldMarket, shake: Int, done: (GoldMarket.Outcome) -> Void
    var body: some View {
        let o = market.offer(market.item), poor = o.act == .short
        Button { done(market.act()) } label: { ShopFace(own: o.owned, worn: o.worn, poor: poor, money: .gold, price: o.price) }
            .buttonStyle(ClubButtonStyle(kind: o.owned || poor ? .glass : .accent))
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
        default: HStack(spacing: 4) { Money(.gold, size * 0.85); Ic(feat.kind == "course" ? .flag : feat.course.map { .emblem(course: $0) } ?? .flag, size) }
        }
    }
}
