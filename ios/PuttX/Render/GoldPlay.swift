// The gold looks on the course (src/shop.js, "in play"): the worn trail behind the ball, the celebration
// at the cup, the flag's fire, the royal ball's crown and the gold some putters shed. It reads the hole and
// the ball and never writes to them.
import Foundation
import RealityKit
import UIKit
import PuttXCore

@MainActor
final class GoldPlay {
    let root = Entity()
    private let play: HolePlay, flag: Entity?, putter: Entity, clothGlow: Float
    private var view: GoldRigView?, crown: Entity?, flame = 0.0, clock = 0.0
    private var waiting: [HolePlay.GoldEvent] = []
    /// dressed, or nothing to dress (for `-held`)
    var ready: Bool { view != nil && pieces.isEmpty || play.worn == GoldWorn() }
    /// seconds since the first celebration began, or since the putt when none is worn (for `-held`)
    private(set) var since = 0.0

    init(_ play: HolePlay, flag: Entity?, putter: Entity, clothGlow: Float) {
        self.play = play; self.flag = flag; self.putter = putter; self.clothGlow = clothGlow
        let worn = play.worn
        guard worn != GoldWorn() else { return }
        Task { [weak self] in guard let look = await GoldLook.load() else { return }; self?.dress(look) }
    }
    /// what is still to be made: one piece a frame, so the hole never stands still for it
    private var pieces: [() -> Void] = []
    private func dress(_ look: GoldLook) {
        let h = play.hole, worn = play.worn, rig = GoldRig(), shows = [worn.sink, worn.ace].compactMap { $0 }
        rig.ground = { h.groundH($0, $1) }
        let v = GoldRigView(rig, look: look); view = v; root.addChild(v.root)
        // their meshes first, then what they dress
        for id in [worn.flag].compactMap({ $0 }) + shows.map(GoldShowView.item) { pieces.append { _ = look.model(id) } }
        if let id = worn.flag, let flag {
            pieces.append { [weak self] in
                guard let self else { return }
                let cup = Entity(); cup.position = SIMD3(Float(h.cup.x), Float(h.groundH(h.cup.x, h.cup.z)), Float(h.cup.z)); root.addChild(cup)
                flame = GoldDress.flag(id, number: h.key.split(separator: "-").last.map(String.init) ?? "", stick: flag, cup: cup, hole: h, look: look, glow: clothGlow)
            }
        }
        if worn.crown { pieces.append { [weak self] in let c = GoldDress.crown(look); self?.crown = c; self?.root.addChild(c) } }
        // what may play later is made now, not as the ball drops
        for fx in shows { pieces.append { [weak self] in guard let self else { return }; v.prepare(fx, at: GoldPlay.top(h), calm: play.reduceMotion) } }
    }

    /// the middle of the cup, level with the green
    private static func top(_ h: Hole) -> GoldV3 { GoldV3(h.cup.x, h.groundH(h.cup.x, h.cup.z), h.cup.z) }

    func update(_ dt: Double, ball: ModelEntity, camera: simd_float4x4) {
        waiting += play.goldEvents; play.goldEvents.removeAll()
        let h = play.hole, b = play.ball, calm = play.reduceMotion, worn = play.worn
        if since > 0 || !waiting.isEmpty || worn.sink == nil && worn.ace == nil && play.phase != .aim { since += dt }
        guard let view else { return }
        if !pieces.isEmpty { pieces.removeFirst()() }
        let rig = view.rig
        for e in waiting {
            switch e {
            case .show(let fx): rig.play(fx, at: GoldPlay.top(h), calm: calm, delay: fx.isAce ? GoldFX.aceDelay : 0)
            case .clear: rig.clear()
            }
        }
        waiting.removeAll()
        rig.eye = GoldV3(Double(camera.columns.3.x), Double(camera.columns.3.y), Double(camera.columns.3.z))
        clock += dt
        if let t = worn.trail {
            let rolling = play.phase == .roll || play.phase == .drift || play.phase == .replay, d = play.drawBall
            rig.trail(t, on: rolling && b.tube == nil && hypot(b.vx, b.vz) > 0.08, at: d, vx: b.vx, vz: b.vz, calm: calm)
        }
        if flame > 0, !calm, let flag { let p = flag.convert(position: [0, Float(flame), 0], to: nil); rig.flame(at: GoldV3(Double(p.x), Double(p.y), Double(p.z)), dt: dt) }
        if let crown {
            crown.isEnabled = ball.isEnabled
            if ball.isEnabled { let p = ball.position; crown.transform = GoldRig.crown(over: GoldV3(Double(p.x), Double(p.y) - Sim.BALL_R, Double(p.z)), t: calm ? 0 : clock).transform }
        }
        // the lamp and the crown putter shed a little gold dust through the stroke
        if worn.dust, !calm, putter.isEnabled, play.swing != nil || play.followingThrough {
            rig.dust(dt) { k in let p = putter.convert(position: [Float(k * PlayProps.HEAD_W), 0.04, -Float(PlayProps.HEAD_D) / 2], to: nil); return GoldV3(Double(p.x), Double(p.y), Double(p.z)) }
        }
        rig.step(dt)
        view.update(camera: camera)
    }
}
