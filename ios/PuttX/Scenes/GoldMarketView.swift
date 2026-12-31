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
                GoldPicture(item: item).saturation(o.locked ? 0.4 : 1).colorMultiply(Color(white: o.locked ? 0.62 : 1))
            } foot: {
                if o.owned { CheckMark(33).foregroundStyle(o.worn ? Club.accent : .white) }
                else if o.locked, let f = o.feat { FeatGlyph(feat: f, size: 27.5); Fig(f.n, 35.5); Of(f.of, 24) }
                else { Money(.gold, 25); Fig(o.price, 35.5) }
            }
            .overlay(alignment: .topLeading) { Ic(GoldSlot.glyph(item.kind), 27.5).foregroundStyle(.white).padding(8).shadow(color: .black.opacity(0.6), radius: st.s(5)) }
            .overlay(alignment: .topTrailing) { if o.locked { Ic(.lock, 27.5).foregroundStyle(.white).padding(8) } }
        }
        .buttonStyle(ClubButtonStyle(kind: .clear, feel: .card)).tag(item.id, market.label(item)).accessibilityAddTraits(selected ? .isSelected : [])
    }
}

/// a gold item in the market's dusk: the picture fills the card. On a tall one it keeps to the head, as wide as the card's
/// middle needs, and fades out into the card below
private struct GoldPicture: View {
    let item: ShopGold
    var body: some View {
        GeometryReader { g in
            let h = min(g.size.height, g.size.width * 1.25), tall = g.size.height > h + 1
            Color.clear.overlay { ShopImage(id: item.id, width: ShopArt.width(on: g.size, foot: 0, .gold)) }.frame(width: g.size.width, height: h).clipped()
                .mask(LinearGradient(stops: [.init(color: .black, location: tall ? 0.7 : 1), .init(color: tall ? .clear : .black, location: 1)], startPoint: .top, endPoint: .bottom))
        }
    }
}

/// which slot the picked item fills, which others wear something (white), and how far along its feat is while one guards it
struct GoldStats: View {
    @Environment(\.stage) private var st
    let market: GoldMarket
    var body: some View {
        let o = market.offer(market.item)
        VStack(spacing: market.guarded ? 8 : 0) {
            HStack(spacing: 0) {
                ForEach(Array(GoldSlot.all.enumerated()), id: \.element) { i, k in
                    if i > 0 { Spacer(minLength: 0) }
                    Ic(GoldSlot.glyph(k)).foregroundStyle(k == market.item.kind ? Club.accent : market.wears(k) ? .white : Club.faint)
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
    let market: GoldMarket, shake: Int, pay: (() -> Bool) -> Bool, done: (GoldMarket.Outcome) -> Void
    var body: some View {
        let o = market.offer(market.item), poor = o.act == .short
        Button { var o = GoldMarket.Outcome.short; _ = pay { o = market.act(); return true }; done(o) } label: { ShopFace(own: o.owned, worn: o.worn, poor: poor, money: .gold, price: o.price) }
            .buttonStyle(ClubButtonStyle(kind: o.owned || poor ? .glass : .accent))
            .modifier(Shake(n: poor ? shake : 0))
            .tag("shopAction", market.actLabel)
    }
}

/// all the gold you own, on or off: a switch whose knob is the gold ball
struct GoldSwitch: View {
    @Environment(\.stage) private var st
    @Environment(\.accessibilityReduceMotion) private var still
    let market: GoldMarket
    var body: some View {
        let on = market.on
        Button { withAnimation(still ? nil : .spring(duration: 0.28, bounce: 0.25)) { market.flip() }; Haptics.select() } label: {
            Capsule().fill(on ? Club.accent : Club.ink.opacity(0.7)).overlay(Capsule().strokeBorder(.white.opacity(on ? 0.3 : 0.5), lineWidth: 1.5))
                .overlay(alignment: on ? .trailing : .leading) { Money(.gold, 36).saturation(on ? 1 : 0).padding(.horizontal, st.s(4)) }
                .frame(width: st.s(80), height: st.s(44)).frame(maxWidth: .infinity, maxHeight: .infinity).contentShape(Rectangle())
        }
        .buttonStyle(ClubButtonStyle(kind: .clear, glow: false, feel: .toggle))
        .tag("goldSwitch", "all gold items").accessibilityValue(on ? "on" : "off")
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
