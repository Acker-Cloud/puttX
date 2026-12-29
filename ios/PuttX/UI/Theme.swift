// The Clubhouse look (docs/design/ui-overhaul/final-spec.md, tokens in src/shell.html section 0): green rooms,
// paper scorecards, engraved brass, one serif. `Club` holds the tokens; below it are the buttons, the smoke
// plates over 3D, the paper and the room. `Toy` is the old look, for the screens not restyled yet.
import SwiftUI
import PuttXCore

extension Color {
    /// #rrggbb
    init(hex: String) {
        let v = UInt64(hex.dropFirst(hex.hasPrefix("#") ? 1 : 0), radix: 16) ?? 0
        self.init(.sRGB, red: Double((v >> 16) & 0xff) / 255, green: Double((v >> 8) & 0xff) / 255, blue: Double(v & 0xff) / 255)
    }
}

enum Club {
    // green: rooms, primary buttons
    static let green950 = Color(hex: "#081D15"), green900 = Color(hex: "#0E2A1F"), green800 = Color(hex: "#133628"), green700 = Color(hex: "#1B4532"), green600 = Color(hex: "#24573F"), green500 = Color(hex: "#2F6B4E")
    // ivory: text on dark, paper
    static let ivory50 = Color(hex: "#FBF8EF"), ivory100 = Color(hex: "#F5F0E1"), ivory200 = Color(hex: "#EAE2CB"), ivory300 = Color(hex: "#D9CDAB")
    static let paperCell = Color(hex: "#FDFBF4"), paperLow = Color(hex: "#EFE8D4"), track = Color(hex: "#E7DFC8")
    // ink: text on paper
    static let ink900 = Color(hex: "#17231C"), ink700 = Color(hex: "#34443A"), ink500 = Color(hex: "#57635A")
    // brass: the one accent
    static let brass200 = Color(hex: "#F2E2B4"), brass300 = Color(hex: "#E6CC8C"), brass400 = Color(hex: "#D4B46C"), brass500 = Color(hex: "#B8934B"), brass600 = Color(hex: "#7E6029"), brass700 = Color(hex: "#5E4620")
    // scores and changes only
    static let claret500 = Color(hex: "#A5333F"), claret300 = Color(hex: "#F29086"), rise = Color(hex: "#9FD7B0"), fall = Color(hex: "#E9A3A0"), best = Color(hex: "#F4DDA0"), next = Color(hex: "#FFF4D6")
    /// players 1 to 4
    static let players = Party.balls.map(Color.init(hex:))
    // glass over 3D and over rooms
    static let smoke = Color(hex: "#0B110E").opacity(0.80), smokeSolid = Color(hex: "#0B110E").opacity(0.92), smokeLine = Color(hex: "#E6CC8C").opacity(0.34), smokeTop = Color.white.opacity(0.10)
    static let rule = Color(hex: "#5E4620").opacity(0.22), ruleStrong = Color(hex: "#5E4620").opacity(0.42), scrim = Color(hex: "#050E0A").opacity(0.74)
    /// the shadow every plate casts
    static let shade = Color(hex: "#040C08")
    // faces: two stops, never more
    static let brassFace = LinearGradient(colors: [Color(hex: "#E9CF92"), Color(hex: "#CDA862")], startPoint: .top, endPoint: .bottom)
    static let greenFace = LinearGradient(colors: [green600, green700], startPoint: .top, endPoint: .bottom)
    static let paperFace = LinearGradient(colors: [.white, Color(hex: "#F6F1E3")], startPoint: .top, endPoint: .bottom)
    static let starFace = LinearGradient(colors: [Color(hex: "#EFD592"), Color(hex: "#C39A4C")], startPoint: .top, endPoint: .bottom)
    // radii, stage px
    static let rXs: CGFloat = 4, rSm: CGFloat = 8, rMd: CGFloat = 14, rLg: CGFloat = 18, rXl: CGFloat = 24

