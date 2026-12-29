// The Clubhouse kit: the drawn parts every scene is made of (src/game.js "the Clubhouse kit", styles in
// section 0 of src/shell.html). Sizes are stage px. No words: glyphs and numerals, with accessibility labels.
import SwiftUI
import PuttXCore

// MARK: glyphs
/// the web's sprite, exported by scripts/export-ios.cjs as template vectors (Assets.xcassets/Art/g-*)
enum ClubGlyph: String {
    case home, back, fwd, play, gear, users, user, bag, cal, flame, snd, mute, sun, moon, padL, padR, flag, putter, rew, retry, eye, slope, guide, ruler, up, lock
    case target, under, nowall, ballg, check, close, plus, trophy, tee, map, bin, trail, burst, sink, spot, metro, line, sigma, card
    case w1, w2, w3, w4, w5, w6, w7, w8, w9, w10, w98, w99
    /// a course's emblem: its world's, or an extra's own
    static func emblem(course c: Int) -> ClubGlyph { ClubGlyph(rawValue: "w\(c >= 98 ? c : Catalog.shared.world(of: c))") ?? .flag }
}
struct Ic: View {
    @Environment(\.stage) private var st
    let g: ClubGlyph
    var size: CGFloat = 36
    init(_ g: ClubGlyph, _ size: CGFloat = 36) { self.g = g; self.size = size }
    var body: some View {
        Image("g-" + g.rawValue).resizable().renderingMode(.template).scaledToFit().frame(width: st.s(size), height: st.s(size)).accessibilityHidden(true)
    }
}

/// what a course's menus are dyed: its world, or the club's green for the extras
extension Club { static func room(course c: Int) -> Room { room(Catalog.shared.isExtra(c) ? 0 : Catalog.shared.world(of: c)) } }

// MARK: marks and columns
/// a hole's number over its par: brass over green, or `inverse` to sit on brass itself
struct HoleColumn: View {
    @Environment(\.stage) private var st
    let n: Int, par: Int
    var size = CGSize(width: 78, height: 100)
    var numeral: CGFloat = 40
    var inverse = false
    var radius: CGFloat = Club.rMd
    var body: some View {
        VStack(spacing: 0) {
            Text("\(n)").font(Club.font(numeral, .bold, st)).foregroundStyle(inverse ? Club.ivory50 : Club.green900)
                .frame(maxWidth: .infinity).frame(height: st.s(size.height * 0.6))
                .background(inverse ? AnyShapeStyle(Club.green800) : AnyShapeStyle(Club.brassFace))
            HStack(spacing: st.s(5)) {
                Ic(.flag, 18).foregroundStyle(inverse ? Club.green900 : Club.brass300)
                Text("\(par)").font(Club.font(max(20, (numeral * 0.62).rounded()), .semibold, st)).foregroundStyle(inverse ? Club.green900 : Club.ivory50)
            }
            .frame(maxWidth: .infinity).frame(height: st.s(size.height * 0.4))
            .background(inverse ? Club.ivory50.opacity(0.62) : Club.green900)
        }
        .lineLimit(1).minimumScaleFactor(0.7)
        .frame(width: st.s(size.width), height: st.s(size.height))
        .clipShape(RoundedRectangle(cornerRadius: st.s(radius), style: .continuous))
        .accessibilityElement(children: .ignore).accessibilityLabel("hole \(n), par \(par)")
    }
}

