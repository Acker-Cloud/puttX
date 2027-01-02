// A course (docs/design/glass/spec.md, 7): a cell a hole, its picture from above with its number, par, best and stars, and
// the whole cell tees it off; the bar has the strokes so far, the holes done, and the way on. Boxes from ClubLayout.map.
import SwiftUI
import PuttXCore

struct MapView: View {
    @Environment(AppModel.self) private var app
    @Environment(\.stage) private var st
    let course: Int

    var body: some View {
        let holes = app.catalog.holes(course: course), box = ClubLayout(st).map(holes: holes.count), segs = box.bar.segs
        let open = app.open(course: course), plain = app.practice, next = holes.first { app.progress.holes[$0.key] == nil } ?? holes[0]
        let done = holes.filter { app.progress.holes[$0.key] != nil }, card = app.progress.card(course: course, catalog: app.catalog)
        ZStack(alignment: .topLeading) {
            Backdrop(course: course, dim: 0.34)
            ClubButton(glyph: .back, id: "mapBack", label: "back") { app.go(app.catalog.isExtra(course) ? .title : .world(app.catalog.world(of: course))) }.at(box.back, st)
            badge(holes, box).foregroundStyle(.white)
            if open {
                // a target: nothing counts, every hole open
                Plate(boxes: [box.practice], raised: true) {
                    PlateButton(glyph: .target, word: .practice, id: "practiceBtn", label: "practice", on: app.practice) { app.practice.toggle(); Haptics.select() }.at(box.practice, st)
                }
            }
            ForEach(Array(holes.enumerated()), id: \.element.key) { i, h in 
                let rec = plain ? nil : app.progress.holes[h.key], ready = app.unlocked(h.key) || (plain && open)
                HoleCell(hole: h, rec: rec, open: ready, next: ready && !plain && rec == nil && h.key == next.key, width: box.cells[i].width) { app.go(.hole(h.key)) }.at(box.cells[i], st).popIn(Double(i / 9) * 0.06)
            }
            if open {
                GlassBar(bar: box.bar, id: "teeBtn", label: "play hole \(Catalog.number(of: next.key))", action: { app.go(.hole(next.key)) }) {
                    Snug {
                        if app.practice { Ic(.target).foregroundStyle(Club.accent) }
                        // the card so far, or what the course asks for before the first score is in
                        else if card.holes == 0 { Labelled(.par, holes.reduce(0) { $0 + $1.par }, Club.fig, label: 27.5) }
                        else { HStack(spacing: 8) { Labelled(.tot, card.total, Club.fig, label: 27.5); Against(diff: card.against, size: 36) } }
                    }
                    .foregroundStyle(.white).padding(.horizontal, 4).at(segs[0], st)
                    .accessibilityElement(children: .ignore).tag("mapSum", app.practice ? "practice" : card.holes == 0 ? "par \(holes.reduce(0) { $0 + $1.par })" : "total \(card.total), \(ScoreText.spoken(card.against))")
                    Ticks(holes.map { !plain && app.progress.holes[$0.key] != nil }).padding(.horizontal, 24).at(segs[1], st)
                        .accessibilityElement(children: .ignore).accessibilityLabel("\(done.count) of \(holes.count) holes").accessibilityHidden(plain)
                } end: { Stacked(.hole, Catalog.number(of: next.key), 60); PlayMark() }
            }
        }
    }
    /// the world and the course (or an extra's name), and what has been found of its stars and gold balls
    private func badge(_ holes: [Hole], _ box: ClubLayout.Map) -> some View {
        let stars = app.progress.stars(course: course, catalog: app.catalog), lost = holes.filter { app.progress.lost[$0.key] != nil }.count
        let extra = app.catalog.isExtra(course), marks = extra ? [box.mark] : (0..<2).map { box.mark.divided(into: 2, $0) }
        return Plate(boxes: marks + [box.stars, box.lost]) {
            Group {
                if extra { Snug { CourseMark(c: course, icon: 34) }.at(box.mark, st) } else {
                    ZStack(alignment: .topLeading) {
                        Headed(.world) { Fig(app.catalog.world(of: course), Club.fig) }.at(marks[0], st)
                        Headed(.course) { Fig(app.catalog.badge(course), Club.fig) }.at(marks[1], st)
                    }
                }
            }
                .accessibilityElement(children: .ignore).tag("mapBadge", "course \(app.catalog.badge(course))")
            Headed(.stars) { StarCount(n: stars, of: holes.count * 3) }.at(box.stars, st).accessibilityElement(children: .ignore).tag("mapStars", "\(stars) of \(holes.count * 3) stars")
            Headed(.gold) { HStack(spacing: 8) { Money(.gold, 34); Fig(lost, Club.fig); Of(holes.count) } }.at(box.lost, st).accessibilityElement(children: .ignore).tag("mapLost", "lost balls found, \(lost) of \(holes.count)")
        }
    }
}

