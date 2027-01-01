// A hole in play: the round, the hole clock, and the ball, stepped at the sim's fixed 240 Hz from a
// display link (120 Hz on ProMotion). It runs PuttRun, the exact code the parity tests hold to JS, so a
// putt here ends exactly where the solver says it does. Movers keep turning while the player aims; one
// that shoves a resting ball starts a drift (no stroke), as on the web.
import SwiftUI
import QuartzCore
import PuttXCore

@MainActor @Observable
final class HolePlay {
    /// aim, then the putt (roll, or drift when a mover shoves a resting ball); a holed ball sinks (a
    /// ball at the stroke cap is rolled in first), then the hole is done
    enum Phase: Equatable { case aim, roll, drift, auto, sinking, replay, done }

    let hole: Hole
    let look: CourseLook
    private(set) var round: Round
    private(set) var phase: Phase = .aim
    /// the hole clock: where the movers are
    private(set) var time = 0.0
    /// the ball now (bottom of the ball at y); nil while it is inside a tube
    private(set) var ball: Ball
    private(set) var lastOutcome: PuttOutcome?
    /// where the putter points, in degrees (0 = +z); the course drag and the aim buttons turn it
    var aim: Double
    /// the last stroke, for the pad's trace and the shot readout
    private(set) var lastStroke: Stroke?
    /// every putt as logged (angle, power, hole time), rounded as the web rounds them: replays, ghosts
    /// and shared shots roll from exactly this
    private(set) var log: [[Double]] = []
    /// the finished hole's record, once it is banked
    var record: HoleRecord?
    /// the swing pad's live gesture: how far back the finger has pulled (stage px) and how far to the
    /// side of the touch (stage px), for the putter and the power ring; nil when nobody is swinging
    var swing: (back: Double, side: Double)?
    /// the whole hole from above instead of the aim view
    var overview = false
    /// what the coach is showing on the course (Coach.swift): the putter drawn back, the course turned, a ghost ball, where a
    /// pull would stop, the slope arrows. Only drawn; the round knows nothing of it
    struct Demo { var back: Double?, lean = 0.0, ball: Ball?, mark: (at: Vec2, holed: Bool)?, reading = false }
    @ObservationIgnored var demo = Demo()
    @ObservationIgnored var onTick: ((Double) -> Void)?
    /// where the putter is seen to point
    var facing: Double { aim + demo.lean }
    /// when the putter met the ball (the follow-through), in display time
    private(set) var struckAt: CFTimeInterval?
    /// the putter's pose at contact, for the follow-through
    @ObservationIgnored var contactPose: (x: Double, y: Double, z: Double, aim: Double, speed: Double)?
    /// the 3D view says where to point at a cup out of the picture (CupMark); nil while it is in it
    var cupMark: (x: CGFloat, turn: Double)?
    /// and where on the screen the flag stands while aiming, its top and its foot, so that what lies over it steps aside
    var flagAt: (top: CGPoint, foot: CGPoint)?

    // MARK: the extras (src/game.js 6c)
    /// the hole of the day: its date (no mulligans on it)
    var daily: String?
    /// a border or post touched by a putt this hole (the clean goal)
    private(set) var touched = false
    /// the ghost: your best run of this hole, stroke for stroke. When you strike putt k it strikes its
    /// putt k from where its own ball lies, on the same physics (src/game.js 6b)
    struct Ghost { var log: [[Double]]; var k = 0; var ball: Ball; var live = false; var t = 0.0; var done = false; var from: Vec2?; var auto = false; var wait = 0.0 }
    private(set) var ghost: Ghost?
    func setGhost(_ log: [[Double]]?) {
        guard let log, !log.isEmpty, log.allSatisfy({ $0.count == 3 && $0.allSatisfy(\.isFinite) }) else { ghost = nil; return }
        ghost = Ghost(log: log, ball: Ball(hole, hole.tee.x, hole.tee.z))
    }
    private func ghostPutt(_ k: Int) {
        guard var g = ghost, k < g.log.count, !g.done else { return }
        let e = g.log[k]
        g.from = Vec2(g.ball.x, g.ball.z)
        var b = Ball(hole, g.ball.x, g.ball.z, keys: g.ball.keys); b.launch(e[0], e[1])
        g.ball = b; g.t = e[2]; g.live = true; g.k = k + 1
        ghost = g
    }
    private func stepGhost() {
        // the guide plays its whole line by itself, with a breath between putts
        if var g = ghost, g.auto, !g.live, !g.done, g.k < g.log.count {
            g.wait -= Sim.SIM_DT; ghost = g
            if g.wait <= 0 { ghostPutt(g.k) }
            return
        }
        guard var g = ghost, g.live else { return }
        let end = hole.step(&g.ball, g.t); g.t += Sim.SIM_DT; g.ball.hits.removeAll(keepingCapacity: true)
        if let end {
            g.live = false; g.wait = 0.6
            if end == .sunk { g.done = true }
            if end == .oob { let f = g.from ?? Vec2(g.ball.x, g.ball.z); g.ball = Ball(hole, f.x, f.z, keys: g.ball.keys) }
            else if end == .stop { let r = hole.variant(g.ball.keys).restSpot(g.ball.x, g.ball.z); g.ball = Ball(hole, r.x, r.z, keys: g.ball.keys) }
        }
        ghost = g
    }
    /// whether the ghost shows: after its first putt, out of tubes, until it has dropped
    var ghostVisible: Bool { guard let g = ghost else { return false }; return g.k > 0 && g.ball.tube == nil && !(g.done && !g.live) && phase != .replay }

