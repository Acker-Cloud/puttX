// Touch you can feel, on Core Haptics: the strike (a crisp tap scaled by the power when clean, a dull
// double when off the toe or heel), a click for every tenth of backswing as it loads, a soft rumble
// under the rolling ball that follows its speed, a knock off a rail or a bumper, the rattle and thunk
// of the drop into the cup, and a tick on every toy button. Devices without a haptic engine fall back
// to the system's feedback generators. Quiet mode keeps all of it off.
import UIKit
import CoreHaptics
import PuttXCore

/// Core Haptics starts its engine synchronously (tens of ms from cold), so every call runs on one
/// serial queue of its own and the main thread, which draws the course, never waits on it.
@MainActor
enum Haptics {
    static var enabled = true { didSet { if !enabled { roll(0) } } }

    private static let supported = CHHapticEngine.capabilitiesForHardware().supportsHaptics
    nonisolated private static let q = DispatchQueue(label: "puttx.haptics", qos: .userInitiated)
    // touched only on q
    nonisolated(unsafe) private static let kept: KeptEngine<CHHapticEngine> = KeptEngine(make: made, start: { try $0.start() })
    nonisolated private static func made() throws -> CHHapticEngine {
        let e = try CHHapticEngine()
        // kept running while the app is up: a cold start mid-putt is the stall this queue exists for
        e.isAutoShutdownEnabled = false
        e.playsHapticsOnly = true
        // the system stops it when the app is left, the phone locks or a call comes. It starts again on the next touch, and
        // the rumble, which was playing on it, begins anew
        e.resetHandler = { [weak e] in over(e) }
        e.stoppedHandler = { [weak e] _ in over(e) }
        return e
    }
    nonisolated private static func over(_ e: CHHapticEngine?) {
        nonisolated(unsafe) let e = e
        q.async { if let e { kept.stopped(e); if rumbleOn === e { rumble = nil } } }
    }
    nonisolated(unsafe) private static var rumble: CHHapticAdvancedPatternPlayer?
    nonisolated(unsafe) private static weak var rumbleOn: CHHapticEngine?
    nonisolated(unsafe) private static var rumbling = false
    nonisolated(unsafe) private static var rumbleSent: (Float, Float) = (-1, -1)
    private static var loaded = 0

    // the fallback
    private static let light = UIImpactFeedbackGenerator(style: .light)
    private static let rigid = UIImpactFeedbackGenerator(style: .rigid)
    private static let soft = UIImpactFeedbackGenerator(style: .soft)
    private static let note = UINotificationFeedbackGenerator()

    /// start the engine ahead of the first touch (a hole calls this as it opens, and the app as it comes back)
    static func warm() { guard supported, enabled else { return }; q.async { _ = kept.ready(at: now) } }
    nonisolated private static var now: Double { ProcessInfo.processInfo.systemUptime }

    private static func play(_ events: [CHHapticEvent]) {
        q.async {
            guard let p = try? CHHapticPattern(events: events, parameters: []) else { return }
            kept.use(at: now) { try $0.makePlayer(with: p).start(atTime: CHHapticTimeImmediate) }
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
            case .glass: play([tap(0.72, 0.55), hum(0.28, 0.15, at: 0.004, for: 0.022)])
            case .key: play([tap(1, 0.38), hum(0.55, 0.08, at: 0.005, for: 0.05)])
            case .card: play([tap(0.7, 0.32), hum(0.2, 0.1, at: 0.004, for: 0.02)])
            case .toggle: play([tap(0.35, 0.8)])   // `select` is its other half
            }
        } else { (k == .key ? rigid : light).impactOccurred(intensity: k == .key ? 1 : 0.7) }
    }
    /// and comes back up against its stop: always the lighter of the two
    static func release(_ k: PressKind) {
        guard enabled, k != .toggle else { return }   // a switch's other half is `select`
        if supported { play([k == .key ? tap(0.45, 0.72) : tap(0.3, 0.85)]) } else { light.impactOccurred(intensity: k == .key ? 0.4 : 0.25) }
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
            kept.use(at: now) { (e: CHHapticEngine) in
                if rumble == nil || rumbleOn !== e {
                    rumble = nil; rumbling = false; rumbleSent = (-1, -1)
                    rumble = try e.makeAdvancedPlayer(with: CHHapticPattern(events: [hum(1, 0.15, for: 60)], parameters: [])); rumble?.loopEnabled = true; rumbleOn = e
                }
                if !rumbling { try rumble?.start(atTime: CHHapticTimeImmediate); rumbling = true }
                // only a change you could feel is sent, not one every frame
                let want = (Float(k), Float(rough ? 0.35 : 0.1))
                guard abs(want.0 - rumbleSent.0) > 0.01 || want.1 != rumbleSent.1 else { return }
                try rumble?.sendParameters([
                    CHHapticDynamicParameter(parameterID: .hapticIntensityControl, value: want.0, relativeTime: 0),
                    CHHapticDynamicParameter(parameterID: .hapticSharpnessControl, value: want.1, relativeTime: 0),
                ], atTime: CHHapticTimeImmediate)
                rumbleSent = want
            }
        }
    }
}
