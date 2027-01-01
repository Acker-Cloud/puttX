// The kit: the drawn parts every scene is made of. Sizes are stage px. No words: glyphs and numerals, with
// accessibility labels.
import SwiftUI
import CoreImage
import PuttXCore

// MARK: glyphs
/// the web's sprite, exported by scripts/export-ios.cjs as template vectors (Assets.xcassets/Art/g-*)
enum ClubGlyph: String {
    case home, back, fwd, play, gear, users, user, bag, cal, flame, snd, mute, sun, moon, padL, padR, flag, putter, rew, retry, eye, slope, guide, up, lock
    case target, under, nowall, ballg, check, close, plus, trophy, tee, map, bin, trail, burst, sink, spot, metro, line, sigma, card
    case w1, w2, w3, w4, w5, w6, w7, w8, w9, w10, w98, w99
    /// a course's emblem: its world's, or an extra's own
    static func emblem(course c: Int) -> ClubGlyph { ClubGlyph(rawValue: "w\(c >= 98 ? c : Catalog.shared.world(of: c))") ?? .flag }
}
struct Ic: View {
    @Environment(\.stage) private var st
    @Environment(\.figScale) private var k
    let g: ClubGlyph
    /// the 24 grid it is drawn on; its box is only its ink
    var size: CGFloat
    init(_ g: ClubGlyph, _ size: CGFloat = Club.icon) { self.g = g; self.size = size }
    var body: some View { Image("g-" + g.rawValue).resizable().renderingMode(.template).trimmed(Ink.icon("g-" + g.rawValue), st.s(size * k)).accessibilityHidden(true) }
}


// MARK: buttons and plates
extension View {
    /// every control carries the web's id
    func tag(_ id: String, _ label: String) -> some View { accessibilityLabel(label).accessibilityIdentifier(id) }
    /// in the middle of a plate of glass of its own. The plate's width is the largest value's, so it never moves
    func plate(_ r: CGRect, _ st: StageMetrics, live: Bool = false) -> some View { frame(maxWidth: .infinity, maxHeight: .infinity).glass(st, live: live).at(r, st) }
}
/// a square glyph button
struct ClubButton: View {
    let glyph: ClubGlyph, id: String, label: String
    /// its name, under it: every button but a plain way back has one
    var word: Lab.Word?
    var size: CGFloat = Club.icon
    var live = false
    let action: () -> Void
    var body: some View { Button(action: action) { if let word { Titled(word) { Ic(glyph, Titled<Ic>.icon) } } else { Ic(glyph, size) } }.buttonStyle(ClubButtonStyle(live: live)).tag(id, label) }
}
/// the way out of a hole: its course's map, or the menu it was begun from
enum Way {
    static func glyph(_ r: Route) -> ClubGlyph { switch r { case .title: .home; case .career: .flag; default: .map } }
    static func word(_ r: Route) -> Lab.Word { switch r { case .title: .home; case .career: .career; case .pick: .holes; default: .map } }
    static func label(_ r: Route) -> String { switch r { case .title: "main menu"; case .career: "career"; case .pick: "pick a hole"; default: "map" } }
}
struct WayOut: View {
    let to: Route, id: String, action: () -> Void
    init(_ to: Route, id: String, action: @escaping () -> Void) { self.to = to; self.id = id; self.action = action }
    var body: some View { ClubButton(glyph: Way.glyph(to), id: id, label: Way.label(to), word: Way.word(to), live: true, action: action) }
}
/// buttons that belong together, on one plate with a hairline between them. The content's boxes are the stage's
struct Plate<Content: View>: View {
    @Environment(\.stage) private var st
    let boxes: [CGRect]
    var live = false
    /// all of it is buttons: it stands on an edge, as a button of its own does
    var raised = false
    @ViewBuilder let content: Content
    var body: some View {
        let all = boxes.dropFirst().reduce(boxes[0]) { $0.union($1) }
        ZStack(alignment: .topLeading) {
            if raised { GlassKey(shape: RoundedRectangle(cornerRadius: st.s(Club.rBar), style: .continuous), live: live).environment(\.sunk, false).at(all, st) } else { Color.clear.glass(st, live: live).at(all, st) }
            content.environment(\.lip, raised ? Slab.lip : 0)
            ForEach(1..<max(1, boxes.count), id: \.self) { i in
                let a = boxes[i - 1], b = boxes[i]
                // side by side, or one over the other
                if b.minY >= a.maxY - 1 { Rectangle().fill(Club.hair).frame(width: st.s(44), height: 1.5).position(st.pt(b.midX, b.minY)) }
                else { Hair(length: b.height - 44).position(st.pt(b.minX, b.midY)) }
            }
            .offset(y: raised ? -Slab.lip / 2 : 0).allowsHitTesting(false)
        }
    }
}
/// a button on a plate: `on` lights it
struct PlateButton: View {
    @Environment(\.stage) private var st
    let glyph: ClubGlyph, word: Lab.Word, id: String, label: String
    var on = false
    let action: () -> Void
    var body: some View {
        Button(action: action) { Titled(word) { Ic(glyph, Titled<Ic>.icon) }.foregroundStyle(on ? Club.onAccent : .white).frame(maxWidth: .infinity, maxHeight: .infinity).background { if on { InnerPlate() } } }
            .buttonStyle(ClubButtonStyle(kind: .clear, glow: !on)).tag(id, label).accessibilityAddTraits(on ? .isSelected : [])
    }
}
/// what is lit on a plate of glass: 4 in from its edge, its corners inside the plate's
struct InnerPlate: View {
    @Environment(\.stage) private var st
    var color = Club.accent
    var body: some View { LatchedKey(shape: RoundedRectangle(cornerRadius: st.s(Club.rBar) - 4, style: .continuous), color: color).padding(4) }
}
/// a slanted hairline between two parts of a plate
struct Hair: View {
    @Environment(\.stage) private var st
    @Environment(\.figScale) private var k
    var length: CGFloat = 38
    var body: some View {
        let h = st.s(length * k)
        Path { $0.move(to: CGPoint(x: h * Club.slant, y: 0)); $0.addLine(to: CGPoint(x: 0, y: h)) }.stroke(Club.hair, lineWidth: 1.5).frame(width: h * Club.slant, height: h)
    }
}

