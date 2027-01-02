// Home: the hole you would carry on with, alive. A low camera drifts by the flag, the hole's number on one side of it and
// the world's character on the other, the obstacles going about their way. Now and then it glides back to the tee, a ball
// is struck along the line that proves the hole's par, and the camera follows it home, where the character is glad of it.
// Not on the main menu: there the buttons stand over the left of the picture, so the camera stays where the flag and the
// character are clear of them.
import SwiftUI
import RealityKit
import PuttXCore

@MainActor
final class HomeDirector: Director {
    let hole: Hole, night: Bool, flag: String?
    private let number: Int, world: Int, ballID: String, calm = UIAccessibility.isReduceMotionEnabled
    /// the hole's clock, which a hole in play carries on from
    private(set) var time = 0.0
    private weak var theatre: Theatre?
    private var course: LoadedCourse?
    private let props = Entity(), ball = Entity(), skin: ModelEntity, shade: ModelEntity
    private var cast: Task<(CastFigure?, CastFigure?), Never>?
    private(set) var ready = false
    /// how far through its slow drift the camera is, seconds. It holds still until its picture has been taken
    private var drift = 0.0, posed = false, since = 0.0
    private let key: String
    /// the main menu keeps a picture of its own
    var still: String? { (menu ? "menu " : "home ") + key }
    /// on the main menu the hole stands clear of the buttons, and its number stays away until the career is opened
    private(set) var menu: Bool
    private var aside: Double
    static let over = (right: 0.06, down: 0.11)
    /// the middle of the picture on the screen, -1 to 1
    private func middle(_ away: Double = 0) -> SIMD2<Float> {
        let k = aside * aside * (3 - 2 * aside)
        return [theatre!.centre * Float(1 - away) + Float(k * HomeDirector.over.right), Float(-k * HomeDirector.over.down)]
    }
    /// how far the camera is from the flag's own view, 0 to 1
    private var gone = 0.0
    func same(_ o: HomeDirector) -> Bool { key == o.key }
    var settled: Bool { posed && time > since + 1.5 }
    var pace: Pace.Rate { if case .flag = scene, opening == nil, aside == (menu ? 1 : 0), (theatre?.live ?? false) { return .idle }; return .smooth }

    // the demo putt
    private enum Scene { case flag(until: Double), out(CameraFlight, from: Double, to: Double), putt, back(CameraFlight, from: Double, to: Double) }
    private var scene = Scene.flag(until: .infinity)
    private var line: DemoLine?, planning: Task<Void, Never>?, turn = 0.0, chase: CameraFlight.End?, holed: Double?, glad = false, lastAt: SIMD3<Double>?
    static let glide = 5.0, rest = (first: 9.0, then: 20.0)

    init(hole: Hole, night: Bool, flag: String?, ball id: String, look: String, menu: Bool) {
        self.menu = menu; aside = menu ? 1 : 0
        self.hole = hole; self.night = night; self.flag = flag; ballID = id
        number = Catalog.number(of: hole.key); world = CastInfo.cast(of: Catalog.course(of: hole.key), .shared)
        skin = ModelEntity(mesh: Gear.sphere(radius: Float(Sim.BALL_R)), materials: [Gear.ballMaterial(id) ?? Gear.ballMaterial("b1") ?? SimpleMaterial()])
        var m = UnlitMaterial(color: .black)
        if let t = try? TextureResource.generate(from: PlayProps.softDisc(), options: .init(semantic: .color)) { m.color = .init(tint: .white, texture: .init(t)) }
        m.blending = .transparent(opacity: 1.0); m.writesDepth = false
        shade = ModelEntity(mesh: .generatePlane(width: Float(Sim.BALL_R * 2.5), depth: Float(Sim.BALL_R * 2.5)), materials: [m])
        ball.addChild(skin); props.addChild(ball); props.addChild(shade)
        key = "\(hole.key) \(night) \(flag ?? "") \(id) \(look)"
        let n = number, w = world
        cast = Task { async let a = Cast3D.number(n, world: w), b = Cast3D.buddy(w); return await (a, b) }
    }

