// The first minute, shown and never told: a ghost hand plays the pad, turns the course, taps the slope button and waits for
// the gap, with the real putter, the real aim line and a ghost ball on the real physics. What is due and when it is learned
// is Lessons (PuttXCore); here it is drawn. Anything the player does ends it at once, and nothing here takes a touch or
// changes the round: what shows on the course is `HolePlay.demo`.
// After a miss that was the stroke's own doing, one picture says what went wrong.
import SwiftUI
import PuttXCore

@MainActor @Observable
final class Coach {
    struct Hand: Equatable { var x = 0.0, y = 0.0, press = 0.0, fade = 0.0, deep = 0.0 }
    /// the lesson showing, and where its hand is: stage px from where it touched
    private(set) var lesson: Lesson?
    private(set) var hand = Hand()
    /// what spoiled the last putt, for as long as it is worth a look
    private(set) var slip: Slip?

    @ObservationIgnored private let play: HolePlay
    @ObservationIgnored private var lessons: Lessons
    @ObservationIgnored private let first: Bool
    @ObservationIgnored private let learned: (Lesson) -> Void
    /// something covers the hole (a party's board)
    @ObservationIgnored var covered: () -> Bool = { false }

    // this rest of the ball
    @ObservationIgnored private var resting = false
    @ObservationIgnored private var idle = 0.0
    @ObservationIgnored private var aim = 0.0
    @ObservationIgnored private var rested = 0.0
    @ObservationIgnored private var from = Vec2(0, 0)
    /// the switches pressed when the ball came to rest here
    @ObservationIgnored private var keys = 0
    @ObservationIgnored private var read = false
    @ObservationIgnored private var offered = false
    @ObservationIgnored private var marked = false
    /// how far back this swing has been, stage px
    @ObservationIgnored private var far = 0.0
    /// the green tilts on the way from here; something moves across the aim
    @ObservationIgnored private var tilts = false
    @ObservationIgnored private var moving = false
    @ObservationIgnored private var slipFor = 0.0
    /// the hole's clock when the hand's putter meets the ball, or its drag or tap began; nil while a gap is looked for
    @ObservationIgnored private var at: Double?
    @ObservationIgnored private var pull = Pull(depth: 0.8)
    @ObservationIgnored private var ballAt = 0.0
    @ObservationIgnored private var markFor = (power: -1.0, aim: 0.0)
    @ObservationIgnored private var ended = 0.0
    private struct Shot { let stroke: Stroke, aim: Double, from: Vec2, keys: Int, marked: Bool }
    @ObservationIgnored private var shot: Shot?
    @ObservationIgnored private var struckAt: Double?
    @ObservationIgnored private var strokes: Int
    /// counts rests and lessons, so an answer worked out for one before is dropped
    @ObservationIgnored private var turn = 0

    init(_ play: HolePlay, lessons: Lessons, first: Bool, learned: @escaping (Lesson) -> Void) {
        self.play = play; self.lessons = lessons; self.first = first; self.learned = learned
        aim = play.aim; strokes = play.round.strokes; struckAt = play.struckAt
    }

    /// once a frame, on the hole's own clock
    func tick(_ dt: Double) {
        if let s = play.struckAt, s != struckAt, let stroke = play.lastStroke {
            struckAt = s
            shot = Shot(stroke: stroke, aim: aim, from: from, keys: keys, marked: marked)
            note(lessons.struck())
        }
        let now = play.phase == .aim && play.intro == nil && !play.overview && !covered()
        if play.phase != .roll, let s = shot, play.phase != .aim || play.round.strokes != strokes { shot = nil; after(s) }
        if now != resting || play.round.strokes != strokes {
            // the mark stays while the ball rolls to it
            let m = marked && !now ? play.demo.mark : nil
            resting = now; strokes = play.round.strokes
            if now { rest() } else { clear(); play.demo.mark = m }
        }
        guard resting else { return }
        if slip != nil { slipFor += dt; if slipFor > 6 { slip = nil } }
        // what the player does ends whatever shows
        if play.aim != aim { note(lessons.turned(play.aim - rested)); aim = play.aim; clear(); return }
        if play.reading != read { read = play.reading; if read { note(lessons.read()) }; clear(); return }
        if let s = play.swing {
            if lesson != nil || idle > 0 { clear() }
            slip = nil
            // for the deepest pull, as the stroke is
            far = max(far, s.back)
            if lessons.marks, far >= Swing.DEAD { mark(far / Swing.FULL); marked = true } else { play.demo.mark = nil }
            return
        }
        far = 0
        if play.demo.mark != nil && lesson == nil { play.demo.mark = nil; markFor.power = -1; marked = false }
        if lesson != nil { show() } else {
            idle += dt
            let r = Lessons.Rest(strokes: play.round.strokes, first: first, tilts: tilts, moving: moving)
            if slip == nil, let l = lessons.due(r), idle >= Lessons.pause(l) { begin(l) }
        }
    }