    /// the last putt, to take back with a mulligan token
    private struct Undo { let round: Round; let aim: Double; let touched: Bool; let logCount: Int; let ghost: Ghost? }
    @ObservationIgnored private var undo: Undo?
    private(set) var canTakeBack = false
    /// the hole's gold lost ball: where it lies (nil: none, or not looked for yet) and whether it is found
    private(set) var lostSpot: Vec2?
    private(set) var lostSearched = false
    var lostGot = false
    /// the lost ball was just picked up (the HUD's pop)
    private(set) var lostPop = false
    @ObservationIgnored var onLost: (() -> Void)?
    /// a launch pad just threw the ball: where (the pad springs)
    @ObservationIgnored var kicked: (x: Double, z: Double)?
    /// what the effects layer should show (PlayFX drains it each frame)
    enum Fx { case squash, puff(kind: String, at: SIMD3<Double>, n: Int), shake(Double), sinkRing, burst(at: SIMD3<Double>, n: Int) }
    @ObservationIgnored var fx: [Fx] = [] { didSet { if fx.count > 64 { fx.removeFirst(fx.count - 64) } } }
    // MARK: the gold looks (GoldPlay draws them): only what shows, and how long the cup is held in view
    /// what is worn on this hole
    var worn = GoldWorn()
    /// `-held`: where to stop for a screenshot
    @ObservationIgnored var heldAt: Double?
    enum GoldEvent { case show(GoldFX), clear }
    @ObservationIgnored var goldEvents: [GoldEvent] = []
    /// how long the cup stays in view, and that the result is banked once
    @ObservationIgnored private var end = HoleEnd()
    /// a worn hole in one is playing
    private(set) var goldAce = false
    /// a tap while the ball drops: straight to the result, with all of it there at once
    var canSkipDrop: Bool { phase == .sinking }
    func skipDrop() {
        if end.skip() { goldEvents.append(.clear); rush = true; bank() }
    }
    /// nothing but the drop itself to see before the result: no worn celebration, no replay of an ace
    var plainDrop: Bool { worn.sink == nil && !goldAce && !(round.score == 1 && !reduceMotion && log.count == 1 && !party) }
    /// seconds since the result began to show (HoleDirector), for the glass to keep time with it
    @ObservationIgnored var resultAge = 0.0
    /// how it went, once it is in
    var finish: Finish { Finish(score: strokes, par: hole.par) }
    /// the strokes it took
    var strokes: Int { round.score ?? Scoring.cap(hole) }
    /// the player does not want to wait: whatever the result still has to show is there at once
    private(set) var rush = false
    func hurryUp() { if phase == .done { rush = true } }
    /// the hole is over and the result goes out
    private func bank() {
        sink = nil; replay = nil; goldAce = false
        phase = .done
        // what plays behind the result: the putt that went in
        if case .sunk? = lastOutcome, !reduceMotion, !swallowed, !party, !drifted { again = lastPutt() }
        onFinish?(strokes)
    }
    /// a mover knocked it in, so there is no putt to show again
    @ObservationIgnored private var drifted = false
    private func lastPutt() -> PuttReplay? { log.last.flatMap { PuttReplay(hole, from: from, angle: $0[0], power: $0[1], t0: $0[2], begin: time, keys: struckWith) } }
    /// the switches that were pressed when the last putt was struck
    @ObservationIgnored private var struckWith = 0
    /// the putter is still moving on after a hit
    var followingThrough: Bool { struckAt.map { CACurrentMediaTime() - $0 < 0.7 } ?? false }
    /// the last hole has swallowed the ball while the celebration goes on
    private(set) var swallowed = false
    /// the ace replay: the same putt again from a low angle beside its line, at 70% speed; a tap skips
    struct Replay { var ball: Ball; var t: Double; var acc = 0.0; var done = false; var end = 0.0; let side: Double }
    private(set) var replay: Replay?
    private func startReplay() {
        guard let e = log.first else { return }
        var b = Ball(hole, hole.tee.x, hole.tee.z); b.launch(e[0], e[1])
        replay = Replay(ball: b, t: e[2], side: Bool.random() ? 1 : -1)
        ball = b; hitsHeard = 0; swallowed = false
        phase = .replay
    }
    private func stepReplay(_ dt: Double) {
        guard var r = replay else { return }
        r.acc += dt * 0.7
        while r.acc >= Sim.SIM_DT && !r.done {
            r.acc -= Sim.SIM_DT
            if hole.step(&r.ball, r.t) != nil { r.done = true }
            r.t += Sim.SIM_DT
        }
        hear(r.ball.hits)
        if r.done {
            r.end += dt
            let k = min(1, r.end / 0.22), dx = r.ball.x - hole.cup.x, dz = r.ball.z - hole.cup.z, d = max(1e-9, hypot(dx, dz)), rr = Sim.CUP_R - Sim.BALL_R - 0.006
            let rx = hole.cup.x - dx / d * rr * 0.6, rz = hole.cup.z - dz / d * rr * 0.6
            r.ball.x += (rx - r.ball.x) * k; r.ball.z += (rz - r.ball.z) * k
            r.ball.y = hole.groundH(hole.cup.x, hole.cup.z) - (Sim.CUP_SINK - 0.004) * k * k
        }
        replay = r; ball = r.ball
        if r.done && r.end > 0.9 { endReplay() }
    }
    /// any tap ends the replay
    func endReplay() {
        if end.replayed() { bank() }
    }
    /// the putt that went in, again and again behind the result, once the camera is there to see it
    @ObservationIgnored private(set) var again: PuttReplay?
    @ObservationIgnored private var againT = 0.0
    /// it waits for the camera, and for all there is to see in front of it
    @ObservationIgnored var showAgain = false
    /// the ball is on its way in the replay behind the result
    @ObservationIgnored private(set) var againRolls = false
    /// or inside a tube
    @ObservationIgnored private(set) var againHidden = false
    private func stepAgain(_ dt: Double) {
        guard let again, showAgain else { time += dt; return }
        // its own first moment is now: the movers have gone on since the ball dropped
        if againT == 0 { self.again = lastPutt() }
        let r = self.again ?? again, n = r.at(againT); againT += dt
        if !n.back, let p = r.pad(time, n.time) { kicked = p }
        var b = Ball(hole, n.ball.x, n.ball.z, keys: n.keys)
        b.y = n.ball.y; b.vx = n.v.x; b.vz = n.v.y; b.wx = n.v.y / Sim.BALL_R; b.wz = -n.v.x / Sim.BALL_R
        if n.down > 0 {
            let dx = b.x - hole.cup.x, dz = b.z - hole.cup.z, d = max(1e-9, hypot(dx, dz)), lim = min(d, Sim.CUP_R - Sim.BALL_R - 0.006), k = n.down
            b.x = hole.cup.x + dx / d * (d + (lim - d) * k); b.z = hole.cup.z + dz / d * (d + (lim - d) * k)
            b.y = hole.groundH(hole.cup.x, hole.cup.z) - (Sim.CUP_SINK - 0.004) * k * k
        }
        againRolls = n.v != .zero && !n.hidden; againHidden = n.hidden
        ball = b; time = n.time
    }
    /// the goals met at the finish (bits), and which were new
    var goals: (all: Int, fresh: Int)?
    /// neon night: the hole after dark, with its beat (sound on only)
    var night = false
    var beatOn = false
    @ObservationIgnored private var beatClock = 0.0
    @ObservationIgnored private var beatAt = 0.0
    @ObservationIgnored private var beatN = 0
    private func stepBeat(_ dt: Double) {
        guard night && beatOn else { beatAt = 0; return }
        beatClock += dt
        let step = 60 / SFX.bpm
        if beatAt == 0 || beatAt < beatClock - 0.5 { beatAt = beatClock + 0.05 }
        while beatAt < beatClock + 0.2 { SFX.beat(beatN, in: beatAt - beatClock); beatAt += step; beatN += 1 }
    }
    /// practice: nothing counts, mulligans are free, and the guide can show the proven line
    var practice = false
    var canGuide: Bool { practice && !party && phase == .aim && intro == nil && !hole.data.sol.isEmpty }
    /// show me: a green ghost plays the hole's proven line (its par, by the solver) from the tee
    func showGuide() {
        guard canGuide else { return }
        ghost = Ghost(log: hole.data.sol.map { [$0[0], $0[1], $0.count > 2 ? $0[2] : 0] }, ball: Ball(hole, hole.tee.x, hole.tee.z), auto: true)
        ghostPutt(0)
        SFX.tubeOut()
    }
    /// the putt tracer: the last putt's whole line, painted on the green until the next (x, y, z, speed;
    /// nil where a tube broke it). `traced` counts each finished line, for the view to redraw
    @ObservationIgnored private(set) var trace: [SIMD4<Double>?] = []
    private(set) var traced = 0
    private(set) var traceShown = false
    private func recordTrace() {
        let b = ball
        if b.tube != nil { if let l = trace.last, l != nil { trace.append(nil) }; return }
        let p = SIMD4(b.x, b.y, b.z, hypot(b.vx, b.vz))
        if let l = trace.last { if let l, hypot(b.x - l.x, b.z - l.z) <= 0.025 { return } }
        trace.append(p)
    }
    /// the slope read: arrows over the green pointing downhill
    var reading = false
    /// pass and play: no mulligans; the ball wears the player's colour
    var party = false
    var ballTint: String?
    /// the equipped putter and ball
    var gear = (putter: "p1", ball: "b1")
    /// the bird this finish earned (birdie, eagle, alb), for the done card's badge
    var bird: String?
    /// coins the finish paid (finish, under par, ace, first clear, goals, the daily hole)
    var coinsWon = 0
    /// all three goals met for the first time paid a mulligan
    var tokenWon = false