/// anything struck in brass on a dye: a world's emblem, a glyph or a numeral
struct Medal<Inner: View>: View {
    @Environment(\.stage) private var st
    let room: Club.Room, size: CGFloat
    @ViewBuilder let inner: Inner
    var body: some View {
        inner.font(Club.font(size * 0.54, .bold, st)).foregroundStyle(Club.brass200)
            .frame(width: st.s(size), height: st.s(size))
            .background {
                Circle().fill(Club.brass400.opacity(0.55)).padding(-st.s(5)).shadow(color: .black.opacity(0.35), radius: st.s(5), y: st.s(4))
                Circle().fill(Color(hex: "#08120D").opacity(0.9)).padding(-st.s(4))
                Circle().fill(Club.brass400).padding(-st.s(1.5))
                Circle().fill(RadialGradient(colors: [room.hi, room.lo], center: UnitPoint(x: 0.5, y: 0.22), startRadius: 0, endRadius: st.s(size * 0.84)))
            }
    }
}
extension Medal where Inner == Ic {
    /// a course's emblem on its world's dye
    init(course c: Int, _ size: CGFloat) { room = Club.room(course: c); self.size = size; inner = Ic(ClubGlyph.emblem(course: c), (size * 0.56).rounded()) }
    init(_ g: ClubGlyph, _ size: CGFloat, glyph: CGFloat) { room = Club.room(0); self.size = size; inner = Ic(g, glyph) }
}

struct StarShape: Shape {
    func path(in r: CGRect) -> Path {
        let k = min(r.width, r.height) / 24, o = CGPoint(x: r.midX - 12 * k, y: r.midY - 12 * k)
        return Path { p in
            p.addLines([(12.0, 2.2), (15, 8.7), (22.1, 9.5), (16.8, 14.3), (18.3, 21.3), (12, 17.7), (5.7, 21.3), (7.2, 14.3), (1.9, 9.5), (9, 8.7)].map { CGPoint(x: o.x + $0.0 * k, y: o.y + $0.1 * k) })
            p.closeSubpath()
        }
    }
}
/// a star: brass with a dark edge, or only its outline. The frame round it sets its size
struct StarView: View {
    var on = true
    var body: some View {
        GeometryReader { g in
            let k = min(g.size.width, g.size.height) / 24
            if on { StarShape().fill(Club.starFace); StarShape().stroke(Club.brass600, style: StrokeStyle(lineWidth: k, lineJoin: .round)) }
            else { StarShape().stroke(.foreground.opacity(0.38), style: StrokeStyle(lineWidth: 1.6 * k, lineJoin: .round)) }
        }
        .aspectRatio(1, contentMode: .fit)
    }
}
struct Star: View {
    @Environment(\.stage) private var st
    let size: CGFloat
    var on = true
    init(_ size: CGFloat, _ on: Bool = true) { self.size = size; self.on = on }
    var body: some View { StarView(on: on).frame(width: st.s(size), height: st.s(size)).accessibilityHidden(true) }
}