    func begin(_ t: Theatre, _ c: LoadedCourse, from: Shot?) {
        theatre = t; course = c
        c.rig.stand()
        t.anchor.addChild(props)
        t.troupe.still = calm
        put(hole.tee)
        dress(c.rig)
        // back from a hole: the camera goes to the flag from where it was
        if let from, !calm { fly(from, 1.1) }
        Task { [weak self] in
            guard let self, let (n, b) = await cast?.value, theatre?.director === self else { return }
            let s = c.hero, face = s.yaw + .pi, seen = !(theatre?.live ?? false) || theatre?.cover != nil
            // under a picture that has them standing they are simply there; else they arrive
            n?.stand(at: s.number, yaw: face + 0.24, scale: s.scale); b?.stand(at: s.buddy, yaw: face - 0.2, scale: s.scale * ClubStand.small)
            digits = n
            if let n, !menu { t.troupe.enter("number", n, .rise(delay: seen ? -4 : 0.15)) }
            if let b { t.troupe.enter("buddy", b, .leap(delay: seen ? -4 : 0.4, seed: 1)) }
            ready = true
        }
        scene = .flag(until: .infinity)
        plan(HomeDirector.rest.first)
    }
    private var digits: CastFigure?
    /// from the main menu to the career, or back: the hole goes over, and its number comes up or drops away
    func show(menu m: Bool) {
        guard m != menu else { return }
        menu = m
        // whatever picture was still to be taken would be of neither
        if !posed { posed = true; since = time }
        if calm { aside = m ? 1 : 0 }
        if m { rest() } else { plan(HomeDirector.rest.first) }
        if m { theatre?.troupe.leave("number") } else if let digits { theatre?.troupe.enter("number", digits, .rise(delay: 0.1)) }
    }
    /// to the main menu: no putt goes in. From one that is under way the camera goes straight to the flag, and the ball is gone
    /// by the time it is there, back on its tee
    private func rest() {
        planning?.cancel(); line = nil
        if case .flag = scene {} else if let was = last { fly(was, 1.1); left = (gone, holed == nil) }
        scene = .flag(until: .infinity); chase = nil; lastAt = nil
    }
    /// what was broken off: how far the camera was from the flag's own view, and whether a ball was still on its way
    private var left: (gone: Double, ball: Bool)?
    /// what the camera last saw
    private var last: Shot?
    private var opening: (Shot, Double, Double)?
    private func fly(_ from: Shot, _ length: Double) { opening = (from, 0, length) }

    func end(_ t: Theatre) {
        planning?.cancel()
        t.clock = (hole.key, time)
        props.removeFromParent()
        course?.rig.stand()
    }

    /// the gold flag that is worn
    private func dress(_ rig: CourseRig) {
        guard let id = flag, rig.worn == nil, let stick = rig.anim.named("flag") else { return }
        rig.worn = id
        Task { [weak self] in
            guard let look = await GoldLook.load(), let self, course?.rig === rig else { return }
            let cup = Entity(); cup.position = SIMD3(Float(hole.cup.x), Float(hole.groundH(hole.cup.x, hole.cup.z)), Float(hole.cup.z)); rig.root.addChild(cup)
            _ = GoldDress.flag(id, number: String(number), stick: stick, cup: cup, hole: hole, look: look, glow: rig.clothGlow)
        }
    }

    // MARK: each frame
    func frame(_ dt: Double, _ t: Theatre) {
        guard let c = course else { return }
        time += dt
        for m in c.rig.movers { m.pose(hole, time, still: calm) }
        if !calm { if !c.rig.anim.isEmpty { c.rig.anim.update(time) }; c.rig.flow(dt) }
        play(dt)
        c.rig.anim.machinery(keys: keys, dt: dt, kicked: line?.pad(time - dt, time))
        aside = menu ? min(1, aside + dt / 0.55) : max(0, aside - dt / 0.55)
        var shot = camera(dt, c.hero)
        if let (from, at, length) = opening {
            let k = min(1, at / length), e = Float(k * k * (3 - 2 * k))
            shot = Shot.mix(from, shot, e); opening = k < 1 ? (from, at + dt, length) : nil
            if let l = left {
                gone = l.gone * Double(1 - e)
                if l.ball { ball.scale = SIMD3(repeating: max(0.001, 1 - e)); shade.scale = ball.scale }
                if opening == nil { left = nil; if l.ball { ball.scale = .one; put(hole.tee); ball.isEnabled = true } }
            }
        }
        t.film(shot); last = shot
        c.rig.anim.named("flag")?.scale = SIMD3(repeating: Float(c.hero.stick(1 - gone).size))
        pose(t)
        c.rig.fog(from: shot.pos)
    }

    /// the first picture of it, for the next time: once everyone stands and nothing has moved
    private func pose(_ t: Theatre) {
        guard !posed, t.live, t.cover == nil, ready, case .flag = scene, opening == nil else { return }
        if since == 0 { since = time }
        guard let still, Stills.find(still) == nil else { posed = true; since = time; return }
        guard time > since + 1.5 else { return }
        posed = true; since = time
        Task { if let i = await t.picture() { Stills.keep(i, still) } }
    }