/// the bar along a screen's foot: glass, its segments split by hairlines, and the accent end. `content` puts each
/// segment in its box; the end is a button of its own
struct GlassBar<Segments: View, End: View>: View {
    @Environment(\.stage) private var st
    let bar: ClubBar, id: String, label: String
    var live = false
    /// the end is the bar's left, on home
    var leading = false
    /// the way on is shut: no key, only the glass
    var locked = false
    let action: () -> Void
    @ViewBuilder let segments: Segments
    @ViewBuilder let end: End
    var body: some View {
        ZStack(alignment: .topLeading) {
            Color.clear.glass(st, live: live).at(bar.frame, st)
            segments.environment(\.figScale, bar.k)
            ForEach(1..<max(1, bar.segs.count), id: \.self) { i in Hair(length: bar.frame.height - 49.5).position(st.pt(bar.segs[i].minX, bar.frame.midY)) }.allowsHitTesting(false)
            Button(action: action) {
                // the box starts at the middle of the cut, so what is centred in it is centred on the end's middle width
                Snug { HStack(spacing: 16) { end } }.padding(.horizontal, 12).frame(maxWidth: .infinity, maxHeight: .infinity).foregroundStyle(locked ? .white.opacity(0.6) : Club.onAccent).keyed()
                    .background {
                        let end = BarEnd(radius: st.s(Club.rBar), leading: leading)
                        Group { if locked { end.fill(.white.opacity(0.08)) } else { GoldKey(shape: end) } }.padding(leading ? .trailing : .leading, -st.s(bar.go.height) * Club.slant / 2)
                    }
            }
            .buttonStyle(ClubButtonStyle(kind: .clear, locked: locked, feel: .key)).tag(id, label).at(bar.go, st)
        }
    }
}
/// a segment that is a button
struct BarButton<Content: View>: View {
    @Environment(\.stage) private var st
    let id: String, label: String
    /// points: 8 between an icon and its figure, 16 between two pairs
    var gap: CGFloat = 8
    let action: () -> Void
    @ViewBuilder let content: Content
    var body: some View {
        Button(action: action) { Snug { HStack(spacing: gap) { content } }.padding(.horizontal, 4).frame(maxWidth: .infinity, maxHeight: .infinity) }
            .foregroundStyle(.white).buttonStyle(ClubButtonStyle(kind: .clear)).tag(id, label)
    }
}

// MARK: coming and going
private struct AwayKey: EnvironmentKey { static let defaultValue: CGFloat = 0 }
extension EnvironmentValues {
    /// 1 while a screen is leaving or not here yet and the course behind it stays: its glass is off the edge it belongs to
    /// (ScreenChange, `slides`)
    var away: CGFloat { get { self[AwayKey.self] } set { self[AwayKey.self] = newValue } }
}
private struct Slides: ViewModifier {
    @Environment(\.away) private var away
    @Environment(\.accessibilityReduceMotion) private var still
    let edge: Edge, by: CGFloat
    func body(content: Content) -> some View {
        let d = still ? 0 : away * by
        content.offset(x: edge == .leading ? -d : edge == .trailing ? d : 0, y: edge == .top ? -d : edge == .bottom ? d : 0).opacity(1 - away)
    }
}
extension View { func slides(_ edge: Edge, by: CGFloat = 130) -> some View { modifier(Slides(edge: edge, by: by)) } }
extension AnyTransition {
    /// a piece of glass from its own edge
    static func slip(_ edge: Edge, _ by: CGFloat) -> AnyTransition {
        UIAccessibility.isReduceMotionEnabled ? .opacity : .offset(x: edge == .leading ? -by : edge == .trailing ? by : 0, y: edge == .top ? -by : edge == .bottom ? by : 0).combined(with: .opacity)
    }
}

