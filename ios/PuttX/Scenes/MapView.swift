// A course: the scorecard is the menu (src/game.js renderMap). Every hole is a column with its number, par,
// layout, best and stars, and the whole column tees it off; the brass button carries on. Boxes from
// ClubLayout.map.
import SwiftUI
import PuttXCore

extension Catalog {
    /// the number beside a course's medal: 1 to 3 in its world, or how many holes an extra has
    func badge(_ c: Int) -> Int { isExtra(c) ? holes(course: c).count : (courses(ofWorld: world(of: c)).firstIndex(of: c) ?? 0) + 1 }
}

struct MapView: View {
    @Environment(AppModel.self) private var app
    @Environment(\.stage) private var st
    let course: Int

    var body: some View {
        let holes = app.catalog.holes(course: course), nines = (holes.count + 8) / 9, box = ClubLayout(st).map(nines: nines)
        // a party plays the whole course from the first tee: no locks, stars or bests, and any hole tees it off
        let open = app.open(course: course), many = app.isParty && open, plain = many || app.practice
        let next = holes.first { app.progress.holes[$0.key] == nil } ?? holes[0], tee = many ? holes[0] : next
        ZStack(alignment: .topLeading) {
            RoomBackground(world: app.catalog.isExtra(course) ? 0 : app.catalog.world(of: course), course: course)
            ClubButton(glyph: .back, id: "mapBack", label: "back") { app.go(app.catalog.isExtra(course) ? .worlds : .world(app.catalog.world(of: course))) }.at(box.back, st)
            HStack(spacing: st.s(14)) {
                // neon night: a moon pinned to the medal
                Medal(course: course, 56).overlay(alignment: .bottomTrailing) {
                    if app.progress.neon { Ic(.moon, 20).foregroundStyle(Club.green900).padding(st.s(4)).background(Circle().fill(Club.brass300)).offset(x: st.s(6), y: st.s(4)) }
                }
                Text("\(app.catalog.badge(course))").font(Club.font(38, .bold, st))
            }
            .chip(st, pad: 12).at(box.badge, st).accessibilityElement(children: .ignore).tag("mapBadge", "course \(app.catalog.badge(course))")
            if !many {
                let stars = app.progress.stars(course: course, catalog: app.catalog), lost = holes.filter { app.progress.lost[$0.key] != nil }.count
                HStack(spacing: st.s(10)) { Star(32); Text("\(stars)"); if box.ofAll { Den(holes.count * 3) } }.chip(st, pad: 12).at(box.stars, st)
                    .accessibilityElement(children: .ignore).tag("mapStars", "\(stars) of \(holes.count * 3) stars")
                HStack(spacing: st.s(10)) { Money(.gold, 32); Text("\(lost)"); if box.ofAll { Den(holes.count) } }.chip(st, pad: 12).at(box.lost, st)
                    .accessibilityElement(children: .ignore).tag("mapLost", "lost balls found, \(lost) of \(holes.count)")
            }
            if open {
                // practice (a target: nothing counts, every hole open), and who is playing, which opens the options
                if !many {
                    ClubButton(glyph: .target, id: "practiceBtn", label: "practice", kind: app.practice ? .brass : .smoke) { app.practice.toggle(); Haptics.select() }.at(box.practice, st)
                        .accessibilityAddTraits(app.practice ? .isSelected : [])
                }
                ClubButton(glyph: .users, id: "partyBtn", label: app.isParty ? "\(app.progress.players) players" : "1 player") { app.showOptions() }
                    .badge("\(app.progress.players)", st).at(box.players, st)
            }
            Color.clear.paperSheet(st).at(box.sheet, st)
            ForEach(0..<nines, id: \.self) { k in
                let ns = Array(holes[(k * 9)..<min(k * 9 + 9, holes.count)])
                nine(ns, from: k * 9, box: box, many: many, plain: plain, next: next).popIn(Double(k) * 0.08)
            }
            let done = holes.filter { app.progress.holes[$0.key] != nil }
            if !plain && !done.isEmpty {
                let spent = done.reduce(0) { $0 + app.progress.holes[$1.key]!.best }, rel = ScoreText.relative(spent - done.reduce(0) { $0 + $1.par })
                HStack(spacing: st.s(12)) { Ic(.putter, 34).foregroundStyle(Club.brass300); Text("\(spent)"); Text(rel).font(Club.font(26, .medium, st)).foregroundStyle(Club.ivory50.opacity(0.9)) }
                    .chip(st).frame(height: st.s(80)).at(box.total, st).accessibilityElement(children: .ignore).tag("mapSum", "\(spent) strokes, \(rel)")
            }
            if open {
                Button { play(tee, many: many) } label: {
                    HStack(spacing: st.s(16)) {
                        if many { PartyBalls(n: app.progress.players, size: 44, overlap: 12) } else { HoleMap(tee, 76, .brass) }
                        HoleColumn(n: Catalog.number(of: tee.key), par: tee.par, size: CGSize(width: 70, height: 76), numeral: 34, inverse: true)
                        Spacer(minLength: 0)
                        PlayDisc(size: 68, glyph: app.practice && !many ? .target : .play)
                    }
                    .padding(.horizontal, st.s(14))
                }
                .buttonStyle(ClubButtonStyle(kind: .brass, size: box.tee.size)).tag("teeBtn", "play hole \(Catalog.number(of: tee.key))").at(box.tee, st)
            }
        }
    }
    private func play(_ h: Hole, many: Bool) { if many { app.startParty(app.progress.players, course: course) } else { app.go(.hole(h.key)) } }

