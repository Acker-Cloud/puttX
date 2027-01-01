// A hole. The stroke is the web's: the DS-style swing pad on the player's side (touch, pull down, push
// back up through the touch), aim by dragging the course sideways or tapping the aim buttons. Until the
// RealityKit course lands (phase 4) the hole is drawn from above, from the real sim.
import SwiftUI
import PuttXCore

struct HoleView: View {
    @Environment(AppModel.self) private var app
    @Environment(\.stage) private var st
    @Bindable var play: HolePlay
    /// the course drag that turns the aim: the aim when it started
    @State private var aimFrom: Double?

    var body: some View {
        GeometryReader { geo in
            let lefty = app.progress.hand == "L"
            // nothing to press before there is a course to play: a picture may still stand in for it (Theatre)
            let coming = play.arriving || (app.staged && !(Theatre.shared.live && Theatre.shared.cover == nil))
            // the course fits the room the controls leave: the top bar above, the pad's column on the
            // player's side, the aim buttons below
            let pad = st.s(ClubLayout(st).m + 143), view = TopView(hole: play.hole, size: geo.size, top: st.s(130), bottom: st.s(124),
                                                         left: lefty ? pad : st.s(24), right: lefty ? st.s(24) : pad)
            ZStack(alignment: .topLeading) {
                if !app.staged {
                    // from above, straight from the sim: for holes whose scenery is not exported yet
                    Color(hex: play.look.ground ?? play.look.skirt).ignoresSafeArea()
                    TopCanvas(play: play, view: view, draw: draw)
                        .contentShape(Rectangle())
                        .gesture(aimDrag)
                } else {
                    // the course itself is on the stage behind (TheatreStage): here are its touches, and a point at a cup out of the picture
                    ZStack(alignment: .topLeading) {
                        Color.clear
                        if app.party?.board != play.hole.key, !coming { CupPointer(play: play) }
                    }
                    .contentShape(Rectangle())
                    .gesture(aimDrag)
                    .ignoresSafeArea()
                }
                // what shows when (shell.html #hole[data-phase]): the pad and the shot readout go while the
                // hole introduces itself, under the done card and in the replay; the aim controls only
                // while the ball is the player's to aim or watch. With Reduce Motion nothing flies, so all are live at once
                let club = ClubLayout(st), box = club.hud(lefty: lefty, tools: play.canGuide ? 3 : 2)
                let boarding = app.party?.board == play.hole.key, padUp = play.phase != .done && play.phase != .replay && !coming && !boarding
                // solid while the ball is yours to aim, gone while it rolls: nothing half-faded over the course
                let aimUp = play.phase == .aim && !coming && !boarding
                // they come from their own edges when the hole opens, and only a little way after each putt
                let far = play.round.strokes == 0 ? st.s(110) : st.s(18)
                // the swing pad on the player's side, the aim buttons and the overview on the other
                if padUp { SwingPad(play: play, feel: app.feel).at(box.pad, st).transition(.slip(lefty ? .leading : .trailing, st.s(110))) }
                if aimUp {
                    let tools = (play.canGuide ? 0 : 1)..<3, each = (0..<tools.count).map { box.tools.divided(into: tools.count, $0) }
                    Plate(boxes: each, live: true) {
                        ForEach(Array(tools.enumerated()), id: \.element) { i, tool in
                            Group {
                                switch tool {
                                case 0: PlateButton(glyph: .guide, word: .guide, id: "guideBtn", label: "show me the line") { play.showGuide() }
                                case 1: PlateButton(glyph: .slope, word: .slope, id: "readBtn", label: "read the slope", on: play.reading) { play.reading.toggle() }
                                default: PlateButton(glyph: .eye, word: .view, id: "viewBtn", label: "overview", on: play.overview) { play.overview.toggle() }
                                }
                            }
                            .at(each[i], st)
                        }
                    }
                    .transition(.slip(lefty ? .trailing : .leading, far))
                    let l = CGRect(x: box.aim.minX, y: box.aim.minY, width: box.aim.width / 2, height: box.aim.height), r = l.offsetBy(dx: l.width, dy: 0)
                    Plate(boxes: [l, r], live: true) {
                        AimButton(glyph: .back, id: "aimL", label: "aim left") { turn($0) }.at(l, st)
                        AimButton(glyph: .fwd, id: "aimR", label: "aim right") { turn(-$0) }.at(r, st)
                    }
                    .transition(.slip(.bottom, far))
                }
                if padUp, let shot = play.lastStroke {
                    ShotPanel(stroke: shot, width: box.panel.width).at(box.panel, st).allowsHitTesting(false)
                }
                CoachView(play: play, box: box)
                // a finger held anywhere below the top bar hurries a slow ball along, the pad where the thumb is already as well
                if play.phase == .roll || play.phase == .drift {
                    Color.clear.contentShape(Rectangle()).ignoresSafeArea()
                        .gesture(DragGesture(minimumDistance: 0).onChanged { _ in play.pressed = true }.onEnded { _ in play.pressed = false })
                        .onDisappear { play.pressed = false }.accessibilityHidden(true)
                }
                // the top bar: home, the bug, how far it is in the right corner, the mode or the party
                // beside it, then the mulligan: nothing over the course straight ahead. Gone
                // under the dock, which has its own way home
                if play.phase != .done && !boarding && !coming { ZStack(alignment: .topLeading) {
                    ClubButton(glyph: .map, id: "homeBtn", label: "map", word: .map, live: true) { app.go(.map(Catalog.course(of: play.hole.key))) }.at(box.home, st).asideOfFlag(play, box.home)
                    HudBug(play: play, box: box).asideOfFlag(play, box.hole.union(box.shot))
                    // the mulligan: the last putt back, for a token
                    if play.canTakeBack && aimUp && (play.practice || app.progress.mulligans > 0) {
                        MulliganButton(tokens: play.practice ? nil : app.progress.mulligans) {
                            if play.practice { play.takeBack() } else if app.progress.spendMulligan() { play.takeBack(); app.save() }
                        }
                        .at(club.mulligan(practice: play.practice), st).transition(.opacity)
                    }
                    Group {
                        let streak = play.daily != nil ? app.dailyToday.streak : nil, mode = app.party == nil && (play.practice || play.daily != nil) ? club.mode(streak: streak != nil) : nil
                        let party = app.party.map { club.party($0.n) }
                        Plate(boxes: [party?.now, party?.order, mode, box.far].compactMap { $0 }, live: true) {
                            if let party, let p = app.party { PartyChip(party: p, now: party.now, order: party.order) }
                            if let mode { ModeChip(practice: play.practice, streak: streak).at(mode, st) }
                            FarCell(hole: play.hole, at: play.round.at).at(box.far, st)
                        }
                        .asideOfFlag(play, [party?.now, party?.order, mode, box.far].compactMap { $0 }.reduce(box.far) { $0.union($1) })
                    }
                    .allowsHitTesting(false)
                }
                // it steps back while the ball rolls, and out of the way as it drops
                .opacity(play.phase == .aim ? 1 : play.phase == .sinking ? 0 : 0.42).animation(.easeOut(duration: play.phase == .aim ? 0.22 : 0.5), value: play.phase)
                .transition(.slip(.top, st.s(120))) }
                // a slow ball: hold anywhere, and it goes three times as fast
                if play.canHurry { HurryTag(on: play.hurrying).position(x: geo.size.width / 2, y: geo.size.height - st.s(64)).allowsHitTesting(false).transition(.opacity) }
                if play.lostPop { LostPop().position(x: geo.size.width / 2, y: st.s(club.bar + club.far + 44)).allowsHitTesting(false) }
                // the lower third, while the hole introduces itself
                if play.banner {
                    let live = !play.arriving
                    HoleIntro(hole: play.hole, brief: live && club.short).at(live ? club.introBeside(lefty: lefty, tools: play.canGuide ? 3 : 2) : club.intro, st)
                        .transition(play.reduceMotion ? .opacity : .rise(st))
                        .onTapGesture { withAnimation(Club.ease(Club.state)) { play.skipIntro() } }
                }
                // the ace replay: a tag, and any tap skips it
                if play.phase == .replay {
                    Color.clear.contentShape(Rectangle()).onTapGesture { play.endReplay() }
                        .accessibilityAddTraits(.isButton).accessibilityLabel("skip replay")
                    ReplayTag().position(x: geo.size.width / 2, y: st.s(club.bar + club.far + 44)).allowsHitTesting(false)
                }
                // it is in: any tap goes straight to the result
                if play.canSkipDrop {
                    Color.clear.contentShape(Rectangle()).onTapGesture { play.skipDrop() }
                        .accessibilityAddTraits(.isButton).accessibilityLabel("skip")
                }
                if app.party != nil {
                    PartyOverlay(hole: play.hole).frame(width: geo.size.width, height: geo.size.height)
                } else if play.phase == .done, let rec = play.record { DoneCard(play: play, rec: rec).frame(width: geo.size.width, height: geo.size.height) }
            }
        }
        .onAppear {
            // the finish is decoded while the hole is played
            CastStore.shared.warm(course: Catalog.course(of: play.hole.key), px: st.s(ClubLayout(st).home.stand.unit) * UITraitCollection.current.displayScale)
        }
        // the next hole is made while this one is played, so going on to it is one frame
        .task {
            try? await Task.sleep(for: .seconds(3))
            guard !Task.isCancelled, app.play === play, app.staged, let k = app.catalog.nextKey(play.hole.key), play.daily == nil, let n = app.catalog.hole(k) else { return }
            Theatre.shared.ready(n, night: play.night)
        }
        .animation(Club.ease(Club.state), value: play.canHurry)
        .animation(Club.ease(Club.arrive), value: Theatre.shared.live && Theatre.shared.cover == nil)
    }