/// the three currencies: a brass coin with a pin flag, the gold ball, and the mulligan's green chip
struct Money: View {
    enum Kind { case coin, gold, token }
    @Environment(\.stage) private var st
    let kind: Kind
    var size: CGFloat = 36
    init(_ kind: Kind, _ size: CGFloat = 36) { self.kind = kind; self.size = size }
    var body: some View { Canvas { ctx, s in draw(ctx, s.width / 32) }.frame(width: st.s(size), height: st.s(size)).accessibilityHidden(true) }
    func draw(_ ctx: GraphicsContext, _ k: CGFloat) {
        func p(_ x: CGFloat, _ y: CGFloat) -> CGPoint { CGPoint(x: x * k, y: y * k) }
        func disc(_ x: CGFloat, _ y: CGFloat, _ r: CGFloat) -> Path { Path(ellipseIn: CGRect(x: (x - r) * k, y: (y - r) * k, width: 2 * r * k, height: 2 * r * k)) }
        let line = { (w: CGFloat) in StrokeStyle(lineWidth: w * k, lineCap: .round, lineJoin: .round) }
        switch kind {
        case .coin:
            ctx.fill(disc(16, 17, 13.5), with: .color(Club.brass700))
            ctx.fill(disc(16, 15.5, 13.5), with: .linearGradient(Gradient(colors: [Color(hex: "#EFD592"), Color(hex: "#C39A4C")]), startPoint: p(16, 2), endPoint: p(16, 29)))
            ctx.stroke(disc(16, 15.5, 13.5), with: .color(Color(hex: "#8A6A30")), lineWidth: k)
            ctx.stroke(disc(16, 15.5, 10), with: .color(Color(hex: "#FFF3CF").opacity(0.75)), lineWidth: 1.4 * k)
            ctx.stroke(Path { $0.move(to: p(13.5, 22)); $0.addLine(to: p(13.5, 9)) }, with: .color(Club.brass700), style: line(2))
            ctx.fill(Path { $0.addLines([p(13.5, 9), p(21, 11.7), p(13.5, 14.5)]); $0.closeSubpath() }, with: .color(Club.brass700))
        case .gold:
            ctx.fill(disc(16, 16, 13.5), with: .radialGradient(Gradient(stops: [.init(color: Color(hex: "#FFF6D2"), location: 0), .init(color: Color(hex: "#EBC765"), location: 0.45), .init(color: Color(hex: "#9A7228"), location: 1)]), center: p(12.2, 10.6), startRadius: 0, endRadius: 20.2 * k))
            ctx.stroke(disc(16, 16, 13.5), with: .color(Club.brass600), lineWidth: k)
            for (x, y, r) in [(12.0, 11.0, 1.5), (18, 10, 1.5), (22.5, 14.5, 1.4), (15, 16, 1.5), (20.5, 20, 1.5), (9.5, 17, 1.4), (13.5, 22, 1.5)] { ctx.fill(disc(x, y, r), with: .color(Color(hex: "#7E5A1C").opacity(0.5))) }
        case .token:
            ctx.fill(disc(16, 16, 13.5), with: .color(Club.green600)); ctx.stroke(disc(16, 16, 13.5), with: .color(Club.brass400), lineWidth: 1.5 * k)
            ctx.stroke(disc(16, 16, 10.5), with: .color(Club.brass400), style: StrokeStyle(lineWidth: k, dash: [2 * k, 2.5 * k]))
            ctx.stroke(Path { $0.addLines([p(11.5, 10.5), p(11.5, 14), p(15, 14)]); $0.move(to: p(12, 14)); $0.addArc(center: p(16.2, 17.2), radius: 5.4 * k, startAngle: .degrees(-142), endAngle: .degrees(171), clockwise: false) }, with: .color(Club.ivory50), style: line(1.8))
        }
    }
}

/// a player's ball: their flat colour, lit and shaded within, numbered from 30 stage px up
struct PartyBall: View {
    @Environment(\.stage) private var st
    let p: Int
    /// points
    var size: CGFloat
    var numeral = true
    var body: some View {
        let k = size / 50, base = Club.players[p]
        ZStack {
            Circle().fill(base.shadow(.inner(color: .black.opacity(0.26), radius: 4 * k, x: -3 * k, y: -4 * k)).shadow(.inner(color: .white.opacity(0.55), radius: 2.5 * k, x: 2 * k, y: 3 * k)))
                .shadow(color: .black.opacity(0.35), radius: 2.5 * k, y: 2 * k)
            if numeral && size >= st.s(29.9) {
                Text("\(p + 1)").font(.system(size: max(st.s(20), size * 0.54), weight: .bold, design: .serif)).foregroundStyle(p < 2 ? Club.ink900 : Club.ivory50)
            }
        }
        .frame(width: size, height: size)
        .accessibilityElement(children: .ignore).accessibilityLabel("player \(p + 1)")
    }
}
/// a row of players' balls, overlapping
struct PartyBalls: View {
    @Environment(\.stage) private var st
    let n: Int, size: CGFloat, overlap: CGFloat
    var body: some View { HStack(spacing: -st.s(overlap)) { ForEach(0..<n, id: \.self) { PartyBall(p: $0, size: st.s(size)) } } }
}