    @ObservationIgnored private var run: PuttRun?
    @ObservationIgnored private var from = Vec2(0, 0)
    @ObservationIgnored private var pacer = Pacer()
    @ObservationIgnored private var link: DisplayLink?
    /// the 3D view steps the hole from its own frame update, so the ball moves once per drawn frame
    @ObservationIgnored private var renderDriven = false
    @ObservationIgnored private var running = false
    /// the ball one sim step ago, to draw between steps
    @ObservationIgnored private var prevBall: Ball?
    @ObservationIgnored var onFinish: ((Int) -> Void)?
    /// what the borders are made of (steel rails ring, timber tocks, stone clacks)
    @ObservationIgnored var wallKind = "wood"
    /// the last hole of a course rings the clubhouse bell
    @ObservationIgnored var lastOfCourse = false
    /// the hole that comes after this one, if any, and where the way out leads: the course's map, or the main menu when the hole
    /// was not begun from a map (AppModel)
    @ObservationIgnored var then: String?
    @ObservationIgnored var out = Route.title
    /// game feel (pacing only; the putt's start time is fixed, so results are the same to the bit):
    /// the hit-stop at contact (the slow motion near the cup and the hurry are the Pacer's)
    @ObservationIgnored private var hold = 0.0
    @ObservationIgnored private var hitsHeard = 0
    @ObservationIgnored private var lastHitSound: [HitKind: Double] = [:]
    @ObservationIgnored private var ambientNext = 1.0
    @ObservationIgnored var reduceMotion = false
    /// the drop into the cup (src/game.js startSink and stepSink): a few centimetres of its own physics,
    /// relative to the cup, after the result is already settled
    private struct Sink { var x, z, y, vx, vz, vy: Double; var walls = 0; var floor = false; var below: Bool; var swallowT = 0.0; var gone = false }
    @ObservationIgnored private var sink: Sink?
    @ObservationIgnored private var autoFrom: Vec2?
    @ObservationIgnored private var autoT = 0.0

