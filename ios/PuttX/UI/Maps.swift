// The pictures of the courses that scripts/export-maps.cjs takes: every hole from above, and a slice of each course's
// ground, which is a step of the climb and of a world. Decoded off the main thread at the size they are shown, and kept.
import SwiftUI
import PuttXCore

/// what is where on a slice, in widths of its picture from its top left
struct SliceInfo: Decodable {
    let hole: String, h: CGFloat, cup: [CGFloat], tee: [CGFloat], back: CGFloat, front: CGFloat, number: [CGFloat], buddy: [CGFloat]
    /// the middle of its ground
    var mid: CGFloat { (back + front) / 2 }
}
@MainActor final class MapStore {
    static let shared = MapStore()
    private struct File: Decodable { let isles: [String: SliceInfo] }
    private let slices: [String: SliceInfo]
    private let kept = NSCache<NSString, UIImage>()
    private var coming: [String: Task<UIImage?, Never>] = [:]

    private init() {
        slices = MapStore.file("maps", "json").flatMap { try? Data(contentsOf: $0) }.flatMap { try? JSONDecoder().decode(File.self, from: $0) }?.isles ?? [:]
        kept.totalCostLimit = 64 << 20
    }
    nonisolated private static func file(_ name: String, _ ext: String) -> URL? { Bundle.main.url(forResource: name, withExtension: ext, subdirectory: "Maps") }
    func slice(_ course: Int) -> SliceInfo? { slices[String(course)] }
    /// a picture is decoded at one of a few sizes, `px` pixels across or a little more
    private func side(_ px: CGFloat) -> Int { [180, 270, 360, 560, 840].first { CGFloat($0) >= px } ?? 1200 }
    func now(_ name: String, _ px: CGFloat, far: Bool = false) -> UIImage? { kept.object(forKey: "\(name)@\(side(px))\(far)" as NSString) }
    /// the picture at whatever size there is, until its own is ready
    func any(_ name: String, far: Bool = false) -> UIImage? { for w in [1200, 840, 560, 360, 270, 180] { if let i = kept.object(forKey: "\(name)@\(w)\(far)" as NSString) { return i } }; return nil }
    func load(_ name: String, _ px: CGFloat, far: Bool = false) async -> UIImage? {
        let w = side(px), key = "\(name)@\(w)\(far)"
        if let i = kept.object(forKey: key as NSString) { return i }
        if let t = coming[key] { return await t.value }
        let t = Task.detached(priority: .userInitiated) { MapStore.decode(name, w, far: far) }
        coming[key] = t
        let i = await t.value
        coming[key] = nil
        if let i, let c = i.cgImage { kept.setObject(i, forKey: key as NSString, cost: c.bytesPerRow * c.height) }
        return i
    }
    nonisolated private static func decode(_ name: String, _ width: Int, far: Bool) -> UIImage? {
        guard let u = file(name, "webp"), let src = CGImageSourceCreateWithURL(u as CFURL, nil), let at = CGImageSourceCopyPropertiesAtIndex(src, 0, nil) as? [CFString: Any],
              let w = at[kCGImagePropertyPixelWidth] as? Double, let h = at[kCGImagePropertyPixelHeight] as? Double else { return nil }
        let o: [CFString: Any] = [kCGImageSourceCreateThumbnailFromImageAlways: true, kCGImageSourceShouldCacheImmediately: true, kCGImageSourceThumbnailMaxPixelSize: Int((max(w, h) * min(1, Double(width) / w)).rounded())]
        guard let c = CGImageSourceCreateThumbnailAtIndex(src, 0, o as CFDictionary) else { return nil }
        return UIImage(cgImage: far ? shut(c) ?? c : c)
    }
    /// a place you cannot go yet: only its shape, in shade
    nonisolated private static func shut(_ c: CGImage) -> CGImage? {
        let i = CIImage(cgImage: c).applyingFilter("CIColorControls", parameters: ["inputSaturation": 0.12, "inputContrast": 0.62])
            .applyingFilter("CIColorMatrix", parameters: ["inputRVector": CIVector(x: 0.32, y: 0, z: 0, w: 0), "inputGVector": CIVector(x: 0, y: 0.32, z: 0, w: 0), "inputBVector": CIVector(x: 0, y: 0, z: 0.34, w: 0)])
        return CIContext(options: [.workingColorSpace: NSNull()]).createCGImage(i, from: i.extent)
    }
}
/// one of those pictures, `width` points across and as high as it is; it fades in when it was not there at once
struct MapPicture: View {
    @Environment(\.displayScale) private var scale
    @Environment(\.accessibilityReduceMotion) private var still
    let name: String, width: CGFloat
    var far = false
    @State private var image: UIImage?
    var body: some View {
        let i = image ?? MapStore.shared.now(name, width * scale, far: far) ?? MapStore.shared.any(name, far: far)
        ZStack { if let i { Image(uiImage: i).resizable().aspectRatio(contentMode: .fit).transition(.opacity) } }.frame(width: width)
            .task(id: "\(name)\(far)") {
                if let had = MapStore.shared.now(name, width * scale, far: far) { image = had; return }
                let i = await MapStore.shared.load(name, width * scale, far: far)
                guard !Task.isCancelled else { return }
                withAnimation(Club.ease(Club.state, still)) { image = i }
            }
            .accessibilityHidden(true)
    }
}
/// a hole from above, filling its frame. One with no picture yet is drawn, as a plan
struct HolePicture: View {
    let hole: Hole
    var far = false
    var body: some View {
        GeometryReader { g in
            let w = max(g.size.width, g.size.height * 360 / 436)
            ZStack {
                Club.card
                if MapStore.shared.has(hole.key) { MapPicture(name: "h" + hole.key, width: w, far: far).frame(width: w, height: w * 436 / 360) } else { HoleMap(hole, 90) }
            }
            .frame(width: g.size.width, height: g.size.height).clipped()
        }
        .accessibilityHidden(true)
    }
}
extension MapStore { func has(_ key: String) -> Bool { MapStore.file("h" + key, "webp") != nil } }

