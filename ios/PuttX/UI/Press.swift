// One press for the whole app. A control goes down under the thumb the moment it is touched: it sinks a few points, its
// light turns over and its shadow closes up, with a click and a knock of its own; it stays down long enough to be seen,
// comes back on a spring with a lighter knock, and acts once. `ClubButtonStyle` is the only button style there is; what is drawn on a button
// reads `sunk` to go down with it.
import SwiftUI
import UIKit.UIGestureRecognizerSubclass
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
    var shrink: CGFloat { switch self { case .glass: 0.97; case .key: 0.982; case .card: 0.972; case .toggle: 0.96 } }
    /// a second touch this soon after is the same touch: what leads somewhere waits for the screen to change
    var gap: TimeInterval { switch self { case .key, .card: 0.4; case .glass: 0.12; case .toggle: 0.06 } }
}
private struct SunkKey: EnvironmentKey { static let defaultValue = false }
extension EnvironmentValues {
    /// the button this is drawn on is down
    var sunk: Bool { get { self[SunkKey.self] } set { self[SunkKey.self] = newValue } }
}

/// where the last finger came down, in the window. It is only written down: the watcher fails at once, so it takes no touch
/// from anything and holds nothing up. A second finger, while the first is still down, is not seen: its button goes straight down
@MainActor enum Thumb {
    static var at: CGPoint?
    /// `-down 0.1,0.5`: the buttons that lean are drawn held down there, for a picture
    static let held: CGPoint? = {
        let a = ProcessInfo.processInfo.arguments
        guard let i = a.firstIndex(of: "-down"), i + 1 < a.count else { return nil }
        let v = a[i + 1].split(separator: ",").compactMap { Double($0) }
        return v.count == 2 ? CGPoint(x: v[0], y: v[1]) : nil
    }()
    final class Watcher: UIGestureRecognizer {
        override init(target: Any?, action: Selector?) { super.init(target: target, action: action); cancelsTouchesInView = false; delaysTouchesBegan = false; delaysTouchesEnded = false }
        override func touchesBegan(_ touches: Set<UITouch>, with event: UIEvent) { Thumb.at = touches.first?.location(in: view); state = .failed }
    }
    /// behind everything, to find the window
    struct Watch: UIViewRepresentable {
        final class Finder: UIView {
            private let watcher = Watcher(target: nil, action: nil)
            override func didMoveToWindow() { super.didMoveToWindow(); if let window, watcher.view !== window { window.addGestureRecognizer(watcher) } }
        }
        func makeUIView(context: Context) -> Finder { let v = Finder(); v.isUserInteractionEnabled = false; return v }
        func updateUIView(_ v: Finder, context: Context) {}
    }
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
    /// it leans to where it is touched, and is lit there: for a button that stands alone, never one in a strip that scrolls
    var leans = false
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
        /// where the thumb is on it, and how large it is, points
        @State private var thumb: CGPoint?
        @State private var frame = CGRect.zero
        @Environment(\.lip) private var lip
        var body: some View {
            let shape = RoundedRectangle(cornerRadius: st.s(style.radius), style: .continuous), moves = !still && style.kind != .clear || feel == .card
            let label = configuration.label.frame(maxWidth: .infinity, maxHeight: .infinity)
            Group {
                switch style.kind {
                case .glass: label.foregroundStyle(.white).slabbed().background { GlassKey(shape: shape, live: style.live); light(shape) }
                case .accent: label.foregroundStyle(Club.onAccent).keyed().background { GoldKey(shape: shape); light(shape) }
                case .clear:
                    if feel == .glass { label.scaleEffect(sunk && !still ? feel.shrink : 1).offset(y: sunk && !still ? feel.travel : 0).background { if style.glow { Well().opacity(sunk ? 1 : 0) } }.padding(.bottom, lip) }
                    else { label }
                }
            }
            .environment(\.sunk, sunk)
            .scaleEffect(sunk && moves && !still ? feel.shrink : 1).offset(y: sunk && feel == .card && !still ? feel.travel : 0)
            .modifier(Lean(on: style.leans && sunk && !still, to: thumb, in: frame.size))
            .modifier(Shake(n: shakes))
            .contentShape(Rectangle())
            .onGeometryChange(for: CGRect.self) { style.leans ? $0.frame(in: .global) : .zero } action: { frame = $0; if let d = Thumb.held, style.leans { thumb = CGPoint(x: d.x * $0.width, y: d.y * $0.height); sunk = true } }
            .onChange(of: configuration.isPressed) { _, down in if down { press() } else { rise() } }
        }
        /// what the thumb lights under it
        @ViewBuilder private func light(_ shape: RoundedRectangle) -> some View {
            if style.leans, let t = thumb, frame.width > 0 {
                // over the face, where that is when it is down: with Reduce Motion it has not moved
                let gold = style.kind == .accent, up = gold ? (still ? Key.lip : Key.down) : still ? Slab.lip : Slab.down
                shape.fill(RadialGradient(colors: [.white.opacity(gold ? 0.5 : 0.24), .clear], center: UnitPoint(x: t.x / frame.width, y: t.y / frame.height), startRadius: 0, endRadius: max(70, frame.height * 0.9)))
                    .padding(.top, gold ? 0 : Slab.lip - up).padding(.bottom, up).opacity(sunk ? 1 : 0).allowsHitTesting(false)
            }
        }
        private func press() {
            rising?.cancel()
            if style.locked { SFX.boink(); Haptics.locked(); withAnimation(.linear(duration: 0.35)) { shakes += 1 }; return }
            since = .now
            // VoiceOver presses without a finger: then it goes straight down
            thumb = style.leans && !UIAccessibility.isVoiceOverRunning ? Thumb.at.flatMap { frame.contains($0) ? CGPoint(x: $0.x - frame.minX, y: $0.y - frame.minY) : nil } : nil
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
                SFX.release(feel); Haptics.release(feel)
                withAnimation(still ? nil : .spring(duration: 0.3, bounce: 0.42)) { sunk = false }
            }
        }
    }
    /// a plate touched off its middle goes down at that side: as far at its edge, however large it is
    private struct Lean: ViewModifier {
        let on: Bool, to: CGPoint?, size: CGSize
        init(on: Bool, to: CGPoint?, in size: CGSize) { self.on = on; self.to = to; self.size = size }
        func body(content: Content) -> some View {
            let t = to ?? CGPoint(x: size.width / 2, y: size.height / 2), w = max(1, size.width), h = max(1, size.height)
            let dx = max(-1, min(1, t.x / w * 2 - 1)), dy = max(-1, min(1, t.y / h * 2 - 1))
            // one turn about one axis: under two of them, one in the other, the glass loses what is behind it and goes black
            let x = -dy * min(7, 560 / h), y = dx * min(7, 560 / w), turn = (x * x + y * y).squareRoot()
            content.rotation3DEffect(.degrees(on ? turn : 0), axis: turn > 0.01 ? (x: x / turn, y: y / turn, z: 0) : (x: 0, y: 1, z: 0), perspective: 0.55)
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

// MARK: a slab of glass
enum Slab {
    /// points its face stands over its bed, and what is left of that when it is down
    static let lip: CGFloat = 4, down: CGFloat = 0.5
    static let edge = [Color(hex: "#5A5E68"), Color(hex: "#24262B")]
}
/// a plate of glass standing on its own edge, as the gold key does on its side: down, its face goes into the bed
struct GlassKey<S: InsettableShape>: View {
    let shape: S
    var live = false
    @Environment(\.sunk) private var sunk
    @Environment(\.accessibilityReduceMotion) private var still
    var body: some View {
        let up = sunk && !still ? Slab.down : Slab.lip
        ZStack {
            // all of it that its face leaves free: the bed over it, and under it the edge that takes the light
            ZStack {
                shape.fill(LinearGradient(stops: [.init(color: .black, location: 0), .init(color: .black, location: 0.5), .init(color: Slab.edge[0], location: 0.9), .init(color: Slab.edge[1], location: 1)], startPoint: .top, endPoint: .bottom))
                shape.fill(.black).padding(.top, Slab.lip - up).padding(.bottom, up).blendMode(.destinationOut)
            }
            .compositingGroup().opacity(0.92)
            GlassPane(shape: shape, live: live, sunk: sunk).padding(.top, Slab.lip - up).padding(.bottom, up)
        }
        .allowsHitTesting(false)
    }
}
private struct LipKey: EnvironmentKey { static let defaultValue: CGFloat = 0 }
extension EnvironmentValues {
    /// a button on a plate that stands on an edge: so much of its box is that edge
    var lip: CGFloat { get { self[LipKey.self] } set { self[LipKey.self] = newValue } }
}
extension View {
    /// what is written on a slab: in the middle of its face, and down with it
    func slabbed() -> some View { modifier(Slabbed()) }
}
private struct Slabbed: ViewModifier {
    @Environment(\.sunk) private var sunk
    @Environment(\.accessibilityReduceMotion) private var still
    func body(content: Content) -> some View { content.offset(y: Slab.lip / 2 - (sunk && !still ? Slab.down : Slab.lip)) }
}

// MARK: the gold key
enum Key {
    /// points its face stands over its bed, and what is left of that when it is down
    static let lip: CGFloat = 5, down: CGFloat = 0.5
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
        case .glass: s.noise(0.01, vol: 0.06, freq: 5200, q: 2.8); s.tone(2350, 0.016, vol: 0.02)
        case .card: s.noise(0.012, vol: 0.05, freq: 2100, q: 1.6)
        }
    }
}
