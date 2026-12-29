// The gold market tab's pieces, drawn with the shop's own parts: a card, the panel's meters and button,
// the gold wallet and the little pictures. What they show and do is Model/GoldMarket.swift.
import SwiftUI
import PuttXCore

/// gold balls to spend, and how many were ever found
struct GoldWallet: View {
    @Environment(\.stage) private var st
    let market: GoldMarket
    var body: some View {
        HStack(spacing: st.s(8)) {
            GoldBallIcon().frame(width: st.s(50), height: st.s(50))
            Text("\(market.left)").font(Toy.font(40, st)).foregroundStyle(Toy.inkStrong)
            Glyph.flag.image.resizable().scaledToFit().frame(width: st.s(34), height: st.s(34)).padding(.leading, st.s(10))
            Text("\(market.found)").font(Toy.font(30, st)).foregroundStyle(Toy.inkSoft)
        }
        .padding(.horizontal, st.s(18)).frame(height: st.s(76))
        .background(ZStack { Capsule().fill(Toy.surface); Gloss(shape: Capsule()).padding(st.s(4)) })
        .overlay(Capsule().strokeBorder(Toy.yellowLine, lineWidth: st.s(4)))
        .shadow(color: Toy.shadow.opacity(0.28), radius: st.s(8), y: st.s(9))
        .accessibilityElement(children: .ignore).accessibilityLabel("\(market.left) gold balls to spend, \(market.found) found")
    }
}

struct GoldCard: View {
    @Environment(\.stage) private var st
    let market: GoldMarket, item: ShopGold, height: CGFloat
    var body: some View {
        let shape = RoundedRectangle(cornerRadius: st.s(Toy.rLg), style: .continuous), o = market.offer(item), selected = market.picked == item.id, short = o.act == .short
        Button { market.pick(item.id) } label: {
            VStack(spacing: 0) {
                Image("shop-" + item.id).resizable().scaledToFill().frame(minWidth: 0, maxWidth: .infinity).frame(height: st.s(height - 52)).clipped().opacity(short ? 0.75 : 1)
                    .overlay(alignment: .topLeading) {
                        GoldKindIcon(kind: item.kind).frame(width: st.s(28), height: st.s(28)).padding(st.s(5))
                            .background(RoundedRectangle(cornerRadius: st.s(12)).fill(.black.opacity(0.62))).padding(st.s(8))
                    }
                    .overlay(alignment: .bottom) {
                        if o.locked, let f = o.feat {
                            HStack(spacing: st.s(6)) {
                                Glyph.lock.image.resizable().scaledToFit().frame(width: st.s(20), height: st.s(20))
                                GoldFeatIcon(feat: f).frame(height: st.s(28))
                                Text("\(f.n)/\(f.of)").font(Toy.font(22, st)).foregroundStyle(.white)
                            }
                            .frame(maxWidth: .infinity).frame(height: st.s(36)).background(.black.opacity(0.7))
                        }
                    }
                HStack(spacing: st.s(4)) {
                    if o.worn { Image(systemName: "checkmark").font(.system(size: st.s(28), weight: .black)).foregroundStyle(Toy.yellowDown) }
                    else if o.owned { Circle().fill(Toy.green).overlay(Circle().strokeBorder(Toy.greenLine, lineWidth: st.s(3))).frame(width: st.s(20), height: st.s(20)) }
                    else { GoldBallIcon().frame(width: st.s(34), height: st.s(34)); Text("\(o.price)").font(Toy.font(26, st)) }
                }
                .foregroundStyle(short ? Toy.inkSoft : Toy.inkStrong).frame(maxWidth: .infinity, maxHeight: .infinity)
            }
            .frame(height: st.s(height))
            .background(shape.fill(Toy.surface)).clipShape(shape)
            .overlay(shape.strokeBorder(selected ? Toy.blueLine : o.worn ? Toy.yellowLine : Color(hex: "#8d6d2a"), lineWidth: st.s(5)))
            .overlay(alignment: .topTrailing) { if o.price >= 50 { Sparkle().frame(width: st.s(30), height: st.s(30)).padding(st.s(8)) } }
            .background(shape.fill(selected ? Toy.blueDown : Color(hex: "#3a2c0e")).offset(y: st.s(6)))
            .shadow(color: selected ? Toy.blue.opacity(0.7) : Toy.shadow.opacity(0.25), radius: st.s(selected ? 14 : 7), y: st.s(selected ? 4 : 8))
            .scaleEffect(selected ? 1.05 : 1)
            .animation(.spring(response: 0.3, dampingFraction: 0.6), value: selected)
        }
        .buttonStyle(PressDown())
        .accessibilityLabel(market.label(item)).accessibilityAddTraits(selected ? .isSelected : [])
    }
}

