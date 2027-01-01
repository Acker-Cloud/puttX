// The shop's stage: the picked putter or ball on a round of turf with a gold edge, in a dark room under a softbox. A finger
// turns it and lets it spin on; a tap tries it (the putter strokes your ball off the edge, a ball hops); left alone it
// turns a little and strokes now and then. Bought, it rises while the coins come in and lands with a thud. One scene for
// the whole visit: only what stands on it changes.
import SwiftUI
import RealityKit
import Combine
import PuttXCore

struct Studio: UIViewRepresentable {
    /// a putter's id or a ball's, and the ball that is played with
    let id: String, ball: String
    /// its box, width over height
    let wide: Float
    /// goes up when a purchase starts, when its last coin is in, and when it is asked for a stroke
    var lifts = 0, lands = 0, tries = 0
    func makeUIView(context: Context) -> ARView {
        let v = ARView(frame: .zero, cameraMode: .nonAR, automaticallyConfigureSession: false)
        v.environment.background = .color(UIColor(Club.stage))
        v.renderOptions.formUnion([.disableMotionBlur, .disableDepthOfField, .disableGroundingShadows])
        context.coordinator.build(v, wide: wide)
        v.addGestureRecognizer(UIPanGestureRecognizer(target: context.coordinator, action: #selector(Coordinator.turn)))
        v.addGestureRecognizer(UITapGestureRecognizer(target: context.coordinator, action: #selector(Coordinator.tapped)))
        return v
    }
    func updateUIView(_ v: ARView, context: Context) { context.coordinator.show(self) }
    static func dismantleUIView(_ v: ARView, coordinator: Coordinator) { coordinator.stop() }
    func makeCoordinator() -> Coordinator { Coordinator() }

    @MainActor final class Coordinator: NSObject {
        /// the turf's radius, metres; everything on it is made to fit
        private let round: Float = 0.2, grip: Float = 0.8
        private var sub: Cancellable?, gone = false, now: Studio?
        /// the table turns; what is on it rises, and is swapped
        private let table = Entity(), stand = Entity(), wave = ModelEntity(), shade = ModelEntity()
        private var club: Entity?, ball: Entity?, big = false, home = SIMD3<Float>.zero, ballR: Float = 0, clear: Float = 0
        private var still: Bool { UIAccessibility.isReduceMotionEnabled }
        // where things are
        private var t = 0.0, yaw: Float = 0, speed: Float = 0, held = false, alone = 0.0, came = 9.0
        private var y: Float = 0, fall: Float = 0, up = false, landing = false, ring = 9.0
        private var stroke: Double?, loud = false, struck = false, ballV = SIMD3<Float>.zero
        func stop() { gone = true; sub?.cancel() }

        func build(_ v: ARView, wide: Float) {
            let anchor = AnchorEntity(world: .zero), cam = PerspectiveCamera(), fov: Float = 14
            // seen from behind and above, as its owner sees it, with room at the foot for what it does
            let dir = simd_normalize(SIMD3<Float>(0.3, 0.5, 1)), right = simd_normalize(simd_cross([0, 1, 0], dir)), upward = simd_cross(dir, right), half = max(0.185, 0.222 / wide), far = half / tan(fov / 2 * .pi / 180)
            cam.camera.fieldOfViewInDegrees = fov; cam.camera.near = 0.05
            let aim = SIMD3<Float>(0, 0.035, 0) - upward * half * 0.2
            cam.look(at: aim, from: aim + dir * far, relativeTo: nil)
            anchor.addChild(cam); anchor.addChild(table); table.addChild(stand)

            // the room: a wall with the lamp's pool on it, always behind
            let back = far + 1.4, tall = 2 * back * tan(fov / 2 * .pi / 180) * 1.15
            var wall = UnlitMaterial(color: .black)
            if let i = try? TextureResource.generate(from: Self.room(), options: .init(semantic: .color)) { wall.color = .init(tint: .white, texture: .init(i)) }
            let w = ModelEntity(mesh: .generatePlane(width: tall * max(wide, 1), height: tall), materials: [wall]); w.position = [0, 0, -back]; cam.addChild(w)

            let key = DirectionalLight(); key.light.intensity = 3300; key.light.color = UIColor(red: 1, green: 0.93, blue: 0.82, alpha: 1)
            key.shadow = DirectionalLightComponent.Shadow(maximumDistance: 4, depthBias: 1)
            key.look(at: .zero, from: [-0.9, 2, 1.1], relativeTo: nil); anchor.addChild(key)
            let rim = DirectionalLight(); rim.light.intensity = 1500; rim.light.color = UIColor(red: 0.8, green: 0.9, blue: 1, alpha: 1)
            rim.look(at: .zero, from: [1.4, 0.8, -1.6], relativeTo: nil); anchor.addChild(rim)

            var gold = PhysicallyBasedMaterial(); gold.baseColor = .init(tint: UIColor(red: 0.98, green: 0.74, blue: 0.2, alpha: 1)); gold.metallic = 1.0; gold.roughness = 0.26
            var dark = PhysicallyBasedMaterial(); dark.baseColor = .init(tint: UIColor(white: 0.075, alpha: 1)); dark.roughness = 0.42
            var green = PhysicallyBasedMaterial(); green.baseColor = .init(tint: UIColor(red: 0.05, green: 0.17, blue: 0.08, alpha: 1)); green.roughness = 1.0; green.specular = 0.0
            let base = ModelEntity(mesh: .generateCylinder(height: 0.05, radius: round + 0.008), materials: [dark]); base.position.y = -0.033; table.addChild(base)
            let edge = ModelEntity(mesh: .generateCylinder(height: 0.007, radius: round + 0.008), materials: [gold]); edge.position.y = -0.0045; table.addChild(edge)
            let turf = ModelEntity(mesh: .generatePlane(width: round * 2, depth: round * 2, cornerRadius: round), materials: [green]); turf.position.y = 0; table.addChild(turf)

            var soft = UnlitMaterial(color: .black)
            if let i = try? TextureResource.generate(from: PlayProps.softDisc(), options: .init(semantic: .color)) { soft.color = .init(tint: .white, texture: .init(i)) }
            soft.blending = .transparent(opacity: 1.0); soft.writesDepth = false
            shade.model = ModelComponent(mesh: .generatePlane(width: 1, depth: 1), materials: [soft]); shade.position.y = 0.0012; table.addChild(shade)
            var glow = UnlitMaterial(color: .white)
            if let i = try? TextureResource.generate(from: Self.halo(), options: .init(semantic: .color)) { glow.color = .init(tint: .white, texture: .init(i)) }
            glow.blending = .transparent(opacity: 1.0); glow.writesDepth = false
            wave.model = ModelComponent(mesh: .generatePlane(width: 1, depth: 1), materials: [glow]); wave.position.y = 0.002; wave.isEnabled = false; anchor.addChild(wave)
            v.scene.addAnchor(anchor)
            sub = v.scene.subscribe(to: SceneEvents.Update.self) { [weak self] e in MainActor.assumeIsolated { self?.step(min(0.04, e.deltaTime)) } }
            Task { @MainActor [weak self, weak v] in
                let env = try? await EnvironmentResource(equirectangular: Self.lamps())
                if let env, let v { v.environment.lighting.resource = env; v.environment.lighting.intensityExponent = 0.6 }
                guard let look = await GoldLook.load(), let self, !self.gone, let set = look.model("gold"), let p = set.parts(of: "turf").first else { return }
                turf.model?.materials = [GoldPreview.matte(look.material(set.mats[p.mat], driven: false))]
            }
        }

        func show(_ s: Studio) {
            let was = now; now = s
            if was?.id != s.id || was?.ball != s.ball { put(s, first: was == nil) }
            guard let was else { return }
            if s.lifts != was.lifts { up = true; landing = false }
            if s.lands != was.lands { up = false; landing = true; fall = 0; if still { land() } }
            if s.tries != was.tries { attempt(loud: true) }
        }
        /// what is on the stage: a putter with your ball before its face, or a ball by itself, large
        private func put(_ s: Studio, first: Bool) {
            for c in stand.children.map({ $0 }) { c.removeFromParent() }
            club = nil; ball = nil; stroke = nil; ballV = .zero
            let R = Float(Sim.BALL_R)
            // (the royal ball has a model as well: its crown)
            if Shop.shared.ball(s.id) == nil, let p = Gear.putter(s.id) {
                big = false
                // the club is built full size and the ball is not, so here the ball grows to match it; a wide head shrinks to the turf
                let hold = Entity(), pivot = Entity(); ballR = R / PlayProps.PUTTER_SCALE; home = [-0.012, ballR, ballR + 0.012]
                var box = BoundingBox(); for e in p.children where e.name == "head" { box = box.union(e.visualBounds(relativeTo: p)) }
                let k = min(1.32, 0.29 / max(0.05, box.extents.x), 0.2 / max(0.05, box.extents.z)), b = ModelEntity(mesh: Gear.sphere(radius: ballR), materials: [Gear.ballMaterial(s.ball) ?? SimpleMaterial()])
                pivot.position.y = grip; p.position.y = -grip; pivot.addChild(p); hold.addChild(pivot); hold.addChild(b); b.position = home
                hold.scale = SIMD3(repeating: k); hold.position = [-box.center.x * k * 0.7, 0, (-box.center.z * 0.5 - ballR * 0.5) * k]
                stand.addChild(hold); club = pivot; ball = b
                clear = (round * 1.02 - hold.position.z) / k
                shade.scale = SIMD3(box.extents.x * k * 1.5, 1, box.extents.z * k * 2); yaw = .pi - 0.12
            } else {
                // a crown over it stands as tall as the ball does: both are on the stage
                let royal = Shop.shared.ball(s.id)?.crowned == true
                big = true; ballR = royal ? 0.044 : 0.082
                let b = ModelEntity(mesh: Gear.sphere(radius: ballR, widthSegments: 72, heightSegments: 48), materials: [Gear.ballMaterial(s.id) ?? SimpleMaterial()])
                home = [0, ballR, 0]; b.position = home; stand.addChild(b); ball = b
                if royal { crowned(stand) }
                shade.scale = SIMD3(ballR * 2.3, 1, ballR * 2.3); yaw = -0.5
            }
            speed = 0; alone = 0; came = first || still ? 9 : 0; y = 0; up = false; landing = false
            pose()
        }

        /// its crown floats over it, and does not turn with it
        private func crowned(_ stand: Entity) {
            Task { @MainActor [weak self] in
                guard let look = await GoldLook.load(), let self, !self.gone, let b = self.ball, b.parent === stand else { return }
                let c = GoldDress.crown(look), k = self.ballR / Float(Sim.BALL_R), at = GoldRig.crown(over: .zero, t: 0).transform
                c.scale = at.scale * k; c.orientation = at.rotation; c.position = at.translation * k; c.isEnabled = true; stand.addChild(c)
            }
        }

        // MARK: a finger
        @objc func turn(_ g: UIPanGestureRecognizer) {
            let v = g.view!, per = Float(.pi * 1.5 / v.bounds.width)
            switch g.state {
            case .began: held = true; speed = 0
            case .changed: yaw += Float(g.translation(in: v).x) * per; g.setTranslation(.zero, in: v); alone = 0
            default: held = false; alone = 0; speed = still ? 0 : min(14, max(-14, Float(g.velocity(in: v).x) * per))
            }
            if still { pose() }
        }
        @objc func tapped() { attempt(loud: true) }
        private func attempt(loud l: Bool) {
            guard stroke == nil, !up, !landing else { return }
            if still { if l { SFX.putt(0.45, clean: true) }; return }
            stroke = 0; loud = l; struck = false; alone = 0
            if l && !big { Haptics.windup(0.3) }
        }

        // MARK: each frame
        private func step(_ dt: Double) {
            guard !still else { return }
            let d = Float(dt); t += dt; alone += dt; came += dt; ring += dt
            if !held {
                yaw += speed * d; speed *= exp(-1.7 * d)
                // left alone it comes back to its best side, then sways there
                if alone > 1.6, abs(speed) < 0.3, !up { let rest = (big ? -0.5 : .pi - 0.12) + Float(sin(t * 0.6)) * (big ? 0.9 : 0.3); yaw += remainder(rest - yaw, 2 * .pi) * min(1, d * 1.4) }
                if alone > 7, came > 7, !big, stroke == nil { attempt(loud: false) }
            }
            if up { y += (0.07 - y) * min(1, d * 7); speed += (7 - speed) * min(1, d * 4) }
            else if landing { fall -= 5.5 * d; y += fall * d; speed *= exp(-6 * d); if y <= 0 { y = 0; land() } }
            if let s = stroke { swing(s, d); stroke = stroke.map { $0 + dt } }
            pose()
        }
        private func land() {
            landing = false; fall = 0; ring = 0; alone = 0
            SFX.place(); SFX.star(2); Haptics.knock(1.4)
            if !big { DispatchQueue.main.asyncAfter(deadline: .now() + 0.55) { [weak self] in self?.attempt(loud: true) } }
        }
        /// a stroke: back, through, and the ball is off the edge; the next one drops in its place. A ball hops and spins instead
        private func swing(_ s: Double, _ d: Float) {
            guard let ball else { return }
            if big {
                if !struck { struck = true; ballV = [0, 1.15, 0]; if loud { SFX.boing(1.4); Haptics.tap() } }
                ballV.y -= 5.2 * d; ball.position.y += ballV.y * d
                ball.orientation = simd_quatf(angle: -11 * d, axis: [1, 0, 0]) * ball.orientation
                if ball.position.y < home.y { ball.position.y = home.y; if ballV.y < -0.5 { if loud { SFX.land(0.8); Haptics.knock(0.5) }; ballV.y *= -0.42 } else { stroke = nil } }
                return
            }
            guard let club else { return }
            let back = 0.46, hit = 0.62, a: Double
            switch s {
            case ..<back: let u = s / back; a = -0.17 * u * u * (3 - 2 * u)
            case ..<hit: let u = (s - back) / (hit - back); a = -0.17 * (1 - u * u)
            case ..<0.86: let u = (s - hit) / 0.24; a = 0.11 * (1 - (1 - u) * (1 - u))
            default: let u = min(1, (s - 0.86) / 0.5); a = 0.11 * (1 - u * u * (3 - 2 * u))
            }
            // the pivot is over the grip, so the head comes up a little at both ends, as a real one does
            club.orientation = simd_quatf(angle: Float(-a), axis: [1, 0, 0])
            if s >= hit, !struck { struck = true; ballV = [0, 0, 0.95]; if loud { SFX.putt(0.45, clean: true); Haptics.strike(0.45, clean: true) } }
            if struck, s < 1.5 {
                if ball.position.z > clear { ballV.y -= 6 * d } 
                ball.position += ballV * d
                ball.orientation = simd_quatf(angle: ballV.z * d / ballR, axis: [1, 0, 0]) * ball.orientation
                ball.isEnabled = ball.position.y > -0.5
            } else if s >= 1.5 {
                if ballV.z > 0 { ballV = .zero; ball.position = home + [0, 0.2, 0]; ball.orientation = .init(ix: 0, iy: 0, iz: 0, r: 1); ball.isEnabled = true }
                ballV.y -= 6 * d; ball.position.y += ballV.y * d
                if ball.position.y < home.y { ball.position.y = home.y; if ballV.y < -0.35 { if loud { SFX.land(0.3) }; ballV.y *= -0.38 } else { stroke = nil; club.orientation = .init(ix: 0, iy: 0, iz: 0, r: 1) } }
            }
        }
        private func pose() {
            table.orientation = simd_quatf(angle: yaw, axis: [0, 1, 0])
            // a new thing comes up out of the turf with a little too much
            let c = Float(min(1, came / 0.34)), s = came > 0.34 ? 1 : 1 + 2.2 * pow(c - 1, 3) + 1.2 * pow(c - 1, 2)
            stand.scale = SIMD3(repeating: max(0.02, s)); stand.position.y = y
            shade.components.set(OpacityComponent(opacity: max(0, 0.9 - y * 9 - max(0, (ball?.position.y ?? 0) - home.y) * (big ? 5 : 0)) * min(1, s)))
            let r = Float(min(1, ring / 0.5)); wave.isEnabled = r < 1
            if r < 1 { wave.scale = SIMD3(repeating: 0.12 + 0.3 * (1 - (1 - r) * (1 - r))); wave.components.set(OpacityComponent(opacity: (1 - r) * 0.9)) }
        }

        // MARK: its pictures
        private static func draw(_ w: Int, _ h: Int, _ f: (CGContext) -> Void) -> CGImage {
            let c = CGContext(data: nil, width: w, height: h, bitsPerComponent: 8, bytesPerRow: w * 4, space: CGColorSpace(name: CGColorSpace.sRGB)!, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
            f(c); return c.makeImage()!
        }
        private static func fade(_ stops: [(CGFloat, UIColor)]) -> CGGradient { CGGradient(colorsSpace: CGColorSpace(name: CGColorSpace.sRGB)!, colors: stops.map(\.1.cgColor) as CFArray, locations: stops.map(\.0))! }
        /// the wall: a pool of lamplight high up, dark at its edges
        private static func room() -> CGImage {
            draw(512, 512) { c in
                c.setFillColor(UIColor(red: 0.05, green: 0.055, blue: 0.065, alpha: 1).cgColor); c.fill(CGRect(x: 0, y: 0, width: 512, height: 512))
                c.drawRadialGradient(fade([(0, UIColor(red: 0.33, green: 0.35, blue: 0.4, alpha: 1)), (0.45, UIColor(red: 0.17, green: 0.185, blue: 0.215, alpha: 1)), (1, UIColor(red: 0.05, green: 0.055, blue: 0.065, alpha: 1))]), startCenter: CGPoint(x: 236, y: 330), startRadius: 0, endCenter: CGPoint(x: 256, y: 300), endRadius: 330, options: [])
            }
        }
        /// what metal reflects: a dark studio, a large softbox overhead and a strip at either side
        private static func lamps() -> CGImage {
            draw(512, 256) { c in
                c.drawLinearGradient(fade([(0, UIColor(white: 0.06, alpha: 1)), (0.5, UIColor(white: 0.2, alpha: 1)), (1, UIColor(white: 0.42, alpha: 1))]), start: .zero, end: CGPoint(x: 0, y: 256), options: [])
                c.setShadow(offset: .zero, blur: 14, color: UIColor(white: 1, alpha: 0.8).cgColor)
                c.setFillColor(UIColor(red: 1, green: 0.97, blue: 0.9, alpha: 1).cgColor); c.fill(CGRect(x: 170, y: 196, width: 190, height: 44))
                c.setFillColor(UIColor(red: 1, green: 0.94, blue: 0.84, alpha: 1).cgColor); c.fill(CGRect(x: 96, y: 118, width: 30, height: 92))
                c.setFillColor(UIColor(red: 0.84, green: 0.92, blue: 1, alpha: 1).cgColor); c.fill(CGRect(x: 392, y: 110, width: 22, height: 96))
            }
        }
        /// the ring that runs out over the turf when it lands
        private static func halo() -> CGImage {
            draw(256, 256) { c in
                let g = UIColor(red: 1, green: 0.8, blue: 0.3, alpha: 1)
                c.drawRadialGradient(fade([(0, g.withAlphaComponent(0)), (0.68, g.withAlphaComponent(0)), (0.9, g.withAlphaComponent(0.95)), (1, g.withAlphaComponent(0))]), startCenter: CGPoint(x: 128, y: 128), startRadius: 0, endCenter: CGPoint(x: 128, y: 128), endRadius: 127, options: [])
            }
        }
    }
}

// MARK: paying
/// the coins leaving the wallet for what they buy, one after the other in an arc, turning as they go. `n` goes up to pay
struct CoinFlight: View {
    @Environment(\.stage) private var st
    @Environment(\.accessibilityReduceMotion) private var still
    let kind: Money.Kind, n: Int, from: CGPoint, to: CGPoint
    /// how many there are, how far apart they leave, and how long each is in the air
    static let count = 11, gap = 0.042, air = 0.44
    static var whole: Double { Double(count - 1) * gap + air }
    @State private var start: Date?
    var body: some View {
        TimelineView(.animation(paused: start == nil)) { tl in
            Canvas { ctx, _ in
                guard let start else { return }
                let t = tl.date.timeIntervalSince(start), size = st.s(44)
                for i in 0..<Self.count {
                    let u = (t - Double(i) * Self.gap) / Self.air
                    guard u > 0, u < 1 else { continue }
                    let side = CGFloat((i * 7) % 5 - 2) * st.s(16), e = CGFloat(u * u * (3 - 2 * u)), a = st.pt(from.x, from.y), b = st.pt(to.x, to.y), top = CGPoint(x: (a.x + b.x) / 2 + side, y: min(a.y, b.y) + st.s(18) + side)
                    let x = (1 - e) * (1 - e) * a.x + 2 * e * (1 - e) * top.x + e * e * (b.x + side * 0.6), y = (1 - e) * (1 - e) * a.y + 2 * e * (1 - e) * top.y + e * e * b.y
                    var c = ctx; let turn = abs(cos(u * 7 + Double(i) * 2.4)), k = size * (1 - 0.35 * e)
                    c.opacity = min(1, (1 - u) * 6); c.translateBy(x: x, y: y); c.scaleBy(x: max(0.3, turn), y: 1); c.translateBy(x: -k / 2, y: -k / 2)
                    Money(kind).draw(c, k / 32)
                }
            }
        }
        .allowsHitTesting(false).accessibilityHidden(true)
        .onChange(of: n) { _, _ in
            guard !still else { return }
            let mine = Date.now; start = mine
            for i in 0..<Self.count { DispatchQueue.main.asyncAfter(deadline: .now() + Double(i) * Self.gap + Self.air) { SFX.ping(1319 * pow(1.06, Double(i)), 0.16, vol: 0.05); if i % 2 == 0 { Haptics.tap() } } }
            DispatchQueue.main.asyncAfter(deadline: .now() + Self.whole + 0.1) { if start == mine { start = nil } }
        }
    }
}
/// a figure that counts to its value instead of jumping there
struct Counting: View, Animatable {
    var value: Double, size: CGFloat = Club.fig
    var animatableData: Double { get { value } set { value = newValue } }
    var body: some View { Fig(ScoreText.number(Int(value.rounded())), size) }
}