// MARK: marks
/// the play triangle, solid
struct PlayMark: View {
    @Environment(\.stage) private var st
    @Environment(\.figScale) private var k
    let size: CGFloat
    /// alone in its box, it stands with its centroid in the middle, not its edges
    var alone = false
    init(_ size: CGFloat = Club.icon, alone: Bool = false) { self.size = size; self.alone = alone }
    private static let ink = CGRect(x: 6.0 / 24, y: 3.5 / 24, width: 14.5 / 24, height: 17.0 / 24)
    var body: some View {
        GeometryReader { g in
            let u = g.size.width / 24, p = Path { $0.addLines([CGPoint(x: 7 * u, y: 4.5 * u), CGPoint(x: 7 * u, y: 19.5 * u), CGPoint(x: 19.5 * u, y: 12 * u)]); $0.closeSubpath() }
            p.fill(.foreground); p.stroke(.foreground, style: StrokeStyle(lineWidth: 2 * u, lineJoin: .round))
        }
        .trimmed(PlayMark.ink, st.s(size * k)).offset(x: alone ? st.s(size * k) * (13.25 - 11.17) / 24 : 0).accessibilityHidden(true)
    }
}
/// done, worn, in use: heavier than the sprite's tick, as the pictures draw it
struct CheckMark: View {
    @Environment(\.stage) private var st
    @Environment(\.figScale) private var k
    let size: CGFloat
    init(_ size: CGFloat) { self.size = size }
    var body: some View {
        GeometryReader { g in let u = g.size.width / 32; Path { $0.addLines([CGPoint(x: 6 * u, y: 17 * u), CGPoint(x: 12.5 * u, y: 23.5 * u), CGPoint(x: 26 * u, y: 9 * u)]) }.stroke(style: StrokeStyle(lineWidth: 3.4 * u, lineCap: .round, lineJoin: .round)) }
            .trimmed(CGRect(x: 4.3 / 32, y: 7.3 / 32, width: 23.4 / 32, height: 17.9 / 32), st.s(size * k)).accessibilityHidden(true)
    }
}
struct StarShape: Shape {
    func path(in r: CGRect) -> Path {
        let k = min(r.width, r.height) / 24, o = CGPoint(x: r.midX - 12 * k, y: r.midY - 12 * k)
        return Path { p in
            p.addLines([(12.0, 1.8), (15.1, 8.3), (22.2, 9.3), (17, 14.3), (18.3, 21.4), (12, 18), (5.7, 21.4), (7, 14.3), (1.8, 9.3), (8.9, 8.3)].map { CGPoint(x: o.x + $0.0 * k, y: o.y + $0.1 * k) })
            p.closeSubpath()
        }
    }
}
/// a star: the earned colour as a count, white where a hole's three are shown
struct Star: View {
    @Environment(\.stage) private var st
    @Environment(\.figScale) private var k
    let size: CGFloat
    var ink = Club.earned
    init(_ size: CGFloat, _ ink: Color = Club.earned) { self.size = size; self.ink = ink }
    var body: some View { StarShape().fill(ink).trimmed(CGRect(x: 1.8 / 24, y: 1.8 / 24, width: 20.4 / 24, height: 19.6 / 24), st.s(size * k)).accessibilityHidden(true) }
}
/// a count of stars, and of how many
struct StarCount: View {
    let n: Int
    var of: Int?
    var body: some View { HStack(spacing: 8) { Star(Club.icon); Fig(n, Club.fig); if let of { Of(of) } } }
}
/// what a count is out of: smaller and quieter, no slash
struct Of: View {
    let n: Int, size: CGFloat
    init(_ n: Int, _ size: CGFloat = Club.of) { self.n = n; self.size = size }
    var body: some View { Fig(n, size).opacity(0.6) }
}
/// a course's number in its world, or an extra's emblem and name
struct CourseMark: View {
    @Environment(AppModel.self) private var app
    let c: Int
    var icon: CGFloat = Club.icon, size: CGFloat = Club.fig
    var body: some View { if app.catalog.isExtra(c) { HStack(spacing: 8) { Ic(ClubGlyph.emblem(course: c), icon); Fig(Lab.Word.extra(c).rawValue, size * 0.8) } } else { Labelled(.course, app.catalog.badge(c), size) } }
}
// MARK: scores, the way golf writes them
/// golf's own labels, HOLE PAR SHOT OUT IN TOT THRU, and the names of the game's buttons and counts. Quiet, and never without what it
/// names
struct Lab: View {
    enum Word: String { case hole = "HOLE", par = "PAR", shot = "SHOT", out = "OUT", back = "IN", tot = "TOT", thru = "THRU", feet = "FT", world = "WORLD", today = "TODAY", shop = "SHOP", all = "ALL", streak = "STREAK", cup = "CUP", flag = "FLAG", ace = "ACE", ball = "BALL", putter = "PUTTER", off = "OFF", buy = "BUY"
        case home = "HOME", options = "OPTIONS", profile = "PROFILE", map = "MAP", retry = "RETRY", erase = "ERASE", new = "NEW"
        case stars = "STARS", gold = "GOLD", level = "LEVEL", score = "SCORE", locked = "LOCKED", holes = "HOLES", toGo = "TO GO", course = "COURSE", trophies = "TROPHIES", practice = "PRACTICE", player = "PLAYER", players = "PLAYERS"
        case sound = "SOUND", on = "ON", light = "LIGHT", day = "DAY", night = "NIGHT", hand = "HAND", left = "LEFT", right = "RIGHT", guide = "GUIDE", slope = "SLOPE", view = "VIEW"
        case putters = "PUTTERS", balls = "BALLS", mulligans = "MULLIGANS", sweet = "SWEET SPOT", tempo = "TEMPO", aim = "AIM", equip = "EQUIP", equipped = "EQUIPPED"
        case birdies = "BIRDIES", eagles = "EAGLES", albatross = "ALBATROSS", aces = "ACES", cosmic = "COSMIC", par2 = "PAR 2"
        case career = "CAREER", quick = "QUICK PLAY", multi = "MULTIPLAYER", edit = "EDIT", about = "ABOUT", hard = "HARD"
        // the main menu says what each way to play is, and a screen what to do on it
        case daily = "HOLE OF THE DAY", anyHole = "PICK ANY HOLE", newDaily = "NEW EVERY DAY", newTomorrow = "NEW TOMORROW", two = "2-4 PLAYERS", retro = "RETRO HOLES", easy = "EASY HOLES"
        case pickHole = "PICK A HOLE", random = "RANDOM", pickPlayer = "PICK A PLAYER", switchPlayer = "SWITCH PLAYER", switchTo = "SWITCH", playing = "PLAYING"
        static let inches = back
        /// an extra course's name
        static func extra(_ course: Int) -> Word { course == Catalog.bonus ? .cosmic : .par2 }
    }
    @Environment(\.overPicture) private var bare
    let word: Word, size: CGFloat
    /// 20 stage px is the least it is read at
    init(_ word: Word, _ size: CGFloat = 20) { self.word = word; self.size = size }
    var body: some View { Fig(word.rawValue, size).opacity(bare ? 0.94 : 0.62) }
}
private struct OverPictureKey: EnvironmentKey { static let defaultValue = false }
extension EnvironmentValues { var overPicture: Bool { get { self[OverPictureKey.self] } set { self[OverPictureKey.self] = newValue } } }
extension View {
    /// type that stands on a course's picture with no glass under it: brighter labels, and a soft shade round the letters
    func overPicture(_ st: StageMetrics) -> some View { environment(\.overPicture, true).shadow(color: Club.ink.opacity(0.6), radius: st.s(7)) }
}
/// a button's picture, and its name under it
struct Titled<Content: View>: View {
    @Environment(\.stage) private var st
    @Environment(\.figScale) private var k
    let word: String, size: CGFloat
    @ViewBuilder let content: Content
    /// how large its icon is drawn
    static var icon: CGFloat { 34 }
    init(_ word: Lab.Word, _ size: CGFloat = 20, @ViewBuilder content: () -> Content) { self.init(word.rawValue, size, content: content) }
    /// a player's own name
    init(_ word: String, _ size: CGFloat = 20, @ViewBuilder content: () -> Content) { self.word = word; self.size = size; self.content = content() }
    var body: some View { VStack(spacing: st.s(10 * k)) { HStack(spacing: st.s(8 * k)) { content }.frame(height: st.s(32 * k)); Fig(word, size).opacity(0.86) } }
}
/// a cell of a plate on the top row: its name hangs from one line, and what it has stands on another
struct Headed<Content: View>: View {
    @Environment(\.stage) private var st
    let word: Lab.Word
    @ViewBuilder let content: Content
    init(_ word: Lab.Word, @ViewBuilder content: () -> Content) { self.word = word; self.content = content() }
    var body: some View {
        ZStack(alignment: .top) {
            Lab(word).padding(.top, st.s(9))
            content.frame(height: st.s(37), alignment: .bottom).padding(.top, st.s(29))
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .top)
    }
}
/// the same on a bar or a card, where there is no line to hang from
struct Over<Content: View>: View {
    @Environment(\.stage) private var st
    @Environment(\.figScale) private var k
    let word: Lab.Word, size: CGFloat
    @ViewBuilder let content: Content
    init(_ word: Lab.Word, _ size: CGFloat = 20, @ViewBuilder content: () -> Content) { self.word = word; self.size = size; self.content = content() }
    var body: some View { VStack(spacing: st.s(9 * k)) { Lab(word, size); HStack(spacing: st.s(8 * k)) { content }.frame(height: st.s(35 * k)) } }
}
/// a label right before its number, on one line of type
struct Labelled: View {
    let word: Lab.Word, n: String, size: CGFloat, label: CGFloat
    init(_ word: Lab.Word, _ n: Int, _ size: CGFloat, label: CGFloat? = nil) { self.word = word; self.n = ScoreText.number(n); self.size = size; self.label = label ?? max(20, size / 2) }
    var body: some View { HStack(alignment: .bottom, spacing: size < 40 ? 4 : 8) { Lab(word, label); Fig(n, size) } }
}
/// a label over its number
struct Stacked: View {
    let word: Lab.Word, n: String, size: CGFloat, label: CGFloat
    init(_ word: Lab.Word, _ n: Int, _ size: CGFloat, label: CGFloat = 22) { self.word = word; self.n = ScoreText.number(n); self.size = size; self.label = label }
    var body: some View { VStack(spacing: 6) { Lab(word, label); Fig(n, size) } }
}

