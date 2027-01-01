// What the player handles on the course, after src/game.js: the ball (its band and mark, a soft
// contact shadow, turning by its own spin), the putter (it draws back with the swing, never into a
// wall, and follows through), the aim line (the ball's real first 1.8 m at half pace, draped over the
// ground, with an arrowhead) and the power ring that fills with the backswing.
import Foundation
import RealityKit
import UIKit
import SwiftUI
import PuttXCore

@MainActor
final class PlayProps {
    let root = Entity()
    let ball: ModelEntity
    private let shadow: ModelEntity
    let putter = Entity()
    private let ribbon = ModelEntity()
    private let ring = ModelEntity()
    private var ribbonKey = ""
    /// the aim line and the power ring change every frame you drag or pull: each is one mesh written in
    /// place, since a new MeshResource a frame stalls RealityKit's commit on the main thread
    private var ribbonMesh: LowLevelMesh?, ringMesh: LowLevelMesh?, ringHot: Bool?
    private static let RIBBON_PTS = 150, RING_SEG = 48
    private var ringFill = -1.0
    private var lastSimTime: Double?
    /// a party's ball wears its player's colour
    private var tinted = false
    private var lastNow: CFTimeInterval?
    /// the hole's gold lost ball, bobbing and turning over a pulsing ring (src/game.js syncLost)
    private let lost = Entity()
    private let gold: ModelEntity
    private let goldRing: ModelEntity
    /// the ghost of your best run, see-through
    private let ghost: ModelEntity
    private enum Dress { case best, guide, coach }
    private var ghostDress = Dress.best
    /// where the coach says this pull stops: gold rings on the green
    private let mark: ModelEntity
    /// the slope read's arrows, built when it is first turned on
    private var read: ModelEntity?
    /// the putt tracer's painted line
    private let tracer = ModelEntity()
    private var tracedShown = -1

    static let PUTTER_SCALE: Float = 0.83, BACK_M = 0.36, GAP = 0.006, HEAD_W = 0.17, HEAD_D = 0.07, HEAD_H = 0.042