    /// what each world dyes its menus; 0 is the club's green, which the extras share
    struct Room { let hi: Color, mid: Color, lo: Color
        init(_ hi: String, _ mid: String, _ lo: String) { self.hi = Color(hex: hi); self.mid = Color(hex: mid); self.lo = Color(hex: lo) }
        var head: LinearGradient { LinearGradient(colors: [hi, mid], startPoint: .top, endPoint: .bottom) }
    }
    private static let rooms = [Room("#24573F", "#133628", "#081D15"), Room("#66501C", "#3B2E12", "#1A1408"), Room("#7A3F22", "#472313", "#1F0F08"), Room("#2C6336", "#183A20", "#0A1C0F"), Room("#2F617C", "#193A4C", "#0A1B25"),
                                Room("#1F6470", "#113B43", "#071D22"), Room("#74302A", "#421B18", "#1C0B0A"), Room("#51407E", "#2E244B", "#141022"), Room("#343C86", "#1C2150", "#0B0D24"), Room("#84375E", "#4C1F36", "#220D18"), Room("#35579B", "#1E335F", "#0C162B")]
    static func room(_ world: Int) -> Room { rooms.indices.contains(world) ? rooms[world] : rooms[0] }

    /// the one family: New York, as Safari's ui-serif is, with every figure as wide as the next
    static func font(_ size: CGFloat, _ weight: Font.Weight = .semibold, _ st: StageMetrics) -> Font { .system(size: st.s(size), weight: weight, design: .serif).monospacedDigit() }

    // motion: --ease-out and the durations; nil under reduced motion, so the change is instant
    static func ease(_ t: Double, _ still: Bool = UIAccessibility.isReduceMotionEnabled) -> Animation? { still ? nil : .timingCurve(0.2, 0.7, 0.2, 1, duration: t) }
    static let press = 0.09, state = 0.18, card = 0.26, sheet = 0.28
}

extension View {
    /// the soft shadow under a plate (--e2) or a sheet (--e3)
    func e2(_ st: StageMetrics) -> some View { shadow(color: Club.shade.opacity(0.36), radius: st.s(9), y: st.s(6)) }
    func e3(_ st: StageMetrics) -> some View { shadow(color: Club.shade.opacity(0.5), radius: st.s(24), y: st.s(14)) }
    /// brass or green, two stops, a hairline round it and a lit top edge
    func brassPlate(_ st: StageMetrics, radius: CGFloat = Club.rLg) -> some View { modifier(FacePlate(face: Club.brassFace, line: Color(hex: "#A47F3C"), lit: 0.55, radius: st.s(radius))) }
    func greenPlate(_ st: StageMetrics, radius: CGFloat = Club.rLg) -> some View { modifier(FacePlate(face: Club.greenFace, line: Club.green900, lit: 0.14, radius: st.s(radius))) }
    /// smoked glass. `live` blurs what is behind it: only over the 3D course and home, never in a room
    func smokePlate(_ st: StageMetrics, radius: CGFloat = Club.rLg, live: Bool = false) -> some View { background(SmokeGlass(shape: RoundedRectangle(cornerRadius: st.s(radius), style: .continuous), live: live)) }
    /// the paper sheet scorecards and options are printed on
    func paperSheet(_ st: StageMetrics, radius: CGFloat = Club.rXl) -> some View {
        let shape = RoundedRectangle(cornerRadius: st.s(radius), style: .continuous)
        return background(Paper()).clipShape(shape).overlay(shape.strokeBorder(.white, lineWidth: st.s(1)).allowsHitTesting(false)).background(shape.fill(Club.paperLow).e3(st))
    }
    /// chosen or current: a brass ring outside, then a dark one
    @ViewBuilder func ringed(_ on: Bool, _ st: StageMetrics, radius: CGFloat = Club.rXl) -> some View {
        if on {
            background {
                RoundedRectangle(cornerRadius: st.s(radius + 7), style: .continuous).fill(Color(hex: "#08120D").opacity(0.8)).padding(-st.s(7))
                RoundedRectangle(cornerRadius: st.s(radius + 4), style: .continuous).fill(Club.brass300).padding(-st.s(4))
            }
        } else { self }
    }
}