    /// nine columns and their totals, on one ruled strip
    private func nine(_ ns: [Hole], from k: Int, box: ClubLayout.Map, many: Bool, plain: Bool, next: Hole) -> some View {
        let first = box.column(k), whole = CGRect(x: first.minX, y: first.minY, width: box.colW * 9 + box.totW, height: box.nineH), shape = RoundedRectangle(cornerRadius: st.s(Club.rMd), style: .continuous)
        return HStack(spacing: 0) {
            ForEach(ns.indices, id: \.self) { j in node(ns[j], k + j, box, many: many, plain: plain, next: next).frame(width: st.s(box.colW)) }
            totals(ns, from: k, box, plain: plain)
        }
        .clipShape(shape).overlay(shape.strokeBorder(Club.ruleStrong, lineWidth: max(0.5, st.s(1))).allowsHitTesting(false))
        .at(whole, st)
    }

    private func node(_ h: Hole, _ i: Int, _ box: ClubLayout.Map, many: Bool, plain: Bool, next: Hole) -> some View {
        let rec = plain ? nil : app.progress.holes[h.key], open = many || app.unlocked(h.key) || (app.practice && app.open(course: course))
        let now = open && !plain && rec == nil && h.key == next.key, room = Club.room(course: course), tight = h.data.crazy && box.colW < 96
        // what the column has room for under its header: the layout, the best, the stars
        let left = box.nineH - box.header, starH: CGFloat = left > 150 ? 22 : 17, best: CGFloat = left > 150 ? 40 : 32
        let lay = min(box.colW - 14, plain || !open ? min(112, left - 20) : min(112, left - best - starH - 16))
        return Button { if open { play(h, many: many) } } label: {
            VStack(spacing: 0) {
                HStack(spacing: st.s(tight ? 5 : 8)) {
                    Text("\(i + 1)").font(Club.font(box.header > 40 ? 27 : 24, .bold, st))
                    if open { HStack(spacing: st.s(3)) { Ic(.flag, 16).foregroundStyle(now ? Club.green900 : Club.brass300); Text("\(h.par)").font(Club.font(20, .medium, st)) } }
                    else { Ic(.lock, 18).foregroundStyle(Club.brass300) }
                }
                .foregroundStyle(now ? Club.green900 : Club.ivory50).padding(.leading, tight ? st.s(12) : 0)
                .frame(maxWidth: .infinity).frame(height: st.s(box.header))
                .background { if now { Club.brassFace } else { room.mid.opacity(open ? 1 : 0.72).background(Color(hex: "#8B8B7A")) } }
                .overlay(alignment: .leading) { if h.data.crazy { Ic(.w99, 16).foregroundStyle(now ? Club.green900 : Club.brass300).padding(.leading, st.s(tight ? 4 : 7)) } }
                Spacer(minLength: 0)
                HoleMap(h, lay).opacity(open ? 1 : 0.42)
                Spacer(minLength: 0)
                if !plain && open {
                    Group { if let rec { MarkView(score: rec.best, par: h.par, size: best) } else if now { Ic(.play, 30).foregroundStyle(Club.brass600) } else { Color.clear } }.frame(height: st.s(best))
                    HStack(spacing: st.s(3)) { ForEach(0..<3) { s in Star(starH, s < (rec?.stars ?? 0)) } }.foregroundStyle(Club.ink700).padding(.top, st.s(3)).padding(.bottom, st.s(7))
                }
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)
            .background(now ? Club.next : open ? Club.paperCell : Color(hex: "#E9E2CF"))
            .overlay { if now { Rectangle().strokeBorder(Club.brass500, lineWidth: st.s(3)) } }
            .overlay(alignment: .leading) { if i % 9 > 0 { Hair(color: Club.rule) } }
        }
        .buttonStyle(CellPress(locked: !open))
        .tag("node\(i + 1)", "hole \(i + 1), par \(h.par)" + (rec.map { ", best \($0.best), \($0.stars) stars" } ?? "") + (open ? "" : ", locked"))
    }