    init(hole: Hole, look: CourseLook) {
        self.hole = hole; self.look = look
        round = Round(hole)
        ball = Ball(hole, hole.tee.x, hole.tee.z)
        aim = hole.data.aim0 ?? atan2(hole.cup.x - hole.tee.x, hole.cup.z - hole.tee.z) * 180 / .pi
    }

    /// the next player in a party walks straight up to the tee: no flight
    @ObservationIgnored var skipIntroFlight = false
    /// the camera comes in from the flag to the tee: seconds into its flight, or nil
    @ObservationIgnored private(set) var intro: Double?
    /// how long that takes: from home the hole is known already
    @ObservationIgnored private(set) var introLength = 1.75
    @ObservationIgnored var fromHome = false { didSet { introLength = fromHome ? 1.15 : 1.75; if fromHome { banner = false } } }
    /// the controls wait while it does, all but the last of it
    private(set) var arriving = true
    /// the row of glass that introduces the hole (its number, its par, its layout) shows meanwhile
    private(set) var banner = true
    func skipIntro() { intro = nil; settle() }
    private func settle() {
        guard arriving || banner else { return }
        withAnimation(reduceMotion ? nil : .spring(duration: 0.42, bounce: 0.16)) { arriving = false; banner = false }
    }
    /// the hole's clock goes on from home's, so nothing that moves jumps as the camera leaves the flag
    func carryOn(from t: Double) {
        guard log.isEmpty, phase == .aim, !autoSol else { return }
        time = (t / Sim.SIM_DT).rounded(.down) * Sim.SIM_DT
    }
    /// `-route done:1-1`, for the finish's screenshot: the solver's putts, each when the ball is the player's
    /// no intro: the solver's putts are timed from the hole's first moment, movers and all
    @ObservationIgnored var autoSol = false { didSet { if autoSol { skipIntroFlight = true } } }

    func start() {
        // both engines up before the first putt, off the main thread, so the strike never waits on them
        Synth.shared.wake(); Haptics.warm()
        // the lost ball: where some putt from the tee really stops (about 40 ms of sim), off the main thread
        if !lostGot && !lostSearched {
            let h = hole
            Task.detached(priority: .utility) {
                let spot = LostBall.spot(h)
                await MainActor.run { [weak self] in self?.lostSpot = spot; self?.lostSearched = true }
            }
        }
        if !reduceMotion && !skipIntroFlight && intro == nil && round.strokes == 0 { intro = 0 }
        if intro == nil { arriving = false }
        if skipIntroFlight || round.strokes > 0 { banner = false }
        else if reduceMotion && banner { DispatchQueue.main.asyncAfter(deadline: .now() + 1.6) { [weak self] in self?.banner = false } }
        running = true
        guard link == nil, !renderDriven else { return }
        link = DisplayLink { [weak self] dt in self?.tick(dt) }
    }
    func stop() { running = false; link?.invalidate(); link = nil; Haptics.roll(0) }

    /// the 3D view takes over the clock: one tick per rendered frame, in step with what is drawn
    func driveFromRenderer() { renderDriven = true; link?.invalidate(); link = nil }
    func renderTick(_ dt: Double) { if running && renderDriven { tick(dt) } }
    /// where to draw the ball: between the last two sim steps by the time left over, so the 240 Hz sim
    /// reads smooth whatever the frame rate (the sim itself is untouched)
    var drawBall: SIMD3<Double> {
        if let q = hole.variant(ball.keys).loopSpot(ball) { return SIMD3(q.x, q.y, q.z) }
        let now = SIMD3(ball.x, ball.y, ball.z)
        guard let p = prevBall, phase == .roll || phase == .drift, ball.tube == nil, p.tube == nil else { return now }
        let was = SIMD3(p.x, p.y, p.z)
        guard hypot(hypot(now.x - was.x, now.y - was.y), now.z - was.z) < 0.1 else { return now }   // a jump (a tube, a reset): no smear
        return was + (now - was) * min(1, pacer.left / Sim.SIM_DT)
    }