private struct FacePlate: ViewModifier {
    let face: LinearGradient, line: Color, lit: Double, radius: CGFloat
    @Environment(\.stage) private var st
    func body(content: Content) -> some View {
        let shape = RoundedRectangle(cornerRadius: radius, style: .continuous)
        content.background {
            shape.fill(face).e2(st)
            shape.strokeBorder(line, lineWidth: max(0.5, st.s(1)))
            shape.inset(by: st.s(1)).strokeBorder(LinearGradient(colors: [.white.opacity(lit), .clear], startPoint: .top, endPoint: UnitPoint(x: 0.5, y: 0.2)), lineWidth: max(0.5, st.s(1)))
        }
    }
}

/// smoke never goes under .80 (contrast is measured over pure white); with Reduce Transparency it is all but solid
struct SmokeGlass<S: InsettableShape>: View {
    let shape: S
    var live = false
    @Environment(\.accessibilityReduceTransparency) private var solid
    @Environment(\.stage) private var st
    var body: some View {
        ZStack {
            if live && !solid { shape.fill(.ultraThinMaterial).environment(\.colorScheme, .dark) }
            shape.fill(solid ? Club.smokeSolid : Club.smoke)
            shape.strokeBorder(Club.smokeLine, lineWidth: max(0.5, st.s(1)))
            shape.inset(by: st.s(1)).strokeBorder(LinearGradient(colors: [Club.smokeTop, .clear], startPoint: .top, endPoint: UnitPoint(x: 0.5, y: 0.2)), lineWidth: max(0.5, st.s(1)))
        }
        .compositingGroup().e2(st)
    }
}

/// --paper: lit from the top middle, with a faint grain
struct Paper: View {
    var body: some View {
        EllipticalGradient(stops: [.init(color: Club.paperCell, location: 0), .init(color: Club.ivory100, location: 0.62), .init(color: Club.paperLow, location: 1)], center: .top, startRadiusFraction: 0, endRadiusFraction: 1.25)
            .overlay(Grain.tile.resizable(resizingMode: .tile).opacity(0.05).allowsHitTesting(false))
    }
}
enum Grain {
    /// a 160 px square of fixed brown noise
    static let tile: Image = {
        let n = 160
        var px = [UInt8](repeating: 0, count: n * n * 4), x: UInt32 = 2_463_534_242
        for i in 0..<(n * n) {
            x ^= x << 13; x ^= x >> 17; x ^= x << 5
            let a = UInt8(x & 0xff)
            for (k, c) in [51, 38, 13].enumerated() { px[i * 4 + k] = UInt8(Int(c) * Int(a) / 255) }
            px[i * 4 + 3] = a
        }
        let ctx = CGContext(data: &px, width: n, height: n, bitsPerComponent: 8, bytesPerRow: n * 4, space: CGColorSpace(name: CGColorSpace.sRGB)!, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
        return Image(decorative: ctx.makeImage()!, scale: 1)
    }()
}

/// the four faces a Clubhouse button has: smoked glass over the course and rooms, white paper on a sheet,
/// green for the way on from paper, brass for the way on from a dark room, claret for an armed bin
struct ClubButtonStyle: ButtonStyle {
    enum Kind { case smoke, paper, green, brass, claret, clear }
    var kind: Kind = .smoke
    /// the least size in stage px; nil lets the label's own frame stand
    var size: CGSize? = CGSize(width: 88, height: 88)
    var radius: CGFloat = Club.rLg
    var live = false
    /// a locked thing boinks and shakes, and leads nowhere
    var locked = false
    func makeBody(configuration: Configuration) -> some View { Face(style: self, configuration: configuration) }