    init() {
        var m = PhysicallyBasedMaterial()
        if let t = try? TextureResource.generate(from: PlayProps.ballSkin(), options: .init(semantic: .color)) { m.baseColor = .init(tint: .white, texture: .init(t)) }
        m.roughness = 0.45; m.clearcoat = 1.0; m.clearcoatRoughness = 0.07
        ball = ModelEntity(mesh: Gear.sphere(radius: Float(Sim.BALL_R)), materials: [m])

        var gm = PhysicallyBasedMaterial()
        gm.baseColor = .init(tint: UIColor(red: 1, green: 0.79, blue: 0.29, alpha: 1)); gm.metallic = 0.7; gm.roughness = 0.28
        gm.emissiveColor = .init(color: UIColor(red: 0.35, green: 0.23, blue: 0, alpha: 1)); gm.emissiveIntensity = 1
        gold = ModelEntity(mesh: .generateSphere(radius: Float(Sim.BALL_R * 0.9)), materials: [gm])
        var rm = UnlitMaterial(color: UIColor(red: 1, green: 0.91, blue: 0.63, alpha: 1))
        rm.blending = .transparent(opacity: 0.7); rm.faceCulling = .none; rm.writesDepth = false
        goldRing = ModelEntity(mesh: PlayProps.annulus(inner: Float(Sim.BALL_R * 1.3), outer: Float(Sim.BALL_R * 1.75)), materials: [rm])
        goldRing.position.y = 0.004
        lost.addChild(gold); lost.addChild(goldRing)
        var ghm = UnlitMaterial(color: UIColor(red: 0.75, green: 0.9, blue: 0.96, alpha: 1))
        ghm.blending = .transparent(opacity: 0.45); ghm.writesDepth = false
        ghost = ModelEntity(mesh: .generateSphere(radius: Float(Sim.BALL_R)), materials: [ghm])

        var mm = UnlitMaterial(color: UIColor(red: 1, green: 0.784, blue: 0.239, alpha: 1))
        mm.blending = .transparent(opacity: 0.95); mm.faceCulling = .none; mm.writesDepth = false
        mark = ModelEntity(mesh: PlayProps.annulus(inner: 0.085, outer: 0.11, segments: 40), materials: [mm])
        mark.addChild(ModelEntity(mesh: PlayProps.annulus(inner: 0, outer: 0.03), materials: [mm]))

        var sm = UnlitMaterial(color: .black)
        if let t = try? TextureResource.generate(from: PlayProps.softDisc(), options: .init(semantic: .color)) { sm.color = .init(tint: .white, texture: .init(t)) }
        sm.blending = .transparent(opacity: 1.0); sm.writesDepth = false
        shadow = ModelEntity(mesh: .generatePlane(width: Float(Sim.BALL_R * 2.5), depth: Float(Sim.BALL_R * 2.5)), materials: [sm])

        // the putter: a blade head with a sight line, the shaft rising from the heel toward the hands
        let metal: (UIColor) -> PhysicallyBasedMaterial = { c in var p = PhysicallyBasedMaterial(); p.baseColor = .init(tint: c); p.roughness = 0.3; p.metallic = 0.85; return p }
        let head = ModelEntity(mesh: .generateBox(size: [Float(PlayProps.HEAD_W), Float(PlayProps.HEAD_H), Float(PlayProps.HEAD_D)], cornerRadius: 0.004), materials: [metal(UIColor(red: 0.79, green: 0.81, blue: 0.84, alpha: 1))])
        head.position = [0, Float(PlayProps.HEAD_H) / 2, -Float(PlayProps.HEAD_D) / 2]
        var white = PhysicallyBasedMaterial(); white.baseColor = .init(tint: .white); white.roughness = 0.5
        let line = ModelEntity(mesh: .generateBox(size: [0.004, 0.002, Float(PlayProps.HEAD_D) * 0.7]), materials: [white])
        line.position = [0, Float(PlayProps.HEAD_H) + 0.001, -Float(PlayProps.HEAD_D) / 2]
        let shaft = Entity()
        shaft.position = [Float(PlayProps.HEAD_W) * 0.36, Float(PlayProps.HEAD_H), -Float(PlayProps.HEAD_D) * 0.5]
        shaft.orientation = simd_quatf(angle: -0.2, axis: [0, 0, 1]) * simd_quatf(angle: 0.12, axis: [1, 0, 0])
        let rod = ModelEntity(mesh: .generateCylinder(height: 0.62, radius: 0.0065), materials: [metal(UIColor(red: 0.85, green: 0.87, blue: 0.89, alpha: 1))])
        rod.position.y = 0.31
        var gripM = PhysicallyBasedMaterial(); gripM.baseColor = .init(tint: UIColor(red: 0.29, green: 0.22, blue: 0.15, alpha: 1)); gripM.roughness = 0.9
        let grip = ModelEntity(mesh: .generateCylinder(height: 0.2, radius: 0.014), materials: [gripM])
        grip.position.y = 0.56
        shaft.addChild(rod); shaft.addChild(grip)
        putter.addChild(head); putter.addChild(line); putter.addChild(shaft)
        putter.scale = SIMD3(repeating: PlayProps.PUTTER_SCALE)

        for e in [ball, shadow, putter, ribbon, ring, lost, ghost, mark] as [Entity] { root.addChild(e) }
    }

