// A world (docs/design/glass/spec.md, 6): its three courses as three steps up through its own sky, joined by the ball's
// flight, each over a plate with what you have made of it. The one with the next hole stands larger, with the way on.
// Boxes from ClubLayout.world.
import SwiftUI
import PuttXCore

struct WorldView: View {
    @Environment(AppModel.self) private var app
    @Environment(\.stage) private var st
    @Environment(\.displayScale) private var scale
    let world: Int
    @State private var tracking = false

    var body: some View {
        let cs = app.catalog.courses(ofWorld: world), now = cs.firstIndex { app.open(course: $0) && !app.finished(course: $0) }, layout = ClubLayout(st), box = layout.world(current: now)
        let stars = cs.reduce(0) { $0 + app.progress.stars(course: $1, catalog: app.catalog) }, of = cs.reduce(0) { $0 + app.catalog.holes(course: $1).count * 3 }
        ZStack(alignment: .topLeading) {
            SkyView(course: world, night: app.progress.neon).ignoresSafeArea()
            clouds(box)
            ClubButton(glyph: .back, id: "worldBack", label: "worlds", live: true) { app.go(.worlds) }.at(box.back, st)
            Plate(boxes: [box.mark, box.stars], live: true) {
                HStack(spacing: 8) { Ic(ClubGlyph.emblem(course: world)); Fig(world, Club.fig) }.at(box.mark, st).accessibilityElement(children: .ignore).tag("worldBadge", "world \(world)")
                StarCount(n: stars, of: of).at(box.stars, st).accessibilityElement(children: .ignore).tag("worldStars", "\(stars) of \(of) stars")
            }
            .foregroundStyle(.white)
            Plate(boxes: [box.night, box.trophy], live: true) {
                PlateButton(glyph: .moon, id: "neonBtn", label: "neon night", on: app.progress.neon) { app.toggleNeon(); Haptics.select() }.at(box.night, st)
                PlateButton(glyph: .trophy, id: "trophyBtn", label: "tracker") { withAnimation(Club.ease(Club.state)) { tracking = true } }.at(box.trophy, st)
            }
            ForEach(Array(cs.enumerated()), id: \.element) { k, c in course(c, k, box, layout, now: k == now).modifier(RiseIn(by: k == 0 ? 0 : 36, delay: Double(k) * 0.05)) }
            ForEach(1..<max(1, cs.count), id: \.self) { k in flight(cs, k, box) }
            ForEach(Array(cs.enumerated()), id: \.element) { k, c in mark(c, k, box, now: k == now) }
            if tracking { TrackerPanel(world: world) { withAnimation(Club.ease(Club.state)) { tracking = false } }.transition(.opacity) }
        }
        .environment(\.worldTint, app.tint(course: world))
        .onAppear { app.climbAt = world }
        // and a course opens with its holes there
        .task {
            let l = ClubLayout(st)
            for c in cs where app.open(course: c) { let w = l.map(holes: 18).cells[0].width; for h in app.catalog.holes(course: c) { guard !Task.isCancelled else { return }; _ = await MapStore.shared.load("h" + h.key, st.s(w) * scale, far: !app.unlocked(h.key)) } }
        }
    }