    private struct Face: View {
        let style: ClubButtonStyle, configuration: ButtonStyle.Configuration
        @Environment(\.stage) private var st
        @Environment(\.accessibilityReduceMotion) private var still
        @State private var shakes = 0
        private var ink: Color { switch style.kind { case .smoke, .clear, .claret: Club.ivory50; case .paper: Club.ink700; case .green: Club.brass200; case .brass: Club.green900 } }
        var body: some View {
            let down = configuration.isPressed, shape = RoundedRectangle(cornerRadius: st.s(style.radius), style: .continuous)
            let label = configuration.label.font(Club.font(40, .bold, st)).foregroundStyle(ink)
                .frame(minWidth: style.size.map { st.s($0.width) }, minHeight: style.size.map { st.s($0.height) })
            Group {
                switch style.kind {
                case .smoke: label.smokePlate(st, radius: style.radius, live: style.live)
                case .paper: label.background { shape.fill(Club.paperFace).shadow(color: Club.ink900.opacity(0.16), radius: st.s(3), y: st.s(2)); shape.strokeBorder(Club.ruleStrong, lineWidth: max(0.5, st.s(1))) }
                case .green: label.greenPlate(st, radius: style.radius)
                case .brass: label.brassPlate(st, radius: style.radius)
                case .claret: label.background { shape.fill(Club.claret500).e2(st) }
                case .clear: label
                }
            }
            .brightness(down && !style.locked ? -0.05 : 0)
            .scaleEffect(down && !still && !style.locked ? 0.96 : 1)
            .animation(Club.ease(Club.press, still), value: down)
            .modifier(Shake(n: shakes))
            .contentShape(shape)
            .onChange(of: down) { _, down in
                guard down else { return }
                if style.locked { SFX.boink(); withAnimation(.linear(duration: 0.35)) { shakes += 1 } } else { SFX.tap(); Haptics.tap() }
            }
        }
    }
}

enum Toy {
    // gunmetal plates with steel rims and white numerals, after the title (TitleMetal.swift)
    static let surface = Color(hex: "#2c3039"), surface2 = Color(hex: "#383d47"), surfaceLine = Color(hex: "#6b727e"), surfaceDown = Color(hex: "#101216")
    static let ink = Color(hex: "#d9dee6"), inkStrong = Color.white, inkSoft = Color(hex: "#9aa3b0")
    /// the dark numerals on a bright face (yellow)
    static let inkDark = Color(hex: "#2a2008")
    static let wood = Color(hex: "#c9a476"), woodDeep = Color(hex: "#a8804e"), woodDark = Color(hex: "#6e5233"), woodLine = Color(hex: "#8a6538")
    static let green = Color(hex: "#74c465"), greenLine = Color(hex: "#4e9a45"), greenDown = Color(hex: "#438a3b")
    static let red = Color(hex: "#ef7d6d"), redLine = Color(hex: "#c95a4c"), redDown = Color(hex: "#b34e41")
    static let blue = Color(hex: "#6fc0df"), blueLine = Color(hex: "#4a94b5"), blueDown = Color(hex: "#3f83a2")
    static let yellow = Color(hex: "#ffd66e"), yellowLine = Color(hex: "#dca63f"), yellowDown = Color(hex: "#c69334")
    static let mute = Color(hex: "#4a4f58"), muteLine = Color(hex: "#5e646e"), muteDown = Color(hex: "#1a1c21")
    static let shadow = Color.black
    static let scrim = Color(hex: "#05060a").opacity(0.62)
    static let rSm: CGFloat = 16, rMd: CGFloat = 22, rLg: CGFloat = 30, rXl: CGFloat = 38
    /// the in-play HUD's one size and one radius: every control an 88 stage px square, every group of
    /// them one plate with this radius outside and square seams within
    static let hud: CGFloat = 88, rHud: CGFloat = rMd

