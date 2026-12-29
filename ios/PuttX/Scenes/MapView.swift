// A course (docs/design/glass/7-map.jpg): a cell a hole, with its number, par, layout, best and stars, and the whole
// cell tees it off; the bar has the strokes so far, the holes done, and the way on. Boxes from ClubLayout.map.
import SwiftUI
import PuttXCore

struct MapView: View {
    @Environment(AppModel.self) private var app
    @Environment(\.stage) private var st
    let course: Int

    var body: some View {
        let holes = app.catalog.holes(course: course), box = ClubLayout(st).map(holes: holes.count), segs = box.bar.segs
        // a party plays the whole course from the first tee: no locks, stars or bests, and any hole tees it off
        let open = app.open(course: course), many = app.isParty && open, plain = many || app.practice
        let next = holes.first { app.progress.holes[$0.key] == nil } ?? holes[0], tee = many ? holes[0] : next
        let done = holes.filter { app.progress.holes[$0.key] != nil }, spent = done.reduce(0) { $0 + app.progress.holes[$1.key]!.best }, diff = spent - done.reduce(0) { $0 + $1.par }
        ZStack(alignment: .topLeading) {
            RoomBackground(course: course)
            ClubButton(glyph: .back, id: "mapBack", label: "back") { app.go(app.catalog.isExtra(course) ? .worlds : .world(app.catalog.world(of: course))) }.at(box.back, st)
            Snug { badge(holes, many: many) }.foregroundStyle(.white).pill(box.badge, st)
            if open {
                // practice (a target: nothing counts, every hole open), and who is playing, which opens the options
                Plate(boxes: many ? [box.players] : [box.practice, box.players]) {
                    if !many { PlateButton(glyph: .target, id: "practiceBtn", label: "practice", on: app.practice) { app.practice.toggle(); Haptics.select() }.at(box.practice, st) }
                    BarButton(id: "partyBtn", label: app.isParty ? "\(app.progress.players) players" : "1 player", gap: 11, action: { app.showOptions() }) { Ic(.users, 37); Fig(app.progress.players, 41) }.at(box.players, st)
                }
            }
            ForEach(Array(holes.enumerated()), id: \.element.key) { i, h in cell(h, i, box.cells[i], many: many, plain: plain, now: h.key == next.key).popIn(Double(i / 9) * 0.06) }
            if open {
                GlassBar(bar: box.bar, id: "teeBtn", label: "play hole \(Catalog.number(of: tee.key))", action: { play(tee, many: many) }) {
                    Snug {
                        if many { PartyBalls(n: app.progress.players, size: 46) }
                        else if app.practice { Ic(.target, 42).foregroundStyle(Club.accent) }
                        else { HStack(spacing: st.s(16)) { Ic(.putter, 36); Fig(spent, 52); if diff != 0 && !done.isEmpty { Fig(ScoreText.relative(diff), 36).foregroundStyle(diff < 0 ? Club.earned : Club.quiet) } } }
                    }
                    .foregroundStyle(.white).padding(.horizontal, st.s(16)).at(segs[0], st)
                    .accessibilityElement(children: .ignore).tag("mapSum", many ? "\(app.progress.players) players" : app.practice ? "practice" : "\(spent) strokes, \(diff == 0 ? "even" : ScoreText.relative(diff))")
                    Ticks(holes.map { !plain && app.progress.holes[$0.key] != nil }).padding(.horizontal, st.s(36)).at(segs[1], st)
                        .accessibilityElement(children: .ignore).accessibilityLabel("\(done.count) of \(holes.count) holes").accessibilityHidden(plain)
                } end: { Fig(Catalog.number(of: tee.key), 63); PlayMark(44) }
            }
        }
    }
    private func play(_ h: Hole, many: Bool) { if many { app.startParty(app.progress.players, course: course) } else { app.go(.hole(h.key)) } }