    /// the ball lies still, the player's to aim
    private func rest() {
        clear()
        turn += 1
        from = play.round.at; keys = play.round.keys; aim = play.aim; rested = aim; read = play.reading
        offered = false; moving = false; marked = false
        tilts = play.hole.variant(keys).tilts(from: from)
        if !lessons.known.contains(.time) { gap(after: play.time + 0.5) { [weak self] in self?.moving = $0 != nil } }
    }
    private func clear() {
        lesson = nil; hand.fade = 0; hand.press = 0; idle = 0; at = nil
        play.demo = HolePlay.Demo(); markFor.power = -1
    }
    private func note(_ new: [Lesson]) { new.forEach(learned) }

    /// a putt is over: what it taught, and what spoiled it
    private func after(_ s: Shot) {
        guard let e = play.log.last, e.count == 3 else { return }
        let h = play.hole, c = h.cup, p = play.round.at, left = play.round.done && !play.round.auto ? 0 : hypot(p.x - c.x, p.z - c.z), id = turn + 1
        let moves = !lessons.known.contains(.time) && !h.data.movers.isEmpty
        Task.detached(priority: .userInitiated) {
            var by: Bool?
            if moves {
                let hit = h.simulatePutt(from: s.from, angle: e[0], power: e[1], t0: e[2], keys: s.keys).hits.contains { $0.kind == .mover }
                if hit { by = false } else if h.opening(from: s.from, angle: e[0], after: e[2], keys: s.keys, powers: [e[1]]) != nil { by = true }
            }
            let slip = Slip.of(s.stroke, on: h, from: s.from, aim: s.aim, t0: e[2], keys: s.keys, left: left)
            await MainActor.run { [weak self, by] in
                guard let self else { return }
                self.note(self.lessons.ended(left: left, marked: s.marked, gap: by))
                if self.turn == id, self.resting { self.slip = slip; self.slipFor = 0 }
            }
        }
    }
    private func gap(after t: Double, _ found: @escaping @MainActor ((at: Double, power: Double)?) -> Void) {
        let h = play.hole, p = from, a = play.aim, keys = keys, id = turn
        if h.data.movers.isEmpty { return found(nil) }
        Task.detached(priority: .userInitiated) {
            let o = h.opening(from: p, angle: a, after: t, keys: keys)
            await MainActor.run { [weak self] in if self?.turn == id { found(o) } }
        }
    }