    /// brushed gunmetal, lit from above
    static let metal = AnyShapeStyle(LinearGradient(colors: [Color(hex: "#555b66"), Color(hex: "#363a43"), Color(hex: "#24272e")], startPoint: .top, endPoint: .bottom))
    /// a steel rim, bright at the top edge
    static let steel = LinearGradient(colors: [Color(hex: "#c7ccd5"), Color(hex: "#6b727e"), Color(hex: "#4b515b")], startPoint: .top, endPoint: .bottom)
    static func font(_ size: CGFloat, _ st: StageMetrics) -> Font { .system(size: st.s(size), weight: .heavy, design: .rounded).monospacedDigit() }
}

/// A toy button's colours: face, rim, and the flat shadow under it.
enum ToyKind {
    case plain, go, red, blue, yellow, locked
    var face: Color { switch self { case .plain: Toy.surface; case .go: Toy.green; case .red: Toy.red; case .blue: Toy.blue; case .yellow: Toy.yellow; case .locked: Toy.mute } }
    /// the face as painted: brushed metal for the plain plates, the colour as enamel over it otherwise
    var fill: AnyShapeStyle { switch self { case .plain, .locked: Toy.metal; default: AnyShapeStyle(LinearGradient(colors: [face.opacity(1), face.mix(with: .black, by: 0.25)], startPoint: .top, endPoint: .bottom)) } }
    var rim: Color { switch self { case .plain: Toy.surfaceLine; case .go: Toy.greenLine; case .red: Toy.redLine; case .blue: Toy.blueLine; case .yellow: Toy.yellowLine; case .locked: Toy.muteLine } }
    var down: Color { switch self { case .plain: Toy.surfaceDown; case .go: Toy.greenDown; case .red: Toy.redDown; case .blue: Toy.blueDown; case .yellow: Toy.yellowDown; case .locked: Toy.muteDown } }
    var ink: Color { switch self { case .yellow: Toy.inkDark; case .locked: Toy.inkSoft; default: .white } }
}

/// a glossy face: a soft highlight across the top of a toy, as if lit from above
struct Gloss<S: Shape>: View {
    let shape: S
    var body: some View {
        shape.fill(LinearGradient(stops: [.init(color: .white.opacity(0.42), location: 0), .init(color: .white.opacity(0.08), location: 0.48), .init(color: .clear, location: 0.5)],
                                  startPoint: .top, endPoint: .bottom))
            .allowsHitTesting(false)
    }
}

/// A chunky toy button: it sits on a flat shadow and presses down into it.
struct ToyButtonStyle: ButtonStyle {
    var kind: ToyKind = .plain
    var radius: CGFloat = Toy.rMd
    var size: CGSize? = CGSize(width: 88, height: 88)
    @Environment(\.stage) private var st
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    func makeBody(configuration: Configuration) -> some View {
        let pressed = configuration.isPressed, lift = st.s(6), shape = RoundedRectangle(cornerRadius: st.s(radius), style: .continuous)
        configuration.label
            .font(Toy.font(40, st))
            .foregroundStyle(kind.ink)
            .frame(minWidth: size.map { st.s($0.width) }, minHeight: size.map { st.s($0.height) })
            .background(ZStack { shape.fill(kind.fill); Gloss(shape: shape).padding(st.s(4)).opacity(0.6) })
            .overlay(shape.strokeBorder(kind.rim, lineWidth: st.s(4)))
            .background(shape.fill(kind.down).offset(y: pressed ? st.s(2) : lift))
            // lifted off the scenery behind it; squashes a touch as it goes down
            .compositingGroup()
            .shadow(color: Toy.shadow.opacity(pressed ? 0.12 : 0.28), radius: st.s(pressed ? 3 : 8), y: st.s(pressed ? 3 : 9))
            .scaleEffect(x: pressed && !reduceMotion ? 1.04 : 1, y: pressed && !reduceMotion ? 0.94 : 1, anchor: .bottom)
            .offset(y: pressed ? lift - st.s(2) : 0)
            .animation(reduceMotion ? nil : .spring(response: 0.16, dampingFraction: 0.6), value: pressed)
            .contentShape(shape)
            // every touch answers at once, with a sound and a tick
            .onChange(of: pressed) { _, down in if down { SFX.tap(); Haptics.tap() } }
    }
}

/// One square of a HUD group (`hudGroup`): no plate, rim or shadow of its own, so squares sit flush;
/// the face darkens as it goes down.
struct SegmentStyle: ButtonStyle {
    var kind: ToyKind = .plain
    @Environment(\.stage) private var st
    func makeBody(configuration: Configuration) -> some View {
        let pressed = configuration.isPressed
        configuration.label
            .font(Toy.font(40, st))
            .foregroundStyle(kind.ink)
            .frame(width: st.s(Toy.hud), height: st.s(Toy.hud))
            .background(ZStack { Rectangle().fill(kind.fill); if pressed { Rectangle().fill(.black.opacity(0.28)) } })
            .contentShape(Rectangle())
            .onChange(of: pressed) { _, down in if down { SFX.tap(); Haptics.tap() } }
    }
}

/// the hairline between two flush squares of a HUD group
struct Seam: View {
    @Environment(\.stage) private var st
    var across = false
    var body: some View {
        Rectangle().fill(Toy.surfaceLine).frame(width: across ? nil : st.s(2), height: across ? st.s(2) : nil)
    }
}

extension View {
    /// a HUD group: one plate, one rim, one flat shadow round squares that sit flush
    func hudGroup(_ st: StageMetrics) -> some View {
        let shape = RoundedRectangle(cornerRadius: st.s(Toy.rHud), style: .continuous)
        return background(Toy.metal)
            .clipShape(shape)
            .overlay(shape.strokeBorder(Toy.surfaceLine, lineWidth: st.s(4)))
            .background(shape.fill(Toy.surfaceDown).offset(y: st.s(6)))
            .compositingGroup().shadow(color: .black.opacity(0.3), radius: st.s(8), y: st.s(8))
    }

