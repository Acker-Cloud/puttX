// Small toys every scene uses. No words anywhere: numerals, glyphs and SF Symbols only, with
// accessibility labels for VoiceOver (the web's aria-labels).
import SwiftUI
import PuttXCore

/// a square icon button on the stage
struct IconButton: View {
    @Environment(\.stage) private var st
    let symbol: String
    var kind: ToyKind = .plain
    var label: String
    let action: () -> Void
    var body: some View {
        Button(action: action) { Image(systemName: symbol).font(.system(size: st.s(38), weight: .black, design: .rounded)) }
            .buttonStyle(ToyButtonStyle(kind: kind))
            .accessibilityLabel(label)
    }
}

/// a golf ball as the web draws it on a profile card: a band, a mark, a shine
struct BallIcon: View {
    var base = Color(hex: "#fffdf7"), band = Toy.yellow, mark = Toy.red
    var body: some View {
        GeometryReader { g in
            let d = min(g.size.width, g.size.height), r = d * 26 / 64
            ZStack {
                Circle().fill(Toy.shadow.opacity(0.18)).frame(width: 2 * r * 27 / 26).offset(y: d * 2 / 64)
                ZStack {
                    Circle().fill(base)
                    Rectangle().fill(band).frame(height: d * 10 / 64).offset(y: d * 0 / 64)
                    Circle().fill(mark).frame(width: d * 8 / 64).offset(x: d * 12 / 64, y: -d * 12 / 64)
                }
                .frame(width: 2 * r, height: 2 * r).clipShape(Circle())
                Circle().strokeBorder(Toy.shadow.opacity(0.35), lineWidth: d * 3 / 64).frame(width: 2 * r)
                Ellipse().fill(.white.opacity(0.6)).frame(width: d * 14 / 64, height: d * 8 / 64).rotationEffect(.degrees(-30)).offset(x: -d * 9 / 64, y: -d * 12 / 64)
            }
            .frame(width: g.size.width, height: g.size.height)
        }
    }
}

/// comes in with a fade and a 12 px rise (260 ms, no bounce); at once under reduced motion
struct PopIn: ViewModifier {
    var delay: Double = 0
    @State private var shown = false
    @Environment(\.stage) private var st
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    func body(content: Content) -> some View {
        content
            .opacity(shown || reduceMotion ? 1 : 0)
            .offset(y: shown || reduceMotion ? 0 : st.s(12))
            .onAppear { withAnimation(Club.ease(Club.card)?.delay(delay)) { shown = true } }
    }
}
extension View { func popIn(_ delay: Double = 0) -> some View { modifier(PopIn(delay: delay)) } }

/// grows a little and settles, over and over; still under reduced motion. A phase animator keeps the loop to this
/// view: a repeating `withAnimation` in onAppear also catches the screen's own fade in, which then never ends
private struct Breathing: ViewModifier {
    let to: CGFloat, seconds: Double
    @Environment(\.accessibilityReduceMotion) private var still
    func body(content: Content) -> some View {
        if still { content } else { content.phaseAnimator([1, to]) { v, k in v.scaleEffect(k) } animation: { _ in .easeInOut(duration: seconds) } }
    }
}
extension View { func breathing(_ to: CGFloat, _ seconds: Double) -> some View { modifier(Breathing(to: to, seconds: seconds)) } }
