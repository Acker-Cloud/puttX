// The gold flags and the royal ball's crown, dressed from their exported meshes. A flag swaps the whole
// stick and dresses the cup's rim; the hole's number is painted on its cloth here.
import Foundation
import RealityKit
import UIKit
import CoreText
import PuttXCore

@MainActor
enum GoldDress {
    /// the stick and cloth of flag `id` in place of what `stick` holds, and its rim in `cup` (at the cup's
    /// middle, on the green). `hole` lays the rim over the green's slope; nil on the shop's flat stage.
    /// Returns how far up the stick it burns (0: it does not)
    static func flag(_ id: String, number: String, stick: Entity, cup: Entity, hole: Hole?, look: GoldLook, glow: Float = 0) -> Double {
        guard let m = look.model(id) else { return 0 }
        for c in Array(stick.children) { c.removeFromParent() }
        for p in m.parts(of: "stick") {
            var mat = m.material(p.mat, driven: false, look: look)
            if p.cloth > 0, let t = m.mats[p.mat].map, let tex = cloth(id, t.t, number: number, m.num) { mat = clothMaterial(m.mats[p.mat], tex, back: p.cloth == 2, glow: glow) }
            let e = ModelEntity(mesh: p.mesh, materials: [mat]); e.transform = Transform(matrix: p.x)
            if m.mats[p.mat].transparent { GoldLook.order(e, 4) }
            stick.addChild(e)
        }
        for p in m.parts(of: "cup") {
            let sm = m.mats[p.mat], e = ModelEntity(mesh: p.mesh, materials: [m.material(p.mat, driven: false, look: look)])
            e.transform = Transform(matrix: p.x)
            if let hole { settle(e, p, hole) }
            if sm.transparent { GoldLook.order(e, 2) }
            cup.addChild(e)
        }
        return m.flame
    }
    /// flat rings lie on the green as it is drawn; the rest (the rope, the doubloons, the ticks) lean with it
    private static func settle(_ e: ModelEntity, _ p: GoldModel.Part, _ h: Hole) {
        let y = Float(h.groundH(h.cup.x, h.cup.z)), at = SIMD3(Float(h.cup.x), y, Float(h.cup.z))
        var x = matrix_identity_float4x4; x.columns.3 = SIMD4(at, 1)
        if !p.inst, let mesh = CourseBuilder.drape(p.geo, x * p.x, h) {
            // the draped mesh is in the course's own frame
            e.model?.mesh = mesh; e.transform = Transform(translation: -at)
            return
        }
        // around the rim the green dips a little toward the cup: each piece stands on the green under it
        let c = p.mesh.bounds.center, q = (p.x * SIMD4(c, 1)), d = 0.1, cx = h.cup.x, cz = h.cup.z
        let n = simd_normalize(SIMD3(Float(h.groundH(cx - d, cz) - h.groundH(cx + d, cz)), Float(2 * d), Float(h.groundH(cx, cz - d) - h.groundH(cx, cz + d))))
        let lean = simd_quatf(from: [0, 1, 0], to: n), under = Float(h.groundH(cx + Double(q.x), cz + Double(q.z))) - y
        let around = simd_length(SIMD2(q.x, q.z)) > 0.05
        let edge = (0..<8).map { i in let a = Double(i) / 8 * 2 * .pi; return Float(h.groundH(cx + cos(a) * 0.11, cz + sin(a) * 0.11)) - y }.reduce(0, +) / 8
        e.transform = Transform(rotation: lean * e.transform.rotation, translation: lean.act(e.transform.translation) + [0, around ? under - lean.act(SIMD3(q.x, 0, q.z)).y : edge, 0])
    }