/// a figure on a slanted chip
struct Chip: View {
    @Environment(\.stage) private var st
    @Environment(\.figScale) private var k
    let text: String, size: CGFloat, on: Color, face: Color
    init(_ text: String, _ size: CGFloat, on: Color = Club.onEarned, face: Color = Club.earned) { self.text = text; self.size = size; self.on = on; self.face = face }
    var body: some View {
        Fig(text, size).foregroundStyle(on).padding(.horizontal, st.s(size * 0.3 * k)).padding(.vertical, st.s(size * 0.23 * k)).background(Slant().fill(face))
    }
}
/// what a score against par stands on: red under it; ink with a hairline round it at par and over
struct AgainstFace: View {
    let diff: Int
    var body: some View { if diff < 0 { Slant().fill(Club.under) } else { Slant().fill(Club.ink).overlay(Slant().stroke(.white.opacity(0.34), lineWidth: 1.5)) } }
}
/// strokes against par, as on a leaderboard: red under it, E at par, a plus over it
struct Against: View {
    @Environment(\.stage) private var st
    @Environment(\.figScale) private var k
    let diff: Int, size: CGFloat
    var body: some View {
        Fig(ScoreText.relative(diff), size).foregroundStyle(.white).padding(.horizontal, st.s(size * 0.3 * k)).padding(.vertical, st.s(size * 0.23 * k)).background(AgainstFace(diff: diff))
            .accessibilityLabel(ScoreText.spoken(diff))
    }
}
/// a score on a card, in a square `size` wide, with golf's marks round it: circles under par, squares over. A hole in one has
/// the marks its par gives it, filled with gold
struct ScoreCell: View {
    @Environment(\.stage) private var st
    let score: Int, par: Int, size: CGFloat
    var body: some View {
        let m = ScoreMark(score: score, par: par), ace = score == 1, w = max(1.2, st.s(size * 0.045)), step = w + max(1.5, st.s(size * 0.05))
        Fig(score, size * (score > 9 ? 0.56 : 0.66)).foregroundStyle(ace ? Club.onEarned : .white).frame(width: st.s(size), height: st.s(size))
            .background {
                ZStack {
                    ForEach(0..<m.lines, id: \.self) { i in
                        let inner = i == m.lines - 1, r = RoundedRectangle(cornerRadius: m.round ? st.s(size) : 1.5, style: .circular)
                        ZStack { if ace && inner { r.fill(Club.earned) }; r.strokeBorder(ace ? Club.earned : .white.opacity(0.85), lineWidth: w) }.padding(CGFloat(i) * step)
                    }
                }
            }
            .accessibilityLabel("\(score)")
    }
}
/// a scorecard, or a leaderboard: its glass, its lines and its shaded sums. `cell` draws what stands in a column on a line
struct ScoreTable<Cell: View>: View {
    @Environment(\.stage) private var st
    let table: ClubLayout.Table
    var live = false
    @ViewBuilder let cell: (ClubLayout.Table.Col, Int, CGSize) -> Cell
    var body: some View {
        let shape = RoundedRectangle(cornerRadius: st.s(Club.rCard), style: .continuous), h = table.frame.height
        ZStack(alignment: .topLeading) {
            // the line of labels, and the sums
            Rectangle().fill(.white.opacity(0.08)).at(CGRect(x: 0, y: 0, width: table.frame.width, height: table.lines[0]), st)
            ForEach(table.cols.indices, id: \.self) { i in
                let c = table.cols[i]
                if [.out, .back, .tot].contains(c.of) { Rectangle().fill(.white.opacity(0.06)).at(CGRect(x: c.x, y: 0, width: c.w, height: h), st) }
            }
            ForEach(table.lines.indices, id: \.self) { l in
                let y = table.lines[..<l].reduce(0, +)
                if l > 0 { Rectangle().fill(.white.opacity(0.12)).frame(width: st.s(table.frame.width), height: 1).offset(y: st.s(y)) }
                ForEach(table.cols.indices, id: \.self) { i in
                    let c = table.cols[i], r = CGRect(x: c.x, y: y, width: c.w, height: table.lines[l])
                    cell(c.of, l, r.size).at(r, st)
                }
            }
        }
        .foregroundStyle(.white).frame(width: st.s(table.frame.width), height: st.s(h), alignment: .topLeading).clipShape(shape).glass(st, radius: Club.rCard, live: live, cell: !live)
    }
}

