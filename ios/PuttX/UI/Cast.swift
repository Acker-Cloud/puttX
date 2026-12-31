// The cast on screen: a world's numbers and its character (Resources/Cast, made by scripts/export-cast.cjs), laid as
// layers over a course's picture and moved by PuttXCore/Cast.swift. Nothing here draws in 3D: one display link shifts
// the layers, and stops when the screen is covered or the app is not in front.
import SwiftUI
import UIKit
import ImageIO
import PuttXCore

// MARK: the pictures
/// decodes the cast and the courses' pictures off the main thread, no bigger than they are shown, and lets go of them
/// when they have not been on screen for a while
@MainActor final class CastStore {
    static let shared = CastStore()
    let info: CastInfo?
    private let kept = NSCache<NSString, UIImage>()
    private var coming: [String: Task<UIImage?, Never>] = [:]
    /// a course's picture, and how dark its head must be for white figures to stand on it
    struct Hero { let course: Int, image: UIImage, shade: Double }
    private var heroes: [Hero] = []

    private init() {
        info = CastStore.file("cast", "json").flatMap { try? Data(contentsOf: $0) }.flatMap { try? CastInfo($0) }
        kept.totalCostLimit = 72 << 20
    }
    nonisolated private static func file(_ name: String, _ ext: String) -> URL? { Bundle.main.url(forResource: name, withExtension: ext, subdirectory: "Cast") }
    /// how much of its full size a picture is decoded at, for `px` screen pixels to a unit
    func share(_ px: CGFloat) -> Double { let need = px / (info?.unit ?? 520); return need <= 0.36 ? 0.36 : need <= 0.6 ? 0.6 : 1 }

    /// the picture if it is here already
    func now(_ name: String, _ share: Double, grey: Bool = false) -> UIImage? { kept.object(forKey: key(name, share, grey) as NSString) }
    private func key(_ n: String, _ s: Double, _ g: Bool) -> String { "\(n)@\(s)\(g ? "-" : "")" }
    func load(_ name: String, _ share: Double, grey: Bool = false) async -> UIImage? {
        let k = key(name, share, grey)
        if let i = kept.object(forKey: k as NSString) { return i }
        if let t = coming[k] { return await t.value }
        let t = Task.detached(priority: .userInitiated) { CastStore.decode(name, share, grey: grey) }
        coming[k] = t
        let i = await t.value
        coming[k] = nil
        if let i, let c = i.cgImage { kept.setObject(i, forKey: k as NSString, cost: c.bytesPerRow * c.height) }
        return i
    }
    nonisolated private static func decode(_ name: String, _ share: Double, grey: Bool) -> UIImage? {
        guard let u = file(name, "webp"), let src = CGImageSourceCreateWithURL(u as CFURL, nil), let at = CGImageSourceCopyPropertiesAtIndex(src, 0, nil) as? [CFString: Any],
              let w = at[kCGImagePropertyPixelWidth] as? Double, let h = at[kCGImagePropertyPixelHeight] as? Double else { return nil }
        let o: [CFString: Any] = [kCGImageSourceCreateThumbnailFromImageAlways: true, kCGImageSourceShouldCacheImmediately: true, kCGImageSourceThumbnailMaxPixelSize: (max(w, h) * share).rounded()]
        guard let c = CGImageSourceCreateThumbnailAtIndex(src, 0, o as CFDictionary) else { return nil }
        return UIImage(cgImage: grey ? dim(c) ?? c : c)
    }
    /// a locked world's cast: grey and dark, as its picture is
    nonisolated private static func dim(_ c: CGImage) -> CGImage? {
        let i = CIImage(cgImage: c).applyingFilter("CIColorControls", parameters: ["inputSaturation": 0.15])
            .applyingFilter("CIColorMatrix", parameters: ["inputRVector": CIVector(x: 0.5, y: 0, z: 0, w: 0), "inputGVector": CIVector(x: 0, y: 0.5, z: 0, w: 0), "inputBVector": CIVector(x: 0, y: 0, z: 0.5, w: 0)])
        return CIContext(options: [.workingColorSpace: NSNull()]).createCGImage(i, from: i.extent)
    }

