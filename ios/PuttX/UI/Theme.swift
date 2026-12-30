// The look (docs/design/glass/spec.md): the course fills the screen, one bar of glass floats at its foot, every
// number is a heavy slanted figure, and one colour says "do this", "chosen" or "earned". `Club`
// holds the tokens; below it are the glass, the figures and the buttons.
import SwiftUI
import CoreText
import PuttXCore

extension Color {
    /// #rrggbb
    init(hex: String) {
        let v = UInt64(hex.dropFirst(hex.hasPrefix("#") ? 1 : 0), radix: 16) ?? 0
        self.init(.sRGB, red: Double((v >> 16) & 0xff) / 255, green: Double((v >> 8) & 0xff) / 255, blue: Double(v & 0xff) / 255)
    }
}

enum Club {
    static let ink = Color(hex: "#0D0E10")
    /// the one colour, by what it says. `accent`: the main action, and what is chosen or current. `earned`: stars and
    /// progress. Each has the ink that is read on it. Nothing else names a colour for either
    static let accent = Color(hex: "#FFC83D"), onAccent = ink, earned = Color(hex: "#FFC83D"), onEarned = ink
    /// under par, as on every leaderboard
    static let under = Color(hex: "#C8102E")
    /// a world's own colour (and the two extra courses'), for two things only: the wordmark's X, and the outline round what is
    /// selected. WORLD_TINT in src/cast.js. The screen's comes down as `worldTint`
    static let tints: [Int: Color] = [1: "#FFC21F", 2: "#5FD6E8", 3: "#8EDB5A", 4: "#7FD8FF", 5: "#FFB347", 6: "#FF8A2B", 7: "#C79BFF", 8: "#A8F25A", 9: "#FF7FB0", 10: "#FFD75E", 98: "#FF8272", 99: "#FF5FA2"].mapValues { Color(hex: $0) }
    /// quiet text, "of" totals, and what is only there (never for something you must read)
    static let quiet = Color.white.opacity(0.62), faint = Color.white.opacity(0.38), unearned = Color.white.opacity(0.34)
    static let hair = Color.white.opacity(0.2)
    /// a surface over a blurred room, and the shop's stage and cards, lit like a product photo
    static let cell = ink.opacity(0.44), stage = Color(hex: "#1B1D22"), card = Color(hex: "#23262C")
    /// players 1 to 4
    static let players = Party.balls.map(Color.init(hex:))
    // radii, stage px: the pictures' 22, 18, 14, 30 at 1.375 stage px a point
    static let rBar: CGFloat = 30.25, rCard: CGFloat = 24.75, rCell: CGFloat = 19.25, rSheet: CGFloat = 41.25
    // one size a row (geometry.md 6), stage px: icons at 28 points, the figures beside them on a bar or a plate at 36, and
    // on the plain top row at 40, where the capitals stand as high as the icon
    static let icon: CGFloat = 38.5, fig: CGFloat = 49.5, line: CGFloat = 55, of: CGFloat = 33
    /// 9 degrees: every slanted edge
    static let slant: CGFloat = 0.158

    // motion: --ease-out and the durations; nil under reduced motion, so the change is instant
    static func ease(_ t: Double, _ still: Bool = UIAccessibility.isReduceMotionEnabled) -> Animation? { still ? nil : .timingCurve(0.2, 0.7, 0.2, 1, duration: t) }
    static let press = 0.09, state = 0.18, arrive = 0.26, sheet = 0.28
}