    // MARK: showing
    private func begin(_ l: Lesson) {
        if !offered { lessons.offered(l); offered = true }
        lesson = l
        again()
    }
    /// from the top
    private func again() {
        guard let l = lesson else { return }
        play.demo = HolePlay.Demo(); markFor.power = -1; hand = Hand()
        let now = play.time
        switch l {
        case .swing: pull = Pull(depth: 0.79); at = now + pull.before
        case .pace:
            at = nil
            let h = play.hole, p = from, a = play.aim, keys = keys, id = turn
            Task.detached(priority: .userInitiated) {
                let w = h.pace(from: p, angle: a, t0: now, keys: keys).power
                await MainActor.run { [weak self] in
                    guard let self, self.turn == id, self.lesson == .pace, self.at == nil else { return }
                    self.pull = Pull(depth: w, back: 1.7); self.at = self.play.time + self.pull.before
                }
            }
        case .aim, .slope: at = now
        case .time:
            at = nil
            let p = Pull(depth: 0.8)
            gap(after: now + p.before + 0.5) { [weak self] o in
                guard let self, self.lesson == .time else { return }
                guard let o else { self.clear(); self.moving = false; return }
                self.pull = Pull(depth: o.power, wait: max(0, o.at - self.play.time - p.before))
                self.at = o.at
            }
        }
    }
    private func show() {
        guard let l = lesson, let at else { return }
        let t = play.time - at, still = play.reduceMotion
        switch l {
        case .swing, .pace, .time:
            let p = still ? pull.still(t) : pull.pose(t)
            hand = Hand(y: p.y, press: p.press, fade: p.fade, deep: t < -Pull.push ? max(0, p.y) : pull.depth * Swing.FULL)
            play.demo.back = p.fade > 0 && t < 0.05 ? max(0, p.y) : nil
            if l == .pace, let w = !still ? pull.reach(t) : p.y != 0 ? pull.depth : nil { mark(w) }
            if t >= 0 && !still { roll(from: at) }
            if t > (l == .swing ? 2.6 : 3.6) { again() }
        case .aim:
            let p = Sweep.pose(t)
            // held still, the hand and its two arrows say it
            hand = still ? Hand(press: 1, fade: 1) : Hand(x: p.x, press: p.press, fade: p.fade)
            if !still { play.demo.lean = -p.x * Swing.AIM_DEG_PX * HoleView.AIM_TOUCH }
            if t > Sweep.length + 0.7 { if still { self.at = play.time } else { again() } }
        case .slope:
            // a tap on the button, and what it shows
            let down = min(1, max(0, t / 0.3)) - min(1, max(0, (t - 0.75) / 0.25))
            hand = Hand(press: t > 0.45 && t < 0.7 ? 1 : 0, fade: still ? 1 : down)
            play.demo.reading = t > 0.5 && t < 2.6
            if t > 3.4 { again() }
        }
    }
    /// the ghost ball, struck when the hand's putter met it, on the real physics
    private func roll(from t0: Double) {
        if play.demo.ball == nil {
            if ended == t0 { return }
            var b = Ball(play.hole, from.x, from.z, keys: keys); b.launch(play.aim, pull.depth)
            play.demo.ball = b; ballAt = t0
        }
        guard var b = play.demo.ball else { return }
        while ballAt < play.time {
            let end = play.hole.step(&b, ballAt)
            ballAt += Sim.SIM_DT
            if end != nil { if end != .stop { play.demo.ball = nil; ended = t0; return }; ballAt = .infinity }
        }
        b.hits.removeAll(); play.demo.ball = b
    }
    /// where a pull of this much stops, on the green
    private func mark(_ power: Double) {
        let w = min(1, power)
        guard abs(w - markFor.power) > 0.012 || markFor.aim != play.aim else { return }
        markFor = (w, play.aim)
        play.demo.mark = play.hole.rest(from: from, angle: play.aim, power: w, t0: play.time, keys: keys)
    }
}

/// the hand and the picture of a miss, over the hole's controls
struct CoachView: View {
    @Environment(AppModel.self) private var app
    @Environment(\.stage) private var st
    let play: HolePlay, box: ClubLayout.Hud
    @State private var coach: Coach?
    var body: some View {
        ZStack(alignment: .topLeading) {
            Color.clear
            if let coach { GhostHand(coach: coach, play: play, box: box); SlipLayer(coach: coach, box: box) }
        }
        .allowsHitTesting(false).accessibilityHidden(true)
        .onAppear {
            let c = Coach(play, lessons: app.progress.lessons, first: app.progress.holes.isEmpty) { [app] in app.learned($0) }
            let key = play.hole.key
            // (only what they need: this view holds the coach, so a coach that held the view would never go, nor its play)
            c.covered = { [app, play] in app.party?.board == key || play.autoSol }
            play.onTick = { [weak c] in c?.tick($0) }
            coach = c
        }
        .onDisappear { play.onTick = nil; play.demo = HolePlay.Demo() }
    }
}