    /// the hole clock to draw the movers at: the same moment the ball is drawn at (between the last two
    /// steps while it rolls, the leftover time ahead of the last step while it waits). Posed at `time`
    /// itself the movers jump 3, 4 or 5 steps a frame as frames and steps fall out of line, and drift
    /// from the smoothed ball they hit
    var drawTime: Double {
        let k = min(pacer.left, Sim.SIM_DT)
        if phase == .roll || phase == .drift { return prevBall == nil ? time : time - Sim.SIM_DT + k }
        return phase == .aim ? time + k : time
    }

    /// the putter meets the ball: the stroke turns the aim and sets the power
    func strike(_ s: Stroke) {
        guard phase == .aim else { swing = nil; return }
        skipIntro()
        lastStroke = s
        struckAt = CACurrentMediaTime()
        swing = nil
        overview = false
        if !reduceMotion { hold = s.clean ? 0.045 + 0.04 * s.power : 0.03 }
        SFX.putt(s.power, clean: s.clean)
        Haptics.strike(s.power, clean: s.clean)
        putt(angle: aim + s.turn, power: s.power)
    }

    /// the line the ball would start on: a half-power putt from here through the real physics, sampled
    /// every 2 cm for 1.8 m (src/game.js aimPath). It bends with slopes and banks off walls.
    @ObservationIgnored private var aimCache: (key: String, pts: [SIMD3<Double>])?
    func aimPath() -> [SIMD3<Double>] {
        let moving = !hole.data.movers.isEmpty
        let aim = facing, key = "\(ball.x),\(ball.z),\(jsFixed(aim, 3)),\(ball.keys),\(moving ? Int((time * 8).rounded(.down)) : 0)"
        if let c = aimCache, c.key == key { return c.pts }
        var s = Ball(hole, ball.x, ball.z, keys: ball.keys)
        s.launch(aim, 0.5)
        var pts: [SIMD3<Double>] = [], t = time, went = 0.0, next = Sim.BALL_R * 3, px = s.x, pz = s.z
        for _ in 0..<2400 {
            let end = hole.step(&s, t); t += Sim.SIM_DT
            if s.tube != nil { break }
            went += hypot(s.x - px, s.z - pz); px = s.x; pz = s.z
            if went >= next { pts.append(SIMD3(s.x, (s.air ? s.y : hole.groundH(s.x, s.z)) + 0.012, s.z)); next += 0.02 }
            if end != nil || went >= 1.8 || (!s.air && hypot(s.vx, s.vz) < 0.3) { break }
        }
        aimCache = (key, pts)
        return pts
    }
    /// a putt at (angle degrees, power 0...1), logged and played exactly as the web's beginPutt does
    func putt(angle: Double, power: Double) {
        guard phase == .aim else { return }
        let a = jsFixed(angle, 3), p = jsFixed(power, 4)
        undo = Undo(round: round, aim: aim, touched: touched, logCount: log.count, ghost: ghost)
        canTakeBack = false
        time = jsFixed(time, 6)
        from = round.at
        log.append([a, p, time])
        run = PuttRun(hole, from: from, angle: a, power: p, t0: time, keys: round.keys); prevBall = nil; struckWith = round.keys
        if ghost?.auto != true { ghostPutt(log.count - 1) }
        trace = []; traceShown = false; recordTrace()
        hitsHeard = 0
        phase = .roll
    }

    /// a finger held on the course
    @ObservationIgnored var pressed = false
    /// the ball rolls slowly enough to be hurried, and is
    private(set) var canHurry = false
    private(set) var hurrying = false