    func update(_ play: HolePlay, now: CFTimeInterval) {
        let h = play.hole, b = play.ball
        // the ball, turned by its own spin over the sim time that passed; a resting ball does not turn
        let visible = (b.tube == nil || b.tube!.def.loop != 0) && (play.phase != .done || (play.again != nil && !play.againHidden)) && !play.swallowed
        ball.isEnabled = visible
        // teed up with its face to the player, who looks down at it from behind (src/game.js startHole)
        if lastSimTime == nil || play.time < lastSimTime! {
            ball.orientation = simd_quatf(angle: Float((play.aim + 180) * .pi / 180), axis: [0, 1, 0]) * simd_quatf(angle: -0.7, axis: [1, 0, 0])
        }
        let simDt = min(0.1, max(0, play.time - (lastSimTime ?? play.time)))
        lastSimTime = play.time
        let w = SIMD3(Float(b.wx), Float(b.wy), Float(b.wz)), wl = simd_length(w)
        // the ace replay turns it too, at the replay's 70% pace (the hole clock runs at full speed there)
        let spinDt = play.phase == .replay ? simDt * 0.7 : simDt
        if (play.phase == .roll || play.phase == .drift || (play.phase == .replay && play.replay?.done == false) || (play.phase == .done && play.againRolls)) && wl > 1e-6 {
            ball.orientation = simd_quatf(angle: wl * Float(spinDt), axis: w / wl) * ball.orientation
        }
        let d = play.drawBall
        ball.position = SIMD3(Float(d.x), Float(d.y + Sim.BALL_R), Float(d.z))
        // lifted from where it stopped against a rail and set down where the rule puts it
        if let f = play.placeFrom, !play.reduceMotion, play.placeT < 0.35 {
            play.placeT += min(0.1, max(0, now - (lastNow ?? now)))
            let k = min(1, play.placeT / 0.35), e = k * k * (3 - 2 * k)
            ball.position = SIMD3(Float(f.x + (b.x - f.x) * e), Float(b.y + Sim.BALL_R + sin(k * .pi) * 0.04), Float(f.z + (b.z - f.z) * e))
        }
        lastNow = now
        // its shadow: on the ground under it, fading and spreading as it lifts
        let gy = h.groundH(d.x, d.z), up = max(0, d.y - gy)
        shadow.isEnabled = visible && up < 0.4 && hypot(d.x - h.cup.x, d.z - h.cup.z) >= Sim.CUP_R
        shadow.position = SIMD3(Float(d.x), Float(gy + 0.002), Float(d.z))
        shadow.scale = SIMD3(repeating: Float(1 + up * 6))

        let demo = play.demo
        ghost.isEnabled = play.ghostVisible || demo.ball != nil
        mark.isEnabled = demo.mark != nil
        if let m = demo.mark {
            let at = m.at
            // it lies on the slope it is on
            let (gx, gz) = h.groundGrad(at.x, at.z), up = simd_normalize(SIMD3(Float(-gx), 1, Float(-gz)))
            mark.position = SIMD3(Float(at.x), Float(h.groundH(at.x, at.z) + 0.012), Float(at.z))
            mark.orientation = simd_quatf(from: [0, 1, 0], to: up)
        }
        // the guide is green, your best is sky blue, and the coach's is a ball, nearly
        let dress: Dress = demo.ball != nil ? .coach : play.ghost?.auto == true ? .guide : .best
        if dress != ghostDress, var m = ghost.model?.materials.first as? UnlitMaterial {
            ghostDress = dress
            m.color.tint = switch dress { case .coach: .white; case .guide: UIColor(red: 0.62, green: 0.95, blue: 0.63, alpha: 1); case .best: UIColor(red: 0.75, green: 0.9, blue: 0.96, alpha: 1) }
            m.blending = .transparent(opacity: dress == .coach ? 0.85 : 0.45)
            ghost.model?.materials = [m]
        }
        updateRead(play)
        updateTrace(play)
        if let b = demo.ball ?? play.ghost?.ball, ghost.isEnabled { ghost.position = SIMD3(Float(b.x), Float(b.y + Sim.BALL_R), Float(b.z)); if b.tube != nil { ghost.isEnabled = false } }
        // the lost ball, until it is found
        if let s = play.lostSpot, !play.lostGot, play.phase != .done, play.phase != .replay {
            lost.isEnabled = true
            let t = Float(play.reduceMotion ? 0 : play.time)
            lost.position = SIMD3(Float(s.x), Float(h.groundH(s.x, s.z)), Float(s.z))
            gold.position.y = Float(Sim.BALL_R * 0.55) + sin(t * 2.4) * 0.01
            gold.orientation = simd_quatf(angle: t * 1.5, axis: [0, 1, 0])
            goldRing.scale = SIMD3(repeating: 1 + (sin(t * 3) + 1) * 0.15)
        } else { lost.isEnabled = false }

        updatePutter(play, now: now)
        updateRibbon(play)
        updateRing(play)
    }

