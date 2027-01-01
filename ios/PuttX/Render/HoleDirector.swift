// A hole in play, on the stage: the ball, the putter and the movers, from the web's cameras (src/game.js cameraGoal:
// behind the ball along the aim while aiming, chasing it while it rolls), and the flight that opens it.
import SwiftUI
import RealityKit
import PuttXCore

enum CourseRenderer: String { case exported, hand }

@MainActor
final class HoleDirector: Director {
    let play: HolePlay
    var hole: Hole { play.hole }
    var night: Bool { play.night }
    var flag: String? { play.worn.flag }
    private var rig: CourseRig?
    private let props = PlayProps()
    private var fx: PlayFX?
    private var gold: GoldPlay?
    private weak var theatre: Theatre?
    private var camPos: SIMD3<Float>?, camLook: SIMD3<Float>?
    private var course: LoadedCourse?
    /// the camera on its way somewhere: from the flag down to the tee, or from the cup round to the flag. How far along
    /// it is, and what the lens does meanwhile
    private struct Way { let flight: CameraFlight, from: Shot; var u = 0.0; var fast = false }
    private var way: Way?
    private var yaw: Double = 0
    /// this frame's length, for the chase camera's turn (the same at 60 or 120 Hz)
    private var frameDt = 1.0 / 60
    private var camera: PerspectiveCamera { theatre!.camera }

    var pace: Pace.Rate { done && way == nil ? .smooth : .full }

    init(play: HolePlay) {
        self.play = play
        // the hole's clock waits for its first drawn frame
        play.driveFromRenderer()
    }

    func begin(_ t: Theatre, _ c: LoadedCourse, from: Shot?) {
        theatre = t; rig = c.rig; course = c
        let r = c.rig, flag = r.anim.named("flag")
        r.stand()
        props.wear(putter: play.gear.putter, ball: play.gear.ball, tint: play.ballTint)
        t.anchor.addChild(props.root)
        if r.night { props.glow() }
        let f = PlayFX(flag: flag, night: r.night)
        if play.fromHome { f.flagSize = c.hero.flag }
        t.anchor.addChild(f.root)
        fx = f
        let g = GoldPlay(play, flag: flag, putter: props.putter, clothGlow: r.clothGlow)
        t.anchor.addChild(g.root)
        gold = g
        if let w = play.worn.flag { r.worn = w }
        yaw = play.aim * .pi / 180
        t.troupe.still = play.reduceMotion
        t.troupe.leave()
        // what moves goes on moving from where it was
        if let k = t.clock, k.hole == hole.key { play.carryOn(from: k.time) }
        t.clock = nil
        // in from the flag: where the camera stands already, or where it would stand
        if !play.reduceMotion, !play.skipIntroFlight, play.round.strokes == 0 {
            let start = from ?? hero(c), v = AimView.of(hole, x: hole.tee.x, z: hole.tee.z, yaw: yaw)
            way = Way(flight: CameraFlight(HoleDirector.end(start), CameraFlight.End(eye: v.eye, look: v.look), over: hole, c.line), from: start)
            camPos = start.pos; camLook = start.look
        }
        update(0, snap: true)
        prepare()
    }
    private static func end(_ s: Shot) -> CameraFlight.End { CameraFlight.End(eye: SIMD3<Double>(s.pos), look: SIMD3<Double>(s.look)) }
    /// home's own view of the flag
    private func hero(_ c: LoadedCourse) -> Shot { Shot(pos: SIMD3<Float>(c.hero.eye), look: SIMD3<Float>(c.hero.look), fov: theatre!.heroFov, lens: [theatre!.centre, 0]) }
    func end(_ t: Theatre) {
        waiting?.cancel()
        props.root.removeFromParent(); fx?.root.removeFromParent(); gold?.root.removeFromParent()
        rig?.stand()
    }
    func frame(_ dt: Double, _ t: Theatre) {
        if let at = play.heldAt { if !stopped { playToHeld(at, dt: dt) } } else { update(dt, snap: false) }
    }

    /// `-held 1.2`: plays the hole at a steady 60 a second up to that moment of the celebration (of the putt, with
    /// none worn), then stops there, for a screenshot
    private var stopped = false
    private func playToHeld(_ at: Double, dt: Double) {
        // the worn looks are still being made: the hole goes on as usual
        guard let gold, gold.ready else { return update(dt, snap: false) }
        stopped = true
        for _ in 0..<3600 where gold.since < at { update(1.0 / 60, snap: false) }
    }