    /// a course: the whole column goes to its map
    private func course(_ c: Int, _ k: Int, _ box: ClubLayout.World, _ layout: ClubLayout, now: Bool) -> some View {
        let open = app.open(course: c), stars = app.progress.stars(course: c, catalog: app.catalog), col = box.column(k, top: layout.bar), slab = box.slabs[k]
        return Button { app.go(.map(c)) } label: {
            ZStack(alignment: .topLeading) {
                SliceView(course: c, number: k + 1, at: st.pt(slab.mid.x - col.minX, slab.mid.y - col.minY), width: st.s(slab.width), open: open, lead: now, hops: now, delay: Double(k) * 0.05, running: !app.optionsOpen && !tracking)
                plate(c, k, stars, open: open, now: now, end: st.s(box.end)).frame(height: st.s(box.plates[k].height)).frame(maxHeight: .infinity, alignment: .bottom)
            }
        }
        .buttonStyle(ClubButtonStyle(kind: .clear, locked: !open, feel: .card))
        .tag("cnode\(k + 1)", "course \(k + 1), difficulty \(Climb.steep(world, course: k)) of \(Climb.marks)" + (open ? ", \(stars) of \(app.catalog.holes(course: c).count * 3) stars" : ", locked")).at(col, st)
    }
    /// its stars, how the strokes stand against par (or what it asks), how hard it is, and a tick a hole
    private func plate(_ c: Int, _ k: Int, _ stars: Int, open: Bool, now: Bool, end: CGFloat) -> some View {
        let holes = app.catalog.holes(course: c), played = holes.filter { app.progress.holes[$0.key] != nil }, diff = played.reduce(0) { $0 + app.progress.holes[$1.key]!.best - $1.par }, shape = RoundedRectangle(cornerRadius: st.s(Club.rBar), style: .continuous)
        return HStack(spacing: 0) {
            VStack(spacing: st.s(16)) {
                HStack(spacing: 0) {
                    if open { HStack(spacing: 6) { Star(30); Fig(stars, 40) } } else { Ic(.lock, 33).opacity(0.8) }
                    Spacer(minLength: 8)
                    if played.isEmpty { Labelled(.par, holes.reduce(0) { $0 + $1.par }, 36, label: 22) } else { Against(diff: diff, size: 30) }
                    Spacer(minLength: 8)
                    Steep(level: Climb.steep(world, course: k), height: 30)
                }
                Ticks(holes.map { app.progress.holes[$0.key] != nil }, height: 8)
            }
            .opacity(open ? 1 : 0.7).padding(.horizontal, 16)
            if now { PlayMark(44, alone: true).foregroundStyle(Club.onAccent).keyed().frame(width: end).frame(maxHeight: .infinity).background(GoldKey(shape: BarEnd(radius: st.s(Club.rBar))).padding(.leading, -st.s(110) * Club.slant / 2)) }
        }
        .foregroundStyle(.white).frame(maxWidth: .infinity, maxHeight: .infinity).background(GlassPane(shape: shape, live: true))
    }
    /// the lock on a closed course, with the holes until it opens on the next one
    @ViewBuilder private func mark(_ c: Int, _ k: Int, _ box: ClubLayout.World, now: Bool) -> some View {
        if !app.open(course: c) {
            let before = k > 0 ? app.catalog.courses(ofWorld: world)[k - 1] : c, left = app.catalog.holes(course: before).filter { app.progress.holes[$0.key] == nil }.count
            Shut(toGo: k > 0 && app.open(course: before) ? left : nil).position(st.pt(box.slabs[k].mid.x, box.slabs[k].mid.y)).allowsHitTesting(false)
        } else if now, let i = MapStore.shared.slice(c) {
            let s = box.slabs[k]
            Here().position(st.pt(s.mid.x + (i.cup[0] - 0.5) * s.width, s.mid.y + (i.cup[1] - i.mid) * s.width)).allowsHitTesting(false)
        }
    }
    private func flight(_ cs: [Int], _ k: Int, _ box: ClubLayout.World) -> some View {
        let a = box.slabs[k - 1], b = box.slabs[k], i = MapStore.shared.slice(cs[k - 1]), j = MapStore.shared.slice(cs[k]), holes = app.catalog.holes(course: cs[k - 1])
        let from = st.pt(a.mid.x + ((i?.cup[0] ?? 0.7) - 0.5) * a.width, a.mid.y + ((i?.cup[1] ?? 0.2) - (i?.mid ?? 0.2)) * a.width), to = st.pt(b.mid.x + ((j?.tee[0] ?? 0.2) - 0.5) * b.width, b.mid.y + ((j?.tee[1] ?? 0.2) - (j?.mid ?? 0.2)) * b.width)
        return Flight(dots: Climb.path(from: from, to: to, gap: 10), share: app.open(course: cs[k]) ? 1 : app.open(course: cs[k - 1]) ? Double(holes.filter { app.progress.holes[$0.key] != nil }.count) / Double(max(1, holes.count)) : 0)
    }
    @ViewBuilder private func clouds(_ box: ClubLayout.World) -> some View {
        if world != 8 {
            let c = SkyView.cloud(world, night: app.progress.neon), W = st.s(st.w), H = st.s(st.h)
            ForEach(0..<4, id: \.self) { i in
                MapPicture(name: "cloud\((i + world) % 3 + 1)", width: W * [0.3, 0.22, 0.34, 0.26][i]).colorMultiply(c).opacity(0.5).position(x: W * [0.06, 0.4, 0.74, 1.0][i], y: H * [0.42, 0.3, 0.62, 0.24][i]).allowsHitTesting(false)
            }
        }
    }
}