    /// neon night: the ball lights up under the black light, inside a soft halo (src/game.js tickNight)
    func glow() {
        PlayProps.litInTheDark(putter, 0.6)
        if var m = ball.model?.materials.first as? PhysicallyBasedMaterial {
            // a skin that glows brings its own light; any other shines in its own colours under the black light
            // (a texture adds to the colour here), and a party's plain ball in its player's
            if m.emissiveColor.texture == nil {
                m.emissiveColor = tinted ? .init(color: m.baseColor.tint) : .init(color: .black, texture: m.baseColor.texture)
                m.emissiveIntensity = 0.7
            } else { m.emissiveIntensity = max(m.emissiveIntensity, 0.7) }
            ball.model?.materials = [m]
        }
        // a ring of light round the ball, clear in the middle so its colours show; the green does not cut it off
        var h = UnlitMaterial(color: UIColor(red: 0.85, green: 0.96, blue: 1, alpha: 1)); h.writesDepth = false; h.readsDepth = false
        guard let t = try? TextureResource.generate(from: PlayProps.haloRing(), options: .init(semantic: .raw)) else { return }
        h.blending = .transparent(opacity: .init(scale: 1, texture: .init(t)))
        let wide = Float(Sim.BALL_R * 8), halo = ModelEntity(mesh: .generatePlane(width: wide, height: wide), materials: [h])
        halo.components.set(BillboardComponent())
        ball.addChild(halo)
    }
    /// the club brings a little light of its own at night: black light alone leaves its metal black on the green. So do the cast
    static func litInTheDark(_ e: Entity, _ k: Float = 0.3) {
        if let part = e as? ModelEntity, let ms = part.model?.materials {
            part.model?.materials = ms.map { m in
                guard var p = m as? PhysicallyBasedMaterial, p.emissiveColor.texture == nil else { return m }
                var glow: CGFloat = 0; p.emissiveColor.color.getWhite(&glow, alpha: nil)
                if glow > 0 { return m }   // it glows already
                p.emissiveColor = p.baseColor.texture == nil ? .init(color: p.baseColor.tint) : .init(color: .black, texture: p.baseColor.texture)
                p.emissiveIntensity = k; return p
            }
        }
        for c in e.children { litInTheDark(c, k) }
    }
    /// the equipped gear from the pro shop: its putter (head and all) and its ball's skin
    func wear(putter id: String, ball bid: String, tint: String? = nil) {
        if let p = Gear.putter(id) ?? Gear.putter("p1") {
            for c in Array(putter.children) { c.removeFromParent() }
            for c in Array(p.children) { putter.addChild(c) }
        }
        tinted = tint != nil
        if var m = Gear.ballMaterial(bid) ?? Gear.ballMaterial("b1") {
            if let t = tint, var p = m as? PhysicallyBasedMaterial { p.baseColor.tint = UIColor(Color(hex: t)); m = p }
            ball.model?.materials = [m]
        }
    }

    // MARK: the putter
    /// how far back the head can go before it would touch a wall, a post, a cliff or leave the floor (src/game.js putterRoom)
    static func room(_ h: Hole, _ b: Ball, _ aim: Double) -> Double {
        let a = aim * .pi / 180, ux = sin(a), uz = cos(a), px = cos(a), pz = -sin(a)
        func clear(_ d: Double) -> Bool {
            for dd in [0, HEAD_D] { for w in [-HEAD_W / 2, 0, HEAD_W / 2] {
                let back = Sim.BALL_R + GAP + d + dd, x = b.x - ux * back + px * w, z = b.z - uz * back + pz * w
                if !h.onFloor(x, z) || abs(h.groundH(x, z) - b.y) > 0.05 { return false }
                if h.segs.contains(where: { s in let p = closestOnSeg(s.ax, s.az, s.bx, s.bz, x, z); return hypot(x - p.0, z - p.1) < Sim.WALL_HALF + 0.004 }) { return false }
                if h.data.posts.contains(where: { hypot(x - $0.x, z - $0.z) < $0.r + 0.004 }) { return false }
            } }
            return true
        }
        if !clear(0) { return -1 }
        var d = 0.0
        while d < BACK_M * 1.2 && clear(d + 0.01) { d += 0.01 }
        return d
    }
    private var roomCache: (key: String, room: Double)?
    private func updatePutter(_ play: HolePlay, now: CFTimeInterval) {
        let h = play.hole, b = play.ball
        if let at = play.struckAt, now - at < 0.7, let c = play.contactPose {
            // the follow-through: the head carries on along the old line, then lifts away
            let t = now - at, k = min(1, t / 0.18), lift = max(0, t - 0.3) * 0.8, a = c.aim * .pi / 180
            let dist = min(0.14, (Sim.MIN_V + (Sim.MAX_V - Sim.MIN_V) * (play.lastStroke?.power ?? c.speed)) * 0.05)
            putter.isEnabled = true
            putter.position = SIMD3(Float(c.x + sin(a) * dist * k), Float(c.y + lift), Float(c.z + cos(a) * dist * k))
            return
        }
        guard play.phase == .aim, !play.overview, b.tube == nil else { putter.isEnabled = false; return }
        let key = "\(b.x),\(b.z),\(jsFixed(play.facing, 2))"
        let room = roomCache?.key == key ? roomCache!.room : PlayProps.room(h.variant(b.keys), b, play.facing)
        roomCache = (key, room)
        putter.isEnabled = room >= 0
        guard room >= 0 else { return }
        let back = (play.swing?.back ?? play.demo.back).map { min(room, min(1.15, $0 / Swing.FULL) * PlayProps.BACK_M) } ?? min(room, 0.004)
        let side = play.swing.map { max(-1.5, min(1.5, $0.side / Swing.FACE_HALF)) * 0.03 } ?? 0
        let a = play.facing * .pi / 180, ux = sin(a), uz = cos(a), px = cos(a), pz = -sin(a)
        let r = Sim.BALL_R + PlayProps.GAP + back, x = b.x - ux * r + px * side, z = b.z - uz * r + pz * side
        putter.position = SIMD3(Float(x), Float(h.groundH(x, z) + 0.002), Float(z))
        putter.orientation = simd_quatf(angle: Float(a), axis: [0, 1, 0])
        play.contactPose = (x, h.groundH(x, z) + 0.002, z, play.aim, play.lastStroke?.power ?? 0.5)
    }