/// how close the picked item is: gold balls toward its price, and its feat; sparkles once it is yours
struct GoldStats: View {
    @Environment(\.stage) private var st
    let market: GoldMarket
    var body: some View {
        let o = market.offer(market.item)
        if o.owned {
            HStack(spacing: st.s(10)) { ForEach(0..<3, id: \.self) { _ in Sparkle().frame(width: st.s(44), height: st.s(44)) } }
                .accessibilityElement(children: .ignore).accessibilityLabel("yours")
        } else {
            VStack(spacing: st.s(14)) {
                meter(o.have, o.price, "gold balls") { GoldBallIcon() }
                if let f = o.feat { meter(f.n, f.of, "done") { GoldFeatIcon(feat: f) } }
            }
        }
    }
    private func meter(_ n: Int, _ of: Int, _ label: String, @ViewBuilder icon: () -> some View) -> some View {
        HStack(spacing: st.s(12)) {
            icon().frame(width: st.s(56), height: st.s(40))
            GeometryReader { g in
                ZStack(alignment: .leading) {
                    Capsule().fill(Toy.surface2)
                    Capsule().fill(n >= of ? Toy.green : Toy.yellow).frame(width: max(g.size.height, g.size.width * CGFloat(min(1, Double(n) / Double(max(1, of))))))
                        .opacity(n > 0 ? 1 : 0)
                }
                .overlay(Capsule().strokeBorder(Toy.surfaceLine, lineWidth: st.s(3)))
            }
            .frame(height: st.s(24))
            Text("\(n)/\(of)").font(Toy.font(28, st)).foregroundStyle(Toy.inkStrong).fixedSize()
        }
        .accessibilityElement(children: .ignore).accessibilityLabel("\(label) \(n) of \(of)")
    }
}

/// the big button: buy, put on, or (a tick on yellow) take off
struct GoldAction: View {
    @Environment(\.stage) private var st
    let market: GoldMarket, shake: Int, done: (GoldMarket.Outcome) -> Void
    var body: some View {
        let o = market.offer(market.item)
        Button { done(market.act()) } label: {
            HStack(spacing: st.s(12)) {
                if o.owned { Image(systemName: "checkmark").font(.system(size: st.s(48), weight: .black)) }
                else {
                    GoldBallIcon().frame(width: st.s(60), height: st.s(60))
                    Text("\(o.price)").font(Toy.font(48, st))
                    if o.act == .short { Glyph.lock.image.resizable().scaledToFit().frame(width: st.s(40), height: st.s(40)) }
                }
            }
            .frame(maxWidth: .infinity).frame(height: st.s(96))
        }
        .buttonStyle(ToyButtonStyle(kind: o.worn ? .yellow : o.owned ? .plain : o.act == .short ? .locked : .go))
        .modifier(Shake(n: o.act == .short ? shake : 0))
        .accessibilityLabel(market.actLabel)
    }
}

// MARK: the little pictures (src/shop.js GOLD_SVG, GOALS_SVG, kindSvg, featIcon), on a 64 x 64 grid

