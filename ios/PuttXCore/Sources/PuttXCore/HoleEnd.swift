// How a hole ends, from the ball dropping to the result: the time the cup stays in view, a worn celebration
// playing out in it, the ace replay, a tap that skips it, and leaving in the middle. Whatever happens in
// whatever order, the result is given out once (every call that says to bank it says so only then).
import Foundation

public struct HoleEnd: Sendable {
    public enum Stage: Sendable { case open, sinking, replay, done }
    public enum Next: Sendable { case wait, replay, bank }
    public private(set) var stage = Stage.open
    /// a worn hole in one is playing
    public private(set) var ace = false
    /// a course's last hole has swallowed the ball
    public private(set) var swallowed = false
    private var t = 0.0, hold = 0.0, worn = false, wantReplay = false
    public init() {}

    /// the ball goes in, with the celebrations worn for it (`ace` only on a hole in one)
    public mutating func drop(ace fx: GoldFX? = nil, sink: GoldFX? = nil, replay: Bool = false) {
        guard stage == .open else { return }
        stage = .sinking; ace = fx != nil; hold = fx?.hold ?? 0; worn = fx != nil || sink != nil; wantReplay = replay
    }
    public mutating func swallow() { swallowed = true }
    /// a plain drop is over as soon as a last hole has swallowed the ball, a worn one in its own time
    public mutating func step(_ dt: Double) -> Next {
        guard stage == .sinking else { return .wait }
        t += dt
        guard t > 1.45 + hold || (swallowed && !worn) else { return .wait }
        ace = false; swallowed = false
        if wantReplay { stage = .replay; return .replay }
        stage = .done
        return .bank
    }
    /// a tap goes straight to the done card only while a worn hole in one plays, with no replay
    public var canSkip: Bool { stage == .sinking && ace }
    public mutating func skip() -> Bool { canSkip && finish() }
    /// the replay ended, or was tapped away
    public mutating func replayed() -> Bool { stage == .replay && finish() }
    /// the player leaves, or the app does: the result stands as it is
    public mutating func leave() -> Bool { finish() }
    private mutating func finish() -> Bool {
        guard stage != .done else { return false }
        stage = .done; ace = false
        return true
    }
}
