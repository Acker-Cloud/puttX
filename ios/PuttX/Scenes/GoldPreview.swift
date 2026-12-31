// The shop's little stage (src/shop.js goldStageStep): a round of turf where a gold item plays before it
// is bought. A trail follows a circling ball; a celebration plays over the cup each time a ball drops;
// a flag waves; the royal ball rolls under its crown. Under Reduce Motion it is one still picture.
import SwiftUI
import RealityKit
import Combine
import PuttXCore

struct GoldPreview: UIViewRepresentable {
    let id: String
    /// the ball that rolls on the stage, unless the item is one
    let ball: String
    /// held at this many seconds in (for screenshots beside the web's)
    var held: Double?
    /// how much of its height is under the stats: the picture keeps to the rest
    var foot: Double = 0

    /// the web's stage has nothing to reflect, so its turf has no sheen
    static func matte(_ m: any RealityKit.Material) -> any RealityKit.Material { guard var p = m as? PhysicallyBasedMaterial else { return m }; p.specular = 0.0; return p }

    func makeUIView(context: Context) -> ARView {
        let v = ARView(frame: .zero, cameraMode: .nonAR, automaticallyConfigureSession: false)
        v.environment.background = .color(UIColor(Club.stage))
        v.renderOptions.formUnion([.disableMotionBlur, .disableDepthOfField])
        v.isUserInteractionEnabled = false
        context.coordinator.build(v, id: id, ball: ball, held: held, foot: Float(foot))
        return v
    }
    func updateUIView(_ v: ARView, context: Context) {}
    static func dismantleUIView(_ v: ARView, coordinator: Coordinator) { coordinator.stop() }
    func makeCoordinator() -> Coordinator { Coordinator() }

    @MainActor final class Coordinator {
        private var sub: Cancellable?, gone = false
        func stop() { gone = true; sub?.cancel() }

        func build(_ v: ARView, id: String, ball: String, held: Double?, foot: Float) {
            guard let it = Shop.shared.gold(id) else { return }
            let anchor = AnchorEntity(world: .zero), cam = PerspectiveCamera(), at = GoldStage.camera(it.kind)
            // the same picture in the part that is clear: a taller field, and the lens tipped down by what is covered
            let half = tan(Float.pi / 9) / (1 - foot), ahead = simd_normalize(at.look.f - at.at.f), up = simd_normalize(simd_cross(simd_cross(ahead, [0, 1, 0]), ahead))
            cam.camera.fieldOfViewInDegrees = 2 * atan(half) * 180 / .pi; cam.camera.near = 0.01
            cam.look(at: at.at.f + ahead - up * foot * half, from: at.at.f, relativeTo: nil)
            anchor.addChild(cam)
            let key = DirectionalLight(); key.light.intensity = 3400; key.light.color = UIColor(gold: "#ffe2b8")
            key.look(at: .zero, from: [1.2, 2, 1.6], relativeTo: nil); anchor.addChild(key)
            v.scene.addAnchor(anchor)
            // the web's sky light: warm from above, cool from below
            let sky = Sky.image(top: SIMD3(0.65, 0.59, 0.49), horizon: SIMD3(0.36, 0.34, 0.3), ground: SIMD3(0.06, 0.077, 0.1), sun: simd_normalize([1.2, 2, 1.6]))
            Task { @MainActor [weak self, weak v] in
                let env = try? await EnvironmentResource(equirectangular: sky)
                guard let look = await GoldLook.load(), let self, let v, !self.gone else { return }
                if let env { v.environment.lighting.resource = env }
                self.play(v, anchor, cam, it, ball: it.kind == "ball" ? id : ball, look: look, held: held)
            }
        }

        private func play(_ v: ARView, _ anchor: Entity, _ cam: Entity, _ it: ShopGold, ball skin: String, look: GoldLook, held: Double?) {
            let calm = UIAccessibility.isReduceMotionEnabled, stage = GoldStage(kind: it.kind, style: it.style, calm: calm), R = Float(Sim.BALL_R)
            if let set = look.model("gold") {
                for (node, on) in [("turf", true), ("lid", !stage.cupOpen), ("cup", stage.cupOpen)] where on {
                    let n = Entity(); anchor.addChild(n)
                    // gear files hold a node's meshes without its own pose: the turf and the lid lie flat
                    if node != "cup" { n.orientation = simd_quatf(angle: -.pi / 2, axis: [1, 0, 0]) }
                    for p in set.parts(of: node) { let e = ModelEntity(mesh: p.mesh, materials: [GoldPreview.matte(look.material(set.mats[p.mat], driven: false))]); e.transform = Transform(matrix: p.x); n.addChild(e) }
                }
            }
            let ball = ModelEntity(mesh: Gear.sphere(radius: R), materials: [Gear.ballMaterial(skin) ?? SimpleMaterial()]); anchor.addChild(ball)
            var sm = UnlitMaterial(color: .black)
            if let t = try? TextureResource.generate(from: PlayProps.softDisc(), options: .init(semantic: .color)) { sm.color = .init(tint: .white, texture: .init(t)) }
            sm.blending = .transparent(opacity: 1.0); sm.writesDepth = false
            let shade = ModelEntity(mesh: .generatePlane(width: 0.1, depth: 0.1), materials: [sm]); anchor.addChild(shade)
            let crown = GoldDress.crown(look); anchor.addChild(crown)
            let stick = Entity(), rim = Entity(); anchor.addChild(stick); anchor.addChild(rim)
            let flame = it.kind == "flag" ? GoldDress.flag(it.id, number: "9", stick: stick, cup: rim, hole: nil, look: look) : 0
            let view = GoldRigView(stage.rig, look: look); anchor.addChild(view.root)

            let step = { (dt: Double) in
                if flame > 0 { stage.flame(at: GoldV3(0, flame, 0), dt: dt) }
                stage.step(dt)
                ball.isEnabled = stage.ballShown; shade.isEnabled = stage.shadowShown
                if stage.rolled.angle > 0 { ball.orientation = simd_quatf(angle: Float(stage.rolled.angle), axis: stage.rolled.axis.f) * ball.orientation }
                ball.position = stage.ball.f; shade.position = SIMD3(Float(stage.ball.x), 0.003, Float(stage.ball.z))
                if let c = stage.crown { crown.isEnabled = true; crown.transform = c.transform }
            }
            step(0)
            if let held { for _ in 0..<Int((held * 50).rounded()) { step(0.02); view.update(camera: cam.transform.matrix) } }
            view.update(camera: cam.transform.matrix)
            guard !calm, held == nil else { return }
            sub = v.scene.subscribe(to: SceneEvents.Update.self) { e in
                MainActor.assumeIsolated { step(min(0.05, e.deltaTime)); view.update(camera: cam.transform.matrix) }
            }
        }
    }
}