    private func update(_ dt: Double, snap: Bool) {
        guard let rig else { return }
        // the hole steps here, on the frame it is drawn in
        if !snap { play.renderTick(dt) }
        let h = play.hole, t = play.drawTime
        // the ball, the putter, the aim line and the power ring
        props.update(play, now: CACurrentMediaTime())
        let right = camera.transform.matrix.columns.0
        if let f = fx, let c = course { f.flagSize += ((done ? c.hero.flag : 1) - f.flagSize) * (play.reduceMotion ? 1 : 1 - exp(-4 * dt)) }
        fx?.update(play, dt: dt, ball: props.ball, cameraRight: SIMD3(right.x, right.y, right.z), cameraAt: camera.position, skirt: play.look.skirt)
        // the movers, posed as updateMovers poses them
        for m in rig.movers { m.pose(h, t, still: play.reduceMotion) }
        // the scenery's own life: bats, ships, snow, embers, beacons
        if !play.reduceMotion && !rig.anim.isEmpty { rig.anim.update(t) }
        rig.anim.machinery(keys: play.ball.keys, dt: snap ? 0 : dt, kicked: play.kicked); play.kicked = nil
        frameDt = max(1.0 / 240, min(0.1, dt))
        if !play.reduceMotion { rig.flow(dt) }
        ending(dt)
        // the camera
        let goal = cameraGoal()
        var lens = Shot(pos: goal.pos, look: goal.look)
        if var w = way {
            if !snap {
                if done { w.u = min(1, w.u + dt / (play.rush ? 0.2 : play.finish.beats.camera)) }
                // a tap: the rest of the way in a sixth of a second
                else if let t = play.intro { w.u = t / play.introLength } else { w.u = min(1, w.u + dt / 0.17) }
            }
            let e = w.flight.at(w.u), k = Float(w.u * w.u * (3 - 2 * w.u)), to = w.flight.to
            // where it is going may have moved a little: the aim has been turned
            camPos = SIMD3<Float>(e.eye) + (goal.pos - SIMD3<Float>(to.eye)) * k
            camLook = SIMD3<Float>(e.look) + (goal.look - SIMD3<Float>(to.look)) * k
            lens = Shot.mix(w.from, done ? hero(course!) : lens, k)
            way = w.u < 1 ? w : nil
        } else if done, let c = course { let h = hero(c); camPos = goal.pos; camLook = goal.look; lens = h }
        else if snap || camPos == nil { camPos = goal.pos; camLook = goal.look }
        else {
            let k = Float(1 - exp(-4 * dt))
            camPos = camPos! + (goal.pos - camPos!) * k
            camLook = camLook! + (goal.look - camLook!) * k
        }
        // a heavy landing shakes the camera a little
        let sh = Float(fx?.shake ?? 0), tt = Float(play.time)
        let jolt = sh > 0.01 ? SIMD3(sin(tt * 90) * 0.03 * sh, cos(tt * 77) * 0.02 * sh, 0) : .zero
        theatre?.film(Shot(pos: camPos!, look: camLook!, fov: lens.fov, lens: lens.lens), jolt: jolt)
        gold?.update(snap ? 0 : dt, ball: props.ball, camera: camera.transform.matrix)
        rig.fog(from: camPos!)
        pointAtCup()
        markFlag()
    }