// MARK: figures
/// Barlow Condensed ExtraBold Italic, cut down to figures, signs, and the letters of PUTTX and of golf's own labels (Resources/Fonts)
enum Figures {
    static let name = "BarlowCondensed-ExtraBoldItalic"
    /// whether the font answers to its name: the app says so in the log at launch, and stops a debug build when it does not
    static let loaded: Bool = {
        if UIFont(name: name, size: 20) != nil { return true }
        // the Info.plist entry should have done it; the file itself, in case it did not
        if let u = Bundle.main.url(forResource: name, withExtension: "ttf") { CTFontManagerRegisterFontsForURL(u as CFURL, .process, nil) }
        return UIFont(name: name, size: 20) != nil
    }()
    static func check() { NSLog("FIGURES \(loaded ? UIFont(name: name, size: 20)!.fontName : "MISSING")"); assert(loaded, "\(name) is not in the bundle") }
}
private struct WorldTintKey: EnvironmentKey { static let defaultValue = Club.accent }
extension EnvironmentValues {
    var worldTint: Color { get { self[WorldTintKey.self] } set { self[WorldTintKey.self] = newValue } }
}
private struct FigScaleKey: EnvironmentKey { static let defaultValue: CGFloat = 1 }
extension EnvironmentValues {
    /// how much smaller figures and glyphs are drawn where a row would not fit (see `Snug`)
    var figScale: CGFloat { get { self[FigScaleKey.self] } set { self[FigScaleKey.self] = newValue } }
}
/// what is really drawn, so that things are placed by their ink and not by their boxes (geometry.md 4)
@MainActor enum Ink {
    private static var figures: [String: (left: CGFloat, width: CGFloat)] = [:], icons: [String: CGRect] = [:]
    /// a figure's ink in ems: how far in it starts, and how wide it is
    static func figure(_ s: String, even: Bool) -> (left: CGFloat, width: CGFloat) {
        let key = even ? s + "=" : s
        if let k = figures[key] { return k }
        var f = UIFont(name: Figures.name, size: 1000) ?? .systemFont(ofSize: 1000, weight: .heavy)
        if even { f = UIFont(descriptor: f.fontDescriptor.addingAttributes([.featureSettings: [[UIFontDescriptor.FeatureKey.type: kNumberSpacingType, .selector: kMonospacedNumbersSelector]]]), size: 1000) }
        let r = CTLineGetBoundsWithOptions(CTLineCreateWithAttributedString(NSAttributedString(string: s, attributes: [.font: f, .kern: -5])), .useGlyphPathBounds)
        let k = r.isNull || r.isInfinite ? (0, 0) : (left: r.minX / 1000, width: r.width / 1000)
        figures[key] = k
        return k
    }
    /// an icon's ink on its square, 0 to 1
    static func icon(_ name: String) -> CGRect {
        if let r = icons[name] { return r }
        let n = 120
        var px = [UInt8](repeating: 0, count: n * n * 4), r = CGRect(x: 0, y: 0, width: 1, height: 1)
        if let img = UIImage(named: name), let c = CGContext(data: &px, width: n, height: n, bitsPerComponent: 8, bytesPerRow: n * 4, space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue) {
            c.translateBy(x: 0, y: CGFloat(n)); c.scaleBy(x: 1, y: -1)
            UIGraphicsPushContext(c); img.draw(in: CGRect(x: 0, y: 0, width: n, height: n)); UIGraphicsPopContext()
            var x0 = n, x1 = -1, y0 = n, y1 = -1
            for y in 0..<n { for x in 0..<n where px[(y * n + x) * 4 + 3] > 90 { x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y) } }
            if x1 >= x0 { r = CGRect(x: CGFloat(x0) / CGFloat(n), y: CGFloat(y0) / CGFloat(n), width: CGFloat(x1 + 1 - x0) / CGFloat(n), height: CGFloat(y1 + 1 - y0) / CGFloat(n)) }
        }
        icons[name] = r
        return r
    }
}
extension View {
    /// a drawing on a square `side` points wide, in a box that is only its ink
    func trimmed(_ ink: CGRect, _ side: CGFloat) -> some View {
        frame(width: side, height: side).offset(x: -ink.minX * side, y: -ink.minY * side).frame(width: ink.width * side, height: ink.height * side, alignment: .topLeading)
    }
}
/// a number. Its box is its ink: as high as its capitals and as wide as what is drawn, so it centres and stands on a line by
/// eye, not by the font's own spacing
struct Fig: View {
    @Environment(\.stage) private var st
    @Environment(\.figScale) private var k
    let text: String, size: CGFloat
    /// every figure as wide as the next, for columns and numbers that change
    var even = false
    init(_ text: String, _ size: CGFloat, even: Bool = false) { self.text = text; self.size = size; self.even = even }
    init(_ n: Int, _ size: CGFloat, even: Bool = false) { self.init(ScoreText.number(n), size, even: even) }
    var body: some View {
        let s = st.s(size * k), font = Font.custom(Figures.name, fixedSize: s), ink = Ink.figure(text, even: even)
        // ascent 1000, descent 200, capitals 700 of 1000: the capitals' middle is .05 under the line's
        Text(text).font(even ? font.monospacedDigit() : font).tracking(-0.005 * s).lineLimit(1).fixedSize().offset(x: -ink.left * s, y: -0.05 * s).frame(width: ink.width * s, height: 0.7 * s, alignment: .leading)
    }
}
/// draws a row at full size, or smaller where that would run out of its box: nothing is ever cut to dots
struct Snug<Content: View>: View {
    @Environment(\.figScale) private var k
    @ViewBuilder let content: Content
    var body: some View {
        ViewThatFits(in: .horizontal) {
            content.fixedSize()
            content.environment(\.figScale, k * 0.86).fixedSize()
            content.environment(\.figScale, k * 0.74).fixedSize()
            content.environment(\.figScale, k * 0.62).fixedSize()
        }
    }
}