    private func tick(_ dt0: Double) {
        let dt = min(dt0, 0.1)
        onTick?(dt)
        ambience(dt)
        stepBeat(dt)
        if let t = intro {
            intro = t + dt < introLength ? t + dt : nil
            // the controls come in as it lands
            if t + dt > introLength - 0.32 { settle() }
        }
        if phase == .done { stepAgain(dt); return }
        // a putt the movers turned away: the last one again until the stroke cap drops the ball in
        if autoSol && phase == .aim && intro == nil && !hole.data.sol.isEmpty {
            let s = hole.data.sol[min(round.strokes, hole.data.sol.count - 1)]
            if time >= (s.count > 2 ? s[2] : 0) { skipIntro(); putt(angle: s[0], power: s[1]) }
        }
        if phase == .replay { time += dt; stepReplay(dt); return }
        if phase == .auto || phase == .sinking {
            time += dt   // the movers keep turning
            if phase == .auto { stepAuto(dt) } else { stepSink(dt) }
            return
        }
        // the hit-stop: the world holds for a beat at contact
        if hold > 0 { hold -= dt; return }
        // a slow ball closing on the cup plays in slow motion, unless a finger hurries it: more of the same steps a frame
        let rolling = phase == .roll || phase == .drift
        let near = rolling && ball.tube == nil && hypot(ball.x - hole.cup.x, ball.z - hole.cup.z) < 0.35 && hypot(ball.vx, ball.vz) < 1.2
        let could = rolling && Hurry.may(ball, already: hurrying), fast = could && pressed
        if could != canHurry { canHurry = could }
        if fast != hurrying { hurrying = fast; if fast { Haptics.tap() } }
        pacer.frame(dt, near: near && !reduceMotion, fast: fast)
        while pacer.next() {
            stepGhost()
            if var r = run {
                let end = r.step()
                run = r; time = r.t; prevBall = ball; ball = r.ball
                recordTrace()
                hear(r.ball.hits)
                if end != nil { finish(r); return }
            } else {
                if phase == .aim && !hole.data.movers.isEmpty && hole.moverTouch(ball, time) {
                    from = round.at
                    run = PuttRun(drift: hole, at: from, t0: time, keys: round.keys); prevBall = nil
                    phase = .drift; swing = nil
                    continue
                }
                time += Sim.SIM_DT
            }
        }
        pickUpLost()
        // the roll, heard: it follows the ball's speed and what it rolls on
        if phase == .roll || phase == .drift {
            let surf = hole.zoneAt(ball.x, ball.z)?.surf?.rawValue ?? "felt", v = ball.air || ball.tube != nil ? 0 : hypot(ball.vx, ball.vz)
            Synth.shared.roll(speed: v, surface: surf)
            Haptics.roll(v, rough: surf == "sand" || surf == "mud")
        }
    }

    /// sounds (and touches) for what the ball hit since the last step. A ball riding a wall logs a hit
    /// every step, so grazes stay silent and each kind sounds at most every 60 ms (src/game.js drainHits)
    private func hear(_ hits: [Hit]) {
        guard hitsHeard < hits.count else { return }
        for h in hits[hitsHeard...] {
            func once(_ kind: HitKind, _ play: () -> Void) {
                guard h.v >= 0.3, time - (lastHitSound[kind] ?? -1) >= 0.06 else { return }
                lastHitSound[kind] = time; play()
            }
            switch h.kind {
            case .wall, .post:
                if phase == .roll { touched = true }
                once(.wall) { SFX.clonk(h.v, wall: wallKind); Haptics.knock(h.v) }
                if h.v > 0.8 { fx.append(.squash) }
            case .bump, .mover: once(.bump) { SFX.boing(h.v); Haptics.knock(h.v) }; if h.v > 0.8 { fx.append(.squash) }
            case .lip: SFX.lip(); Haptics.knock(1)
            case .rattle: once(.rattle) { SFX.rattle(min(1, h.v)) }
            case .land:
                once(.land) { SFX.land(h.v) }
                if h.v > 0.8 { fx.append(.squash); fx.append(.puff(kind: "dust", at: ballAt, n: min(14, Int(4 + h.v * 4)))) }
                if h.v > 1.6 { fx.append(.shake(min(1, h.v / 4))) }
            case .splash: SFX.splash(); fx.append(.puff(kind: "water", at: ballAt, n: 22))
            case .tubeIn, .loop: SFX.tube()
            case .kick: SFX.boing(min(3, h.v)); Haptics.knock(h.v); fx.append(.puff(kind: "dust", at: ballAt, n: 6)); kicked = (ball.x, ball.z)
            case .key: SFX.place(); Haptics.knock(1.5)
            case .tubeOut: SFX.tubeOut(); fx.append(.puff(kind: "dust", at: ballAt, n: 8))
            }
        }
        hitsHeard = hits.count
    }

    private var ballAt: SIMD3<Double> { SIMD3(ball.x, ball.y, ball.z) }

    /// the course's quiet soundscape: birds by day, crickets by night, now and then
    @ObservationIgnored var birds = 0.6
    @ObservationIgnored var crickets = 0.0
    private func ambience(_ dt: Double) {
        ambientNext -= dt
        guard ambientNext <= 0 else { return }
        ambientNext = 0.6 + Double.random(in: 0..<2.4)
        SFX.ambientCall(birds: birds, crickets: crickets)
    }