/// a hole on its course's map and on quick play's screen: its picture from above, its number and par over it, what you have made
/// of it under it. The next one has the accent's edge and foot; one of the course's four hardest says so; a closed one is in shade
struct HoleCell: View {
    @Environment(\.stage) private var st
    let hole: Hole, rec: HoleRecord?, open: Bool
    var next = false
    /// stage px
    let width: CGFloat
    let action: () -> Void
    var body: some View {
        let h = hole, i = Catalog.number(of: h.key) - 1, small = width < 112, shape = RoundedRectangle(cornerRadius: st.s(Club.rCell), style: .continuous), pad: CGFloat = small ? 6 : 8
        return Button { if open { action() } } label: {
            HolePicture(hole: h, far: !open)
                // dark enough at its head and its foot to read white on
                .overlay(LinearGradient(stops: [.init(color: Club.ink.opacity(0.78), location: 0), .init(color: Club.ink.opacity(0.42), location: 0.2), .init(color: .clear, location: 0.4)], startPoint: .top, endPoint: .bottom))
                .overlay { if !next && (rec != nil || !open) { LinearGradient(stops: [.init(color: .clear, location: 0.52), .init(color: Club.ink.opacity(0.84), location: 0.86)], startPoint: .top, endPoint: .bottom) } }
                .overlay(alignment: .top) {
                    HStack(alignment: .top, spacing: 0) {
                        Fig(i + 1, small ? 32 : 40)
                        Spacer(minLength: 0)
                        Labelled(.par, h.par, small ? 25 : 30)
                    }
                    .padding(.horizontal, pad).padding(.top, 8).shadow(color: .black.opacity(0.6), radius: 2, y: 1)
                }
                .overlay(alignment: .topLeading) {
                    if h.data.crazy { HStack(spacing: 3) { Ic(.flame, small ? 23 : 28); Fig(Lab.Word.hard.rawValue, small ? 20 : 24) }.padding(.leading, pad).padding(.top, 8 + st.s(small ? 29 : 36)).shadow(color: .black.opacity(0.6), radius: 2, y: 1) }
                }
                .overlay(alignment: .bottom) {
                    Group {
                        if !open { Ic(.lock, 26).opacity(0.85) }
                        else if let rec {
                            HStack(spacing: 0) {
                                // its stars alone when it has been rebuilt and not finished since
                                if let best = rec.best { ScoreCell(score: best, par: h.par, size: small ? 32 : 40) }
                                Spacer(minLength: 2)
                                HStack(spacing: 1) { ForEach(0..<3) { Star(small ? 15 : 20, $0 < rec.stars ? Club.earned : Club.unearned) } }
                            }
                        } else if next {
                            PlayMark(26, alone: true).foregroundStyle(Club.onAccent).keyed().frame(maxWidth: .infinity, maxHeight: .infinity).background(GoldKey(shape: Rectangle())).padding(.horizontal, -pad).padding(.bottom, -pad)
                        }
                    }
                    .frame(height: st.s(small ? 34 : 42)).padding(.horizontal, pad).padding(.bottom, pad)
                }
                .foregroundStyle(.white).clipShape(shape)
                .overlay(shape.strokeBorder(next ? Club.accent : .white.opacity(open ? 0.22 : 0.1), lineWidth: next ? 2.5 : 1))
                .background(shape.fill(.black.opacity(0.01)).shadow(color: .black.opacity(0.35), radius: 6, y: 4))
        }
        .buttonStyle(ClubButtonStyle(kind: .clear, locked: !open, feel: .card))
        .tag("node\(i + 1)", "hole \(i + 1), par \(h.par)" + (h.data.crazy ? ", hard" : "") + (rec.map { ($0.best.map { ", best \($0), \(ScoreText.spoken($0 - h.par))" } ?? ", no score yet") + ", \($0.stars) stars" } ?? "") + (open ? "" : ", locked"))
    }
}