    /// a course's own picture, decoded before it is shown; the last two are kept
    func hero(_ course: Int) async -> Hero? {
        if let h = heroNow(course) { return h }
        guard let i = UIImage(named: "home-\(course)"), let d = await i.byPreparingForDisplay() else { return nil }
        let h = Hero(course: course, image: d, shade: await Task.detached { CastStore.shade(d) }.value)
        if heroNow(course) == nil { heroes = heroes.suffix(1) + [h] }
        return h
    }
    func heroNow(_ course: Int) -> Hero? { heroes.first { $0.course == course } }
    /// the first picture of all is never waited for: decoded here and now, a fiftieth of a second
    func heroAtOnce(_ course: Int) -> Hero? {
        if let h = heroNow(course) { return h }
        guard let d = UIImage(named: "home-\(course)")?.preparingForDisplay() else { return nil }
        let h = Hero(course: course, image: d, shade: CastStore.shade(d)); heroes = heroes.suffix(1) + [h]
        return h
    }
    /// white needs 3.9 to 1 on the sky behind the top row, and the shade round its letters does the rest (4.5): measured on the brightest part of it, never less than the pictures' .3
    nonisolated private static func shade(_ i: UIImage) -> Double {
        let w = 16, h = 10
        var px = [UInt8](repeating: 0, count: w * h * 4)
        guard let cg = i.cgImage, let c = CGContext(data: &px, width: w, height: h, bitsPerComponent: 8, bytesPerRow: w * 4, space: CGColorSpace(name: CGColorSpace.sRGB)!, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue) else { return 0.5 }
        c.interpolationQuality = .high; c.draw(cg, in: CGRect(x: 0, y: 0, width: w, height: h))
        func lin(_ v: Double) -> Double { v <= 0.04045 ? v / 12.92 : pow((v + 0.055) / 1.055, 2.4) }
        // the picture is cut at the top and foot on a phone: its second to fourth tenths hold the row on every screen
        var need = 0.3
        for y in 1...3 { for x in 0..<w {
            let p = (0..<3).map { Double(px[(y * w + x) * 4 + $0]) / 255 }
            while need < 0.6, 0.2126 * lin(p[0] * (1 - need)) + 0.7152 * lin(p[1] * (1 - need)) + 0.0722 * lin(p[2] * (1 - need)) > 1.05 / 3.9 - 0.05 { need += 0.01 }
        } }
        return need
    }

    /// while a hole is played: everything its last moment needs, so the ball never drops into a blank screen
    func warm(course: Int, px: CGFloat) {
        let w = CastInfo.cast(of: course, .shared), s = share(px)
        Task(priority: .utility) {
            _ = await hero(course)
            for m in [CastMood.idle, .yay, .aww] { _ = await load(CastInfo.buddy(w, m), s); _ = await load(CastInfo.shadow(w, m), s) }
            for n in 1...6 { _ = await load(CastInfo.number(w, n), s) }
        }
    }
}

// MARK: the stage
/// one of the cast: a number, or the character. Where it stands is in points of the view it is on
struct CastActor: Equatable, Identifiable {
    enum Kind: Equatable { case number(Int), buddy }
    let id: String, world: Int, kind: Kind
    var x: CGFloat, ground: CGFloat, unit: CGFloat
    var act: CastAct
    var grey = false
}
/// the cast over a picture. `poke` makes one of them hop: its id, and a count that goes up with every touch
struct CastStage: UIViewRepresentable {
    let actors: [CastActor]
    var poke: (id: String, n: Int) = ("", 0)
    /// under par: from both sides of `flag`, once
    var confetti: (flag: CGFloat, ground: CGFloat, unit: CGFloat)?
    var running = true
    @Environment(\.accessibilityReduceMotion) private var still
    @Environment(\.scenePhase) private var phase
    func makeUIView(context: Context) -> CastView { CastView() }
    func updateUIView(_ v: CastView, context: Context) {
        v.still = still
        v.set(actors, confetti: still ? nil : confetti)
        v.poke(poke.id, poke.n)
        v.running = running && phase == .active
    }
    static func dismantleUIView(_ v: CastView, coordinator: ()) { v.stop() }
}

