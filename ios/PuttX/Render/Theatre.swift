// The one 3D view, kept for the life of the app. Home, a hole in play and the end of a hole are all played on it: what
// changes is the course on the stage (LoadedCourse) and who directs it (HomeDirector, HoleDirector), so pressing play
// moves the camera and nothing else, and the next hole is put on in a single frame. While a course is still being made
// the last thing seen stays up, or the course's own picture: never an empty frame.
import SwiftUI
import RealityKit
import Combine
import os
import PuttXCore

/// how the camera stands: where, looking at what, how wide, and where in the frame (-1 to 1) the thing looked at sits
struct Shot {
    var pos: SIMD3<Float>, look: SIMD3<Float>, fov: Float = Theatre.fov, lens = SIMD2<Float>.zero
    static func mix(_ a: Shot, _ b: Shot, _ k: Float) -> Shot { Shot(pos: a.pos + (b.pos - a.pos) * k, look: a.look + (b.look - a.look) * k, fov: a.fov + (b.fov - a.fov) * k, lens: a.lens + (b.lens - a.lens) * k) }
}

/// who runs what is on the stage
@MainActor protocol Director: AnyObject {
    var hole: Hole { get }
    var night: Bool { get }
    /// the gold flag it dresses the cup with, if one is worn
    var flag: String? { get }
    /// everything it needs is on the stage
    var ready: Bool { get }
    /// everyone has arrived, so it may be stopped as it stands
    var settled: Bool { get }
    /// the name its opening picture is kept under, if it opens the same way every time
    var still: String? { get }
    /// how often it wants to be drawn
    var pace: Pace.Rate { get }
    /// takes over: `from` is where the camera stands, if it was on this very course a moment ago
    func begin(_ t: Theatre, _ c: LoadedCourse, from: Shot?)
    func frame(_ dt: Double, _ t: Theatre)
    /// leaves nothing behind but the course
    func end(_ t: Theatre)
}

extension Director { var ready: Bool { true }; var settled: Bool { ready }; var still: String? { nil }; var pace: Pace.Rate { .full } }

@MainActor @Observable
final class Theatre {
    static let shared = Theatre()
    /// the lens a hole is played through, degrees from top to bottom
    static let fov: Float = 40

    @ObservationIgnored private(set) lazy var view: ARView = make()
    @ObservationIgnored let camera = PerspectiveCamera()
    @ObservationIgnored let anchor = AnchorEntity(world: .zero)
    @ObservationIgnored private(set) var stage: LoadedCourse?
    @ObservationIgnored private(set) var director: (any Director)?
    /// the hole's time when home was left: a hole played from there carries on from it
    @ObservationIgnored var clock: (hole: String, time: Double)?
    /// where the camera stands this frame
    @ObservationIgnored private(set) var shot = Shot(pos: [0, 1, -2], look: .zero)
    @ObservationIgnored private var tick: Cancellable?
    /// who stands on the course
    @ObservationIgnored let troupe = Troupe()
    /// how far the view is hung off the screen, points: left of it or right of it (TheatreStage)
    @ObservationIgnored fileprivate(set) var hung: CGFloat = 0
    /// the middle of the screen in the view, -1 to 1
    var centre: Float { let w = view.bounds.width; return w > abs(hung) ? Float(hung / w) : 0 }
    /// the hero's lens on this screen: as wide as on a phone, so a squarer screen sees more above and below
    var heroFov: Float {
        let w = view.bounds.width - abs(hung), h = max(1, view.bounds.height)
        guard w > 0 else { return Float(HeroShot.fov) }
        return Float(2 * atan(tan(HeroShot.fov * .pi / 360) * max(1, HeroShot.aspect / Double(w / h))) * 180 / .pi)
    }

    /// what the route asked for is on the stage and has been drawn
    private(set) var live: Bool { get { seen.value.live } set { seen.value.live = newValue } }
    /// the 3D view is made: it takes a moment, so what is on screen first never waits for it
    private(set) var awake = false
    func wake() { if !awake { _ = view; awake = true } }
    /// the last frame of what was on, laid over while the next course takes its place
    private(set) var cover: UIImage? { get { seen.value.cover } set { seen.value.cover = newValue } }
    @ObservationIgnored private let seen = Told((live: false, cover: UIImage?.none))
    /// opaque until the first frames of a new course are drawn; then the cover fades off it
    @ObservationIgnored private var drawn = 0
    @ObservationIgnored private var asked = 0
    /// a course is being made that a screen waits for: nothing made ahead may take its place
    @ObservationIgnored private var waiting = false