/// the mark a golfer draws round a score (PuttXCore ScoreMark); `dark` for smoke
struct MarkView: View {
    @Environment(\.stage) private var st
    let score: Int, par: Int
    var size: CGFloat = 40
    var numeral: CGFloat?
    var dark = false
    /// the ring's weight when it stands large
    var weight: CGFloat?
    var body: some View {
        let m = ScoreMark(score: score, par: par), red = dark ? Club.claret300 : Club.claret500, ink = dark ? Club.ivory50 : Club.ink900
        let under = m == .circle || m == .doubleCircle, two = weight ?? 1.6, one = weight ?? 2
        // two figures sit closer, so 10 clears the inner square
        let big = numeral ?? max(20, (size * 0.62).rounded()), fig = score > 9 && (m == .doubleBox || m == .box) ? min(big, (size * 0.5).rounded()) : big
        Text("\(score)").font(Club.font(fig, .bold, st)).tracking(score > 9 ? -st.s(fig * 0.05) : 0).lineLimit(1).minimumScaleFactor(0.6)
            .foregroundStyle(m == .ace ? Club.green900 : under ? red : ink)
            .frame(width: st.s(size), height: st.s(size))
            .background {
                let box = RoundedRectangle(cornerRadius: st.s(3)), inner = st.s(two * 2.5)
                switch m {
                case .par: EmptyView()
                case .ace: Circle().fill(Club.brassFace); Circle().strokeBorder(Club.brass600, lineWidth: st.s(weight.map { $0 * 0.6 } ?? 1.5))
                case .circle: Circle().strokeBorder(red, lineWidth: st.s(one))
                case .doubleCircle: Circle().strokeBorder(red, lineWidth: st.s(two)); Circle().strokeBorder(red, lineWidth: st.s(two)).padding(inner)
                case .box: box.strokeBorder(ink, lineWidth: st.s(one))
                case .doubleBox: box.strokeBorder(ink, lineWidth: st.s(two)); RoundedRectangle(cornerRadius: st.s(2)).strokeBorder(ink, lineWidth: st.s(two)).padding(inner)
                }
            }
            .accessibilityLabel("\(score)")
    }
}

// MARK: chips, badges, segments
extension View {
    /// a chip on a top bar: 88 high, smoke, 32 px numerals. Not a button
    func chip(_ st: StageMetrics, pad: CGFloat = 22, live: Bool = false) -> some View {
        font(Club.font(32, .semibold, st)).foregroundStyle(Club.ivory50).lineLimit(1).minimumScaleFactor(0.6)
            .padding(.horizontal, st.s(pad)).frame(maxWidth: .infinity, maxHeight: .infinity).smokePlate(st, live: live)
    }
    /// a count on a corner; `quiet` when it is only one
    func badge(_ text: String, _ st: StageMetrics) -> some View {
        overlay(alignment: .topTrailing) { CountBadge(text: text).offset(x: st.s(8), y: -st.s(10)).allowsHitTesting(false).accessibilityHidden(true) }
    }
    /// every control carries the web's id
    func tag(_ id: String, _ label: String) -> some View { accessibilityLabel(label).accessibilityIdentifier(id) }
}
struct CountBadge: View {
    @Environment(\.stage) private var st
    let text: String
    var quiet = false
    var body: some View {
        Text(text).font(Club.font(22, .bold, st)).foregroundStyle(quiet ? Club.ivory50 : Club.green900)
            .padding(.horizontal, st.s(9)).frame(minWidth: st.s(36), minHeight: st.s(36))
            .background {
                if quiet { Capsule().fill(Club.ivory50.opacity(0.16)) }
                else { Capsule().fill(Club.green900).padding(-st.s(3)); Capsule().fill(Club.brass300) }
            }
    }
}
/// `/ 54`: smaller and quieter than the count it follows
struct Den: View {
    @Environment(\.stage) private var st
    let n: Int
    var ink: Color?
    init(_ n: Int, ink: Color? = nil) { self.n = n; self.ink = ink }
    var body: some View { Text("/ \(ScoreText.number(n))").font(Club.font(22, .medium, st)).foregroundStyle(ink ?? Club.ivory50.opacity(0.72)).fixedSize() }
}
/// a hairline between two parts of a plate
struct Hair: View {
    @Environment(\.stage) private var st
    var color = Club.smokeLine
    var length: CGFloat?
    var across = false
    var body: some View { Rectangle().fill(color).frame(width: across ? length.map(st.s) : max(0.5, st.s(1)), height: across ? max(0.5, st.s(1)) : length.map(st.s)) }
}