final class CastView: UIView {
    private final class Part {
        var actor: CastActor, pokes = 0, hopFrom: CFTimeInterval?
        let body = CALayer(), shade = CALayer()
        var pictures: [String: CGImage] = [:], shown = ("", "")
        init(_ a: CastActor) { actor = a; for l in [body, shade] { l.isHidden = true; l.contentsGravity = .resize; l.minificationFilter = .trilinear } }
    }
    private var parts: [Part] = [], link: CADisplayLink?, since: CFTimeInterval?, held = 0.0, bits: [(CALayer, Confetti)] = []
    private var party: (flag: CGFloat, ground: CGFloat, unit: CGFloat)?
    var still = false
    var running = true { didSet { if running != oldValue { if running { since = nil; go() } else { stop() } } } }
    private let info = CastStore.shared.info

    override init(frame: CGRect) { super.init(frame: frame); isUserInteractionEnabled = false; backgroundColor = .clear; isAccessibilityElement = false }
    required init?(coder: NSCoder) { fatalError() }

    func set(_ actors: [CastActor], confetti: (flag: CGFloat, ground: CGFloat, unit: CGFloat)?) {
        guard actors != parts.map(\.actor) else { return }
        let old = Dictionary(parts.map { ($0.actor.id, $0) }, uniquingKeysWith: { a, _ in a })
        parts = actors.map { a in
            if let p = old[a.id], p.actor.world == a.world, p.actor.kind == a.kind, p.actor.grey == a.grey { p.actor = a; return p }
            return Part(a)
        }
        layer.sublayers = nil
        // every shadow lies under everybody
        for p in parts where p.actor.kind == .buddy { layer.addSublayer(p.shade) }
        for p in parts { layer.addSublayer(p.body) }
        bits = []; party = confetti
        if confetti != nil {
            let colors = ["#FF5D73", "#FFC83D", "#4FD1A5", "#FFFFFF", "#FF8A3D", "#B58CFF"].map { UIColor(Color(hex: $0)).cgColor }
            bits = (0..<Confetti.count).map { n in let c = Confetti(n), l = CALayer(); l.bounds = CGRect(x: 0, y: 0, width: c.size.w, height: c.size.h); l.cornerRadius = 2; l.backgroundColor = colors[c.color]; l.isHidden = true; layer.addSublayer(l); return (l, c) }
        }
        held = 0; since = nil
        fetch()
    }
    func poke(_ id: String, _ n: Int) {
        guard let p = parts.first(where: { $0.actor.id == id }), n > p.pokes else { return }
        p.pokes = n
        if !still { p.hopFrom = CACurrentMediaTime(); go() }
    }

    // MARK: pictures
    /// first what the screen opens with, then the other moods; the clock starts when the first are here
    private func fetch() {
        let scale = traitCollection.displayScale > 0 ? traitCollection.displayScale : 3, mine = parts
        Task { [weak self] in
            await withTaskGroup(of: Void.self) { g in
                for p in mine { for n in CastView.first(p.actor, still: self?.still ?? false) { g.addTask { await self?.bring(n, p, scale) } } }
            }
            guard let self, self.parts.elementsEqual(mine, by: ===) else { return }
            self.go()
            for p in mine { for n in CastView.rest(p.actor) { await self.bring(n, p, scale) } }
        }
    }
    private func bring(_ name: String, _ p: Part, _ scale: CGFloat) async {
        guard p.pictures[name] == nil else { return }
        let store = CastStore.shared
        p.pictures[name] = await store.load(name, store.share(p.actor.unit * scale), grey: p.actor.grey)?.cgImage
    }
    private static func first(_ a: CastActor, still: Bool) -> [String] {
        switch a.kind {
        case .number(let n): return [CastInfo.number(a.world, n)]
        case .buddy:
            let m = still ? a.act.rest.mood : a.act.pose(0.01).mood, start: CastMood
            if case .cheer = a.act { start = .yay } else { start = m }
            return [CastInfo.buddy(a.world, start), CastInfo.shadow(a.world, start)]
        }
    }
    private static func rest(_ a: CastActor) -> [String] {
        guard a.kind == .buddy else { return [] }
        if case .statue = a.act { return [] }
        // a tile's character only stands, unless it is the one that hops
        let moods: [CastMood]
        if case .stand(_, _, let hops) = a.act, hops == 0 { moods = [.idle, .blink, .wave] } else { moods = CastMood.allCases }
        return moods.flatMap { [CastInfo.buddy(a.world, $0), CastInfo.shadow(a.world, $0)] }
    }

