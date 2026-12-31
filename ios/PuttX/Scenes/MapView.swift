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
        // a party plays the whole course from the first tee: no locks, stars or bests, and any hole tees it off
        let open = app.open(course: course), many = app.isParty && open, plain = many || app.practice
        let next = holes.first { app.progress.holes[$0.key] == nil } ?? holes[0], tee = many ? holes[0] : next
        let done = holes.filter { app.progress.holes[$0.key] != nil }, card = app.progress.card(course: course, catalog: app.catalog)
        ZStack(alignment: .topLeading) {
            Backdrop(course: course, dim: 0.34)
            ClubButton(glyph: .back, id: "mapBack", label: "back") { app.go(app.catalog.isExtra(course) ? .worlds : .world(app.catalog.world(of: course))) }.at(box.back, st)
            badge(holes, box, many: many).foregroundStyle(.white)
            if open {
                // practice (a target: nothing counts, every hole open), and who is playing, which opens the options
                Plate(boxes: many ? [box.players] : [box.practice, box.players]) {
                    if !many { PlateButton(glyph: .target, word: .practice, id: "practiceBtn", label: "practice", on: app.practice) { app.practice.toggle(); Haptics.select() }.at(box.practice, st) }
                    BarButton(id: "partyBtn", label: app.isParty ? "\(app.progress.players) players" : "1 player", action: { app.showOptions() }) { Titled(.players) { Ic(.users, 34); Fig(app.progress.players, 40) } }.at(box.players, st)
                }
            }
            ForEach(Array(holes.enumerated()), id: \.element.key) { i, h in cell(h, i, box.cells[i], many: many, plain: plain, now: h.key == next.key).popIn(Double(i / 9) * 0.06) }
            if open {
                GlassBar(bar: box.bar, id: "teeBtn", label: "play hole \(Catalog.number(of: tee.key))", action: { play(tee, many: many) }) {
                    Snug {
                        if many { PartyBalls(n: app.progress.players, size: 46) }
                        else if app.practice { Ic(.target).foregroundStyle(Club.accent) }
                        // the card so far, or what the course asks for before the first score is in
                        else if card.holes == 0 { Labelled(.par, holes.reduce(0) { $0 + $1.par }, Club.fig, label: 27.5) }
                        else { HStack(spacing: 8) { Labelled(.tot, card.total, Club.fig, label: 27.5); Against(diff: card.against, size: 36) } }
                    }
                    .foregroundStyle(.white).padding(.horizontal, 4).at(segs[0], st)
                    .accessibilityElement(children: .ignore).tag("mapSum", many ? "\(app.progress.players) players" : app.practice ? "practice" : card.holes == 0 ? "par \(holes.reduce(0) { $0 + $1.par })" : "total \(card.total), \(ScoreText.spoken(card.against))")
                    Ticks(holes.map { !plain && app.progress.holes[$0.key] != nil }).padding(.horizontal, 24).at(segs[1], st)
                        .accessibilityElement(children: .ignore).accessibilityLabel("\(done.count) of \(holes.count) holes").accessibilityHidden(plain)
                } end: { Stacked(.hole, Catalog.number(of: tee.key), 60); PlayMark() }
            }
        }
    }
    private func play(_ h: Hole, many: Bool) { if many { app.startParty(app.progress.players, course: course) } else { app.go(.hole(h.key)) } }

    /// the world and the course (or an extra's name), and what has been found of its stars and gold balls
    private func badge(_ holes: [Hole], _ box: ClubLayout.Map, many: Bool) -> some View {
        let stars = app.progress.stars(course: course, catalog: app.catalog), lost = holes.filter { app.progress.lost[$0.key] != nil }.count
        let extra = app.catalog.isExtra(course), marks = extra ? [box.mark] : (0..<2).map { box.mark.divided(into: 2, $0) }
        return Plate(boxes: marks + (many ? [] : [box.stars, box.lost])) {
            Group {
                if extra { Snug { CourseMark(c: course, icon: 34) }.at(box.mark, st) } else {
                    ZStack(alignment: .topLeading) {
                        Headed(.world) { Fig(app.catalog.world(of: course), Club.fig) }.at(marks[0], st)
                        Headed(.course) { Fig(app.catalog.badge(course), Club.fig) }.at(marks[1], st)
                    }
                }
            }
                .accessibilityElement(children: .ignore).tag("mapBadge", "course \(app.catalog.badge(course))")
            if !many {
                Headed(.stars) { StarCount(n: stars, of: holes.count * 3) }.at(box.stars, st).accessibilityElement(children: .ignore).tag("mapStars", "\(stars) of \(holes.count * 3) stars")
                Headed(.gold) { HStack(spacing: 8) { Money(.gold, 34); Fig(lost, Club.fig); Of(holes.count) } }.at(box.lost, st).accessibilityElement(children: .ignore).tag("mapLost", "lost balls found, \(lost) of \(holes.count)")
            }
        }
    }

    /// a hole: its picture from above, its number and par over it, what you have made of it under it. The next one has the
    /// accent's edge and foot; a wild one has a flame; a closed one is in shade
    private func cell(_ h: Hole, _ i: Int, _ r: CGRect, many: Bool, plain: Bool, now: Bool) -> some View {
        let rec = plain ? nil : app.progress.holes[h.key], open = many || app.unlocked(h.key) || (app.practice && app.open(course: course)), next = open && !plain && rec == nil && now
        let small = r.width < 112, shape = RoundedRectangle(cornerRadius: st.s(Club.rCell), style: .continuous), pad: CGFloat = small ? 6 : 8
        return Button { if open { play(h, many: many) } } label: {
            HolePicture(hole: h, far: !open)
                // dark enough at its head and its foot to read white on
                .overlay(LinearGradient(stops: [.init(color: Club.ink.opacity(0.78), location: 0), .init(color: Club.ink.opacity(0.42), location: 0.2), .init(color: .clear, location: 0.4)], startPoint: .top, endPoint: .bottom))
                .overlay { if !next && (rec != nil || !open) { LinearGradient(stops: [.init(color: .clear, location: 0.52), .init(color: Club.ink.opacity(0.84), location: 0.86)], startPoint: .top, endPoint: .bottom) } }
                .overlay(alignment: .top) {
                    HStack(alignment: .top, spacing: 0) {
                        // a wild one's flame: beside its number, or under it where PAR needs the room
                        (small ? AnyLayout(VStackLayout(alignment: .leading, spacing: 5)) : AnyLayout(HStackLayout(alignment: .bottom, spacing: 3))) { Fig(i + 1, small ? 32 : 40); if h.data.crazy { Ic(.flame, small ? 24 : 28) } }
                        Spacer(minLength: 0)
                        Labelled(.par, h.par, small ? 25 : 30)
                    }
                    .padding(.horizontal, pad).padding(.top, 8).shadow(color: .black.opacity(0.6), radius: 2, y: 1)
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
        .tag("node\(i + 1)", "hole \(i + 1), par \(h.par)" + (h.data.crazy ? ", wild" : "") + (rec.map { ($0.best.map { ", best \($0), \(ScoreText.spoken($0 - h.par))" } ?? ", no score yet") + ", \($0.stars) stars" } ?? "") + (open ? "" : ", locked")).at(r, st)
    }
}
