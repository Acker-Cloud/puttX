// One press for the whole app. A control goes down under the thumb the moment it is touched: it sinks a few points, its
// light turns over and its shadow closes up, with a click and a knock of its own; it stays down long enough to be seen,
// comes back on a spring, and acts once. `ClubButtonStyle` is the only button style there is; what is drawn on a button
// reads `sunk` to go down with it.
import SwiftUI
import PuttXCore

/// what a control is made of: how far it goes, how it sounds and how it knocks
enum PressKind {
    /// a plate of glass, or a part of one
    case glass
    /// the main action: a heavy gold key
    case key
    /// a picture, a card, a cell
    case card
    /// one side of a switch
    case toggle

    /// points down, and how much smaller
    var travel: CGFloat { switch self { case .glass: 1.5; case .key: 3; case .card: 2; case .toggle: 1 } }
    var shrink: CGFloat { switch self { case .glass: 0.965; case .key: 0.985; case .card: 0.972; case .toggle: 0.96 } }
    /// a second touch this soon after is the same touch: what leads somewhere waits for the screen to change
    var gap: TimeInterval { switch self { case .key, .card: 0.4; case .glass: 0.12; case .toggle: 0.06 } }
}
private struct SunkKey: EnvironmentKey { static let defaultValue = false }
extension EnvironmentValues {
    /// the button this is drawn on is down
    var sunk: Bool { get { self[SunkKey.self] } set { self[SunkKey.self] = newValue } }
}

/// how a button looks and answers: a square of glass, a key of the accent (the way on), or nothing of its own (a
/// segment of a bar, a picture)
struct ClubButtonStyle: PrimitiveButtonStyle {
    enum Kind { case glass, accent, clear }
    var kind: Kind = .glass
    var radius: CGFloat = Club.rBar
    var live = false
    /// a locked thing clanks and shakes, and leads nowhere
    var locked = false
    /// a well under the finger where there is no plate to press
    var glow = true
    /// what it is made of, where the look does not say
    var feel: PressKind?
    func makeBody(configuration: Configuration) -> some View { Control(style: self, configuration: configuration) }

    private struct Control: View {
        let style: ClubButtonStyle, configuration: PrimitiveButtonStyleConfiguration
        @State private var gate = PressGate()
        var feel: PressKind { style.feel ?? (style.kind == .accent ? .key : .glass) }
        var body: some View {
            Button {
                if !style.locked && gate.fire(at: Date.now.timeIntervalSinceReferenceDate, gap: feel.gap) { configuration.trigger() }
            } label: { configuration.label }
                .buttonStyle(Face(style: style, feel: feel))
        }
    }
    private struct Face: ButtonStyle {
        let style: ClubButtonStyle, feel: PressKind
        func makeBody(configuration: Configuration) -> some View { Pressed(style: style, feel: feel, configuration: configuration) }
    }
    private struct Pressed: View {
        let style: ClubButtonStyle, feel: PressKind, configuration: ButtonStyle.Configuration
        @Environment(\.stage) private var st
        @Environment(\.accessibilityReduceMotion) private var still
        @State private var sunk = false
        @State private var since = Date.distantPast
        @State private var rising: Task<Void, Never>?
        @State private var shakes = 0
        var body: some View {
            let shape = RoundedRectangle(cornerRadius: st.s(style.radius), style: .continuous), moves = !still && style.kind != .clear || feel == .card
            let label = configuration.label.frame(maxWidth: .infinity, maxHeight: .infinity)
            Group {
                switch style.kind {
                case .glass: label.foregroundStyle(.white).background(GlassPane(shape: shape, live: style.live, sunk: sunk))
                case .accent: label.foregroundStyle(Club.onAccent).keyed().background(GoldKey(shape: shape))
                case .clear:
                    if feel == .glass { label.scaleEffect(sunk && !still ? feel.shrink : 1).offset(y: sunk && !still ? feel.travel : 0).background { if style.glow { Well().opacity(sunk ? 1 : 0) } } }
                    else { label }
                }
            }
            .environment(\.sunk, sunk)
            .scaleEffect(sunk && moves && !still ? feel.shrink : 1).offset(y: sunk && moves && !still && style.kind == .glass || sunk && feel == .card && !still ? feel.travel : 0)
            .modifier(Shake(n: shakes))
            .contentShape(Rectangle())
            .onChange(of: configuration.isPressed) { _, down in if down { press() } else { rise() } }
        }
        private func press() {
            rising?.cancel()
            if style.locked { SFX.boink(); Haptics.locked(); withAnimation(.linear(duration: 0.35)) { shakes += 1 }; return }
            since = .now
            SFX.press(feel); Haptics.press(feel)
            // down is down: no ease the thumb could feel as lag
            withAnimation(still ? nil : .easeOut(duration: 0.05)) { sunk = true }
        }
        /// up again on a spring, and never before it has been seen down
        private func rise() {
            guard sunk else { return }
            let left = PressGate.hold(down: 0, up: Date.now.timeIntervalSince(since))
            rising = Task { @MainActor in
                if left > 0 { try? await Task.sleep(for: .seconds(left)) }
                guard !Task.isCancelled else { return }
                SFX.release(feel); if feel == .key { Haptics.release() }
                withAnimation(still ? nil : .spring(duration: 0.3, bounce: 0.42)) { sunk = false }
            }
        }
    }
    /// a part of a bar pressed into it
    private struct Well: View {
        @Environment(\.stage) private var st
        var body: some View {
            RoundedRectangle(cornerRadius: st.s(Club.rBar) - 4, style: .continuous)
                .fill(.black.opacity(0.28).shadow(.inner(color: .black.opacity(0.55), radius: 4, y: 3)))
                .overlay(RoundedRectangle(cornerRadius: st.s(Club.rBar) - 4, style: .continuous).strokeBorder(LinearGradient(colors: [.clear, .white.opacity(0.16)], startPoint: .center, endPoint: .bottom), lineWidth: 1))
                .padding(4).allowsHitTesting(false)
        }
    }
}