    private static func clothMaterial(_ m: SceneMat, _ tex: TextureResource, back: Bool, glow: Float) -> any Material {
        // waving, it is the plain flag's own shader: that keeps the number the right way round from behind, and its light the picture's
        if !UIAccessibility.isReduceMotionEnabled, let lib = CourseBuilder.library,
           var c = CourseBuilder.programs["flagSurface"].map({ CustomMaterial(program: $0) })
            ?? (try? CustomMaterial(surfaceShader: .init(named: "flagSurface", in: lib), geometryModifier: .init(named: "flagWave", in: lib), lightingModel: .lit)) {
            c.baseColor = .init(tint: .white, texture: .init(tex)); c.roughness = .init(scale: Float(m.roughness ?? 0.8))
            c.opacityThreshold = 0.5; c.faceCulling = back ? .front : .back; c.custom.value = [glow, 1, 0, 0]
            return c
        }
        var p = PhysicallyBasedMaterial()
        p.baseColor = .init(tint: .white, texture: .init(tex)); p.roughness = .init(floatLiteral: Float(m.roughness ?? 0.8)); p.metallic = 0.0; p.specular = 0.0   // black cloth stays black
        p.opacityThreshold = 0.5; p.faceCulling = back ? .front : .back
        // its light is the picture's: a colour here would be added to it
        if glow > 0 { p.emissiveColor = .init(color: .black, texture: .init(tex)); p.emissiveIntensity = glow }
        // the picture runs the other way on the back, so the number reads right from there
        if back { p.textureCoordinateTransform = .init(offset: SIMD2(1, 0), scale: SIMD2(-1, 1)) }
        return p
    }
    private static var cloths: [String: TextureResource] = [:]
    /// the web's number on each cloth, on its 256 x 176 canvas (src/shop.js GOLD_NUM, exported with the flag)
    private static func font(_ n: SceneGear.Number) -> UIFont {
        if n.serif == true, let f = UIFont(name: "Georgia-Bold", size: n.size) { return f }
        return .systemFont(ofSize: n.size, weight: n.weight > 800 ? .black : .bold)
    }
    private static func cloth(_ id: String, _ tex: String, number: String, _ num: SceneGear.Number?) -> TextureResource? {
        let key = id + number
        if let t = cloths[key] { return t }
        guard let num, let url = Bundle.main.url(forResource: "Scene/tex/\(tex)", withExtension: "png"), let img = UIImage(contentsOfFile: url.path) else { return nil }
        let font = font(num), size = CGSize(width: 256, height: 176), f = UIGraphicsImageRendererFormat(); f.scale = 2; f.opaque = false
        let drawn = UIGraphicsImageRenderer(size: size, format: f).image { ctx in
            img.draw(in: CGRect(origin: .zero, size: size))
            let line = CTLineCreateWithAttributedString(NSAttributedString(string: number, attributes: [.font: font, .foregroundColor: UIColor(gold: num.color)]))
            let w = CTLineGetTypographicBounds(line, nil, nil, nil), k = min(1, num.w / CGFloat(max(1, w)))
            // the canvas's "middle" is the middle of the letter's em box
            let em = font.pointSize, asc = font.ascender / (font.ascender - font.descender) * em, base = num.y + asc - em / 2, c = ctx.cgContext
            c.translateBy(x: num.x - CGFloat(w) * k / 2, y: base); c.scaleBy(x: k, y: -1); c.textPosition = .zero
            CTLineDraw(line, c)
        }
        guard let cg = drawn.cgImage, let t = try? TextureResource.generate(from: cg, options: .init(semantic: .color, mipmapsMode: .allocateAndGenerateAll)) else { return nil }
        cloths[key] = t
        return t
    }

    /// the crown that floats over the royal ball
    static func crown(_ look: GoldLook) -> Entity {
        let e = Entity(); e.isEnabled = false
        guard let id = Shop.shared.gold.first(where: { $0.kind == "ball" && $0.style == "royal" })?.id, let m = look.model(id) else { return e }
        for p in m.parts(of: "crown") { let c = ModelEntity(mesh: p.mesh, materials: [m.material(p.mat, driven: false, look: look)]); c.transform = Transform(matrix: p.x); e.addChild(c) }
        return e
    }
}
