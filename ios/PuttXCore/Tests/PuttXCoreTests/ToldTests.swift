import Testing
import Observation
@testable import PuttXCore

/// whoever is told of a change must be able to read it at once: SwiftUI sometimes draws right then, and never looks again
@MainActor struct ToldTests {
    private final class Seen: @unchecked Sendable { var values: [Int] = [] }

    @Test func aChangeCanBeReadByWhoeverIsToldOfIt() {
        let told = Told(1), seen = Seen()
        withObservationTracking { _ = told.value } onChange: { MainActor.assumeIsolated { seen.values.append(told.value) } }
        told.value = 2
        #expect(seen.values == [2])
        #expect(told.value == 2)
    }
}
