import Testing
@testable import PuttXCore

/// A haptic engine as the system treats it: it plays only while it runs, and it can be stopped, or broken for good, at any time
private final class Motor {
    var running = false, broken = false, starts = 0
    func start() throws { starts += 1; if broken { throw Stopped() }; running = true }
    func play() throws { if broken || !running { throw Stopped() } }
}
private struct Stopped: Error {}
private final class Bench {
    var made: [Motor] = [], away = false
    lazy var kept = KeptEngine<Motor>(make: { [unowned self] in let m = Motor(); m.broken = away; made.append(m); return m }, start: { try $0.start() })
    func tap(_ t: Double) -> Bool { kept.use(at: t) { try $0.play() } }
}

@Suite struct KeptEngines {
    @Test func oneEngineServesEveryTap() {
        let b = Bench()
        for i in 0..<50 { #expect(b.tap(Double(i) * 0.1)) }
        #expect(b.made.count == 1 && b.made[0].starts == 1)
    }
    /// the app was left and come back to: the very next tap is felt
    @Test func aStoppedEngineRunsAgainAtTheNextTap() {
        let b = Bench()
        #expect(b.tap(0))
        for i in 1...3 {
            b.made[0].running = false; b.kept.stopped(b.made[0])
            #expect(b.tap(Double(i) * 0.2), "stop \(i)")
        }
        #expect(b.made.count == 1)
    }
    /// stopped without a word: the tap finds out, and is felt all the same
    @Test func anUntoldStopIsFoundByTheTap() {
        let b = Bench()
        #expect(b.tap(0))
        b.made[0].running = false
        #expect(b.tap(5))
        #expect(b.tap(5.1))
    }
    @Test func aBrokenEngineIsMadeAnew() {
        let b = Bench()
        #expect(b.tap(0))
        b.made[0].broken = true; b.kept.stopped(b.made[0])
        #expect(b.tap(5))
        #expect(b.made.count == 2)
    }
    /// while the app is away nothing starts: a ball that rolls asks sixty times a second, and that must not pile up
    @Test func anEngineThatWillNotStartIsLeftAloneForASecond() {
        let b = Bench()
        b.away = true
        for i in 0..<60 { #expect(!b.tap(Double(i) / 60)) }
        #expect(b.made.count <= 2)
        b.away = false
        #expect(b.tap(1.1))
    }
    /// what is asked for fails though the engine is well: it is not made anew at every frame
    @Test func aUseThatAlwaysFailsDoesNotWearOutTheEngine() {
        let b = Bench()
        #expect(b.tap(0))
        for i in 0..<60 { b.kept.use(at: 5 + Double(i) / 60) { _ in throw Stopped() } }
        #expect(b.made.count <= 3)
        #expect(b.tap(6.2))
    }
    /// an old engine's last word says nothing of the new one
    @Test func onlyTheEngineInUseCanBeStopped() {
        let b = Bench()
        #expect(b.tap(0))
        b.made[0].broken = true; b.kept.stopped(b.made[0])
        #expect(b.tap(5))
        b.kept.stopped(b.made[0])
        #expect(b.tap(5.1))
        #expect(b.made[1].starts == 1)
    }
}
