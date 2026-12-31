// Touch you can feel, on Core Haptics: the strike (a crisp tap scaled by the power when clean, a dull
// double when off the toe or heel), a click for every tenth of backswing as it loads, a soft rumble
// under the rolling ball that follows its speed, a knock off a rail or a bumper, the rattle and thunk
// of the drop into the cup, and a tick on every toy button. Devices without a haptic engine fall back
// to the system's feedback generators. Quiet mode keeps all of it off.
import UIKit
import CoreHaptics

/// Core Haptics starts its engine synchronously (tens of ms from cold), so every call runs on one
/// serial queue of its own and the main thread, which draws the course, never waits on it.
@MainActor
enum Haptics {
    static var enabled = true { didSet { if !enabled { roll(0) } } }

    private static let supported = CHHapticEngine.capabilitiesForHardware().supportsHaptics
    private static let q = DispatchQueue(label: "puttx.haptics", qos: .userInitiated)
    // touched only on q
    nonisolated(unsafe) private static var engine: CHHapticEngine?
    nonisolated(unsafe) private static var rumble: CHHapticAdvancedPatternPlayer?
    nonisolated(unsafe) private static var rumbling = false
    nonisolated(unsafe) private static var rumbleSent: (Float, Float) = (-1, -1)
    private static var loaded = 0

    // the fallback
    private static let light = UIImpactFeedbackGenerator(style: .light)
    private static let rigid = UIImpactFeedbackGenerator(style: .rigid)
    private static let soft = UIImpactFeedbackGenerator(style: .soft)
    private static let note = UINotificationFeedbackGenerator()

    /// start the engine ahead of the first touch (a hole calls this as it opens)
    static func warm() { guard supported, enabled else { return }; q.async { _ = ready() } }

    /// on q
    nonisolated private static func ready() -> CHHapticEngine? {
        if let e = engine { return e }
        guard let e = try? CHHapticEngine() else { return nil }
        // kept running while the app is up: a cold start mid-putt is the stall this queue exists for
        e.isAutoShutdownEnabled = false
        e.playsHapticsOnly = true
        // after an interruption or a reset the engine starts again on the next touch
        e.resetHandler = { q.async { try? engine?.start(); rumble = nil; rumbling = false; rumbleSent = (-1, -1) } }
        e.stoppedHandler = { _ in q.async { rumble = nil; rumbling = false; rumbleSent = (-1, -1) } }
        try? e.start()
        engine = e
        return e
    }
    private static func play(_ events: [CHHapticEvent]) {
        q.async {
            guard let e = ready(), let p = try? CHHapticPattern(events: events, parameters: []), let pl = try? e.makePlayer(with: p) else { return }
            try? pl.start(atTime: CHHapticTimeImmediate)
        }
    }
    nonisolated private static func tap(_ intensity: Double, _ sharpness: Double, at t: Double = 0) -> CHHapticEvent {
        CHHapticEvent(eventType: .hapticTransient, parameters: [
            CHHapticEventParameter(parameterID: .hapticIntensity, value: Float(max(0, min(1, intensity)))),
            CHHapticEventParameter(parameterID: .hapticSharpness, value: Float(max(0, min(1, sharpness)))),
        ], relativeTime: t)
    }
    nonisolated private static func hum(_ intensity: Double, _ sharpness: Double, at t: Double = 0, for d: Double) -> CHHapticEvent {
        CHHapticEvent(eventType: .hapticContinuous, parameters: [
            CHHapticEventParameter(parameterID: .hapticIntensity, value: Float(intensity)),
            CHHapticEventParameter(parameterID: .hapticSharpness, value: Float(sharpness)),
        ], relativeTime: t, duration: d)
    }