// MARK: a course on its slice of ground
/// a slice of a course with its number, and the world's character beside it, `at` in points from the view's own corner
struct SliceView: View {
    @Environment(AppModel.self) private var app
    let course: Int, number: Int, at: CGPoint, width: CGFloat
    var open = true
    /// the character comes too
    var lead = true
    /// it is the one you are on
    var hops = false
    var delay = 0.0
    var running = true
    /// where the character stands, when that is not its own place on the ground
    var stands: CGPoint?
    /// in a strip of them `pitch` apart whose middle is at `half`: its number is small a place away from the middle, and stands up as it comes
    var grows: (pitch: CGFloat, half: CGFloat)?
    var body: some View {
        // wider than its box, and no part of the box's size
        Color.clear.overlay(alignment: .topLeading) {
            if let i = MapStore.shared.slice(course) {
                let x = at.x - width / 2, y = at.y - i.mid * width, picture = MapPicture(name: "i\(course)", width: width, far: !open)
                ZStack(alignment: .top) {
                    picture
                    // a place you cannot go yet stands in the haze
                    if !open { SkyView.cloud(CastInfo.cast(of: course, app.catalog), night: app.progress.neon).mix(with: Looks.shared[course].skyColors[0], by: 0.55).opacity(0.46).mask(alignment: .top) { picture } }
                }
                .frame(width: width, height: i.h * width, alignment: .top).offset(x: x, y: y)
            }
        }
        .overlay {
            if let i = MapStore.shared.slice(course) {
                let all = cast(i, CastInfo.cast(of: course, app.catalog), at.x - width / 2, at.y - i.mid * width)
                if let grows {
                    let foot = CGPoint(x: all[0].x, y: all[0].ground)
                    CastStage(actors: [all[0]], running: running).visualEffect { c, g in
                        let d = min(1, abs(g.frame(in: .scrollView(axis: .horizontal)).midX - grows.half) / grows.pitch)
                        return c.scaleEffect(1 - 0.6 * d * d * (3 - 2 * d), anchor: UnitPoint(x: foot.x / max(1, g.size.width), y: foot.y / max(1, g.size.height)))
                    }
                    if all.count > 1 { CastStage(actors: [all[1]], running: running) }
                } else { CastStage(actors: all, running: running) }
            }
        }
    }
    private func cast(_ i: SliceInfo, _ world: Int, _ x: CGFloat, _ y: CGFloat) -> [CastActor] {
        let unit = width * 0.25
        let n = CastActor(id: "number", world: world, kind: .number(number), x: x + i.number[0] * width, ground: y + i.number[1] * width, unit: unit, act: .statue(delay: delay), grey: !open)
        guard lead && open else { return [n] }
        return [n, CastActor(id: "buddy", world: world, kind: .buddy, x: stands?.x ?? x + i.buddy[0] * width, ground: stands?.y ?? y + i.buddy[1] * width, unit: unit * 0.84, act: .stand(delay: delay + 0.12, seed: Double(course) * 1.3, hops: hops ? 22 : 0))]
    }
}