// MARK: glass
/// the system's thinnest dark material carries some ink of its own: with this much more the plate measures as the pictures' 62%
private enum GlassTint { static let live = 0.46 }
/// 62% ink over what is behind it. `live` blurs that first: over the 3D course and the pictures. A room is already
/// blurred, so there the ink is enough. With Reduce Transparency it is all but solid
struct GlassPane<S: InsettableShape>: View {
    let shape: S
    var live = false
    var cell = false
    @Environment(\.accessibilityReduceTransparency) private var solid
    @Environment(\.stage) private var st
    var body: some View {
        ZStack {
            if solid { shape.fill(Club.ink.opacity(0.88)) }
            else if live { shape.fill(.ultraThinMaterial).environment(\.colorScheme, .dark); shape.fill(Club.ink.opacity(GlassTint.live)) }
            else { shape.fill(Club.ink.opacity(cell ? 0.44 : 0.62)) }
            shape.strokeBorder(.white.opacity(cell ? 0.10 : 0.11), lineWidth: 1)
            if !cell { shape.strokeBorder(LinearGradient(colors: [.white.opacity(0.16), .clear], startPoint: .top, endPoint: UnitPoint(x: 0.5, y: 0.12)), lineWidth: 1) }
        }
        .background { if !cell { shape.fill(.black.opacity(0.01)).shadow(color: .black.opacity(0.26), radius: st.s(23), y: st.s(16)) } }
        .allowsHitTesting(false)
    }
}
extension View {
    func glass(_ st: StageMetrics, radius: CGFloat = Club.rBar, live: Bool = false, cell: Bool = false) -> some View {
        background(GlassPane(shape: RoundedRectangle(cornerRadius: st.s(radius), style: .continuous), live: live, cell: cell))
    }
    /// chosen or current: a 3 pt ring in the world's colour
    @ViewBuilder func ringed(_ on: Bool, _ st: StageMetrics, radius: CGFloat = Club.rCard) -> some View {
        if on { overlay(TintRing(radius: st.s(radius + 4), width: st.s(4)).padding(-st.s(4)).allowsHitTesting(false)) } else { self }
    }
    /// gold and players' balls on the accent: a dark rim, so they do not melt into it
    func rimmed(_ on: Bool = true) -> some View { overlay { if on { Circle().strokeBorder(Club.onAccent.opacity(0.7), lineWidth: 1.5) } } }
}
private struct TintRing: View {
    @Environment(\.worldTint) private var tint
    let radius: CGFloat, width: CGFloat
    var body: some View { RoundedRectangle(cornerRadius: radius, style: .continuous).strokeBorder(tint, lineWidth: width) }
}