    // MARK: the aim line
    private func updateRibbon(_ play: HolePlay) {
        let show = play.phase == .aim && !play.overview && play.ball.tube == nil
        ribbon.isEnabled = show
        guard show else { return }
        let pts = play.aimPath()
        guard pts.count >= 2 else { ribbon.isEnabled = false; return }
        let key = "\(pts.count),\(pts[0]),\(pts[pts.count - 1])"
        guard key != ribbonKey else { return }
        ribbonKey = key
        let w = 0.012, m = min(pts.count, PlayProps.RIBBON_PTS)
        func side(_ i: Int) -> (Double, Double) {
            let a = pts[max(0, i - 1)], c = pts[min(m - 1, i + 1)], dx = c.x - a.x, dz = c.z - a.z, d = max(1e-9, hypot(dx, dz))
            return (dz / d, -dx / d)
        }
        var pos: [SIMD3<Float>] = [], idx: [UInt32] = []
        for i in 0..<m {
            let p = pts[i], (sx, sz) = side(i)
            pos.append(SIMD3(Float(p.x + sx * w), Float(p.y), Float(p.z + sz * w)))
            pos.append(SIMD3(Float(p.x - sx * w), Float(p.y), Float(p.z - sz * w)))
            if i < m - 1 { let k = UInt32(i * 2); idx += [k, k + 1, k + 2, k + 1, k + 3, k + 2] }
        }
        // the arrowhead, along the last heading: no wider than the ball and ending where it would, so a
        // line that runs out against a rail never pokes into it
        let p = pts[m - 1], (sx, sz) = side(m - 1), ux = -sz, uz = sx, k = UInt32(pos.count), hw = Sim.BALL_R
        pos.append(SIMD3(Float(p.x + sx * hw - ux * 0.035), Float(p.y), Float(p.z + sz * hw - uz * 0.035)))
        pos.append(SIMD3(Float(p.x - sx * hw - ux * 0.035), Float(p.y), Float(p.z - sz * hw - uz * 0.035)))
        pos.append(SIMD3(Float(p.x + ux * 0.01), Float(p.y), Float(p.z + uz * 0.01)))
        idx += [k, k + 1, k + 2]
        if ribbonMesh == nil, let lm = PlayProps.liveMesh(vertices: PlayProps.RIBBON_PTS * 2 + 3, indices: (PlayProps.RIBBON_PTS - 1) * 6 + 3), let mesh = try? MeshResource(from: lm) {
            var mat = UnlitMaterial(color: UIColor(red: 1, green: 0.99, blue: 0.97, alpha: 1))
            mat.blending = .transparent(opacity: 0.9); mat.faceCulling = .none; mat.writesDepth = false
            ribbon.model = ModelComponent(mesh: mesh, materials: [mat])
            ribbonMesh = lm
        }
        if let lm = ribbonMesh { PlayProps.write(lm, pos, idx) }
    }