    // MARK: how it ends
    /// the camera is off round to the flag, and the result with it
    private var done = false
    private var swayed = 0.0, since = 0.0, landed = false, burst = 0, dropped = 0.0, landAt = Double.infinity
    private var waiting: Task<Void, Never>?, cast: (number: CastFigure?, buddies: [CastFigure])?
    /// the course's character, made while the hole is played
    private func prepare() {
        guard !play.party else { return }
        let world = CastInfo.cast(of: Catalog.course(of: hole.key), .shared)
        waiting = Task { try? await Task.sleep(for: .seconds(2.5)); if !Task.isCancelled { _ = await Cast3D.buddy(world) } }
    }
    /// once the ball has dropped: the score comes down beside the flag, and whoever lives here minds how it went
    private func ending(_ dt: Double) {
        guard !play.party, let c = course, let t = theatre else { return }
        let sunk = play.phase == .sinking && play.sinkFrom != nil
        if sunk || play.phase == .replay || play.phase == .done, cast == nil { cast = (nil, []); call() }
        // a plain drop has been seen in a second; a worn celebration, or the replay of an ace, comes first
        dropped += sunk ? dt : 0
        if !done, play.phase == .done || (sunk && dropped > 0.85 && play.plainDrop) {
            done = true; since = 0
            if play.reduceMotion { return }
            way = Way(flight: CameraFlight(HoleDirector.end(t.shot), CameraFlight.End(eye: c.hero.eye, look: c.hero.look), over: hole, c.line), from: t.shot)
        }
        guard done else { return }
        since += dt; play.resultAge = since
        let f = play.finish, b = f.beats, cup = c.hero.cup
        if play.rush, !rushed { rushed = true; since = max(since, b.over(stars: 3, paid: true)); t.troupe.arrive() }
        if !landed, on, since >= landAt || rushed {
            landed = true
            SFX.thud(f.shake); Haptics.thud(f.shake)
            play.fx.append(.shake(f.shake * 0.55))
            play.fx.append(.puff(kind: "dust", at: c.hero.number, n: Int(10 + 24 * f.shake)))
        }
        while landed, burst < f.bursts.count, since >= min(landAt, b.land) + f.bursts[burst] {
            // over the flag, then either side of it
            let side = [0.0, -1, 1, 0.5, -0.5][burst % 5] * 0.7 * c.hero.scale, y = c.hero.yaw
            play.fx.append(.burst(at: cup + SIMD3(-cos(y) * side, 0.35 * c.hero.scale, sin(y) * side), n: burst == 0 ? 90 : 60)); burst += 1
        }
        if way == nil, since > b.over(stars: 3, paid: true) - 0.6 { play.showAgain = true }
    }
    private var rushed = false, on = false
    private func call() {
        guard let c = course else { return }
        let score = play.strokes, world = CastInfo.cast(of: Catalog.course(of: hole.key), .shared), f = play.finish
        waiting?.cancel()
        waiting = Task { [weak self] in
            async let n = Cast3D.number(score, world: world)
            var them: [CastFigure] = []
            for _ in 0..<f.crowd { if let b = await Cast3D.buddy(world) { them.append(b) } }
            let number = await n
            // they come on once the camera is on its way to them
            while let self, !done, !Task.isCancelled { try? await Task.sleep(for: .milliseconds(16)) }
            guard let self, !Task.isCancelled, theatre?.director === self else { return }
            enter(number, them, c)
        }
    }
    private func enter(_ n: CastFigure?, _ them: [CastFigure], _ c: LoadedCourse) {
        guard let t = theatre else { return }
        let s = c.hero, face = s.yaw + .pi, f = play.finish, b = f.beats
        on = true; landAt = max(since + 0.34, b.land)
        if let n {
            // a little smaller than at home: the hole and its par are written over it
            n.stand(at: s.number, yaw: face + 0.24, scale: s.scale * 0.88)
            t.troupe.enter("number", n, .drop(at: landAt - since, from: f.fall, lean: f == .double ? -8 : 0))
        }
        func act(_ i: Int) -> CastAct {
            let d = max(0, b.land - 0.25 - since) + Double(i) * 0.12
            switch f {
            case .ace: return .cheer(delay: d, height: 52, beat: 0.62 + Double(i) * 0.03)
            case .eagle: return .cheer(delay: d, height: 44, beat: 0.66 + Double(i) * 0.03)
            case .birdie: return .cheer(delay: d, height: 32, beat: 0.7)
            case .par: return .leap(delay: d, seed: 0.217)
            case .bogey, .double: return .slump(delay: d)
            }
        }
        if let one = them.first { one.stand(at: s.buddy, yaw: face - 0.2, scale: s.scale * ClubStand.small); t.troupe.enter("buddy", one, act(0)) }
        // two more behind, a little smaller, where there is room for them
        let right = SIMD3(-cos(s.yaw), 0, sin(s.yaw)), ahead = SIMD3(sin(s.yaw), 0, cos(s.yaw)), small = 0.62
        var i = 1
        for (out, deep) in [(-0.46, 0.5), (0.5, 0.42), (-0.2, 0.85), (0.24, 0.85), (-0.62, 0.2), (0.75, 0.1)] where i < them.count {
            let p = s.buddy + right * (out * s.scale) + ahead * (deep * s.scale), half = 0.36 * small * s.scale, on = hole.onFloor(s.buddy.x, s.buddy.z)
            let y = on ? hole.groundH(p.x, p.z) : s.buddy.y
            let clear = [-1.0, 0, 1].allSatisfy { u in
                let q = p + right * (u * half * 1.1)
                return hole.onFloor(q.x, q.z) == on && !hole.inSweep(q.x, q.z, 0.03) && !c.line.blocked(q.x, q.z, y + 0.02, y + s.scale * small) && hypot(q.x - hole.cup.x, q.z - hole.cup.z) > Sim.CUP_R + 0.05
            }
            guard clear, abs(y - s.buddy.y) < 0.08, i == 1 || simd_distance(p, SIMD3<Double>(them[1].root.position)) > half * 2 else { continue }
            them[i].stand(at: SIMD3(p.x, y, p.z), yaw: face - 0.2, scale: s.scale * small); t.troupe.enter("friend \(i)", them[i], act(i)); i += 1
        }
        if play.rush { t.troupe.arrive() }
    }