    /// a cream card with a rim and a flat shadow
    func toyCard(_ st: StageMetrics, radius: CGFloat = Toy.rLg, fill: Color = Toy.surface) -> some View {
        let shape = RoundedRectangle(cornerRadius: st.s(radius), style: .continuous)
        return background(shape.fill(fill == Toy.surface ? Toy.metal : AnyShapeStyle(fill)))
            .overlay(shape.strokeBorder(Toy.steel, lineWidth: st.s(4)))
            .overlay(shape.inset(by: st.s(4)).strokeBorder(.black.opacity(0.5), lineWidth: st.s(1.5)))
            .background(shape.fill(Toy.surfaceDown).offset(y: st.s(6)))
            .compositingGroup().shadow(color: .black.opacity(0.35), radius: st.s(12), y: st.s(8))
    }
}

extension View {
    /// a small dark glass label (a count, a score) that reads over any scene
    func plaque(_ st: StageMetrics) -> some View {
        background(Capsule().fill(.black.opacity(0.58))).overlay(Capsule().strokeBorder(Toy.surfaceLine.opacity(0.9), lineWidth: st.s(2)))
    }
}

/// the faint polka dots on toybox panels
struct Dots: View {
    @Environment(\.stage) private var st
    var body: some View {
        Canvas { ctx, size in
            let step = st.s(26), r = st.s(2.4)
            var y = step / 2
            while y < size.height { var x = step / 2; while x < size.width { ctx.fill(Path(ellipseIn: CGRect(x: x - r, y: y - r, width: 2 * r, height: 2 * r)), with: .color(Toy.ink.opacity(0.05))); x += step }; y += step }
        }
        .allowsHitTesting(false)
    }
}

/// a numeral chip: a pill holding an icon and a count
struct Tally<Icon: View>: View {
    @Environment(\.stage) private var st
    let value: String
    @ViewBuilder var icon: Icon
    var body: some View {
        HStack(spacing: st.s(6)) { icon.frame(width: st.s(34), height: st.s(34)); Text(value) }
            .font(Toy.font(30, st)).foregroundStyle(Toy.inkStrong)
            .padding(.horizontal, st.s(14)).padding(.vertical, st.s(4))
            .background(Capsule().fill(Toy.surface.opacity(0.92))).overlay(Capsule().strokeBorder(Toy.surfaceLine.opacity(0.8), lineWidth: st.s(2)))
    }
}

enum Glyph: String {
    case star, lock, coin, crown, flag, bin, crazy, classic, bonus
    var image: Image { Image("glyph-" + rawValue) }
}