    // MARK: moving
    private func go() {
        guard running, link == nil, !parts.isEmpty else { return }
        let l = CADisplayLink(target: Tick(self), selector: #selector(Tick.tick(_:)))
        l.preferredFrameRateRange = CAFrameRateRange(minimum: 30, maximum: 60, preferred: 60)
        l.add(to: .main, forMode: .common); link = l
    }
    func stop() { link?.invalidate(); link = nil; since = nil }
    /// a display link keeps its target alive, so it holds this and not the view
    private final class Tick { weak var v: CastView?; init(_ v: CastView) { self.v = v }; @MainActor @objc func tick(_ l: CADisplayLink) { if let v { v.step(l.targetTimestamp) } else { l.invalidate() } } }

    /// the clock stands while the app is away or the screen is covered, and goes on from there
    private func step(_ now: CFTimeInterval) {
        if let s = since { held += min(0.1, now - s) }
        since = now
        var moving = false
        CATransaction.begin(); CATransaction.setDisableActions(true)
        for p in parts {
            var pose = still ? p.actor.act.rest : p.actor.act.pose(held)
            if let f = p.hopFrom {
                let q = (now - f) / CastMotion.touch.0
                if q >= 0, q < 1 { let s = pose.s; pose = CastMotion.hop(q, CastMotion.touch.1); pose.s = s; moving = true } else if q >= 1 { p.hopFrom = nil }
            }
            lay(p, pose)
            if !still && !p.actor.act.still(held) { moving = true }
        }
        if let party, !bits.isEmpty { toss(party); moving = true }
        CATransaction.commit()
        // everyone is where they will stay
        if !moving, parts.allSatisfy({ !$0.pictures.isEmpty }) { link?.invalidate(); link = nil; since = nil }
    }
    private func lay(_ p: Part, _ o: CastPose) {
        guard let info else { return }
        let a = p.actor, name: String, m: CastInfo.Picture?
        switch a.kind { case .number(let n): name = CastInfo.number(a.world, n); m = info.number(a.world, n); case .buddy: name = CastInfo.buddy(a.world, o.mood); m = info.buddy }
        guard let m else { return }
        // a mood that is not decoded yet: the one that is up stays up
        let show = p.pictures[name] != nil ? name : p.pictures[p.shown.0] != nil ? p.shown.0 : p.pictures.keys.first { !$0.hasPrefix("s") } ?? ""
        put(p.body, p.pictures[show], fresh: p.shown.0 != show, a, m, sx: o.s * o.sx, sy: o.s * o.sy, up: o.up, rot: o.rot, dark: 1)
        p.shown.0 = show
        guard a.kind == .buddy else { return }
        let want = CastInfo.shadow(a.world, o.mood), s = p.pictures[want] != nil ? want : p.pictures[p.shown.1] != nil ? p.shown.1 : p.pictures.keys.first { $0.hasPrefix("s") } ?? "", q = CastMotion.shadow(o.up)
        put(p.shade, p.pictures[s], fresh: p.shown.1 != s, a, m, sx: o.s * q.wide, sy: o.s, up: 0, rot: 0, dark: q.dark)
        p.shown.1 = s
    }
    private func put(_ l: CALayer, _ i: CGImage?, fresh: Bool, _ a: CastActor, _ m: CastInfo.Picture, sx: Double, sy: Double, up: Double, rot: Double, dark: Double) {
        guard let info, let i, sx > 0, sy > 0 else { l.isHidden = true; return }
        if fresh || l.contents == nil { l.contents = i }
        let k = a.unit / info.unit
        l.isHidden = false; l.opacity = Float(dark)
        l.bounds = CGRect(x: 0, y: 0, width: m.width * k, height: info.height * k)
        // it stands on its middle, at the ground
        l.anchorPoint = CGPoint(x: m.middle / m.width, y: (info.height - info.foot) / info.height)
        l.position = CGPoint(x: a.x, y: a.ground - up * a.unit / 206)
        l.transform = CATransform3DScale(CATransform3DMakeRotation(rot * .pi / 180, 0, 0, 1), sx, sy, 1)
    }
    private func toss(_ at: (flag: CGFloat, ground: CGFloat, unit: CGFloat)) {
        let k = at.unit / 206
        for (l, c) in bits {
            guard let p = c.at(held) else { l.isHidden = true; continue }
            l.isHidden = false; l.position = CGPoint(x: at.flag + p.x * k, y: at.ground + p.y * k)
            l.transform = CATransform3DScale(CATransform3DMakeRotation(p.turn * .pi / 180, 0, 0, 1), k, p.flat * k, 1)
        }
        if held > Confetti.length { for (l, _) in bits { l.removeFromSuperlayer() }; bits = [] }
    }
}

// MARK: the picture behind them
/// the course's picture (scripts/export-stills.cjs), the flag in its middle, filling the screen. It settles from a
/// little nearer as it opens. The shades at its head and foot keep the figures readable
struct HeroPicture: View {
    let course: Int
    /// comes nearer to its place as it arrives: home
    var settle = true
    /// without the shades at its head and foot, and up at once: it stands in for the course itself
    var bare = false
    @Environment(\.accessibilityReduceMotion) private var still
    @State private var image: CastStore.Hero?
    @State private var there = false
    var body: some View {
        let hero = image ?? (bare ? CastStore.shared.heroAtOnce(course) : CastStore.shared.heroNow(course)), dark = hero?.shade ?? 0.36
        ZStack {
            Club.ink
            if let img = hero?.image { Color.clear.overlay { Image(uiImage: img).resizable().scaledToFill().scaleEffect(there || still || !settle ? 1 : 1.045) }.clipped().transition(.opacity) }
            if !bare { PictureShade(dark: dark) }
        }
        .ignoresSafeArea().accessibilityHidden(true)
        .task(id: course) {
            let i = await CastStore.shared.hero(course)
            withAnimation(Club.ease(Club.state, still)) { image = i }
            if !there { withAnimation(still ? nil : .timingCurve(0.215, 0.61, 0.355, 1, duration: 1.1)) { there = true } }
        }
    }
}
/// the shades at a picture's head and foot, which keep what is written over it readable
struct PictureShade: View {
    var dark = 0.44
    /// home: only what is behind the name, and a little under the bar
    var corner = false
    var body: some View {
        let ink = Color(hex: "#090A0C")
        ZStack {
            if corner { EllipticalGradient(stops: [.init(color: ink.opacity(dark), location: 0), .init(color: ink.opacity(dark * 0.55), location: 0.45), .init(color: ink.opacity(0), location: 1)], center: UnitPoint(x: 0.08, y: 0), startRadiusFraction: 0, endRadiusFraction: 0.7) }
            else { LinearGradient(stops: [.init(color: ink.opacity(dark + 0.06), location: 0), .init(color: ink.opacity(dark), location: 0.17), .init(color: ink.opacity(0), location: 0.4)], startPoint: .top, endPoint: .bottom) }
            LinearGradient(stops: [.init(color: ink.opacity(0), location: 0.62), .init(color: ink.opacity(0.32), location: 1)], startPoint: .top, endPoint: .bottom)
        }
        .ignoresSafeArea().allowsHitTesting(false).accessibilityHidden(true)
    }
}
/// a character you can touch: it hops, with a sound, and that is all it does
struct BuddyButton: View {
    @Environment(\.stage) private var st
    let stand: ClubStand, label: String
    @Binding var pokes: Int
    var body: some View {
        Button { pokes += 1; SFX.boing(2); Haptics.tap() } label: { Color.clear.contentShape(Rectangle()) }
            .buttonStyle(Quiet()).tag("buddy", label).at(ClubLayout(st).touch(stand), st)
    }
    private struct Quiet: ButtonStyle { func makeBody(configuration: Configuration) -> some View { configuration.label } }
}