    /// the course (a moon by night), and what has been found of its stars and gold balls
    private func badge(_ holes: [Hole], many: Bool) -> some View {
        let stars = app.progress.stars(course: course, catalog: app.catalog), lost = holes.filter { app.progress.lost[$0.key] != nil }.count
        return HStack(spacing: st.s(18)) {
            HStack(spacing: st.s(14)) { CourseMark(c: course, size: 52); if app.progress.neon { Ic(.moon, 32).foregroundStyle(Club.accent) } }.accessibilityElement(children: .ignore).tag("mapBadge", "course \(app.catalog.badge(course))")
            if !many {
                Hair(length: 44)
                StarCount(n: stars, of: holes.count * 3, size: 47).accessibilityElement(children: .ignore).tag("mapStars", "\(stars) of \(holes.count * 3) stars")
                Hair(length: 44)
                HStack(spacing: st.s(11)) { Money(.gold, 32); Fig(lost, 47); Of(holes.count, 30) }.accessibilityElement(children: .ignore).tag("mapLost", "lost balls found, \(lost) of \(holes.count)")
            }
        }
    }

    private func cell(_ h: Hole, _ i: Int, _ r: CGRect, many: Bool, plain: Bool, now: Bool) -> some View {
        let rec = plain ? nil : app.progress.holes[h.key], open = many || app.unlocked(h.key) || (app.practice && app.open(course: course)), next = open && !plain && rec == nil && now
        // a phone's cells keep the pictures' sizes; a tall one lets the layout grow
        let foot: CGFloat = plain && open ? 14 : 52, lay = min(r.width - 24, r.height - 44 - foot, 130)
        return Button { if open { play(h, many: many) } } label: {
            ZStack(alignment: .top) {
                HStack(alignment: .center) { Fig(i + 1, 37); Spacer(minLength: 0); ParMark(h.par, 26).opacity(0.72) }.padding(.horizontal, st.s(13)).padding(.top, st.s(13))
                HoleMap(h, lay, next ? .accent : .glass).padding(.top, st.s(40 + (r.height - 40 - foot - lay) / 2))
                HStack(spacing: st.s(8)) {
                    if !open { Ic(.lock, 26) } else if let rec {
                        Fig(rec.best, 38).foregroundStyle(rec.best < h.par ? Club.earned : .white)
                        HStack(spacing: st.s(1)) { ForEach(0..<3) { Star(16, $0 < rec.stars ? .white : .white.opacity(0.28)) } }
                    } else if next { PlayMark(33) }
                }
                .frame(height: st.s(33)).padding(.bottom, st.s(13)).frame(maxHeight: .infinity, alignment: .bottom)
            }
            .foregroundStyle(next ? Club.onAccent : .white).opacity(open ? 1 : 0.5)
            .frame(maxWidth: .infinity, maxHeight: .infinity)
            .background {
                let shape = RoundedRectangle(cornerRadius: st.s(Club.rCell), style: .continuous)
                if next { shape.fill(Club.accent) } else { shape.fill(Club.ink.opacity(open ? 0.5 : 0.25)); shape.strokeBorder(.white.opacity(open ? 0.10 : 0.05), lineWidth: 1) }
            }
        }
        .buttonStyle(CellPress(locked: !open))
        .tag("node\(i + 1)", "hole \(i + 1), par \(h.par)" + (rec.map { ", best \($0.best), \($0.stars) stars" } ?? "") + (open ? "" : ", locked")).at(r, st)
    }
}

/// a cell lights under the finger; a locked one shakes
struct CellPress: ButtonStyle {
    var locked = false
    func makeBody(configuration: Configuration) -> some View { Face(locked: locked, configuration: configuration) }
    private struct Face: View {
        @Environment(\.stage) private var st
        let locked: Bool, configuration: ButtonStyle.Configuration
        @State private var shakes = 0
        var body: some View {
            configuration.label.overlay(RoundedRectangle(cornerRadius: st.s(Club.rCell), style: .continuous).fill(.white.opacity(configuration.isPressed && !locked ? 0.12 : 0)).allowsHitTesting(false)).modifier(Shake(n: shakes)).contentShape(Rectangle())
                .onChange(of: configuration.isPressed) { _, down in
                    guard down else { return }
                    if locked { SFX.boink(); withAnimation(.linear(duration: 0.35)) { shakes += 1 } } else { SFX.tap(); Haptics.tap() }
                }
        }
    }
}
