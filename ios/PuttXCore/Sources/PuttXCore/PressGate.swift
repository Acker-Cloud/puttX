/// one press, one act. A control asks before it acts: a second touch within `gap` of the last act is the same touch
public struct PressGate: Sendable {
    /// how long a control stays down at the least, so that a quick tap is seen
    public static let seen = 0.09
    private var last = -Double.infinity
    public init() {}
    public mutating func fire(at t: Double, gap: Double) -> Bool {
        if t >= last && t - last <= gap { return false }
        last = t
        return true
    }
    /// how much longer it stays down when the finger leaves at `up`
    public static func hold(down: Double, up: Double) -> Double { min(seen, max(0, seen - (up - down))) }
}