private struct GhostHand: View {
    @Environment(\.stage) private var st
    let coach: Coach, play: HolePlay, box: ClubLayout.Hud
    var body: some View {
        let h = coach.hand, k = st.scale
        ZStack(alignment: .topLeading) {
            Color.clear
            switch coach.lesson {
            case .swing?, .pace?, .time?:
                let top = st.pt(box.pad.midX, box.pad.minY), ball = CGPoint(x: top.x, y: top.y + 96 * k)
                trail(ball, h, k)
                HandMark(press: h.press).position(x: ball.x, y: ball.y + h.y * k)
            case .aim?:
                let l = min(box.pad.minX, max(box.aim.maxX, box.tools.maxX)), tip = st.pt((box.pad.minX > box.aim.minX ? l + box.pad.minX : box.pad.maxX + min(box.aim.minX, box.tools.minX)) / 2, box.pad.minY + box.pad.height * 0.42)
                Sideways().stroke(.white, style: StrokeStyle(lineWidth: 5 * k, lineCap: .round, lineJoin: .round)).frame(width: 2 * (Sweep.wide + 34) * k, height: 24 * k)
                    .shadow(color: .black.opacity(0.5), radius: 4 * k).position(tip)
                HandMark(press: h.press).position(x: tip.x + h.x * k, y: tip.y)
            case .slope?:
                let each = slopeBox, c = st.pt(each.midX, each.midY)
                RoundedRectangle(cornerRadius: st.s(Club.rBar - 4), style: .continuous).strokeBorder(Club.accent, lineWidth: 5 * k)
                    .frame(width: st.s(each.width - 8), height: st.s(each.height - 8)).position(c)
                HandMark(press: h.press).position(x: c.x + 10 * k, y: c.y + 14 * k)
            case nil: EmptyView()
            }
        }
        .opacity(h.fade)
        .animation(coach.lesson == nil ? .easeOut(duration: 0.12) : nil, value: coach.lesson == nil)
    }
    /// what the finger draws, in the pad's own colours: back in white, through in the earned one
    private func trail(_ b: CGPoint, _ h: Coach.Hand, _ k: CGFloat) -> some View {
        Canvas { ctx, _ in
            let w = StrokeStyle(lineWidth: 8 * k, lineCap: .round), deep = CGPoint(x: b.x, y: b.y + h.deep * k), tip = CGPoint(x: b.x, y: b.y + h.y * k)
            if h.deep > 1 { ctx.stroke(Path { $0.move(to: b); $0.addLine(to: deep) }, with: .color(.white.opacity(0.95)), style: w) }
            if h.y < h.deep - 1 { ctx.stroke(Path { $0.move(to: deep); $0.addLine(to: tip) }, with: .color(Club.earned), style: w) }
        }
    }
    /// the slope button's part of the tools (HoleView: the guide's is before it in practice, the overview's after)
    private var slopeBox: CGRect {
        let n = play.canGuide ? 3 : 2, i = CGFloat(n - 2), b = box.tools
        return b.width > b.height ? CGRect(x: b.minX + b.width / CGFloat(n) * i, y: b.minY, width: b.width / CGFloat(n), height: b.height)
            : CGRect(x: b.minX, y: b.minY + b.height / CGFloat(n) * i, width: b.width, height: b.height / CGFloat(n))
    }
}
/// a line with a head at each end
private struct Sideways: Shape {
    func path(in r: CGRect) -> Path {
        Path { p in
            let a = r.height / 2
            p.move(to: CGPoint(x: r.minX, y: r.midY)); p.addLine(to: CGPoint(x: r.maxX, y: r.midY))
            for (x, d) in [(r.minX, a), (r.maxX, -a)] { p.addLines([CGPoint(x: x + d, y: r.minY), CGPoint(x: x, y: r.midY), CGPoint(x: x + d, y: r.maxY)]) }
        }
    }
}
/// a pointing hand whose fingertip is at the view's centre, with a ring where it presses
private struct HandMark: View {
    @Environment(\.stage) private var st
    let press: Double
    var body: some View {
        let k = st.scale, size = 92 * k
        ZStack {
            Circle().strokeBorder(Club.accent, lineWidth: 5 * k).frame(width: 58 * k, height: 58 * k).scaleEffect(1.5 - 0.5 * press).opacity(press)
            Image(systemName: "hand.point.up.fill").resizable().scaledToFit().frame(height: size)
                .foregroundStyle(.white).shadow(color: .black.opacity(0.55), radius: 5 * k, y: 2 * k)
                .scaleEffect(1.08 - 0.08 * press, anchor: .top)
                .offset(x: size * 0.12, y: size / 2 - 11 * k)
        }
        .frame(width: 0, height: 0)
    }
}