    // MARK: the power ring
    private func updateRing(_ play: HolePlay) {
        let pw = (play.swing?.back ?? play.demo.back).map { min(1, $0 / Swing.FULL) } ?? 0
        ring.isEnabled = pw > 0.01 && play.phase == .aim
        guard ring.isEnabled else { ringFill = -1; return }
        let b = play.ball
        ring.position = SIMD3(Float(b.x), Float(b.y + 0.006), Float(b.z))
        guard abs(pw - ringFill) > 0.008 else { return }
        ringFill = pw
        let r0 = Sim.BALL_R * 1.6, r1 = Sim.BALL_R * 2.3, n = max(2, Int(Double(PlayProps.RING_SEG) * pw)), sweep = max(0.01, pw * .pi * 2)
        var pos: [SIMD3<Float>] = [], idx: [UInt32] = []
        for i in 0...n {
            let a = .pi / 2 + sweep * Double(i) / Double(n)
            pos.append(SIMD3(Float(cos(a) * r0), 0, Float(-sin(a) * r0))); pos.append(SIMD3(Float(cos(a) * r1), 0, Float(-sin(a) * r1)))
            if i < n { let k = UInt32(i * 2); idx += [k, k + 1, k + 2, k + 1, k + 3, k + 2] }
        }
        if ringMesh == nil, let lm = PlayProps.liveMesh(vertices: (PlayProps.RING_SEG + 1) * 2, indices: PlayProps.RING_SEG * 6), let mesh = try? MeshResource(from: lm) {
            ring.model = ModelComponent(mesh: mesh, materials: [UnlitMaterial()])
            ringMesh = lm
        }
        // the colour only changes as it turns hot, so the material is set only then
        let hot = pw > 0.85
        if hot != ringHot {
            ringHot = hot
            var mat = UnlitMaterial(color: hot ? UIColor(red: 0.94, green: 0.49, blue: 0.43, alpha: 1) : UIColor(red: 1, green: 0.84, blue: 0.43, alpha: 1))
            mat.blending = .transparent(opacity: 0.95); mat.faceCulling = .none; mat.writesDepth = false
            ring.model?.materials = [mat]
        }
        if let lm = ringMesh { PlayProps.write(lm, pos, idx) }
    }