/// a square glyph button on a bar
struct ClubButton: View {
    @Environment(\.stage) private var st
    let glyph: ClubGlyph, id: String, label: String
    var kind: ClubButtonStyle.Kind = .smoke
    var size: CGFloat = 36
    var live = false
    let action: () -> Void
    var body: some View { Button(action: action) { Ic(glyph, size) }.buttonStyle(ClubButtonStyle(kind: kind, live: live)).tag(id, label) }
}

/// a segment: a sunk track with one plate that slides to the chosen cell. `cell` draws each one
struct Segment<Cell: View>: View {
    @Environment(\.stage) private var st
    @Environment(\.accessibilityReduceMotion) private var still
    let count: Int, on: Int
    var dark = false
    @ViewBuilder let cell: (Int, Bool) -> Cell
    var body: some View {
        GeometryReader { g in
            let pad = st.s(6), w = (g.size.width - pad * CGFloat(count + 1)) / CGFloat(count), h = g.size.height - 2 * pad
            let track = RoundedRectangle(cornerRadius: st.s(Club.rLg), style: .continuous)
            ZStack(alignment: .topLeading) {
                track.fill((dark ? Club.shade.opacity(0.5) : Club.track).shadow(.inner(color: dark ? .black.opacity(0.45) : Club.brass700.opacity(0.22), radius: st.s(3), y: st.s(2))))
                track.strokeBorder(dark ? Club.smokeLine : Club.ruleStrong, lineWidth: max(0.5, st.s(1)))
                if (0..<count).contains(on) {
                    Color.clear.frame(width: w, height: h)
                        .modifier(PlateFace(dark: dark))
                        .offset(x: pad + CGFloat(on) * (w + pad), y: pad)
                        .animation(Club.ease(Club.state, still), value: on)
                }
                HStack(spacing: pad) {
                    ForEach(0..<count, id: \.self) { i in
                        cell(i, i == on).foregroundStyle(i == on ? (dark ? Club.green900 : Club.ivory50) : (dark ? Club.ivory200 : Club.ink500)).frame(width: w, height: h).contentShape(Rectangle())
                    }
                }
                .padding(pad)
            }
        }
    }
    private struct PlateFace: ViewModifier {
        @Environment(\.stage) private var st
        let dark: Bool
        func body(content: Content) -> some View { if dark { content.brassPlate(st, radius: 12) } else { content.greenPlate(st, radius: 12) } }
    }
}

/// a number that changes: the old one leaves upward, the new one comes in from below
struct Rolling: View {
    @Environment(\.stage) private var st
    @Environment(\.accessibilityReduceMotion) private var still
    let text: String
    init(_ text: String) { self.text = text }
    var body: some View {
        ZStack { Text(text).id(text).transition(still ? .identity : .asymmetric(insertion: .offset(y: st.s(10)).combined(with: .opacity), removal: .offset(y: -st.s(10)).combined(with: .opacity))) }
            .animation(Club.ease(Club.state, still), value: text)
    }
}

/// a sheet's header band: a world's dye, and the brass rule under it
struct HeaderBand<Content: View>: View {
    @Environment(\.stage) private var st
    let room: Club.Room, height: CGFloat
    var pad: CGFloat = 26
    @ViewBuilder let content: Content
    var body: some View {
        HStack(spacing: st.s(18)) { content }
            .padding(.horizontal, st.s(pad)).frame(maxWidth: .infinity).frame(height: st.s(height))
            .background(room.head).overlay(alignment: .bottom) { Rectangle().fill(Club.brass400).frame(height: st.s(2)) }
    }
}
/// the brass hairline that fades across a header
struct FadeLine: View {
    @Environment(\.stage) private var st
    var body: some View { LinearGradient(colors: [Club.brass400.opacity(0.6), Club.brass400.opacity(0)], startPoint: .leading, endPoint: .trailing).frame(height: max(0.5, st.s(1))) }
}

