// A course (docs/design/glass/7-map.jpg): a cell a hole, with its number, par, layout, best and stars, and the whole
// cell tees it off; the bar has the strokes so far, the holes done, and the way on. Boxes from ClubLayout.map.
import SwiftUI
import PuttXCore

struct MapView: View {
    @Environment(AppModel.self) private var app
    @Environment(\.stage) private var st
    let course: Int

    var body: some View {
        let holes = app.catalog.holes(course: course), box = ClubLayout(st).map(holes: holes.count, neon: app.progress.neon), segs = box.bar.segs
        // a party plays the whole course from the first tee: no locks, stars or bests, and any hole tees it off
        let open = app.open(course: course), many = app.isParty && open, plain = many || app.practice
        let next = holes.first { app.progress.holes[$0.key] == nil } ?? holes[0], tee = many ? holes[0] : next
        let done = holes.filter { app.progress.holes[$0.key] != nil }, spent = done.reduce(0) { $0 + app.progress.holes[$1.key]!.best }, diff = spent - done.reduce(0) { $0 + $1.par }
        ZStack(alignment: .topLeading) {
            RoomBackground(course: course)
            ClubButton(glyph: .back, id: "mapBack", label: "back") { app.go(app.catalog.isExtra(course) ? .worlds : .world(app.catalog.world(of: course))) }.at(box.back, st)
            badge(holes, box, many: many).foregroundStyle(.white)
            if open {
                // practice (a target: nothing counts, every hole open), and who is playing, which opens the options
                Plate(boxes: many ? [box.players] : [box.practice, box.players]) {
                    if !many { PlateButton(glyph: .target, id: "practiceBtn", label: "practice", on: app.practice) { app.practice.toggle(); Haptics.select() }.at(box.practice, st) }
                    BarButton(id: "partyBtn", label: app.isParty ? "\(app.progress.players) players" : "1 player", action: { app.showOptions() }) { Ic(.users); Fig(app.progress.players, Club.fig) }.at(box.players, st)
                }
            }
            ForEach(Array(holes.enumerated()), id: \.element.key) { i, h in cell(h, i, box.cells[i], many: many, plain: plain, now: h.key == next.key).popIn(Double(i / 9) * 0.06) }
            if open {
                GlassBar(bar: box.bar, id: "teeBtn", label: "play hole \(Catalog.number(of: tee.key))", action: { play(tee, many: many) }) {
                    Snug {
                        if many { PartyBalls(n: app.progress.players, size: 46) }
                        else if app.practice { Ic(.target).foregroundStyle(Club.accent) }
                        // the card so far, or what the course asks for before the first hole is in
                        else if done.isEmpty { Labelled(.par, holes.reduce(0) { $0 + $1.par }, Club.fig, label: 27.5) }
                        else { HStack(spacing: 8) { Labelled(.tot, spent, Club.fig, label: 27.5); Against(diff: diff, size: 36) } }
                    }
                    .foregroundStyle(.white).padding(.horizontal, 4).at(segs[0], st)
                    .accessibilityElement(children: .ignore).tag("mapSum", many ? "\(app.progress.players) players" : app.practice ? "practice" : done.isEmpty ? "par \(holes.reduce(0) { $0 + $1.par })" : "total \(spent), \(ScoreText.spoken(diff))")
                    Ticks(holes.map { !plain && app.progress.holes[$0.key] != nil }).padding(.horizontal, 24).at(segs[1], st)
                        .accessibilityElement(children: .ignore).accessibilityLabel("\(done.count) of \(holes.count) holes").accessibilityHidden(plain)
                } end: { Stacked(.hole, Catalog.number(of: tee.key), 60); PlayMark() }
            }
        }
    }
    private func play(_ h: Hole, many: Bool) { if many { app.startParty(app.progress.players, course: course) } else { app.go(.hole(h.key)) } }

    /// the course (a moon by night), and what has been found of its stars and gold balls
    private func badge(_ holes: [Hole], _ box: ClubLayout.Map, many: Bool) -> some View {
        let stars = app.progress.stars(course: course, catalog: app.catalog), lost = holes.filter { app.progress.lost[$0.key] != nil }.count
        return Plate(boxes: many ? [box.mark] : [box.mark, box.stars, box.lost]) {
            HStack(spacing: 8) { CourseMark(c: course); if app.progress.neon { Ic(.moon).foregroundStyle(Club.accent) } }.at(box.mark, st)
                .accessibilityElement(children: .ignore).tag("mapBadge", "course \(app.catalog.badge(course))")
            if !many {
                StarCount(n: stars, of: holes.count * 3).at(box.stars, st).accessibilityElement(children: .ignore).tag("mapStars", "\(stars) of \(holes.count * 3) stars")
                HStack(spacing: 8) { Money(.gold); Fig(lost, Club.fig); Of(holes.count) }.at(box.lost, st).accessibilityElement(children: .ignore).tag("mapLost", "lost balls found, \(lost) of \(holes.count)")
            }
        }
    }

    private func cell(_ h: Hole, _ i: Int, _ r: CGRect, many: Bool, plain: Bool, now: Bool) -> some View {
        let rec = plain ? nil : app.progress.holes[h.key], open = many || app.unlocked(h.key) || (app.practice && app.open(course: course)), next = open && !plain && rec == nil && now
        // a phone's cells keep the pictures' sizes; a tall one lets the layout grow
        let small = r.width < 100, foot: CGFloat = plain && open ? 11 : 47, lay = min(r.width - 24, r.height - 42 - foot, 130)
        return Button { if open { play(h, many: many) } } label: {
            ZStack(alignment: .top) {
                HStack(alignment: .bottom, spacing: 0) { Fig(i + 1, small ? 30 : 36); Spacer(minLength: 0); Labelled(.par, h.par, small ? 24 : 28) }.padding(.horizontal, small ? 6 : 8).padding(.top, 8)
                HoleMap(h, lay, next ? .accent : .glass).padding(.top, st.s(38 + (r.height - 38 - foot - lay) / 2))
                HStack(spacing: 4) {
                    if !open { Ic(.lock, 26) } else if let rec {
                        ScoreCell(score: rec.best, par: h.par, size: small ? 31 : 36)
                        HStack(spacing: 1) { ForEach(0..<3) { Star(small ? 12 : 16.5, $0 < rec.stars ? Club.earned : Club.unearned) } }
                    } else if next { PlayMark(33, alone: true) }
                }
                .frame(height: st.s(small ? 31 : 36)).padding(.bottom, 6).frame(maxHeight: .infinity, alignment: .bottom)
            }
            .foregroundStyle(next ? Club.onAccent : .white).opacity(open ? 1 : 0.5)
            .frame(maxWidth: .infinity, maxHeight: .infinity)
            .background {
                let shape = RoundedRectangle(cornerRadius: st.s(Club.rCell), style: .continuous)
                if next { shape.fill(Club.accent) } else { shape.fill(Club.ink.opacity(open ? 0.5 : 0.25)); shape.strokeBorder(.white.opacity(open ? 0.10 : 0.05), lineWidth: 1) }
            }
        }
        .buttonStyle(CellPress(locked: !open))
        .tag("node\(i + 1)", "hole \(i + 1), par \(h.par)" + (rec.map { ", best \($0.best), \(ScoreText.spoken($0.best - h.par)), \($0.stars) stars" } ?? "") + (open ? "" : ", locked")).at(r, st)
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