// MARK: the gold key
enum Key {
    /// points its face stands over its bed, and what is left of that when it is down
    static let lip: CGFloat = 4, down: CGFloat = 1
    static let face = [Color(hex: "#FFDE82"), Club.accent, Color(hex: "#F6B620")], side = [Color(hex: "#C98A17"), Color(hex: "#8E5B0B")]
}
/// a key of the accent: a lit face standing on a side of darker gold. Down, the face meets its bed and the light turns over
struct GoldKey<S: Shape>: View {
    let shape: S
    @Environment(\.sunk) private var sunk
    @Environment(\.accessibilityReduceMotion) private var still
    var body: some View {
        let up = sunk && !still ? Key.down : Key.lip
        ZStack {
            shape.fill(LinearGradient(colors: Key.side, startPoint: .top, endPoint: .bottom))
            // the face is the same shape, raised: what shows under it is the side, and over it the edge that takes the light
            Group {
                shape.fill(Color(hex: "#FFF3CC")).offset(y: -up)
                shape.fill(LinearGradient(stops: [.init(color: Key.face[0], location: 0), .init(color: Key.face[1], location: 0.42), .init(color: Key.face[2], location: 1)], startPoint: .top, endPoint: .bottom)).offset(y: 1.25 - up)
                shape.fill(Key.face[1].shadow(.inner(color: Color(hex: "#7A4A00").opacity(0.55), radius: 5, y: 4))).offset(y: -up).opacity(sunk ? 1 : 0)
            }
            .mask(shape)
        }
        .allowsHitTesting(false)
    }
}
extension View {
    /// what is written on a gold key: in the middle of its face, and down with it
    func keyed() -> some View { modifier(Keyed()) }
}
private struct Keyed: ViewModifier {
    @Environment(\.sunk) private var sunk
    @Environment(\.accessibilityReduceMotion) private var still
    func body(content: Content) -> some View { content.offset(y: -(sunk && !still ? Key.down : Key.lip) / 2) }
}
/// what is switched on: a key that has stayed down, lit from within
struct LatchedKey<S: Shape>: View {
    let shape: S
    var color = Club.accent
    var body: some View {
        shape.fill(color.shadow(.inner(color: Color(hex: "#6B4200").opacity(0.55), radius: 3, y: 2)).shadow(.inner(color: .white.opacity(0.35), radius: 0.5, y: -1))).allowsHitTesting(false)
    }
}

// MARK: what it sounds and feels like
extension SFX {
    static func press(_ k: PressKind) {
        switch k {
        case .glass: s.noise(0.014, vol: 0.13, freq: 4600, q: 2.6); s.tone(1980, 0.028, vol: 0.045); s.tone(210, 0.03, wave: .triangle, vol: 0.07, slide: -50)
        case .key: s.noise(0.02, vol: 0.2, freq: 2300, q: 1.8); s.tone(118, 0.09, wave: .triangle, vol: 0.34, slide: -46); s.tone(940, 0.03, wave: .triangle, vol: 0.06, slide: -200)
        case .card: s.noise(0.03, vol: 0.12, freq: 1300, q: 1.2); s.tone(165, 0.05, wave: .triangle, vol: 0.17, slide: -50)
        case .toggle: s.noise(0.01, vol: 0.12, freq: 3400, q: 3); s.tone(1320, 0.018, vol: 0.035)
        }
    }
    /// the key comes back up against its stop, and a switch lands on its other side
    static func release(_ k: PressKind) {
        switch k {
        case .key: s.noise(0.012, vol: 0.09, freq: 3400, q: 2.4); s.tone(1240, 0.022, vol: 0.03)
        case .toggle: s.noise(0.012, vol: 0.13, freq: 5200, q: 3); s.tone(1760, 0.02, vol: 0.04)
        case .glass, .card: break
        }
    }
}