    /// the putter meets the ball
    static func strike(_ power: Double, clean: Bool) {
        guard enabled else { return }
        loaded = 0
        if supported {
            play(clean ? [tap(0.45 + 0.55 * power, 0.85)] : [tap(0.8, 0.25), tap(0.5, 0.15, at: 0.06)])
        } else if clean { rigid.impactOccurred(intensity: CGFloat(0.4 + 0.6 * power)) }
        else { soft.impactOccurred(intensity: 0.8); DispatchQueue.main.asyncAfter(deadline: .now() + 0.06) { soft.impactOccurred(intensity: 0.5) } }
    }
    /// the backswing loading: a light click at every tenth of power
    static func windup(_ power: Double) {
        guard enabled else { return }
        let step = Int(max(0, min(1, power)) * 10)
        if step == 0 { loaded = 0; return }
        guard step > loaded else { return }
        loaded = step
        if supported { play([tap(0.12 + 0.03 * Double(step), 0.6)]) } else { light.impactOccurred(intensity: 0.25) }
    }
    /// off a rail, a post, a bumper or a mover
    static func knock(_ v: Double) {
        guard enabled else { return }
        if supported { play([tap(0.25 + v * 0.25, 0.7)]) } else { light.impactOccurred(intensity: CGFloat(min(1, 0.25 + v * 0.25))) }
    }
    /// the drop: a quick rattle round the liner and the thunk on the bottom
    static func cup() {
        guard enabled else { return }
        roll(0)
        if supported { play([tap(0.5, 0.9), tap(0.35, 0.9, at: 0.07), tap(0.22, 0.9, at: 0.12), hum(0.9, 0.1, at: 0.2, for: 0.09), tap(1, 0.2, at: 0.2)]) }
        else { note.notificationOccurred(.success) }
    }
    /// a score hits the ground
    static func thud(_ v: Double) {
        guard enabled else { return }
        if supported { play([tap(0.55 + 0.45 * v, 0.15), hum(0.3 + 0.5 * v, 0.1, at: 0.01, for: 0.1 + 0.12 * v)] + (v > 0.6 ? [tap(0.4, 0.3, at: 0.2)] : [])) } else { rigid.impactOccurred(intensity: CGFloat(0.5 + 0.5 * v)) }
    }
    /// a choice changed (an options segment, a shop card): firmer than a press
    static func select() {
        guard enabled else { return }
        if supported { play([tap(0.65, 0.6)]) } else { rigid.impactOccurred(intensity: 0.6) }
    }
    /// a star won
    static func star() {
        guard enabled else { return }
        if supported { play([tap(0.5, 0.7), tap(0.75, 0.8, at: 0.09)]) } else { note.notificationOccurred(.success) }
    }
    /// a button pressed
    static func tap() {
        guard enabled else { return }
        if supported { play([tap(0.45, 0.5)]) } else { light.impactOccurred(intensity: 0.5) }
    }
    /// a control goes down, by what it is made of
    static func press(_ k: PressKind) {
        guard enabled else { return }
        if supported {
            switch k {
            case .glass: play([tap(0.5, 0.75)])
            case .key: play([tap(0.95, 0.42), hum(0.35, 0.1, at: 0.005, for: 0.035)])
            case .card: play([tap(0.6, 0.35)])
            case .toggle: play([tap(0.35, 0.8)])   // `select` is its other half
            }
        } else { (k == .key ? rigid : light).impactOccurred(intensity: k == .key ? 0.9 : 0.55) }
    }
    /// the gold key comes back up
    static func release() {
        guard enabled else { return }
        if supported { play([tap(0.3, 0.7)]) } else { light.impactOccurred(intensity: 0.3) }
    }
    /// it will not go
    static func locked() {
        guard enabled else { return }
        if supported { play([tap(0.7, 0.1), tap(0.45, 0.05, at: 0.08)]) } else { soft.impactOccurred(intensity: 0.8) }
    }
    /// the ball rolling: a low rumble that follows its speed (0 stops it); rougher on sand and mud
    static func roll(_ speed: Double, rough: Bool = false) {
        guard supported else { return }
        let k = enabled ? min(0.32, speed * (rough ? 0.16 : 0.1)) : 0
        q.async {
            if k < 0.02 {
                if rumbling { try? rumble?.stop(atTime: CHHapticTimeImmediate); rumbling = false; rumbleSent = (-1, -1) }
                return
            }
            guard let e = ready() else { return }
            if rumble == nil, let p = try? CHHapticPattern(events: [hum(1, 0.15, for: 60)], parameters: []) { rumble = try? e.makeAdvancedPlayer(with: p); rumble?.loopEnabled = true }
            if !rumbling { try? rumble?.start(atTime: CHHapticTimeImmediate); rumbling = true }
            // only a change you could feel is sent, not one every frame
            let want = (Float(k), Float(rough ? 0.35 : 0.1))
            guard abs(want.0 - rumbleSent.0) > 0.01 || want.1 != rumbleSent.1 else { return }
            rumbleSent = want
            try? rumble?.sendParameters([
                CHHapticDynamicParameter(parameterID: .hapticIntensityControl, value: want.0, relativeTime: 0),
                CHHapticDynamicParameter(parameterID: .hapticSharpnessControl, value: want.1, relativeTime: 0),
            ], atTime: CHHapticTimeImmediate)
        }
    }
}