    // MARK: input
    /// an aim button: the strip that introduces the hole steps aside, it stands over the ball
    private func turn(_ d: Double) {
        guard play.phase == .aim else { return }
        if play.banner { play.skipIntro() }
        play.aim += d
    }
    /// drag the course sideways to turn the aim, as on the web (0.12 degrees per stage px)
    /// a finger on a phone covers less ground than a mouse: the course drag turns half as much again
    static let AIM_TOUCH = 1.5
    private var aimDrag: some Gesture {
        // no dead zone: the aim follows the finger from the first point, with nothing to catch up on
        DragGesture(minimumDistance: 0)
            .onChanged { g in
                if play.banner || play.arriving { play.skipIntro() }
                guard play.phase == .aim else { return }
                let from = aimFrom ?? play.aim
                aimFrom = from
                play.aim = from - Double(g.translation.width / st.scale) * Swing.AIM_DEG_PX * HoleView.AIM_TOUCH
            }
            .onEnded { _ in aimFrom = nil }
    }

    // MARK: drawing
    struct Snapshot { let time: Double, ball: Ball, phase: HolePlay.Phase, aim: Double }
    /// the top-down canvas reads the sim in its own body, so every sim step redraws it and nothing else
    private struct TopCanvas: View {
        let play: HolePlay, view: TopView, draw: (GraphicsContext, TopView, Snapshot) -> Void
        var body: some View {
            let now = Snapshot(time: play.time, ball: play.ball, phase: play.phase, aim: play.aim)
            Canvas { ctx, _ in draw(ctx, view, now) }
        }
    }