/// a feat, as the score that earned it: how far under par, or a hole in one on gold
struct Feat: View {
    let kind: String, size: CGFloat
    static func name(_ k: String) -> String { ["birdie": "birdie", "eagle": "eagle", "alb": "albatross"][k] ?? "hole in one" }
    static func word(_ k: String) -> Lab.Word { ["birdie": .birdies, "eagle": .eagles, "alb": .albatross][k] ?? .aces }
    static func under(_ k: String) -> Int? { ["birdie": -1, "eagle": -2, "alb": -3][k] }
    var body: some View { if let d = Feat.under(kind) { Chip(ScoreText.relative(d), size, on: .white, face: Club.under) } else { Chip("1", size) } }
}
/// a feat and how many times it has been done; faint until the first
struct FeatCount: View {
    let kind: String, n: Int, size: CGFloat
    var body: some View {
        HStack(spacing: 8) { Feat(kind: kind, size: size * 0.78).opacity(n > 0 ? 1 : 0.45); Fig(n, size).opacity(n > 0 ? 1 : 0.5) }
            .accessibilityElement(children: .ignore).accessibilityLabel("\(Feat.name(kind)), \(n)")
    }
}

/// progress: a row of slanted ticks, filled when done
struct Ticks: View {
    @Environment(\.stage) private var st
    let done: [Bool]
    var height: CGFloat = 10
    /// ticks past the last there should be: outlines
    var past = 0
    init(_ done: [Bool], height: CGFloat = 10, past: Int = 0) { self.done = done; self.height = height; self.past = past }
    init(_ n: Int, of: Int, height: CGFloat = 10) { self.init((0..<max(of, 1)).map { $0 < n }, height: height) }
    var body: some View {
        HStack(spacing: 4) {
            ForEach(done.indices, id: \.self) { i in TickShape().fill(done[i] ? Club.earned : .white.opacity(0.24)) }
            ForEach(0..<past, id: \.self) { _ in TickShape().stroke(.white, lineWidth: 1.2).padding(.vertical, 0.6) }
        }
        .frame(height: st.s(height)).accessibilityHidden(true)
    }
    private struct TickShape: Shape { func path(in r: CGRect) -> Path { let c = r.height * 0.25; return Path { $0.addLines([CGPoint(x: r.minX + c, y: r.minY), CGPoint(x: r.maxX, y: r.minY), CGPoint(x: r.maxX - c, y: r.maxY), CGPoint(x: r.minX, y: r.maxY)]); $0.closeSubpath() } } }
}