    private func finish(_ r: PuttRun) {
        guard let res = r.raw else { return }
        canHurry = false; hurrying = false; drifted = phase == .drift
        lastOutcome = phase == .drift ? round.resolveDrift(res, from: from) : round.resolvePutt(res, from: from)
        if res.end != .sunk && trace.compactMap({ $0 }).count >= 3 { traced += 1; traceShown = true }
        run = nil
        Synth.shared.roll(speed: 0, surface: "felt"); Haptics.roll(0)
        switch lastOutcome {
        case .sunk?:
            SFX.cup(); Haptics.cup()
            let one = round.score == 1
            end.drop(ace: one ? worn.ace : nil, sink: worn.sink, replay: one && !reduceMotion && log.count == 1 && !party)
            if one {
                if let ace = worn.ace {
                    goldAce = true
                    goldEvents.append(.show(ace)); GoldSounds.play(ace.rawValue)
                } else {
                    DispatchQueue.main.asyncAfter(deadline: .now() + 0.3) { SFX.fanfare() }
                    fx.append(.burst(at: SIMD3(hole.cup.x, hole.groundH(hole.cup.x, hole.cup.z) + 0.1, hole.cup.z), n: 120))
                }
            }
            if lastOfCourse && !practice { let ace = round.score == 1; DispatchQueue.main.asyncAfter(deadline: .now() + 0.2) { SFX.bell(ace: ace) } }
            startSink(vx: r.ball.vx, vz: r.ball.vz)
            return
        case .auto?:
            // the stroke cap: the ball rolls itself in, from where it stopped (or where it was struck from)
            autoFrom = res.end == .oob ? from : Vec2(res.x, res.z)
            autoT = 0
            phase = .auto
            return
        case .oob?: SFX.boink()
        default: break
        }
        if round.done {
            ball = Ball(hole, hole.cup.x, hole.cup.z, keys: round.keys)
            if end.leave() { bank() }
        } else {
            // the border rule moved it out from a rail: lift it and set it down there, as a player would
            if res.end != .oob && hypot(res.x - round.at.x, res.z - round.at.z) > 0.005 {
                placeFrom = Vec2(res.x, res.z); placeT = 0; SFX.place()
            } else { placeFrom = nil }
            phase = .aim
            ball = Ball(hole, round.at.x, round.at.z, keys: round.keys)
            // with the cup in sight, the next putt starts aimed at it
            if cupInSight(round.at) { aim = atan2(hole.cup.x - round.at.x, hole.cup.z - round.at.z) * 180 / .pi }
            canTakeBack = undo != nil && round.strokes > 0 && daily == nil && !party
        }
    }

    /// the lift-and-place when the border rule moves a ball (PlayProps draws it): from where, how far along
    private(set) var placeFrom: Vec2?
    @ObservationIgnored var placeT = 0.0
    /// no wall between (x, z) and the cup (src/game.js cupInSight)
    private func cupInSight(_ p: Vec2) -> Bool {
        let cx = hole.cup.x, cz = hole.cup.z
        func cr(_ ax: Double, _ az: Double, _ bx: Double, _ bz: Double, _ px: Double, _ pz: Double) -> Double { (bx - ax) * (pz - az) - (bz - az) * (px - ax) }
        return hole.variant(round.keys).segs.allSatisfy { s in
            !(cr(p.x, p.z, cx, cz, s.ax, s.az) * cr(p.x, p.z, cx, cz, s.bx, s.bz) < 0 && cr(s.ax, s.az, s.bx, s.bz, p.x, p.z) * cr(s.ax, s.az, s.bx, s.bz, cx, cz) < 0)
        }
    }
    /// leaving mid-drop (the map, or the controller's back): a ball already in the cup, or rolling
    /// itself in at the cap, keeps its result, written now with no fanfare (src/game.js leaveHole)
    func finishNow() {
        guard phase == .sinking || phase == .auto || phase == .replay, round.done else { return }
        if end.leave() { goldEvents.append(.clear); bank() }
    }

    /// whether the lost ball counts as found at the finish: picked up, or the hole has none
    func lostDone() -> Bool {
        if lostGot { return true }
        if !lostSearched { lostSpot = LostBall.spot(hole); lostSearched = true }
        return lostSpot == nil
    }
    /// roll over the gold ball to keep it (src/game.js stepLost)
    private func pickUpLost() {
        guard !lostGot, let s = lostSpot, phase == .roll || phase == .drift, ball.tube == nil, !ball.air,
              hypot(ball.x - s.x, ball.z - s.z) < LostBall.radius else { return }
        lostGot = true
        lostPop = true
        SFX.coin(); DispatchQueue.main.asyncAfter(deadline: .now() + 0.12) { SFX.star(2) }
        Haptics.knock(1)
        onLost?()
        DispatchQueue.main.asyncAfter(deadline: .now() + 1.6) { [weak self] in self?.lostPop = false }
    }
    /// the mulligan: the last putt taken back (ball, count, penalty, aim) for a token
    func takeBack() {
        guard phase == .aim, canTakeBack, let u = undo else { return }
        round = u.round; aim = u.aim; touched = u.touched; ghost = u.ghost
        if log.count > u.logCount { log.removeLast(log.count - u.logCount) }
        ball = Ball(hole, round.at.x, round.at.z, keys: round.keys)
        undo = nil; canTakeBack = false
        lastStroke = nil; placeFrom = nil
        trace = []; traceShown = false
        SFX.tubeOut()
    }