    private func draw(_ ctx: GraphicsContext, _ v: TopView, _ now: Snapshot) {
        let h = play.hole, d = h.data, look = play.look
        func poly(_ p: Poly) -> Path { Path { $0.addLines(p.pts.map(v.pt)); $0.closeSubpath() } }
        func color(_ s: Surface?) -> Color {
            switch s { case .sand: look.color(look.sand); case .ice: look.color(look.ice); case .mud: look.color(look.mud)
            case .fast: look.color(look.fast); case .water: look.color(look.water); default: look.color(look.push) }
        }
        let felt = look.color(look.felt)
        for f in d.floors { ctx.fill(poly(f), with: .color(felt)) }
        // tiers read lighter the higher they stand
        for t in d.tiers { ctx.fill(poly(t.poly), with: .color(.white.opacity(min(0.25, max(0, t.h) * 0.4)))) }
        for r in d.ramps {
            let rect = Path { $0.addLines([v.pt(Vec2(r.x0, r.z0)), v.pt(Vec2(r.x1, r.z0)), v.pt(Vec2(r.x1, r.z1)), v.pt(Vec2(r.x0, r.z1))]); $0.closeSubpath() }
            ctx.fill(rect, with: .color(.white.opacity(0.08)))
        }
        for z in d.zones { ctx.fill(poly(z.poly), with: .color(color(z.surf).opacity(z.surf == nil ? 0.55 : 1))) }
        for b in d.bumps {
            let c = v.pt(Vec2(b.x, b.z)), r = v.k * b.r * 1.4
            ctx.fill(Path(ellipseIn: CGRect(x: c.x - r, y: c.y - r, width: 2 * r, height: 2 * r)),
                     with: .radialGradient(Gradient(colors: [(b.h > 0 ? Color.white : .black).opacity(min(0.3, abs(b.h) * 2)), .clear]), center: c, startRadius: 0, endRadius: r))
        }
        // the cup, its dish and the flag
        let cup = v.pt(h.cup), cr = v.k * Sim.CUP_R
        ctx.fill(Path(ellipseIn: CGRect(x: cup.x - cr, y: cup.y - cr, width: 2 * cr, height: 2 * cr)), with: .color(Color(hex: "#1d150e")))
        // tee mat
        let tee = v.pt(h.tee), tm = v.k * 0.14
        ctx.fill(Path(roundedRect: CGRect(x: tee.x - tm, y: tee.y - tm, width: 2 * tm, height: 2 * tm), cornerRadius: tm * 0.3), with: .color(Color.black.opacity(0.25)))
        for tb in d.tubes where tb.loop == 0 {
            for (p, a) in [(tb.a, 1.0), (tb.b, 0.6)] {
                let c = v.pt(p), r = v.k * Sim.TUBE_R
                ctx.fill(Path(ellipseIn: CGRect(x: c.x - r, y: c.y - r, width: 2 * r, height: 2 * r)), with: .color(look.color(look.tube).opacity(a)))
            }
        }
        // walls
        let wall = look.color(look.wall), ww = max(2, v.k * 2 * Sim.WALL_HALF)
        for s in h.segs {
            ctx.stroke(Path { $0.move(to: v.pt(Vec2(s.ax, s.az))); $0.addLine(to: v.pt(Vec2(s.bx, s.bz))) }, with: .color(wall), style: StrokeStyle(lineWidth: ww, lineCap: .round))
        }
        for p in d.posts {
            let c = v.pt(Vec2(p.x, p.z)), r = v.k * p.r
            ctx.fill(Path(ellipseIn: CGRect(x: c.x - r, y: c.y - r, width: 2 * r, height: 2 * r)), with: .color(p.e > 1 ? Color(hex: "#ef7d6d") : wall))
        }
        for m in d.movers {
            let s = m.state(at: now.time)
            for b in s.bars {
                ctx.stroke(Path { $0.move(to: v.pt(Vec2(b.ax, b.az))); $0.addLine(to: v.pt(Vec2(b.bx, b.bz))) }, with: .color(Color(hex: "#ef7d6d")), style: StrokeStyle(lineWidth: ww, lineCap: .round))
            }
            if s.bars.isEmpty, let r = m.r {
                let c = v.pt(Vec2(s.x, s.z)), rr = v.k * r
                ctx.fill(Path(ellipseIn: CGRect(x: c.x - rr, y: c.y - rr, width: 2 * rr, height: 2 * rr)), with: .color(Color(hex: "#6e5233")))
            }
            if m.kind == .spin, let x = m.x, let z = m.z {
                let c = v.pt(Vec2(x, z)), r = ww
                ctx.fill(Path(ellipseIn: CGRect(x: c.x - r, y: c.y - r, width: 2 * r, height: 2 * r)), with: .color(.white))
            }
        }
        // the flag over the cup
        ctx.stroke(Path { $0.move(to: cup); $0.addLine(to: CGPoint(x: cup.x, y: cup.y - v.k * 0.5)) }, with: .color(.white), lineWidth: max(2, v.k * 0.012))
        ctx.fill(Path { $0.move(to: CGPoint(x: cup.x, y: cup.y - v.k * 0.5)); $0.addLine(to: CGPoint(x: cup.x + v.k * 0.22, y: cup.y - v.k * 0.42)); $0.addLine(to: CGPoint(x: cup.x, y: cup.y - v.k * 0.34)); $0.closeSubpath() }, with: .color(look.color(look.flag)))
        // the ball, lifted by its height (a shadow stays on the ground)
        let ball = now.ball
        if ball.tube == nil && now.phase != .done {
            let b = v.pt(Vec2(ball.x, ball.z)), r = max(5, v.k * Sim.BALL_R), lift = CGFloat(max(0, ball.y - h.groundH(ball.x, ball.z))) * v.k
            ctx.fill(Path(ellipseIn: CGRect(x: b.x - r, y: b.y - r * 0.6, width: 2 * r, height: 1.4 * r)), with: .color(.black.opacity(0.25)))
            ctx.fill(Path(ellipseIn: CGRect(x: b.x - r, y: b.y - r - lift, width: 2 * r, height: 2 * r)), with: .color(Color(hex: "#fffdf7")))
            // the aim line: 1.8 m along the aim (the web's AIM_LEN)
            if now.phase == .aim {
                let a = now.aim * .pi / 180, end = v.pt(Vec2(ball.x + sin(a) * 1.8, ball.z + cos(a) * 1.8))
                ctx.stroke(Path { $0.move(to: b); $0.addLine(to: end) }, with: .color(.white.opacity(0.9)), style: StrokeStyle(lineWidth: max(3, r * 0.6), lineCap: .round, dash: [r, r * 0.8]))
            }
        }
    }
}