/// the round play button inside a brass row; not a target of its own
struct PlayDisc: View {
    @Environment(\.stage) private var st
    let size: CGFloat
    var brass = false
    var glyph: ClubGlyph = .play
    var body: some View {
        let ic = Ic(glyph, (size * 0.47).rounded()).foregroundStyle(brass ? Club.green900 : Club.brass200).frame(width: st.s(size), height: st.s(size))
        if brass { ic.brassPlate(st, radius: size / 2) } else { ic.greenPlate(st, radius: size / 2) }
    }
}

/// coins, or any currency, on a chip
struct Wallet: View {
    @Environment(AppModel.self) private var app
    @Environment(\.stage) private var st
    var body: some View {
        HStack(spacing: st.s(12)) { Money(.coin, 36); Rolling(ScoreText.number(app.progress.coins)) }
            .chip(st, pad: 14)
            .accessibilityElement(children: .ignore).tag("mapWallet", "\(app.progress.coins) coins")
    }
}

// MARK: the hole drawing
/// the inks a hole is drawn in: PAPER on a scorecard, BRASS on a brass row, DARK on smoke and green
struct HoleInk {
    let felt, wall, water, sand, ice, mud, fast, flag, cup, tee: Color
    init(_ felt: String, _ wall: String, _ water: String, _ sand: String, _ ice: String, _ mud: String, _ fast: String, _ flag: String, _ cup: String) {
        self.felt = Color(hex: felt); self.wall = Color(hex: wall); self.water = Color(hex: water); self.sand = Color(hex: sand); self.ice = Color(hex: ice)
        self.mud = Color(hex: mud); self.fast = Color(hex: fast); self.flag = Color(hex: flag); self.cup = Color(hex: cup); tee = Color(hex: "#FBF8E0")
    }
    static let paper = HoleInk("#5E8F63", "#34443A", "#7FA9BE", "#D9B878", "#BFD6DF", "#8A6A4A", "#8FB78E", "#A5333F", "#17231C")
    static let brass = HoleInk("#2F6B4E", "#0E2A1F", "#7FA9BE", "#D9B878", "#BFD6DF", "#8A6A4A", "#8FB78E", "#A5333F", "#17231C")
    static let dark = HoleInk("#2F6B4E", "#E6CC8C", "#5F93AD", "#B8934B", "#A9C7D2", "#6E5427", "#4E8A68", "#F29086", "#081D15")
}
/// a hole's real layout seen from its tee, the line of play pointing up (src/game.js holeMapSvg)
struct HoleMap: View {
    @Environment(\.stage) private var st
    let hole: Hole
    let size: CGFloat
    var ink = HoleInk.paper
    init(_ hole: Hole, _ size: CGFloat, _ ink: HoleInk = .paper) { self.hole = hole; self.size = size; self.ink = ink }
    var body: some View { Canvas { ctx, s in draw(ctx, s) }.frame(width: st.s(size), height: st.s(size)).accessibilityHidden(true) }
    private func draw(_ ctx: GraphicsContext, _ size: CGSize) {
        let a = (hole.data.aim0 ?? atan2(hole.cup.x - hole.tee.x, hole.cup.z - hole.tee.z) * 180 / .pi) * .pi / 180
        let fx = sin(a), fz = cos(a), rx = -cos(a), rz = sin(a)
        func P(_ p: Vec2) -> CGPoint { CGPoint(x: p.x * rx + p.z * rz, y: -(p.x * fx + p.z * fz)) }
        let pts = hole.data.floors.flatMap { $0.pts.map(P) }
        guard let x0 = pts.map(\.x).min(), let x1 = pts.map(\.x).max(), let y0 = pts.map(\.y).min(), let y1 = pts.map(\.y).max() else { return }
        let k = size.width * 0.875 / max(x1 - x0, y1 - y0, 0.5), ox = size.width / 2 - (x0 + x1) / 2 * k, oy = size.height / 2 - (y0 + y1) / 2 * k
        func S(_ p: Vec2) -> CGPoint { let q = P(p); return CGPoint(x: q.x * k + ox, y: q.y * k + oy) }
        func poly(_ ring: [Vec2]) -> Path { Path { $0.addLines(ring.map(S)); $0.closeSubpath() } }
        let s = size.width / 96, line = { (w: CGFloat) in StrokeStyle(lineWidth: w * s, lineCap: .round, lineJoin: .round) }
        for f in hole.data.floors { ctx.fill(poly(f.pts), with: .color(ink.felt)); ctx.stroke(poly(f.pts), with: .color(ink.wall), style: line(3)) }
        let zf: [Surface: Color] = [.water: ink.water, .sand: ink.sand, .ice: ink.ice, .mud: ink.mud, .fast: ink.fast]
        for z in hole.data.zones { if let s = z.surf, let c = zf[s] { ctx.fill(poly(z.poly.pts), with: .color(c)) } }
        for w in hole.data.walls { ctx.stroke(Path { $0.addLines(w.map(S)) }, with: .color(ink.wall), style: line(2.5)) }
        let t = S(hole.tee), c = S(hole.cup)
        func disc(_ p: CGPoint, _ r: CGFloat) -> Path { Path(ellipseIn: CGRect(x: p.x - r * s, y: p.y - r * s, width: 2 * r * s, height: 2 * r * s)) }
        ctx.fill(disc(t, 4.5), with: .color(ink.tee)); ctx.stroke(disc(t, 4.5), with: .color(ink.cup), lineWidth: 1.5 * s)
        ctx.stroke(Path { $0.move(to: c); $0.addLine(to: CGPoint(x: c.x, y: c.y - 14 * s)) }, with: .color(ink.wall), lineWidth: 2 * s)
        ctx.fill(Path { $0.move(to: CGPoint(x: c.x, y: c.y - 14 * s)); $0.addLine(to: CGPoint(x: c.x + 9 * s, y: c.y - 10.5 * s)); $0.addLine(to: CGPoint(x: c.x, y: c.y - 7 * s)); $0.closeSubpath() }, with: .color(ink.flag))
        ctx.fill(disc(c, 3), with: .color(ink.cup))
    }
}