// MARK: what went wrong
private struct SlipLayer: View {
    @Environment(\.stage) private var st
    let coach: Coach, box: ClubLayout.Hud
    var body: some View {
        ZStack(alignment: .topLeading) {
            Color.clear
            if let s = coach.slip {
                // the last shot's own box, grown upward
                SlipCard(slip: s).at(CGRect(x: box.panel.minX, y: box.panel.maxY - 248, width: box.panel.width, height: 248), st).transition(.opacity)
            }
        }
        .animation(Club.ease(Club.arrive), value: coach.slip)
    }
}
/// The stroke seen from above: the ring is where a true one would have sent the ball, the white ball where this one did.
/// Off to a side, the putter's face was turned; short or long, it came through too slowly or too fast
struct SlipCard: View {
    @Environment(\.stage) private var st
    let slip: Slip
    @State private var gone = false
    var body: some View {
        SlipPicture(slip: slip, along: gone ? 1 : 0).padding(st.s(16))
            .frame(maxWidth: .infinity, maxHeight: .infinity).glass(st, live: true)
            .onAppear { withAnimation(UIAccessibility.isReduceMotionEnabled ? nil : .easeOut(duration: 0.7).delay(0.15)) { gone = true } }
    }
}
private struct SlipPicture: View, Animatable {
    @Environment(\.stage) private var st
    let slip: Slip
    var along: Double
    nonisolated var animatableData: Double { get { along } set { along = newValue } }
    var body: some View {
        Canvas { ctx, size in
            let k = size.height / 216, x = size.width / 2, foot = 152 * k, full = (slip.kind == .hard ? 92 : 108) * k
            let side = slip.kind == .left || slip.kind == .right
            // drawn wider than it was, so that it is seen: at least a clear miss, at most half a right angle
            let a = side ? max(18, min(42, abs(slip.turn) * 5)) * (slip.kind == .left ? -1 : 1) * .pi / 180 : 0
            let far = 1 + (slip.got / max(0.05, slip.pulled) - 1) * 2.2, run = side ? full : full * (slip.kind == .soft ? max(0.35, min(0.62, far)) : max(1.35, min(1.45, far)))
            func disc(_ c: CGPoint, _ r: CGFloat) -> Path { Path(ellipseIn: CGRect(x: c.x - r, y: c.y - r, width: 2 * r, height: 2 * r)) }
            // where it was aimed
            let ring = CGPoint(x: x, y: foot - full)
            ctx.stroke(Path { $0.move(to: CGPoint(x: x, y: foot)); $0.addLine(to: CGPoint(x: x, y: ring.y + 17 * k)) }, with: .color(Club.accent), style: StrokeStyle(lineWidth: 4 * k, lineCap: .round, dash: [k, 10 * k]))
            ctx.stroke(disc(ring, 16 * k), with: .color(Club.accent), lineWidth: 5 * k)
            // where it went
            let end = CGPoint(x: x + sin(a) * run * along, y: foot - cos(a) * run * along)
            ctx.stroke(Path { $0.move(to: CGPoint(x: x, y: foot)); $0.addLine(to: end) }, with: .color(Color(white: 0.86)), style: StrokeStyle(lineWidth: 7 * k, lineCap: .round))
            ctx.fill(disc(end, 13 * k), with: .color(.white)); ctx.stroke(disc(end, 13 * k), with: .color(Club.ink), lineWidth: 2.5 * k)
            // the putter, square to the way the ball left, and how fast it came: one mark slow, three fast
            var p = ctx; p.translateBy(x: x, y: foot); p.rotate(by: .radians(a))
            p.fill(Path(roundedRect: CGRect(x: -34 * k, y: 15 * k, width: 68 * k, height: 14 * k), cornerRadius: 4 * k), with: .color(.white))
            if !side { for i in 0..<(slip.kind == .soft ? 1 : 3) {
                let y = CGFloat(35 + i * 10) * k
                p.stroke(Path { $0.addLines([CGPoint(x: -11 * k, y: y + 6 * k), CGPoint(x: 0, y: y), CGPoint(x: 11 * k, y: y + 6 * k)]) }, with: .color(.white), style: StrokeStyle(lineWidth: 4 * k, lineCap: .round, lineJoin: .round))
            } }
        }
    }
}