/// the three currencies: a gold coin, the gold ball with its dimples, and the mulligan's white chip
struct Money: View {
    enum Kind { case coin, gold, token }
    @Environment(\.stage) private var st
    @Environment(\.figScale) private var scale
    let kind: Kind
    /// across the coin itself
    var size: CGFloat
    init(_ kind: Kind, _ size: CGFloat = Club.icon) { self.kind = kind; self.size = size }
    var body: some View { Canvas { ctx, s in var c = ctx; c.translateBy(x: -s.width / 30, y: -s.width / 30); draw(c, s.width / 30) }.frame(width: st.s(size * scale), height: st.s(size * scale)).accessibilityHidden(true) }
    func draw(_ ctx: GraphicsContext, _ k: CGFloat) {
        func p(_ x: CGFloat, _ y: CGFloat) -> CGPoint { CGPoint(x: x * k, y: y * k) }
        func disc(_ x: CGFloat, _ y: CGFloat, _ r: CGFloat) -> Path { Path(ellipseIn: CGRect(x: (x - r) * k, y: (y - r) * k, width: 2 * r * k, height: 2 * r * k)) }
        func lit(_ a: String, _ b: String, _ c: String) -> GraphicsContext.Shading { .radialGradient(Gradient(stops: [.init(color: Color(hex: a), location: 0), .init(color: Color(hex: b), location: 0.55), .init(color: Color(hex: c), location: 1)]), center: p(11.5, 9.5), startRadius: 0, endRadius: 24 * k) }
        switch kind {
        case .coin:
            ctx.fill(disc(16, 16, 15), with: .color(Color(hex: "#B98520")))
            ctx.fill(disc(16, 16, 13.2), with: .color(Color(hex: "#FFE9A8")))
            ctx.fill(disc(16, 16, 11.2), with: lit("#FFE9A8", "#E9B949", "#B98520"))
        case .gold:
            ctx.fill(disc(16, 16, 15), with: lit("#FFF3C4", "#F0B93A", "#A8700E"))
            for (x, y) in [(16.0, 16.0), (10, 12), (16, 8.5), (22, 12), (22, 20), (16, 23.5), (10, 20), (5.5, 16), (26.5, 16)] { ctx.fill(disc(x, y, 1.7), with: .color(Color(hex: "#784B00").opacity(0.55))) }
        case .token:
            ctx.fill(disc(16, 16, 15), with: lit("#FFFFFF", "#ECEDF0", "#B7B9C0"))
            ctx.stroke(disc(16, 16, 12.6), with: .color(Club.ink.opacity(0.35)), style: StrokeStyle(lineWidth: 1.4 * k, dash: [2.6 * k, 2.6 * k]))
            ctx.stroke(Path { $0.addLines([p(10.5, 9.5), p(10.5, 14), p(15, 14)]); $0.move(to: p(11, 14)); $0.addArc(center: p(16.2, 17.2), radius: 5.8 * k, startAngle: .degrees(-142), endAngle: .degrees(150), clockwise: false) }, with: .color(Club.ink), style: StrokeStyle(lineWidth: 2.3 * k, lineCap: .round, lineJoin: .round))
        }
    }
}
/// a currency and an amount
struct Amount: View {
    let kind: Money.Kind, text: String, size: CGFloat
    init(_ kind: Money.Kind, _ n: Int, _ size: CGFloat = Club.fig) { self.kind = kind; text = ScoreText.number(n); self.size = size }
    init(won kind: Money.Kind, _ n: Int, _ size: CGFloat = Club.fig) { self.kind = kind; text = "+\(ScoreText.number(n))"; self.size = size }
    var body: some View { HStack(spacing: 8) { Money(kind, size * Club.icon / Club.fig); Rolling(text, size) } }
}

/// a player's ball: their flat colour, lit and shaded within, numbered from 30 stage px up
struct PartyBall: View {
    @Environment(\.stage) private var st
    @Environment(\.figScale) private var scale
    let p: Int
    /// stage px
    var size: CGFloat
    var numeral = true
    var body: some View {
        let d = st.s(size * scale), k = d / 50
        Circle().fill(Club.players[p].shadow(.inner(color: .black.opacity(0.28), radius: 4 * k, x: -3 * k, y: -4 * k)).shadow(.inner(color: .white.opacity(0.5), radius: 2.5 * k, x: 2 * k, y: 3 * k)))
            .overlay { if numeral && size >= 30 { Fig(p + 1, max(20, size * 0.6)).foregroundStyle(p < 2 ? Club.ink : .white) } }
            .frame(width: d, height: d)
            .accessibilityElement(children: .ignore).accessibilityLabel("player \(p + 1)")
    }
}
/// a row of players' balls, overlapping, each with a rim of what is behind
struct PartyBalls: View {
    @Environment(\.stage) private var st
    let n: Int, size: CGFloat
    /// on the accent
    var rim = false
    var body: some View { HStack(spacing: -st.s(size * 0.2)) { ForEach(0..<n, id: \.self) { PartyBall(p: $0, size: size, numeral: false).rimmed(rim) } } }
}