/// From the hole to the screen, from above: the hole fitted to the view, turned so its long side runs
/// across a landscape screen.
struct TopView {
    let size: CGSize, k: CGFloat, rot: Bool, x0: Double, z0: Double, z1: Double, ox: CGFloat, oy: CGFloat

    init(hole: Hole, size: CGSize, top: CGFloat, bottom: CGFloat, left: CGFloat, right: CGFloat) {
        var xa = Double.infinity, xb = -Double.infinity, za = Double.infinity, zb = -Double.infinity
        for f in hole.data.floors { for p in f.pts { xa = min(xa, p.x); xb = max(xb, p.x); za = min(za, p.z); zb = max(zb, p.z) } }
        let pad = 0.35
        xa -= pad; xb += pad; za -= pad; zb += pad
        let w = max(1, size.width - left - right), h = max(1, size.height - top - bottom)
        // across: z runs left to right (tee left, cup right), x down the screen
        let kUp = min(w / (xb - xa), h / (zb - za)), kAcross = min(w / (zb - za), h / (xb - xa))
        rot = kAcross > kUp
        k = rot ? kAcross : kUp
        x0 = xa; z0 = za; z1 = zb
        self.size = size
        let cw = (rot ? zb - za : xb - xa) * k, ch = (rot ? xb - xa : zb - za) * k
        ox = left + (w - cw) / 2; oy = top + (h - ch) / 2
    }
    func pt(_ p: Vec2) -> CGPoint {
        rot ? CGPoint(x: ox + (p.z - z0) * k, y: oy + (p.x - x0) * k) : CGPoint(x: ox + (p.x - x0) * k, y: oy + (z1 - p.z) * k)
    }
    /// a screen direction as a world direction
    func worldDir(_ dx: CGFloat, _ dy: CGFloat) -> Vec2 { rot ? Vec2(Double(dy), Double(dx)) : Vec2(Double(dx), Double(-dy)) }
}

