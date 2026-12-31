import Testing
@testable import PuttXCore

/// one press, one act: whatever a thumb does to a button
struct PressTests {
    /// which of these touches act, `gap` apart at the least
    private func acts(_ at: [Double], gap: Double = 0.4) -> [Bool] { var g = PressGate(); return at.map { g.fire(at: $0, gap: gap) } }
    @Test func aSecondTouchTooSoonDoesNothing() { #expect(acts([10, 10.1, 10.39, 10.41]) == [true, false, false, true]) }
    @Test func aRefusedTouchDoesNotHoldTheNextOneBack() { #expect(acts([0, 0.3, 0.5]) == [true, false, true]) }
    @Test func aClockSetBackDoesNotJamIt() { #expect(acts([1000, 5]) == [true, true]) }
    @Test func aQuickTapIsStillSeen() {
        #expect(PressGate.hold(down: 1, up: 1.01) > 0.07)
        #expect(PressGate.hold(down: 1, up: 1.2) == 0)
        #expect(PressGate.hold(down: 1, up: 0.5) <= PressGate.seen)
    }
}