// MARK: rooms
/// a baked picture of a course (scripts/export-stills.cjs), filling its frame; until there is one, the
/// room's dye and its emblem, which must look finished too
struct Still: View {
    @Environment(\.stage) private var st
    let course: Int
    var body: some View {
        if let img = UIImage(named: "still-\(course)") { Color.clear.overlay { Image(uiImage: img).resizable().scaledToFill() }.clipped().accessibilityHidden(true) }
        else { RoomDye(room: Club.room(course: course)).overlay { Ic(ClubGlyph.emblem(course: course), 96).foregroundStyle(Club.brass200.opacity(0.6)) } }
    }
}
/// --room: lit from above the top edge
struct RoomDye: View {
    let room: Club.Room
    var body: some View {
        GeometryReader { g in
            // an ellipse 120% wide and 100% high, centred over the top edge: a circle, stretched
            let d = max(1, g.size.height)
            RadialGradient(stops: [.init(color: room.hi, location: 0), .init(color: room.mid, location: 0.46), .init(color: room.lo, location: 1)], center: UnitPoint(x: 0.5, y: -0.12), startRadius: 0, endRadius: d)
                .frame(width: d, height: d).scaleEffect(x: 1.2 * g.size.width / d, y: 1)
                .frame(width: g.size.width, height: g.size.height)
        }
    }
}
/// what stands behind a menu: the club's green, or a world's own dye over a blurred picture of a course there
struct RoomBackground: View {
    @Environment(\.stage) private var st
    var world = 0
    /// the course in the picture; nil for the plain room
    var course: Int?
    var body: some View {
        let room = Club.room(world)
        ZStack {
            RoomDye(room: room)
            if let course, let img = UIImage(named: "still-\(course)") {
                Color.clear.overlay { Image(uiImage: img).resizable().scaledToFill().saturation(0.9).blur(radius: st.s(9)).scaleEffect(1.06) }.clipped()
                LinearGradient(colors: [room.mid.opacity(0.74), room.lo.opacity(0.94)], startPoint: .top, endPoint: .bottom)
            } else { Grain.tile.resizable(resizingMode: .tile).opacity(0.05) }
        }
        .ignoresSafeArea().accessibilityHidden(true)
    }
}