    private func totals(_ ns: [Hole], from k: Int, _ box: ClubLayout.Map, plain: Bool) -> some View {
        let recs = ns.compactMap { app.progress.holes[$0.key] }, stars = recs.reduce(0) { $0 + $1.stars }
        return VStack(spacing: 0) {
            Text("\(k + 1)\u{2013}\(k + ns.count)").font(Club.font(21, .bold, st)).foregroundStyle(Club.brass300).minimumScaleFactor(0.8)
                .frame(maxWidth: .infinity).frame(height: st.s(box.header)).background(Club.room(course: course).lo)
            Spacer(minLength: 0)
            HStack(spacing: st.s(5)) { Ic(.flag, 22); Text("\(ns.reduce(0) { $0 + $1.par })").font(Club.font(box.nineH > 190 ? 30 : 26, .medium, st)) }.foregroundStyle(Club.ink500)
            if !plain && !recs.isEmpty {
                Text("\(recs.reduce(0) { $0 + $1.best })").font(Club.font(box.nineH > 190 ? 44 : 38, .bold, st)).foregroundStyle(Club.ink900)
                HStack(spacing: st.s(5)) { Star(22); Text("\(stars)").font(Club.font(24, .bold, st)).foregroundStyle(Club.ink700) }
            }
            Spacer(minLength: 0)
        }
        .lineLimit(1)
        .frame(width: st.s(box.totW)).frame(maxHeight: .infinity).background(Club.paperLow).overlay(alignment: .leading) { Hair(color: Club.rule) }
        .accessibilityElement(children: .combine)
    }
}

/// a cell on paper: it darkens under the finger; a locked one shakes
struct CellPress: ButtonStyle {
    var locked = false
    func makeBody(configuration: Configuration) -> some View { Face(locked: locked, configuration: configuration) }
    private struct Face: View {
        let locked: Bool, configuration: ButtonStyle.Configuration
        @State private var shakes = 0
        var body: some View {
            configuration.label.overlay(Club.brass700.opacity(configuration.isPressed && !locked ? 0.10 : 0).allowsHitTesting(false)).modifier(Shake(n: shakes)).contentShape(Rectangle())
                .onChange(of: configuration.isPressed) { _, down in
                    guard down else { return }
                    if locked { SFX.boink(); withAnimation(.linear(duration: 0.35)) { shakes += 1 } } else { SFX.tap(); Haptics.tap() }
                }
        }
    }
}