// MARK: how hard
/// how hard it is, without a word: slanted bars going up, as many as are filled. The last world has one past the end
struct Steep: View {
    @Environment(\.stage) private var st
    @Environment(\.figScale) private var k
    let level: Int
    /// the tallest of the five, stage px
    var height: CGFloat = 34
    var body: some View {
        let h = st.s(height * k), w = h * 0.24, over = level > Climb.marks
        HStack(alignment: .bottom, spacing: h * 0.09) {
            ForEach(1...(over ? Climb.marks + 1 : Climb.marks), id: \.self) { i in
                let tall = i > Climb.marks ? h * 1.32 : h * (0.28 + 0.72 * CGFloat(i - 1) / CGFloat(Climb.marks - 1))
                Lean().fill(.foreground).opacity(i <= level ? 1 : 0.24).frame(width: w + tall * Club.slant, height: tall).padding(.trailing, -tall * Club.slant)
            }
        }
        .padding(.trailing, h * (over ? 1.32 : 1) * Club.slant)
        .accessibilityElement(children: .ignore).accessibilityLabel("difficulty \(level) of \(Climb.marks)")
    }
    private struct Lean: Shape { func path(in r: CGRect) -> Path { let c = r.height * Club.slant; return Path { $0.addLines([CGPoint(x: r.minX + c, y: r.minY), CGPoint(x: r.maxX, y: r.minY), CGPoint(x: r.maxX - c, y: r.maxY), CGPoint(x: r.minX, y: r.maxY)]); $0.closeSubpath() } } }
}

// MARK: skies
/// a course's own sky: its light from the upper left, haze at its foot, stars where it is always night
struct SkyView: View {
    let course: Int
    private let night: Bool
    init(course: Int, night: Bool) { self.course = course; self.night = night || course == Catalog.bonus }
    var body: some View {
        let look = Looks.shared[course], shown = night ? look.night() : look, c = shown.skyColors, w = Catalog.shared.world(of: course), dark = night || (course < 98 ? [7, 8].contains(w) : course == Catalog.classic)
        ZStack {
            LinearGradient(stops: [.init(color: c[0], location: 0), .init(color: dark ? c[0].mix(with: c[1], by: 0.5) : c[0].mix(with: .white, by: 0.4), location: 0.6), .init(color: c[1], location: 1)], startPoint: .top, endPoint: .bottom)
            // day skies as deep as they are at noon, not as pale as at their haze
            if !dark { LinearGradient(colors: [c[0].deep, c[0].deep.opacity(0)], startPoint: .top, endPoint: UnitPoint(x: 0.5, y: 0.75)) }
            RadialGradient(colors: [.white.opacity(dark ? 0.1 : 0.42), .clear], center: UnitPoint(x: 0.2, y: -0.05), startRadius: 0, endRadius: 360)
            if dark { Stars(seed: course) }
            // the white of the figures reads on any of them, and the picture has a frame
            LinearGradient(stops: [.init(color: Club.ink.opacity(dark ? 0.1 : 0.12), location: 0), .init(color: .clear, location: 0.42), .init(color: Club.ink.opacity(0.2), location: 1)], startPoint: .top, endPoint: .bottom)
        }
        .accessibilityHidden(true)
    }
    /// what a cloud takes from a world's sky
    static func cloud(_ w: Int, night: Bool) -> Color {
        let c = night ? Looks.shared[w].night().skyColors : Looks.shared[w].skyColors
        return night || w == 7 ? c[1].mix(with: .white, by: 0.12) : Color.white.mix(with: c[1], by: 0.35)
    }
    private struct Stars: View {
        let seed: Int
        var body: some View {
            Canvas { ctx, s in
                var r = UInt64(seed) &* 0x9E3779B97F4A7C15 | 1
                func next() -> CGFloat { r ^= r << 13; r ^= r >> 7; r ^= r << 17; return CGFloat(r % 10007) / 10007 }
                for _ in 0..<130 { let q = next(), d = 0.6 + q * q * 2.2; ctx.fill(Path(ellipseIn: CGRect(x: next() * s.width, y: next() * s.height * 0.85, width: d, height: d)), with: .color(.white.opacity(0.25 + 0.65 * next()))) }
            }
        }
    }
}
/// a course's sky behind a screen's glass: dimmed, so white reads on it anywhere
struct Backdrop: View {
    @Environment(AppModel.self) private var app
    let course: Int
    var dim = 0.42
    var body: some View { SkyView(course: course, night: app.progress.neon).overlay(Club.ink.opacity(dim)).ignoresSafeArea().accessibilityHidden(true) }
}
extension Color {
    /// the same hue, fuller and a little darker
    var deep: Color { var h: CGFloat = 0, s: CGFloat = 0, b: CGFloat = 0, a: CGFloat = 0; UIColor(self).getHue(&h, saturation: &s, brightness: &b, alpha: &a); return Color(hue: h, saturation: min(1, s * 1.75 + 0.06), brightness: b * 0.9) }
    /// between two colours; the system's own needs iOS 18, which is what we ship to, but it is not exact in sRGB
    func mix(with o: Color, by t: Double) -> Color {
        var a: (CGFloat, CGFloat, CGFloat, CGFloat) = (0, 0, 0, 0), b = a
        UIColor(self).getRed(&a.0, green: &a.1, blue: &a.2, alpha: &a.3); UIColor(o).getRed(&b.0, green: &b.1, blue: &b.2, alpha: &b.3)
        return Color(.sRGB, red: a.0 + (b.0 - a.0) * t, green: a.1 + (b.1 - a.1) * t, blue: a.2 + (b.2 - a.2) * t)
    }
}