/// The swing pad: touch anywhere on it, pull down for the backswing, push back up through where you
/// touched. It shows only the path your finger drew: the touch (a ball on an accent line), the pull back (white)
/// and the push through (the earned colour, or white dots when the stroke was off). The last one stays, dimmer, until the next
/// touch; before the first, an arrow showing the way back.
struct SwingPad: View {
    @Environment(\.stage) private var st
    let play: HolePlay
    let feel: Feel
    @State private var samples: [PadSample] = []
    @State private var last: (samples: [PadSample], clean: Bool)?
    @State private var struck = false
    @State private var voPower = 0.4

    var body: some View {
        let shape = RoundedRectangle(cornerRadius: st.s(Club.rBar), style: .continuous)
        Canvas { ctx, size in drawPath(ctx, size) }
            .glass(st, live: true)
            .overlay { if !samples.isEmpty { shape.strokeBorder(Club.accent, lineWidth: st.s(2.5)) } }
            .contentShape(shape)
            .gesture(DragGesture(minimumDistance: 0, coordinateSpace: .local)
                .onChanged { v in touch(v) }
                .onEnded { _ in letGo() })
        .opacity(play.phase == .aim ? 1 : 0)
        .animation(.easeOut(duration: 0.15), value: play.phase == .aim)
        // VoiceOver: swipe up or down to set the power, double-tap to putt (a dead-on stroke, as a
        // controller's trigger gives), so the hole is playable without the gesture
        .accessibilityElement(children: .ignore)
        .tag("swingPad", "swing")
        .accessibilityValue("power \(Int((voPower * 100).rounded()))")
        .accessibilityAdjustableAction { d in
            switch d { case .increment: voPower = min(1, voPower + 0.05); case .decrement: voPower = max(0.05, voPower - 0.05); default: break }
        }
        .accessibilityAction { if play.phase == .aim { play.strike(.trigger(power: voPower)) } }
    }