    /// where the flag stands on the screen, for the panels over it
    private func markFlag() {
        let h = play.hole
        guard play.phase == .aim, !play.overview, play.cupMark == nil, let v = theatre?.view, v.window != nil else { if play.flagAt != nil { play.flagAt = nil }; return }
        let foot = SIMD3(Float(h.cup.x), Float(h.groundH(h.cup.x, h.cup.z)), Float(h.cup.z)), eye = camera.position(relativeTo: nil)
        let tall = Float(AimView.flag * AimView.grow(hypot(Double(eye.x) - h.cup.x, Double(eye.z) - h.cup.z)))
        guard let a = v.project(foot + [0, tall, 0]), let b = v.project(foot) else { return }
        let top = v.convert(a, to: nil), low = v.convert(b, to: nil)
        if let o = play.flagAt, hypot(o.top.x - top.x, o.top.y - top.y) < 1.5, hypot(o.foot.x - low.x, o.foot.y - low.y) < 1.5 { return }
        play.flagAt = (top, low)
    }

    /// a cup out of the picture is pointed at from the screen's top edge, while aiming
    private func pointAtCup() {
        let h = play.hole
        guard play.phase == .aim, !play.overview, let t = theatre, let v = t.view.window == nil ? nil : t.view else { if play.cupMark != nil { play.cupMark = nil }; return }
        let cup = SIMD3(Float(h.cup.x), Float(h.groundH(h.cup.x, h.cup.z)), Float(h.cup.z)), to = cup - camera.position(relativeTo: nil), eye = camera.transform.matrix.columns
        let side = Double(simd_dot(to, SIMD3(eye.0.x, eye.0.y, eye.0.z))), ahead = -simd_dot(to, SIMD3(eye.2.x, eye.2.y, eye.2.z)), left = max(0, t.hung)
        let r = CGRect(x: 0, y: 0, width: v.bounds.width - abs(t.hung), height: v.bounds.height), inset = max(24, v.window?.safeAreaInsets.left ?? 0) + 16
        // behind the camera it is drawn nowhere
        let m = ahead > 0.05 ? v.project(cup).flatMap { CupMark.place(CGPoint(x: $0.x - left, y: $0.y), in: r, inset: inset) } : CupMark.place(behind: side, in: r, inset: inset)
        if let m, let o = play.cupMark, abs(o.x - m.x) < 0.5, abs(o.turn - m.turn) < 0.01 { return }
        if m == nil && play.cupMark == nil { return }
        play.cupMark = m
    }