    // MARK: how often it is drawn
    @ObservationIgnored let pace = Pace()
    /// something lies over the whole scene
    @ObservationIgnored var covered = false { didSet { repace() } }
    /// Low Power Mode, or a hot phone: home is drawn once and stands still
    private static var saving: Bool { ProcessInfo.processInfo.isLowPowerModeEnabled || ProcessInfo.processInfo.thermalState.rawValue >= ProcessInfo.ThermalState.serious.rawValue }
    @ObservationIgnored private var hearing: [Any] = []
    private func repace() {
        guard let director else { pace.rate = .full; return }
        // only home rests, and only once it is all there to be seen
        let rests = director is HomeDirector && live && cover == nil && director.settled
        pace.rate = rests && (covered || Theatre.saving) ? .none : director.pace
    }
    /// the hand-built 1-1 (`-render hand`)
    @ObservationIgnored var byHand = false

    private func make() -> ARView {
        let v = ARView(frame: .zero, cameraMode: .nonAR, automaticallyConfigureSession: false)
        v.renderOptions.insert(.disableMotionBlur)
        v.renderOptions.insert(.disableDepthOfField)
        // the course takes no touches itself: the SwiftUI aim drag over it gets them at once (with the
        // view hit-tested first, the drag came through only after ~50 pt of travel, all in a burst)
        v.isUserInteractionEnabled = false
        camera.camera.near = 0.05
        camera.camera.far = 160
        anchor.addChild(camera); anchor.addChild(troupe.root)
        v.scene.addAnchor(anchor)
        v.environment.background = .color(.black)
        for n in [Notification.Name.NSProcessInfoPowerStateDidChange, ProcessInfo.thermalStateDidChangeNotification] {
            hearing.append(NotificationCenter.default.addObserver(forName: n, object: nil, queue: .main) { [weak self] _ in MainActor.assumeIsolated { self?.repace() } })
        }
        tick = v.scene.subscribe(to: SceneEvents.Update.self) { [weak self] e in
            MainActor.assumeIsolated { self?.frame(e.deltaTime) }
        }
        return v
    }

    // MARK: what is on
    /// puts `d` on: at once when its course is on the stage or was made ahead, else as soon as it is made
    func open(_ d: any Director) {
        asked += 1
        if !live, cover == nil, let k = d.still { cover = Stills.find(k) }
        let me = asked, id = LoadedCourse.id(d.hole.key, night: d.night)
        waiting = false
        if awake, let s = stage, s.id == id, s.fits(d.flag) { take(d, s, from: live ? shot : nil); return }
        waiting = true
        Task { @MainActor in
            defer { if me == asked { waiting = false } }
            // the picture that stands in is on screen before anything heavy begins
            if !awake { try? await Task.sleep(for: .milliseconds(60)); wake() }
            guard let c = await course(d.hole, night: d.night, flag: d.flag), me == asked else { return }
            // the old course's last frame covers the change
            if live, view.window != nil, stage != nil { pace.rate = .full; cover = await picture() }
            guard me == asked else { return }
            put(c)
            take(d, c, from: nil)
        }
    }
    /// the route has gone somewhere without a course: nothing to show until the next `open`
    func leave() {
        asked += 1; waiting = false
        dismiss()
        seen.value = (false, nil)
        repace()
    }

    /// how many frames there have been
    @ObservationIgnored private var frames = 0
    /// what has left the stage is kept until a few more frames are drawn, or for five seconds where none are. RealityKit draws
    /// on a thread of its own and may still be at one that has it, and a LowLevelMesh freed under it takes the app down
    private func hold(_ gone: Any?) {
        let at = frames
        Task { @MainActor in
            for _ in 0..<5 { try? await Task.sleep(for: .seconds(1)); if frames > at + 3 { break } }
            withExtendedLifetime(gone) {}
        }
    }
    private func dismiss() {
        guard let d = director else { return }
        d.end(self); director = nil
        hold(d)
    }
    private func put(_ c: LoadedCourse) {
        dismiss()
        stage?.rig.root.removeFromParent()
        hold((stage, troupe.clear()))
        stage = c; troupe.night = c.night
        c.rig.root.isEnabled = true
        anchor.addChild(c.rig.root)
        if let sky = c.sky { view.environment.background = .skybox(sky); view.environment.lighting.resource = sky }
        if next?.id == c.id { next = nil }
        if making?.id == c.id { making = nil }
        SceneStore.shared.trim(textures: c.pictures)
    }
    private func take(_ d: any Director, _ c: LoadedCourse, from: Shot?) {
        dismiss()
        director = d
        // home was here before: its own picture stands in until it is
        if !live, cover == nil, let k = d.still { cover = Stills.find(k) }
        d.begin(self, c, from: from)
        drawn = 0
        repace()
    }