    /// pad points to stage px: the stroke is measured in stage px, as on the web
    private func sample(_ v: DragGesture.Value, at p: CGPoint) -> PadSample {
        PadSample(t: v.time.timeIntervalSinceReferenceDate, x: Double(p.x / st.scale), y: Double(p.y / st.scale))
    }
    private func touch(_ v: DragGesture.Value) {
        if samples.isEmpty {
            guard play.phase == .aim else { return }
            struck = false
            if play.banner { play.skipIntro() }
            samples = [sample(v, at: v.startLocation)]
            if v.location == v.startLocation { return }
        }
        guard !struck else { return }
        samples.append(sample(v, at: v.location))
        let s0 = samples[0], now = samples[samples.count - 1]
        play.swing = (back: max(0, now.y - s0.y), side: now.x - s0.x)
        Haptics.windup(max(0, now.y - s0.y) / Swing.FULL)
        if let s = Stroke.from(samples, feel: feel) {
            struck = true
            last = (samples, s.clean)
            play.strike(s)
        }
    }
    private func letGo() {
        // let go before the ball: no stroke, and the pull back still shows
        if !struck && samples.count > 1 { last = (samples, true) }
        samples = []
        play.swing = nil
    }

    /// drawn at the web's size, from the pad's own top left (src/shell.html #padPath)
    private func drawPath(_ ctx: GraphicsContext, _ size: CGSize) {
        let k = st.scale
        func line(_ y: CGFloat) { ctx.stroke(Path { $0.move(to: CGPoint(x: 22 * k, y: y)); $0.addLine(to: CGPoint(x: size.width - 22 * k, y: y)) }, with: .color(Club.accent), style: StrokeStyle(lineWidth: 4 * k, lineCap: .round)) }
        func ball(_ c: CGPoint) {
            let r = 17 * k, disc = Path(ellipseIn: CGRect(x: c.x - r, y: c.y - r, width: 2 * r, height: 2 * r))
            ctx.fill(disc, with: .radialGradient(Gradient(stops: [.init(color: .white, location: 0), .init(color: Color(hex: "#E9E9EC"), location: 0.6), .init(color: Color(hex: "#B7B9C0"), location: 1)]), center: CGPoint(x: c.x - 0.3 * r, y: c.y - 0.4 * r), startRadius: 0, endRadius: 1.6 * r))
        }
        let path: (samples: [PadSample], clean: Bool)? = samples.isEmpty ? last : (samples, true)
        guard let path, let s0 = path.samples.first else {
            // the hint: from the ball, straight back
            let x = size.width / 2, tip = 286 * k
            line(96 * k)
            ctx.stroke(Path { $0.move(to: CGPoint(x: x, y: 138 * k)); $0.addLine(to: CGPoint(x: x, y: tip)) }, with: .linearGradient(Gradient(colors: [.white.opacity(0.2), .white]), startPoint: CGPoint(x: x, y: 138 * k), endPoint: CGPoint(x: x, y: tip)), style: StrokeStyle(lineWidth: 3.5 * k, lineCap: .round))
            ctx.stroke(Path { $0.addLines([CGPoint(x: x - 14 * k, y: tip - 14 * k), CGPoint(x: x, y: tip), CGPoint(x: x + 14 * k, y: tip - 14 * k)]) }, with: .color(.white), style: StrokeStyle(lineWidth: 4 * k, lineCap: .round, lineJoin: .round))
            ball(CGPoint(x: x, y: 96 * k))
            return
        }
        let sm = path.samples, pt = { (q: PadSample) in CGPoint(x: q.x * k, y: q.y * k) }, old = samples.isEmpty ? 0.6 : 1.0
        line(pt(s0).y)
        let deep = sm.indices.max { sm[$0].y < sm[$1].y } ?? 0, w = StrokeStyle(lineWidth: 8 * k, lineCap: .round, lineJoin: .round)
        ctx.stroke(Path { $0.addLines(sm[...deep].map(pt)) }, with: .color(.white.opacity(0.95 * old)), style: w)
        // an off stroke's push stays white and breaks up: the colour is not the only sign
        if deep < sm.count - 1 { ctx.stroke(Path { $0.addLines(sm[deep...].map(pt)) }, with: .color(path.clean ? Club.earned.opacity(old) : .white.opacity(0.7 * old)), style: path.clean ? w : StrokeStyle(lineWidth: 6 * k, lineCap: .round, dash: [k, 13 * k])) }
        ball(pt(s0))
    }
}

