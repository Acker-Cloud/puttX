// A value that is written before anyone is told of it. An @Observable property tells first and writes after, and SwiftUI,
// if some other change is waiting, draws in between: it reads the old value, takes itself to be up to date, and stays
// there. One change of screen in three was lost that way when something else changed in the same instant.
import Observation

@MainActor @Observable
public final class Told<Value> {
    @ObservationIgnored private var now: Value
    private var turn = 0
    public init(_ value: Value) { now = value }
    public var value: Value {
        get { _ = turn; return now }
        set { now = newValue; turn += 1 }
    }
}
