// Every change of screen (PuttXCore/Passage.swift has the sums): the lens goes in to what was touched and comes out of it
// again, in a third of a second, and a touch on the way is taken. Two screens that share a place turn into each other over
// the sky they share (PuttXApp.swift); of any other two the deeper lies on top and fades, the other whole under it, so
// nothing dips to black. Between home and a hole, or two holes, the camera on their stage makes the journey (Theatre) and
// only the glass comes and goes. Reduce Motion: only the fade.
import SwiftUI
import PuttXCore

extension Route {
    /// how far in it is
    var depth: Double {
        switch self { case .title: 0; case .career: 0.5; case .profiles: 1; case .multi: 1.2; case .editor: 1.3; case .pick: 1.4; case .worlds: 1.5; case .shop: 1.8; case .world: 2; case .map: 3; case .hole: 4; case .card: 5 }
    }
}
@MainActor enum Passing {
    static let time = 0.32
    static func animation(_ still: Bool) -> Animation { still ? .easeInOut(duration: 0.2) : .smooth(duration: time) }
    /// what the two screens share, from the outer one to the inner: a world's ground, a course's, a hole's picture
    static func way(_ from: Route, _ to: Route, _ app: AppModel, _ st: StageMetrics) -> Passage {
        let into = from.depth <= to.depth, (a, b) = into ? spots(from, to, app, st) : spots(to, from, app, st)
        var most: CGFloat = 2.6
        if case .hole = into ? to : from { most = 12 }
        return into ? Passage(from: a, to: b, most: most) : Passage(from: b, to: a, most: most)
    }
    /// one is a place on the other
    static func share(_ a: Route, _ b: Route) -> Bool { [a, b].allSatisfy { (1.5...3).contains($0.depth) && $0 != .shop } }
    private static func spots(_ outer: Route, _ inner: Route, _ app: AppModel, _ st: StageMetrics) -> (Passage.Spot, Passage.Spot) {
        let layout = ClubLayout(st), mid = CGPoint(x: st.w / 2, y: st.h / 2)
        func spot(_ m: CGPoint, _ w: CGFloat) -> Passage.Spot { Passage.Spot(st.pt(m.x, m.y), st.s(w)) }
        func of(_ s: ClubLayout.Slab) -> Passage.Spot { spot(s.mid, s.width) }
        func world(_ w: Int) -> ClubLayout.World { layout.world(current: app.catalog.courses(ofWorld: w).firstIndex { app.open(course: $0) && !app.finished(course: $0) }) }
        switch (outer, inner) {
        case (.worlds, .world(let w)): return (of(layout.worlds.slab), of(world(w).slabs[0]))
        case (.world(let w), .map(let c)):
            guard let k = app.catalog.courses(ofWorld: w).firstIndex(of: c) else { break }
            return (of(world(w).slabs[k]), spot(mid, st.w))
        case (.map(let c), .hole(let key)):
            let cells = layout.map(holes: app.catalog.holes(course: c).count).cells, i = Catalog.number(of: key) - 1
            guard cells.indices.contains(i) else { break }
            return (spot(CGPoint(x: cells[i].midX, y: cells[i].midY), cells[i].width), spot(mid, st.w))
        case (.pick, .hole(let key)) where Catalog.course(of: key) == app.pickCourse:
            let r = layout.picker.cells[Catalog.number(of: key) - 1]
            return (spot(CGPoint(x: r.midX, y: r.midY), r.width), spot(mid, st.w))
        default: break
        }
        return (spot(mid, 100), spot(mid, 112))
    }
}
/// a screen arriving or leaving
struct ScreenChange: Transition {
    let app: AppModel, me: Route
    /// it fills the screen to its edges: that is laid out here, outside the zoom, or its size would change all through it
    var bleeds = false
    func body(content: Content, phase: TransitionPhase) -> some View { content.modifier(Lens(app: app, me: me, bleeds: bleeds, phase: phase)).ignoresSafeArea(edges: bleeds ? .all : []) }
    private struct Lens: ViewModifier {
        @Environment(\.stage) private var st
        @Environment(\.accessibilityReduceMotion) private var still
        let app: AppModel, me: Route, bleeds: Bool, phase: TransitionPhase
        func body(content: Content) -> some View {
            // the camera makes this journey: the glass slides away and the course stays as it is
            let (from, to) = app.trip, other = phase == .willAppear ? from : to, course = app.staged(from) && app.staged(to), m = course ? Passage.Move(scale: 1, offset: .zero) : move(from, to)
            let whole = course ? me == .title || me == .career : me.depth < other.depth && !still && !Passing.share(me, other)
            content.environment(\.away, course && !phase.isIdentity ? 1 : 0).scaleEffect(m.scale).offset(m.offset).opacity(phase.isIdentity || whole ? 1 : 0)
                .modifier(Stay(k: phase.isIdentity ? 0 : 1))
        }
        /// a screen that leaves without changing at all is taken away at once: this is what changes on one that stays whole,
        /// for as long as the other is on its way over it
        private struct Stay: ViewModifier, Animatable {
            var k: Double
            var animatableData: Double { get { k } set { k = newValue } }
            func body(content: Content) -> some View { content }
        }
        private func move(_ from: Route, _ to: Route) -> Passage.Move {
            // a hole takes a moment to build: it grows out of its cell over a map that stays as it is
            if me == .pick || me.depth == Route.map(1).depth, case .hole = from == me ? to : from { return Passage.Move(scale: 1, offset: .zero) }
            guard !phase.isIdentity, !still else { return Passage.Move(scale: 1, offset: .zero) }
            let way = Passing.way(from, to, app, st), c = CGPoint(x: st.s(st.w / 2), y: st.s(st.h / 2) + (bleeds ? st.below / 2 : 0))
            return phase == .willAppear ? way.arriving(about: c) : way.leaving(about: c)
        }
    }
}