    // MARK: into the cup
    /// where the ball came into the cup from, for the drop camera
    private(set) var sinkFrom: Vec2?
    private func startSink(vx: Double, vz: Double) {
        sinkFrom = Vec2(ball.x - vx, ball.z - vz)
        let cy = hole.groundH(hole.cup.x, hole.cup.z), s = hypot(vx, vz), k = s > 1.4 ? 1.4 / s : 1
        let y = min(0, ball.y - cy), vy = phase == .roll || phase == .drift ? min(0, ball.vy) : 0
        sink = Sink(x: ball.x - hole.cup.x, z: ball.z - hole.cup.z, y: y, vx: vx * k, vz: vz * k, vy: vy, below: y < -Sim.BALL_R * 0.5)
        phase = .sinking
    }
    private func stepSink(_ dt: Double) {
        guard var k = sink else { return }
        let lim = Sim.CUP_R - Sim.BALL_R - 0.003, floorY = -(Sim.CUP_SINK - 0.004), R = Sim.BALL_R
        let n = max(1, Int((dt / Sim.SIM_DT).rounded())), d = dt / Double(n)
        for _ in 0..<n {
            k.vy -= Sim.G * d; k.x += k.vx * d; k.z += k.vz * d; k.y += k.vy * d
            var r = hypot(k.x, k.z)
            // over the lip: it rides the rim's edge and tips in, pulled inward by the tilt
            let e = Sim.CUP_R - r
            if e < R && r > 1e-6 && !k.below {
                let lipY = -(R - max(0, R * R - pow(max(0, e), 2)).squareRoot())
                if k.y < lipY { k.y = lipY; k.vy = max(k.vy, 0) * 0.5 + (lipY - k.y) }
                let pull = Sim.G * 0.6 * min(1, max(0, e) / R + 0.25)
                k.vx -= k.x / r * pull * d; k.vz -= k.z / r * pull * d
                if k.y <= lipY + 1e-6 { k.vy = min(k.vy, -0.05) }
            }
            r = hypot(k.x, k.z)
            // below the rim the liner holds it; at the rim it can ride to the far lip but never back out
            let wall = k.y < -R * 0.9 ? lim : Sim.CUP_R - 0.004
            if r > wall {
                let nx = k.x / r, nz = k.z / r, vn = k.vx * nx + k.vz * nz
                if vn > 0 {
                    k.vx -= 1.5 * vn * nx; k.vz -= 1.5 * vn * nz; k.vx *= 0.9; k.vz *= 0.9
                    if vn > 0.15 && k.walls < 3 { k.walls += 1; SFX.rattle(min(1, vn)) }
                }
                k.x = nx * wall; k.z = nz * wall
            }
            // the last hole keeps your ball: down the drain and away to the clubhouse
            if lastOfCourse && !practice && k.floor {
                k.swallowT += d
                if k.swallowT > 0.35 {
                    if !k.gone { k.gone = true; SFX.tube() }
                    if k.y < floorY - 0.12 { swallowed = true; end.swallow(); continue }
                    k.vy -= Sim.G * d * 0.5; k.y += k.vy * d * 0.5
                    continue
                }
            }
            if k.y < floorY {
                k.y = floorY
                if k.vy < -0.3 {
                    if !k.floor {
                        k.floor = true; SFX.plunk(); Haptics.knock(2)
                        fx.append(.shake(0.18))
                        if let s = worn.sink { goldEvents.append(.show(s)); GoldSounds.play(s.rawValue) }
                        else {
                            fx.append(.sinkRing)
                            fx.append(.burst(at: SIMD3(hole.cup.x, hole.groundH(hole.cup.x, hole.cup.z) + 0.04, hole.cup.z), n: 45))
                        }
                    }
                    k.vy = -k.vy * 0.32
                } else { k.vy = 0 }
                k.vx *= 1 - min(1, 4 * d); k.vz *= 1 - min(1, 4 * d)
            }
        }
        sink = k
        let cy = hole.groundH(hole.cup.x, hole.cup.z)
        var b = Ball(hole, hole.cup.x + k.x, hole.cup.z + k.z, keys: round.keys)
        b.y = cy + k.y; b.vx = k.vx; b.vz = k.vz; b.vy = k.vy
        ball = b
        switch end.step(dt) {
        case .wait: break
        case .replay: sink = nil; goldAce = false; startReplay()
        case .bank: bank()
        }
    }
    /// the stroke cap: an eased glide with a little hop into the cup
    private func stepAuto(_ dt: Double) {
        guard let f = autoFrom else { return }
        autoT += dt
        let t = min(1, autoT / 0.9), e = t * t * (3 - 2 * t)
        let x = f.x + (hole.cup.x - f.x) * e, z = f.z + (hole.cup.z - f.z) * e
        var b = Ball(hole, x, z, keys: round.keys)
        b.y = hole.groundH(x, z) + sin(t * .pi) * 0.12
        ball = b
        if t >= 1 {
            SFX.cup()
            let d = max(1e-9, hypot(hole.cup.x - f.x, hole.cup.z - f.z))
            if lastOfCourse && !practice { DispatchQueue.main.asyncAfter(deadline: .now() + 0.2) { SFX.bell(ace: false) } }
            end.drop(sink: worn.sink)
            phase = .roll   // so the sink carries the ball's fall in
            startSink(vx: (hole.cup.x - f.x) / d * 0.5, vz: (hole.cup.z - f.z) / d * 0.5)
        }
    }
}

/// CADisplayLink as a closure, asking for the panel's top rate.
@MainActor
final class DisplayLink: NSObject {
    private var link: CADisplayLink?
    private let tick: (Double) -> Void
    private var last: CFTimeInterval = 0

    init(_ tick: @escaping (Double) -> Void) {
        self.tick = tick
        super.init()
        let l = CADisplayLink(target: self, selector: #selector(fire(_:)))
        l.preferredFrameRateRange = CAFrameRateRange(minimum: 60, maximum: 120, preferred: 120)
        l.add(to: .main, forMode: .common)
        link = l
    }
    @objc private func fire(_ l: CADisplayLink) {
        let now = l.targetTimestamp
        if last > 0 { tick(now - last) }
        last = now
    }
    func invalidate() { link?.invalidate(); link = nil }
}
