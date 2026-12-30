// Small parts and motions the scenes share. No words anywhere: numerals and glyphs only, with
// accessibility labels for VoiceOver (the web's aria-labels).
import SwiftUI
import PuttXCore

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
            .onAppear { withAnimation(Club.ease(Club.arrive)?.delay(delay)) { shown = true } }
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

/// comes up into place as it fades in; at once under reduced motion
struct RiseIn: ViewModifier {
    @Environment(\.stage) private var st
    @Environment(\.accessibilityReduceMotion) private var still
    var by: CGFloat = 24
    var t = Club.arrive
    var delay = 0.0
    @State private var shown = false
    func body(content: Content) -> some View {
        content.opacity(shown || still ? 1 : 0).offset(y: shown || still ? 0 : st.s(by)).onAppear { withAnimation(Club.ease(t)?.delay(delay)) { shown = true } }
    }
}
/// a star or a tick stamped on: from .8 to full, no bounce
struct StampIn: ViewModifier {
    @Environment(\.accessibilityReduceMotion) private var still
    let on: Bool, delay: Double
    @State private var shown = false
    func body(content: Content) -> some View {
        let up = shown || still || !on
        content.opacity(up ? 1 : 0).scaleEffect(up ? 1 : 0.8).onAppear { withAnimation(Club.ease(Club.arrive)?.delay(delay)) { shown = true } }
    }
}

/// a little shake (short of coins); still under reduced motion
struct Shake: GeometryEffect {
    var n: Int
    var animatableData: CGFloat
    init(n: Int) { self.n = n; animatableData = CGFloat(n) }
    func effectValue(size: CGSize) -> ProjectionTransform {
        guard !UIAccessibility.isReduceMotionEnabled else { return ProjectionTransform(.identity) }
        return ProjectionTransform(CGAffineTransform(translationX: 8 * sin(animatableData * .pi * 6), y: 0))
    }
}