    // MARK: painted with Core Graphics
    /// the default ball (src/game.js ballTexture): cream, a yellow band round the equator, a red mark
    static func ballSkin() -> CGImage {
        let W = 256, H = 128
        let ctx = CGContext(data: nil, width: W, height: H, bitsPerComponent: 8, bytesPerRow: W * 4, space: CGColorSpace(name: CGColorSpace.sRGB)!, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
        ctx.setFillColor(red: 1, green: 0.99, blue: 0.97, alpha: 1); ctx.fill(CGRect(x: 0, y: 0, width: W, height: H))
        ctx.setFillColor(red: 1, green: 0.84, blue: 0.43, alpha: 1); ctx.fill(CGRect(x: 0, y: CGFloat(H) * 0.44, width: CGFloat(W), height: CGFloat(H) * 0.12))
        ctx.setFillColor(red: 0.94, green: 0.49, blue: 0.43, alpha: 1); ctx.fillEllipse(in: CGRect(x: 170, y: 22, width: 22, height: 22))
        return ctx.makeImage()!
    }
    /// how strongly the night's ring round the ball shows, as grey: nothing over the ball itself, then fading outward
    static func haloRing() -> CGImage {
        let n = 128, grey = CGColorSpaceCreateDeviceGray()
        let ctx = CGContext(data: nil, width: n, height: n, bitsPerComponent: 8, bytesPerRow: n, space: grey, bitmapInfo: CGImageAlphaInfo.none.rawValue)!
        let g = CGGradient(colorsSpace: grey, colors: ([0, 0, 0.55, 0.2, 0] as [CGFloat]).map { CGColor(gray: $0, alpha: 1) } as CFArray, locations: [0, 0.15, 0.18, 0.4, 1])!
        ctx.drawRadialGradient(g, startCenter: CGPoint(x: 64, y: 64), startRadius: 0, endCenter: CGPoint(x: 64, y: 64), endRadius: 64, options: [])
        return ctx.makeImage()!
    }
    /// a soft round shadow, dark in the middle
    static func softDisc() -> CGImage {
        let n = 64
        let ctx = CGContext(data: nil, width: n, height: n, bitsPerComponent: 8, bytesPerRow: n * 4, space: CGColorSpace(name: CGColorSpace.sRGB)!, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
        let g = CGGradient(colorsSpace: CGColorSpace(name: CGColorSpace.sRGB)!, colors: [UIColor(white: 0, alpha: 0.55).cgColor, UIColor(white: 0, alpha: 0.25).cgColor, UIColor(white: 0, alpha: 0).cgColor] as CFArray, locations: [0, 0.6, 1])!
        ctx.drawRadialGradient(g, startCenter: CGPoint(x: 32, y: 32), startRadius: 0, endCenter: CGPoint(x: 32, y: 32), endRadius: 32, options: [])
        return ctx.makeImage()!
    }

    /// the slope read (src/game.js setRead): an arrow every 28 cm over the green pointing downhill,
    /// longer and redder where it is steeper; none near the walls or on the flat
    private func updateRead(_ play: HolePlay) {
        if !play.reading && !play.demo.reading { read?.isEnabled = false; return }
        if read == nil {
            let h = play.hole, B = Terrain.bounds(h), step = 0.28
            var pos: [SIMD3<Float>] = [], idx: [UInt32] = [], col: [SIMD4<Float>] = []
            let shape: [SIMD2<Float>] = [[-0.018, -0.06], [0.018, -0.06], [0.018, 0.02], [0.045, 0.02], [0, 0.07], [-0.045, 0.02], [-0.018, 0.02]]
            let tris: [UInt32] = [0, 1, 2, 0, 2, 6, 3, 4, 5]
            var x = B.x0 + step / 2
            while x < B.x1 {
                var z = B.z0 + step / 2
                while z < B.z1 {
                    defer { z += step }
                    guard h.onFloor(x, z), !h.segs.contains(where: { s in let p = closestOnSeg(s.ax, s.az, s.bx, s.bz, x, z); return hypot(x - p.0, z - p.1) < 0.12 }) else { continue }
                    let (gx, gz) = h.groundGrad(x, z), m = hypot(gx, gz)
                    guard m > 0.012 else { continue }
                    let a = Float(atan2(-gx, -gz)), sc = Float(0.7 + min(1.3, m * 6)), y = Float(h.groundH(x, z) + 0.012)
                    let hue = 0.33 - min(0.33, m * 1.6), c = UIColor(hue: hue, saturation: 0.85, brightness: 0.9, alpha: 1)
                    var r: CGFloat = 0, g: CGFloat = 0, b: CGFloat = 0, al: CGFloat = 0; c.getRed(&r, green: &g, blue: &b, alpha: &al)
                    let base = UInt32(pos.count)
                    for v in shape {
                        // the shape lies flat, its tip toward +z, turned to point down the slope
                        let px = v.x * sc, pz = v.y * sc
                        pos.append(SIMD3(Float(x) + px * cos(a) + pz * sin(a), y, Float(z) - px * sin(a) + pz * cos(a)))
                        col.append(SIMD4(Float(r), Float(g), Float(b), 1))
                    }
                    idx += tris.map { $0 + base }
                }
                x += step
            }
            guard !pos.isEmpty else { return }
            // one mesh per colour band is plenty: bucket the arrows by hue into a few unlit materials
            var d = MeshDescriptor(); d.positions = MeshBuffers.Positions(pos); d.primitives = .triangles(idx)
            var mats: [UnlitMaterial] = []
            var parts: [MeshDescriptor] = []
            let buckets = 6
            for k in 0..<buckets {
                var bi: [UInt32] = []
                for t in stride(from: 0, to: idx.count, by: 3) {
                    let c = col[Int(idx[t])], hueK = min(buckets - 1, Int((1 - c.x + c.y) / 2 * Float(buckets)))
                    if hueK == k { bi += [idx[t], idx[t + 1], idx[t + 2]] }
                }
                guard !bi.isEmpty else { continue }
                var dd = d; dd.primitives = .triangles(bi); dd.materials = .allFaces(UInt32(mats.count))
                let i = bi[0], c = col[Int(i)]
                var m = UnlitMaterial(color: UIColor(red: CGFloat(c.x), green: CGFloat(c.y), blue: CGFloat(c.z), alpha: 1))
                m.blending = .transparent(opacity: 0.85); m.faceCulling = .none; m.writesDepth = false
                mats.append(m); parts.append(dd)
            }
            guard let mesh = try? MeshResource.generate(from: parts) else { return }
            let e = ModelEntity(mesh: mesh, materials: mats)
            root.addChild(e)
            read = e
        }
        read?.isEnabled = true
    }

    /// the last putt's line, coloured by pace: sky blue slow, sun yellow, coral fast (src/game.js showTrace)
    private func updateTrace(_ play: HolePlay) {
        tracer.isEnabled = play.traceShown
        guard play.traceShown, play.traced != tracedShown else { return }
        tracedShown = play.traced
        if tracer.parent == nil { root.addChild(tracer) }
        let cols: [SIMD3<Float>] = [[0.435, 0.753, 0.875], [1, 0.839, 0.431], [0.937, 0.49, 0.427]]
        var runs: [[SIMD4<Double>]] = [[]]
        for p in play.trace { if let p { runs[runs.count - 1].append(p) } else { runs.append([]) } }
        // three colour bands are enough to read pace; each quad takes the band of its start
        var pos: [SIMD3<Float>] = [], band: [[UInt32]] = [[], [], []]
        let w = 0.007
        for run in runs where run.count >= 2 {
            let n = run.count, base = UInt32(pos.count)
            var bandOf: [Int] = []
            for i in 0..<n {
                let a = run[max(0, i - 1)], b = run[min(n - 1, i + 1)], p = run[i], dx = b.x - a.x, dz = b.z - a.z, d = max(1e-9, hypot(dx, dz))
                let sx = dz / d * w, sz = -dx / d * w
                pos.append(SIMD3(Float(p.x + sx), Float(p.y + 0.004), Float(p.z + sz))); pos.append(SIMD3(Float(p.x - sx), Float(p.y + 0.004), Float(p.z - sz)))
                bandOf.append(min(2, Int((min(1, p.w / 3) * 2).rounded())))
            }
            for i in 1..<n {
                let j = base + UInt32(i) * 2
                band[bandOf[i]] += [j - 2, j - 1, j, j - 1, j + 1, j]
            }
        }
        var parts: [MeshDescriptor] = [], mats: [UnlitMaterial] = []
        for (k, idx) in band.enumerated() where !idx.isEmpty {
            var d = MeshDescriptor(); d.positions = MeshBuffers.Positions(pos); d.primitives = .triangles(idx); d.materials = .allFaces(UInt32(mats.count))
            var m = UnlitMaterial(color: UIColor(red: CGFloat(cols[k].x), green: CGFloat(cols[k].y), blue: CGFloat(cols[k].z), alpha: 1))
            m.blending = .transparent(opacity: 0.8); m.faceCulling = .none; m.writesDepth = false
            parts.append(d); mats.append(m)
        }
        if let mesh = try? MeshResource.generate(from: parts) { tracer.model = ModelComponent(mesh: mesh, materials: mats) }
    }

    /// a positions-only mesh of fixed capacity, for geometry rewritten every frame
    static func liveMesh(vertices: Int, indices: Int) -> LowLevelMesh? {
        var d = LowLevelMesh.Descriptor()
        d.vertexAttributes = [.init(semantic: .position, format: .float3, offset: 0)]
        d.vertexLayouts = [.init(bufferIndex: 0, bufferStride: MemoryLayout<SIMD3<Float>>.stride)]
        d.vertexCapacity = vertices
        d.indexCapacity = indices
        d.indexType = .uint32
        return try? LowLevelMesh(descriptor: d)
    }
    /// this frame's vertices and triangles into a live mesh, in place
    static func write(_ m: LowLevelMesh, _ pos: [SIMD3<Float>], _ idx: [UInt32]) {
        let nv = min(pos.count, m.descriptor.vertexCapacity), ni = min(idx.count, m.descriptor.indexCapacity) / 3 * 3
        var lo = SIMD3<Float>(repeating: .greatestFiniteMagnitude), hi = -lo
        m.withUnsafeMutableBytes(bufferIndex: 0) { raw in
            let out = raw.bindMemory(to: SIMD3<Float>.self)
            for i in 0..<nv { out[i] = pos[i]; lo = simd_min(lo, pos[i]); hi = simd_max(hi, pos[i]) }
        }
        m.withUnsafeMutableIndices { raw in
            let out = raw.bindMemory(to: UInt32.self)
            for i in 0..<ni { out[i] = idx[i] }
        }
        m.parts.replaceAll([LowLevelMesh.Part(indexCount: ni, topology: .triangle, bounds: BoundingBox(min: lo, max: hi))])
    }

    /// a flat ring lying on the ground
    static func annulus(inner: Float, outer: Float, segments: Int = 24) -> MeshResource {
        var pos: [SIMD3<Float>] = [], idx: [UInt32] = []
        for i in 0..<segments {
            let a = Float(i) / Float(segments) * 2 * .pi, c = cos(a), s = sin(a)
            pos += [SIMD3(c * inner, 0, s * inner), SIMD3(c * outer, 0, s * outer)]
            let j = UInt32(i * 2), n = UInt32(((i + 1) % segments) * 2)
            idx += [j, n, j + 1, j + 1, n, n + 1]
        }
        var d = MeshDescriptor(); d.positions = MeshBuffers.Positions(pos); d.normals = MeshBuffers.Normals(Array(repeating: SIMD3(0, 1, 0), count: pos.count)); d.primitives = .triangles(idx)
        return (try? MeshResource.generate(from: [d])) ?? .generatePlane(width: outer * 2, depth: outer * 2)
    }
}