    /// src/game.js cameraGoal, aiming and rolling
    private func cameraGoal() -> (pos: SIMD3<Float>, look: SIMD3<Float>) {
        let h = play.hole
        // round the flag, as home has it: a slow sway once it is there
        if done, let c = course {
            swayed += way == nil && !play.reduceMotion ? frameDt : 0
            let v = c.hero.turned(by: sin(swayed * 2 * .pi / 23) * 0.07)
            return (SIMD3<Float>(v.eye), SIMD3<Float>(v.look))
        }
        if play.overview { return overviewGoal(h) }
        // the ace replay: low, beside the ball's path, looking across it
        if play.phase == .replay, let r = play.replay {
            let b = r.ball, v = hypot(b.vx, b.vz), ux = v > 0.05 ? b.vx / v : 0, uz = v > 0.05 ? b.vz / v : 1
            let x = b.x - uz * 0.9 * r.side - ux * 0.5, z = b.z + ux * 0.9 * r.side - uz * 0.5
            return (SIMD3(Float(x), Float(max(b.y, h.groundH(x, z)) + 0.35), Float(z)), SIMD3(Float(b.x), Float(b.y + 0.05), Float(b.z)))
        }
        return aimGoal()
    }
    private func overviewGoal(_ h: Hole) -> (SIMD3<Float>, SIMD3<Float>) {
        let B = Terrain.bounds(h), hi = max(B.x1 - B.x0, (B.z1 - B.z0) * 1.7) * 0.75 + 2
        return (SIMD3(Float(B.cx), Float(hi), Float(B.cz - hi * 0.3)), SIMD3(Float(B.cx), 0, Float(B.cz)))
    }
    private func aimGoal() -> (pos: SIMD3<Float>, look: SIMD3<Float>) {
        let h = play.hole, b = play.ball
        if play.overview {
            // the whole hole from above, a little behind the tee
            let B = Terrain.bounds(h), hi = max(B.x1 - B.x0, (B.z1 - B.z0) * 1.7) * 0.75 + 2
            return (SIMD3(Float(B.cx), Float(hi), Float(B.cz - hi * 0.3)), SIMD3(Float(B.cx), 0, Float(B.cz)))
        }
        // the drop: swoop in over the lip and look down into the cup, steeply enough to see the ball come to rest in it
        if play.phase == .sinking && !play.reduceMotion, let f = play.sinkFrom {
            let dx = h.cup.x - f.x, dz = h.cup.z - f.z, d = max(1e-6, hypot(dx, dz)), cy = h.groundH(h.cup.x, h.cup.z)
            // a worn celebration is seen from further back, and lower down
            let g = GoldFX.view(ace: play.goldAce, sink: play.worn.sink != nil), back = g.k > 1 ? 0.42 * g.k : 0.25, x = h.cup.x - dx / d * back, z = h.cup.z - dz / d * back
            let y = g.k > 1 ? max(cy + 0.36 * g.k, h.groundH(x, z) + 0.3) : cy + 0.46
            return (SIMD3(Float(x), Float(y), Float(z)), SIMD3(Float(h.cup.x), Float(cy - 0.08 + g.up), Float(h.cup.z)))
        }
        let aiming = play.phase == .aim
        if aiming { yaw = play.facing * .pi / 180 }
        else if hypot(b.vx, b.vz) > 0.5 {
            var d = atan2(b.vx, b.vz) - yaw
            d = atan2(sin(d), cos(d))
            yaw += d * (1 - exp(-2.2 * frameDt))
        }
        let ux = sin(yaw), uz = cos(yaw), d = play.drawBall, now = h.variant(b.keys)
        // down a pipe the camera waits at its far end; round a loop it stays with the ball, at the loop's foot
        let pipe = b.tube.flatMap { $0.def.loop == 0 ? $0.def : nil }
        let bx = pipe?.b.x ?? d.x, bz = pipe?.b.z ?? d.z
        let by = pipe.map { h.groundH($0.b.x, $0.b.z) } ?? (b.tube == nil ? d.y : h.groundH(b.x, b.z) + 0.2)
        if aiming { let v = AimView.of(now, SIMD3(bx, by, bz), yaw: yaw); return (SIMD3<Float>(v.eye), SIMD3<Float>(v.look)) }
        var back = 1.25, high = 1.0
        // something stands between: up and over it, as far from the ball as before
        if b.tube == nil { (back, high) = now.clearOf(back: back, high: high, x: bx, y: by, z: bz, ux: ux, uz: uz) }
        var pos = SIMD3(bx - ux * back, by + high, bz - uz * back)
        pos.y = max(pos.y, h.groundH(pos.x, pos.z) + 0.45)
        return (SIMD3<Float>(pos), SIMD3<Float>(SIMD3(bx, by, bz)))
    }
}