struct GoldBallIcon: View {
    var body: some View {
        Canvas { ctx, s in
            let k = min(s.width, s.height) / 64, dx = (s.width - 64 * k) / 2
            func dot(_ x: CGFloat, _ y: CGFloat, _ r: CGFloat) -> Path { Path(ellipseIn: CGRect(x: dx + (x - r) * k, y: (y - r) * k, width: 2 * r * k, height: 2 * r * k)) }
            ctx.fill(dot(32, 34, 22), with: .color(Toy.yellowDown)); ctx.fill(dot(32, 30, 22), with: .color(Toy.yellow)); ctx.stroke(dot(32, 30, 22), with: .color(Toy.yellowLine), lineWidth: 4 * k)
            for (x, y) in [(25, 24), (37, 22), (31, 33), (41, 34), (23, 36)] as [(CGFloat, CGFloat)] { ctx.fill(dot(x, y, 3), with: .color(Toy.yellowLine)) }
        }
        .accessibilityHidden(true)
    }
}
/// the done card's three goals in one medal
struct GoalsMedal: View {
    var body: some View {
        Canvas { ctx, s in
            let k = min(s.width, s.height) / 64
            for (x, y, c) in [(32, 17, Toy.blue), (16, 44, Toy.red), (48, 44, Toy.yellow)] as [(CGFloat, CGFloat, Color)] {
                ctx.fill(Path(ellipseIn: CGRect(x: (x - 12) * k, y: (y - 12) * k, width: 24 * k, height: 24 * k)), with: .color(c))
                ctx.stroke(Path { $0.move(to: CGPoint(x: (x - 6) * k, y: y * k)); $0.addLine(to: CGPoint(x: (x - 1) * k, y: (y + 5) * k)); $0.addLine(to: CGPoint(x: (x + 7) * k, y: (y - 5) * k)) }, with: .color(.white), style: StrokeStyle(lineWidth: 4.5 * k, lineCap: .round, lineJoin: .round))
            }
        }
        .aspectRatio(1, contentMode: .fit).accessibilityHidden(true)
    }
}
/// what an item is: a trail, a cup celebration, a hole in one, a flag, a ball or a putter
struct GoldKindIcon: View {
    let kind: String
    var body: some View {
        switch kind {
        case "ace": BirdIcon(kind: "ace").accessibilityHidden(true)
        case "flag": Glyph.flag.image.resizable().scaledToFit().accessibilityHidden(true)
        default:
            Canvas { ctx, s in
                let k = min(s.width, s.height) / 64
                func p(_ x: CGFloat, _ y: CGFloat) -> CGPoint { CGPoint(x: x * k, y: y * k) }
                func oval(_ x: CGFloat, _ y: CGFloat, _ rx: CGFloat, _ ry: CGFloat) -> Path { Path(ellipseIn: CGRect(x: (x - rx) * k, y: (y - ry) * k, width: 2 * rx * k, height: 2 * ry * k)) }
                let line = { (w: CGFloat) in StrokeStyle(lineWidth: w * k, lineCap: .round, lineJoin: .round) }
                switch kind {
                case "trail":
                    ctx.stroke(Path { $0.move(to: p(4, 50)); $0.addQuadCurve(to: p(34, 38), control: p(20, 54)) }, with: .color(Toy.yellow), style: line(12)); ctx.fill(oval(44, 26, 15, 15), with: .color(.white))
                case "sink":
                    ctx.fill(oval(32, 46, 26, 10), with: .color(Color(hex: "#0d0e12"))); ctx.stroke(oval(32, 46, 26, 10), with: .color(.white), lineWidth: 5 * k)
                    ctx.stroke(Path { $0.move(to: p(32, 6)); $0.addLine(to: p(32, 32)); $0.move(to: p(20, 22)); $0.addLine(to: p(32, 36)); $0.addLine(to: p(44, 22)) }, with: .color(Toy.blue), style: line(8))
                case "ball":
                    ctx.fill(oval(32, 32, 24, 24), with: .color(.white)); for (x, y) in [(24, 24), (38, 24), (31, 36)] as [(CGFloat, CGFloat)] { ctx.fill(oval(x, y, 3, 3), with: .color(Toy.inkSoft)) }
                default:
                    ctx.stroke(Path { $0.move(to: p(50, 6)); $0.addLine(to: p(34, 48)) }, with: .color(Toy.ink), style: line(7))
                    ctx.fill(Path(roundedRect: CGRect(x: 8 * k, y: 44 * k, width: 34 * k, height: 14 * k), cornerRadius: 5 * k), with: .color(.white))
                }
            }
            .aspectRatio(1, contentMode: .fit).accessibilityHidden(true)
        }
    }
}
/// what a feat asks for: holes in one, holes with all three goals, every gold ball of a course or of a world
struct GoldFeatIcon: View {
    let feat: GoldOffer.Feat
    var body: some View {
        switch feat.kind {
        case "ace": BirdIcon(kind: "ace").accessibilityHidden(true)
        case "goals": GoalsMedal()
        case "course": HStack(spacing: 0) { GoldBallIcon().aspectRatio(1, contentMode: .fit); Glyph.flag.image.resizable().scaledToFit() }.accessibilityHidden(true)
        default: HStack(spacing: 0) { GoldBallIcon().aspectRatio(1, contentMode: .fit); if let c = feat.course, let i = Looks.shared[c].iconImage { i.resizable().scaledToFit() } }.accessibilityHidden(true)
        }
    }
}