    private func frame(_ dt: Double) {
        frames += 1
        guard let director else { return }
        troupe.step(min(dt, 0.1))
        director.frame(min(dt, 0.1), self)
        defer { repace() }
        guard !live || cover != nil, director.ready else { return }
        // a new course is seen once a few of its frames have been drawn behind the cover
        drawn += 1
        if drawn == 3 { withAnimation(.easeInOut(duration: UIAccessibility.isReduceMotionEnabled ? 0.2 : 0.35)) { seen.value = (true, nil) } }
    }

    /// the camera, set from a director
    func film(_ s: Shot, jolt: SIMD3<Float> = .zero) {
        shot = s
        camera.camera.fieldOfViewInDegrees = s.fov
        camera.look(at: s.look + jolt, from: s.pos + jolt, relativeTo: nil)
        if s.lens != .zero {
            let v = tan(s.fov * .pi / 360), h = v * Float(view.bounds.width / max(1, view.bounds.height))
            camera.orientation = camera.orientation * simd_quatf(angle: atan(s.lens.x * h), axis: [0, 1, 0]) * simd_quatf(angle: -atan(s.lens.y * v), axis: [1, 0, 0])
        }
    }
    // MARK: touches
    /// which of the cast is at a point of the screen; it hops
    func poke(at p: CGPoint) -> Bool {
        for id in ["buddy", "number"] {
            guard let s = troupe.stand(id), let foot = view.project(s.feet), let head = view.project(s.feet + [0, s.height, 0]) else { continue }
            let h = abs(foot.y - head.y), w = max(88, h * CGFloat(s.wide / s.height)), at = view.convert(foot, to: nil)
            if CGRect(x: at.x - w / 2, y: at.y - h, width: w, height: h + 12).insetBy(dx: -8, dy: -8).contains(p) { troupe.hop(id); return true }
        }
        return false
    }

    /// the frame on screen, as a picture; a view that is not being drawn never answers, and nobody waits for it
    func picture() async -> UIImage? {
        await withCheckedContinuation { k in
            var wait: CheckedContinuation<UIImage?, Never>? = k
            view.snapshot(saveToHDR: false) { i in wait?.resume(returning: i); wait = nil }
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.4) { wait?.resume(returning: nil); wait = nil }
        }
    }

    // MARK: courses, made and kept
    @ObservationIgnored private var next: LoadedCourse?
    @ObservationIgnored private var making: (id: String, task: Task<LoadedCourse?, Never>)?
    private func course(_ h: Hole, night: Bool, flag: String?) async -> LoadedCourse? {
        let id = LoadedCourse.id(h.key, night: night)
        if let s = stage, s.id == id, s.fits(flag) { return s }
        if let n = next, n.id == id { return n }
        if let m = making, m.id == id { return await m.task.value }
        return await begin(h, night: night).value
    }
    private func begin(_ h: Hole, night: Bool) -> Task<LoadedCourse?, Never> {
        making?.task.cancel()
        let id = LoadedCourse.id(h.key, night: night), hand = byHand && h.key == "1-1"
        let t = Task { @MainActor () -> LoadedCourse? in
            do {
                if hand { return LoadedCourse(h, night: false, rig: try HandHole.build(h), sky: nil, pictures: [], line: Skyline(h), hero: HeroShot.find(h, wide: 1)) }
                return try await CourseBuilder.load(h, night: night)
            } catch { if !(error is CancellationError) { print("course \(h.key): \(error)") }; return nil }
        }
        making = (id, t)
        return t
    }
    /// makes a course while another is played, to be put on in one frame
    func ready(_ h: Hole, night: Bool) {
        let id = LoadedCourse.id(h.key, night: night)
        guard !waiting, stage?.id != id, next?.id != id, making?.id != id, SceneStore.shared.has(h.key), Memory.room else { return }
        next = nil
        let t = begin(h, night: night)
        Task { @MainActor in if let c = await t.value, stage?.id != c.id { next = c; making = nil } }
    }
    /// the phone is short of memory: what is not on screen goes
    func shed() { next = nil; Stills.drop(); if !waiting { making?.task.cancel(); making = nil }; SceneStore.shared.trim(textures: stage?.pictures ?? []) }
}