/// one of `n` equal parts of a box, along its long side
extension CGRect {
    func divided(into n: Int, _ i: Int) -> CGRect {
        width > height ? CGRect(x: minX + width / CGFloat(n) * CGFloat(i), y: minY, width: width / CGFloat(n), height: height) : CGRect(x: minX, y: minY + height / CGFloat(n) * CGFloat(i), width: width, height: height / CGFloat(n))
    }
}

/// an aim arrow: a tap nudges a quarter degree; held, it keeps turning, faster the longer it is held
struct AimButton: View {
    @Environment(\.stage) private var st
    let glyph: ClubGlyph, id: String, label: String
    let turn: (Double) -> Void
    @State private var timer: Timer?
    var body: some View {
        Button {} label: { Ic(glyph) }
            .foregroundStyle(.white).buttonStyle(ClubButtonStyle(kind: .clear, glow: false))
            .tag(id, label)
            .simultaneousGesture(DragGesture(minimumDistance: 0)
                .onChanged { _ in
                    guard timer == nil else { return }
                    turn(Swing.NUDGE_DEG)
                    let t0 = CACurrentMediaTime()
                    let t = Timer(timeInterval: 1.0 / 60, repeats: true) { _ in
                        MainActor.assumeIsolated {
                            // a short pause, so a tap stays a nudge, then 6 deg/s rising to 45
                            let held = CACurrentMediaTime() - t0
                            if held > 0.25 { turn(min(45, 6 + 40 * (held - 0.25)) / 60) }
                        }
                    }
                    RunLoop.main.add(t, forMode: .common)
                    timer = t
                }
                .onEnded { _ in timer?.invalidate(); timer = nil })
            .onDisappear { timer?.invalidate(); timer = nil }
    }
}