/// a switch: a dark track, the chosen side an accent plate that slides
struct Segment<Cell: View>: View {
    @Environment(\.stage) private var st
    @Environment(\.accessibilityReduceMotion) private var still
    let count: Int, on: Int
    /// on glass already (the shop's tabs): no track of its own
    var bare = false
    @ViewBuilder let cell: (Int, Bool) -> Cell
    var body: some View {
        GeometryReader { g in
            let pad: CGFloat = 4, w = (g.size.width - pad * 2) / CGFloat(count), h = g.size.height - 2 * pad
            ZStack(alignment: .topLeading) {
                if !bare { RoundedRectangle(cornerRadius: st.s(Club.rCard), style: .continuous).fill(.black.opacity(0.38).shadow(.inner(color: .black.opacity(0.6), radius: 4, y: 2))) }
                if (0..<count).contains(on) {
                    GoldKey(shape: RoundedRectangle(cornerRadius: st.s(bare ? Club.rBar : Club.rCard) - pad, style: .continuous)).environment(\.sunk, false).frame(width: w, height: h)
                        .offset(x: pad + CGFloat(on) * w, y: pad).animation(still ? nil : .spring(duration: 0.28, bounce: 0.22), value: on)
                }
                HStack(spacing: 0) {
                    ForEach(0..<count, id: \.self) { i in cell(i, i == on).foregroundStyle(i == on ? Club.onAccent : bare ? .white : Club.quiet).frame(width: w, height: g.size.height).contentShape(Rectangle()) }
                }
                .padding(.horizontal, pad)
            }
        }
    }
}
/// a number that changes: the old one leaves upward, the new one comes in from below
struct Rolling: View {
    @Environment(\.stage) private var st
    @Environment(\.accessibilityReduceMotion) private var still
    let text: String, size: CGFloat
    init(_ text: String, _ size: CGFloat) { self.text = text; self.size = size }
    var body: some View {
        ZStack { Fig(text, size).id(text).transition(still ? .identity : .asymmetric(insertion: .offset(y: st.s(10)).combined(with: .opacity), removal: .offset(y: -st.s(10)).combined(with: .opacity))) }
            .animation(Club.ease(Club.state, still), value: text)
    }
}

// MARK: the hole drawing
/// the inks a hole is drawn in: on glass, and on the accent
struct HoleInk {
    let felt, wall, water, sand, ice, mud, fast, flag, cup: Color
    static let glass = HoleInk(felt: .white.opacity(0.16), wall: .white.opacity(0.92), water: Color(hex: "#5FB4E6"), sand: Color(hex: "#E8B65A"), ice: Color(hex: "#BFE4F2"), mud: Color(hex: "#A9794A"), fast: .white.opacity(0.42), flag: Club.accent, cup: .white)
    static let accent = HoleInk(felt: Club.onAccent.opacity(0.14), wall: Club.onAccent, water: Color(hex: "#1F6A98"), sand: Color(hex: "#8A5A0C"), ice: Color(hex: "#6CA6BC"), mud: Color(hex: "#7A5230"), fast: Club.onAccent.opacity(0.3), flag: Club.onAccent, cup: Club.onAccent)
}
/// a hole's real layout seen from its tee, the line of play pointing up (src/game.js holeMapSvg)
struct HoleMap: View {
    @Environment(\.stage) private var st
    @Environment(\.figScale) private var scale
    let hole: Hole
    let size: CGFloat
    var ink = HoleInk.glass
    /// in a row with other things its box is only as wide as what is drawn
    var snug = false
    init(_ hole: Hole, _ size: CGFloat, _ ink: HoleInk = .glass, snug: Bool = false) { self.hole = hole; self.size = size; self.ink = ink; self.snug = snug }
    var body: some View {
        let side = st.s(size * scale), x = snug ? across(side) : 0...side
        Canvas { ctx, s in draw(ctx, s) }.frame(width: side, height: side).offset(x: -x.lowerBound).frame(width: x.upperBound - x.lowerBound, alignment: .leading).accessibilityHidden(true)
    }
    /// stage to a square `side` wide: the tee at its foot, the cup up, the floors filling it
    func plan(_ side: CGFloat) -> (to: (Vec2) -> CGPoint, x: ClosedRange<CGFloat>)? {
        let a = (hole.data.aim0 ?? atan2(hole.cup.x - hole.tee.x, hole.cup.z - hole.tee.z) * 180 / .pi) * .pi / 180
        let fx = sin(a), fz = cos(a), rx = -cos(a), rz = sin(a)
        func P(_ p: Vec2) -> CGPoint { CGPoint(x: p.x * rx + p.z * rz, y: -(p.x * fx + p.z * fz)) }
        let pts = hole.data.floors.flatMap { $0.pts.map(P) }
        guard let x0 = pts.map(\.x).min(), let x1 = pts.map(\.x).max(), let y0 = pts.map(\.y).min(), let y1 = pts.map(\.y).max() else { return nil }
        let k = side * 0.875 / max(x1 - x0, y1 - y0, 0.5), ox = side / 2 - (x0 + x1) / 2 * k, oy = side / 2 - (y0 + y1) / 2 * k
        return ({ let q = P($0); return CGPoint(x: q.x * k + ox, y: q.y * k + oy) }, (x0 * k + ox)...(x1 * k + ox))
    }
    /// how far across the drawing goes, its lines and its flag with it
    private func across(_ side: CGFloat) -> ClosedRange<CGFloat> {
        guard let p = plan(side) else { return 0...side }
        let s = side / 96
        return (p.x.lowerBound - 2 * s)...max(p.x.upperBound + 2 * s, p.to(hole.cup).x + 9 * s)
    }
    private func draw(_ ctx: GraphicsContext, _ size: CGSize) {
        guard let S = plan(size.width)?.to else { return }
        func poly(_ ring: [Vec2]) -> Path { Path { $0.addLines(ring.map(S)); $0.closeSubpath() } }
        let s = size.width / 96, line = { (w: CGFloat) in StrokeStyle(lineWidth: w * s, lineCap: .round, lineJoin: .round) }
        for f in hole.data.floors { ctx.fill(poly(f.pts), with: .color(ink.felt)); ctx.stroke(poly(f.pts), with: .color(ink.wall), style: line(4)) }
        let zf: [Surface: Color] = [.water: ink.water, .sand: ink.sand, .ice: ink.ice, .mud: ink.mud, .fast: ink.fast]
        for z in hole.data.zones { if let s = z.surf, let c = zf[s] { ctx.fill(poly(z.poly.pts), with: .color(c)) } }
        for w in hole.data.walls { ctx.stroke(Path { $0.addLines(w.map(S)) }, with: .color(ink.wall), style: line(3.4)) }
        let t = S(hole.tee), c = S(hole.cup)
        func disc(_ p: CGPoint, _ r: CGFloat) -> Path { Path(ellipseIn: CGRect(x: p.x - r * s, y: p.y - r * s, width: 2 * r * s, height: 2 * r * s)) }
        ctx.fill(disc(t, 5), with: .color(ink.cup))
        ctx.stroke(Path { $0.move(to: c); $0.addLine(to: CGPoint(x: c.x, y: c.y - 14 * s)) }, with: .color(ink.wall), lineWidth: 2.4 * s)
        ctx.fill(Path { $0.move(to: CGPoint(x: c.x, y: c.y - 14 * s)); $0.addLine(to: CGPoint(x: c.x + 9 * s, y: c.y - 10.5 * s)); $0.addLine(to: CGPoint(x: c.x, y: c.y - 7 * s)); $0.closeSubpath() }, with: .color(ink.flag))
        ctx.fill(disc(c, 3), with: .color(ink.cup))
    }
}


