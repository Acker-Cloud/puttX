/// An engine the system may stop at any time (the app left, the phone locked, a call, a reset). Asked for at every use, it
/// is running again or is made anew
public final class KeptEngine<Engine: AnyObject> {
    /// after it would not start, or was made anew and failed all the same, how long until that is tried again. A rolling ball
    /// asks at every frame, and a start takes longer than one
    static var rest: Double { 1 }
    private let make: () throws -> Engine, start: (Engine) throws -> Void
    private var engine: Engine?, running = false, refused = -Double.infinity, remade = -Double.infinity
    public init(make: @escaping () throws -> Engine, start: @escaping (Engine) throws -> Void) { self.make = make; self.start = start }

    /// the system says it stopped one
    public func stopped(_ e: Engine) { if e === engine { running = false } }
    /// the engine, running, or nil when it will not start now
    public func ready(at t: Double) -> Engine? {
        if running { return engine }
        guard t - refused >= Self.rest else { return nil }
        for e in [{ self.engine }, { try? self.make() }] {
            if let e = e(), (try? start(e)) != nil { engine = e; running = true; return e }
        }
        engine = nil; refused = t
        return nil
    }
    /// does `act` with the engine. One that fails has stopped without a word or is broken: then once more, with a new one
    @discardableResult public func use(at t: Double, _ act: (Engine) throws -> Void) -> Bool {
        guard let e = ready(at: t) else { return false }
        if (try? act(e)) != nil { return true }
        guard t - remade >= Self.rest else { return false }
        engine = nil; running = false; remade = t
        guard let e = ready(at: t) else { return false }
        return (try? act(e)) != nil
    }
}