    /// the flag's shot, or wherever the demo putt has taken the camera
    private func camera(_ dt: Double, _ s: HeroShot) -> Shot {
        let home = self.home(s)
        switch scene {
        case .flag:
            gone = 0
            if posed { drift += dt * min(1, (time - since) / 3) }
            return home
        case .out(let f, let a, let b), .back(let f, let a, let b):
            let u = (time - a) / (b - a), e = f.at(u), k = u * u * (3 - 2 * u), away: Double
            if case .out = scene { away = min(1, k) } else { away = max(0, 1 - k) }
            return shot(e, away)
        case .putt: return shot(chase ?? end(home), 1)
        }
    }
    private func end(_ s: Shot) -> CameraFlight.End { CameraFlight.End(eye: SIMD3<Double>(s.pos), look: SIMD3<Double>(s.look)) }
    /// a view from the course: `away` 0 is the flag's own lens, 1 the one a hole is played through
    private func shot(_ e: CameraFlight.End, _ away: Double) -> Shot {
        let v = theatre!.heroFov
        gone = away
        return Shot(pos: SIMD3<Float>(e.eye), look: SIMD3<Float>(e.look), fov: v + (Theatre.fov - v) * Float(away), lens: middle(away))
    }
    private func home(_ s: HeroShot) -> Shot {
        // a slow sway, a breath nearer and higher as it goes
        let a = calm ? 0 : sin(drift * 2 * .pi / 27) * 0.085, b = calm ? 0 : sin(drift * 2 * .pi / 41) * 0.04
        let v = s.turned(by: a, back: 1 + b, high: 1 + b * 2)
        return Shot(pos: SIMD3<Float>(v.eye), look: SIMD3<Float>(v.look), fov: theatre!.heroFov, lens: middle())
    }

    // MARK: the demo putt
    private func plan(_ wait: Double) {
        guard !calm, !menu else { return }
        let h = hole, from = time + wait + HomeDirector.glide
        planning = Task { [weak self] in
            // given up with this task, not worked out to the end for nobody
            let work = Task.detached(priority: .utility) { DemoLine.plan(h, after: from) }
            let d = await withTaskCancellationHandler { await work.value } onCancel: { work.cancel() }
            guard let self, !Task.isCancelled, !menu else { return }
            line = d
            // no putt goes in for a while: the camera stays by the flag
            scene = .flag(until: d.map { $0.start - HomeDirector.glide } ?? .infinity)
        }
    }
    private func put(_ p: Vec2) { keys = 0; place(SIMD3(p.x, hole.groundH(p.x, p.z), p.z)) }
    /// the switches the ball has pressed on its way
    private var keys = 0
    private func place(_ p: SIMD3<Double>) {
        ball.position = SIMD3(Float(p.x), Float(p.y + Sim.BALL_R), Float(p.z))
        let g = hole.variant(keys).groundH(p.x, p.z), up = max(0, p.y - g)
        shade.position = SIMD3(Float(p.x), Float(g + 0.002), Float(p.z)); shade.scale = SIMD3(repeating: Float(1 + up * 6))
        shade.isEnabled = up < 0.4 && hypot(p.x - hole.cup.x, p.z - hole.cup.z) >= Sim.CUP_R
    }