// MARK: pictures and rooms
/// a baked picture of a course (scripts/export-stills.cjs), filling its frame, with the dark fade its number stands
/// on. Locked, it goes grey and dim
struct Still: View {
    @Environment(\.stage) private var st
    let course: Int
    var locked = false
    var body: some View {
        Color.clear.overlay { if let img = UIImage(named: "still-\(course)") { Image(uiImage: img).resizable().scaledToFill() } else { Club.card } }
            .saturation(locked ? 0.25 : 1).colorMultiply(Color(white: locked ? 0.55 : 1)).clipped()
            .overlay(LinearGradient(stops: [.init(color: .clear, location: 0.35), .init(color: Color(hex: "#08090B").opacity(0.82), location: 1)], startPoint: .top, endPoint: .bottom))
            .accessibilityHidden(true)
    }
}
extension View {
    /// a picture card's edge: its corners, a hairline round it, and the ring when it is the one
    func pictureCard(_ st: StageMetrics, on: Bool = false) -> some View {
        let shape = RoundedRectangle(cornerRadius: st.s(Club.rCard), style: .continuous)
        return clipShape(shape).overlay(shape.strokeBorder(.white.opacity(0.13), lineWidth: 1).allowsHitTesting(false)).ringed(on, st)
    }
}
/// what stands behind a menu: the course's picture, out of focus and dark. Blurred once, small, and kept
struct RoomBackground: View {
    let course: Int
    var body: some View {
        ZStack { Club.ink; if let img = Room.picture(course) { Color.clear.overlay { Image(uiImage: img).resizable().scaledToFill() }.clipped() } }.ignoresSafeArea().accessibilityHidden(true)
    }
}
@MainActor private enum Room {
    private static var kept: [Int: UIImage] = [:]
    static func picture(_ c: Int) -> UIImage? {
        if let k = kept[c] { return k }
        guard let src = UIImage(named: "still-\(c)")?.cgImage else { return nil }
        // 240 across stands for the pictures' 1036: their blur of 26 is 6 here, brightness .42 and saturation 1.25 as they are
        let w = 240.0, h = w * Double(src.height) / Double(src.width), full = CGRect(x: 0, y: 0, width: w, height: h)
        let small = CIImage(cgImage: src).transformed(by: CGAffineTransform(scaleX: w / Double(src.width), y: h / Double(src.height)))
        let out = small.clampedToExtent().applyingFilter("CIGaussianBlur", parameters: ["inputRadius": 6.0])
            .applyingFilter("CIColorControls", parameters: ["inputSaturation": 1.25])
            .applyingFilter("CIColorMatrix", parameters: ["inputRVector": CIVector(x: 0.42, y: 0, z: 0, w: 0), "inputGVector": CIVector(x: 0, y: 0.42, z: 0, w: 0), "inputBVector": CIVector(x: 0, y: 0, z: 0.42, w: 0)])
        // in sRGB numbers, as the browser that drew the pictures works
        guard let cg = CIContext(options: [.workingColorSpace: NSNull()]).createCGImage(out, from: full.integral.intersection(full)) else { return nil }
        let img = UIImage(cgImage: cg); kept[c] = img
        return img
    }
}