/// the last picture of a scene that always opens the same way: up at once the next time, and the scene itself fades in
/// over it unseen
@MainActor
enum Stills {
    private static var now: [String: (key: String, image: UIImage)] = [:]
    /// one of each kind, which is a key's first word
    private static func kind(_ key: String) -> String { String(key.prefix { $0 != " " }) }
    private static func file(_ key: String) -> URL? { FileManager.default.urls(for: .cachesDirectory, in: .userDomainMask).first?.appendingPathComponent(kind(key) + ".jpg") }
    /// a picture belongs to one build of the app: the next may have built the course otherwise
    private static let build = "\(Bundle.main.infoDictionary?["CFBundleVersion"] ?? "") \((try? FileManager.default.attributesOfItem(atPath: Bundle.main.executablePath ?? "")[.modificationDate] as? Date)?.timeIntervalSince1970 ?? 0)"
    static func find(_ key: String) -> UIImage? {
        if let n = now[kind(key)], n.key == key { return n.image }
        guard let file = file(key), UserDefaults.standard.string(forKey: "puttx.still." + kind(key)) == key + build, let i = UIImage(contentsOfFile: file.path)?.preparingForDisplay() else { return nil }
        now[kind(key)] = (key, i)
        return i
    }
    static func drop() { now = [:] }
    static func keep(_ i: UIImage, _ key: String) {
        now[kind(key)] = (key, i)
        guard let file = file(key) else { return }
        let name = key + build, slot = "puttx.still." + kind(key)
        Task.detached(priority: .utility) {
            guard let d = i.jpegData(compressionQuality: 0.86), (try? d.write(to: file, options: .atomic)) != nil else { return }
            UserDefaults.standard.set(name, forKey: slot)
        }
    }
}

/// how much of the phone's memory the app holds, and whether there is room for a second course beside the one on screen
enum Memory {
    static var used: Int {
        var i = task_vm_info_data_t(), n = mach_msg_type_number_t(MemoryLayout<task_vm_info_data_t>.size / MemoryLayout<natural_t>.size)
        let r = withUnsafeMutablePointer(to: &i) { $0.withMemoryRebound(to: integer_t.self, capacity: Int(n)) { task_info(mach_task_self_, task_flavor_t(TASK_VM_INFO), $0, &n) } }
        return r == KERN_SUCCESS ? Int(i.phys_footprint) : 0
    }
    static var room: Bool { let left = os_proc_available_memory(); return left == 0 || left > 350 << 20 }
}

// MARK: the view
/// the stage behind the screens that play on it, or the picture that stands in while a course is made
struct TheatreStage: View {
    @Environment(\.stage) private var st
    let theatre: Theatre
    /// the course of the hole wanted, for its picture
    let course: Int
    /// which way the picture's centre is moved: 60 stage px toward the aim buttons, clear of the swing pad. The same
    /// picture: a view 120 px wider, hung off the far edge
    let lefty: Bool
    var body: some View {
        GeometryReader { full in
            let shift = st.s(120), wide = full.size.width + shift, bare = !theatre.live && theatre.cover == nil
            ZStack(alignment: .topLeading) {
                // what was on last is still on it until the next course is, and must not be seen through the picture as both
                // fade in. (Not quite nothing: a view that cannot be seen at all might not be drawn)
                if theatre.awake { Host(theatre: theatre, hung: lefty ? -shift : shift).frame(width: wide, height: full.size.height).opacity(bare ? 0.01 : 1).animation(nil, value: bare) } else { Club.ink }
                if let c = theatre.cover { Image(uiImage: c).resizable().frame(width: wide, height: full.size.height).transition(.opacity) }
            }
            .offset(x: lefty ? 0 : -shift)
            if bare { HeroPicture(course: course, bare: true).transition(.opacity) }
        }
        .accessibilityHidden(true)
    }

    private struct Host: UIViewRepresentable {
        let theatre: Theatre, hung: CGFloat
        func makeUIView(context: Context) -> Holder { let h = Holder(); h.isUserInteractionEnabled = false; h.backgroundColor = .black; h.hung = hung; return h }
        func updateUIView(_ h: Holder, context: Context) { h.hung = hung; if theatre.view.superview === h { theatre.hung = hung } }
    }
    /// where the view stands. For a moment there may be two of these, one on its way out: the last to have come into the window
    /// has the view, and one that goes hands it to any that is still there
    private final class Holder: UIView {
        private static let up = NSHashTable<Holder>.weakObjects()
        private static var count = 0
        private var came = 0
        var hung: CGFloat = 0
        override func didMoveToWindow() {
            super.didMoveToWindow()
            if window != nil { Holder.count += 1; came = Holder.count; Holder.up.add(self) } else { Holder.up.remove(self) }
            guard let last = Holder.up.allObjects.max(by: { $0.came < $1.came }), Theatre.shared.view.superview !== last else { return }
            last.addSubview(Theatre.shared.view); Theatre.shared.hung = last.hung; last.setNeedsLayout()
        }
        // it keeps the size it had until this has one: the camera's lens is worked out from it
        override func layoutSubviews() { super.layoutSubviews(); if bounds.width > 0 { for v in subviews { v.frame = bounds } } }
    }
}