    private func play(_ dt: Double) {
        guard let c = course else { return }
        // three seconds of joy, the stick goes back in, and the ball is on its tee before anyone looks there again
        if let h = holed {
            stick(time < h + 2.4 ? 1 : 0, dt)
            if glad, time > h + 3.1 { glad = false; theatre?.troupe.act("buddy", .leap(delay: -4, seed: 1)) }
            if time > h + 6 { holed = nil; put(hole.tee); ball.isEnabled = true }
        }
        // a putt that was broken off by the cup: the stick goes back in
        if holed == nil, case .flag = scene, up > 0.001 { stick(0, dt) }
        switch scene {
        case .flag(let until):
            guard let line, time >= until, holed == nil else { return }
            let p = line.putts[0]; turn = p.angle * .pi / 180
            scene = .out(CameraFlight(end(home(c.hero)), low(tee, turn), over: hole, c.line), from: time, to: line.start - 0.35)
            put(hole.tee); lastAt = nil
        case .out(_, _, let to):
            if time >= to { scene = .putt; chase = low(tee, turn) }
        case .putt, .back:
            guard let line else { return }
            let b = line.ball(at: time)
            roll(b, dt)
            if case .putt = scene {
                follow(b, line, dt)
                // home for the end of it
                if time > line.end - 2.4 { scene = .back(CameraFlight(chase!, end(home(c.hero)), over: hole, c.line), from: time, to: max(line.end + 0.1, time + 2.2)) }
            } else if case .back(_, _, let to) = scene, time >= to {
                self.line = nil; scene = .flag(until: .infinity); chase = nil; plan(HomeDirector.rest.then)
            }
        }
    }
    /// the ball along its line, turning as it goes; over the lip it drops, and someone is glad
    private func roll(_ b: DemoLine.Now, _ dt: Double) {
        guard let line else { return }
        keys = b.keys
        ball.isEnabled = !b.hidden; shade.isEnabled = !b.hidden
        if let was = lastAt {
            let d = SIMD3(b.at.x - was.x, 0, b.at.z - was.z), l = hypot(d.x, d.z)
            if l > 1e-6, l < 0.3 { skin.orientation = simd_quatf(angle: Float(l / Sim.BALL_R), axis: SIMD3(Float(d.z / l), 0, Float(-d.x / l))) * skin.orientation }
        }
        lastAt = b.at
        let near = hypot(b.at.x - hole.cup.x, b.at.z - hole.cup.z), over = time - line.end
        if holed == nil { stick(near < 1.2 && b.v != .zero ? 1 : 0, dt) }
        guard over > 0 else { if !b.hidden { place(b.at) }; return }
        let k = min(1, over / 0.2), dx = b.at.x - hole.cup.x, dz = b.at.z - hole.cup.z, r = max(1e-9, hypot(dx, dz)), lim = min(r, Sim.CUP_R - Sim.BALL_R - 0.006)
        let x = hole.cup.x + dx / r * (r + (lim - r) * k), z = hole.cup.z + dz / r * (r + (lim - r) * k), y = hole.groundH(hole.cup.x, hole.cup.z) - (Sim.CUP_SINK - 0.004) * k * k
        ball.position = SIMD3(Float(x), Float(y + Sim.BALL_R), Float(z)); shade.isEnabled = false
        if holed == nil { holed = time; glad = true; theatre?.troupe.act("buddy", .cheer(delay: -0.2, height: 34, beat: 0.62)) }
    }
    private var up = 0.0
    /// the flagstick eases out of the way of a ball that is coming
    private func stick(_ want: Double, _ dt: Double) {
        guard let c = course, let f = c.rig.anim.named("flag"), let base = c.rig.flagAt else { return }
        up += (want - up) * (1 - exp(-6 * dt))
        let right = theatre!.camera.transform.matrix.columns.0, side = simd_normalize(SIMD3(right.x, 0, right.z) + SIMD3(1e-6, 0, 0))
        let to = c.hero.stick(1 - gone)
        f.position = base.translation + side * Float(to.right * up) + SIMD3(0, Float(to.up * up), 0)
        f.orientation = base.rotation * simd_quatf(angle: Float(-to.lean * up) * (side.x >= 0 ? 1 : -1), axis: [0, 0, 1])
    }
    private var tee: SIMD3<Double> { SIMD3(hole.tee.x, hole.groundH(hole.tee.x, hole.tee.z), hole.tee.z) }
    /// from close behind and low, looking past the ball to where it is going: the ground runs away to the horizon, and the
    /// ball rolls above the bar. Higher only where something stands between
    private func low(_ p: SIMD3<Double>, _ yaw: Double) -> CameraFlight.End {
        let ux = sin(yaw), uz = cos(yaw), (back, high) = hole.variant(keys).clearOf(back: 1.65, high: 0.64, x: p.x, y: p.y, z: p.z, ux: ux, uz: uz)
        var eye = p + SIMD3(-ux * back, high, -uz * back)
        eye.y = max(eye.y, hole.groundH(eye.x, eye.z) + 0.4)
        return CameraFlight.End(eye: eye, look: p + SIMD3(ux * 0.9, 0.12, uz * 0.9))
    }
    /// behind the ball as it rolls
    private func follow(_ b: DemoLine.Now, _ line: DemoLine, _ dt: Double) {
        let still = b.v == .zero, next = still && time < line.end ? line.putts.first { $0.start > time } : nil
        let want = still ? (next ?? line.putts[b.putt]).angle * .pi / 180 : hypot(b.v.x, b.v.y) > 0.3 ? atan2(b.v.x, b.v.y) : turn
        var d = want - turn; d = atan2(sin(d), cos(d)); turn += d * (1 - exp(-2.0 * dt))
        // round a loop it stays at the loop's foot
        let goal = low(b.loop ? SIMD3(b.at.x, hole.groundH(b.at.x, b.at.z) + 0.2, b.at.z) : b.at, turn)
        guard var e = chase else { chase = goal; return }
        let k = 1 - exp(-3.2 * dt); e.eye += (goal.eye - e.eye) * k; e.look += (goal.look - e.look) * k; chase = e
    }
}