// MARK: slanted shapes
/// a parallelogram leaning as the figures do
struct Slant: Shape {
    /// corners a little round
    var round: CGFloat = 0
    func path(in r: CGRect) -> Path {
        let c = min(r.height * Club.slant, r.width / 2)
        let pts = [CGPoint(x: r.minX + c, y: r.minY), CGPoint(x: r.maxX, y: r.minY), CGPoint(x: r.maxX - c, y: r.maxY), CGPoint(x: r.minX, y: r.maxY)]
        guard round > 0 else { return Path { $0.addLines(pts); $0.closeSubpath() } }
        return Path { p in
            p.move(to: CGPoint(x: (pts[0].x + pts[1].x) / 2, y: r.minY))
            for i in 0..<4 { p.addArc(tangent1End: pts[(i + 1) % 4], tangent2End: pts[(i + 2) % 4], radius: round) }
            p.closeSubpath()
        }
    }
}
/// the accent end of a bar: round where the bar ends, cut at the slant where it meets the glass
struct BarEnd: Shape {
    let radius: CGFloat
    /// at the bar's left (home), not its right
    var leading = false
    func path(in r: CGRect) -> Path {
        let c = r.height * Club.slant
        return Path { p in
            if leading {
                p.move(to: CGPoint(x: r.maxX, y: r.minY)); p.addLine(to: CGPoint(x: r.maxX - c, y: r.maxY))
                p.addArc(tangent1End: CGPoint(x: r.minX, y: r.maxY), tangent2End: CGPoint(x: r.minX, y: r.minY), radius: radius)
                p.addArc(tangent1End: CGPoint(x: r.minX, y: r.minY), tangent2End: CGPoint(x: r.maxX, y: r.minY), radius: radius)
            } else {
                p.move(to: CGPoint(x: r.minX, y: r.maxY)); p.addLine(to: CGPoint(x: r.minX + c, y: r.minY))
                p.addArc(tangent1End: CGPoint(x: r.maxX, y: r.minY), tangent2End: CGPoint(x: r.maxX, y: r.maxY), radius: radius)
                p.addArc(tangent1End: CGPoint(x: r.maxX, y: r.maxY), tangent2End: CGPoint(x: r.minX, y: r.maxY), radius: radius)
            }
            p.closeSubpath()
        }
    }
}

// MARK: buttons
/// how a button looks and answers: a square of glass, a plate of the accent (the way on, or a thing switched on), or
/// nothing of its own (a segment of a bar, a picture)
struct ClubButtonStyle: ButtonStyle {
    enum Kind { case glass, accent, clear }
    var kind: Kind = .glass
    var radius: CGFloat = Club.rBar
    var live = false
    /// a locked thing boinks and shakes, and leads nowhere
    var locked = false
    /// a light under the finger where there is no plate to press
    var glow = true
    func makeBody(configuration: Configuration) -> some View { Face(style: self, configuration: configuration) }

    private struct Face: View {
        let style: ClubButtonStyle, configuration: ButtonStyle.Configuration
        @Environment(\.stage) private var st
        @Environment(\.accessibilityReduceMotion) private var still
        @State private var shakes = 0
        var body: some View {
            let down = configuration.isPressed && !style.locked, shape = RoundedRectangle(cornerRadius: st.s(style.radius), style: .continuous)
            let label = configuration.label.frame(maxWidth: .infinity, maxHeight: .infinity)
            Group {
                switch style.kind {
                case .glass: label.foregroundStyle(.white).glass(st, radius: style.radius, live: style.live)
                case .accent: label.foregroundStyle(Club.onAccent).background(shape.fill(Club.accent))
                case .clear: label.background { if down && style.glow { Color.white.opacity(0.10) } }
                }
            }
            .brightness(down && style.kind != .clear ? -0.06 : 0)
            .scaleEffect(down && !still && style.kind != .clear ? 0.96 : 1)
            .animation(Club.ease(Club.press, still), value: down)
            .modifier(Shake(n: shakes))
            .contentShape(Rectangle())
            .onChange(of: configuration.isPressed) { _, down in
                guard down else { return }
                if style.locked { SFX.boink(); withAnimation(.linear(duration: 0.35)) { shakes += 1 } } else { SFX.tap(); Haptics.tap() }
            }
        }
    }
}
