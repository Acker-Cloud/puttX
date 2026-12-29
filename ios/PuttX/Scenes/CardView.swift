// The scorecard (src/game.js showCard): a paper sheet in the course's own room, a row of hole numbers, a
// par row and a row per player for each nine, scores marked as golfers mark them. One player gets a total
// and a tally of feats down the side; a party gets its standings. Boxes from ClubLayout.card.
import SwiftUI
import PuttXCore

struct CardView: View {
    @Environment(AppModel.self) private var app
    @Environment(\.stage) private var st
    let course: Int

    var body: some View {
        let party = app.party.flatMap { $0.course == course ? $0 : nil }, holes = app.catalog.holes(course: course)
        let box = ClubLayout(st).card(nines: (holes.count + 8) / 9, players: party?.n ?? 1)
        ZStack(alignment: .topLeading) {
            RoomBackground(world: app.catalog.isExtra(course) ? 0 : app.catalog.world(of: course), course: course)
            ZStack(alignment: .topLeading) {
                VStack(spacing: 0) {
                    HeaderBand(room: Club.room(course: course), height: box.header) {
                        Medal(course: course, box.header * 0.62)
                        Text("\(app.catalog.badge(course))").font(Club.font(40, .bold, st)).foregroundStyle(Club.ivory50)
                        FadeLine()
                        if let party {
                            HStack(spacing: st.s(12)) { Ic(.users, 38).foregroundStyle(Club.brass300); Text("\(party.n)") }.accessibilityElement(children: .ignore).tag("cardCount", "\(party.n) players")
                        } else {
                            let stars = app.progress.stars(course: course, catalog: app.catalog)
                            HStack(spacing: st.s(12)) { Star(38); Text("\(stars)"); Den(holes.count * 3) }.accessibilityElement(children: .ignore).tag("cardStars", "\(stars) of \(holes.count * 3) stars")
                        }
                    }
                    .font(Club.font(40, .bold, st)).foregroundStyle(Club.ivory50)
                    Spacer(minLength: 0)
                }
                .paperSheet(st).at(box.sheet, st)
                ForEach(Array(stride(from: 0, to: holes.count, by: 9)), id: \.self) { k in
                    CardNine(holes: Array(holes[k..<min(k + 9, holes.count)]), from: k, rows: rows(party, holes), box: box, room: Club.room(course: course)).at(box.nine(k / 9), st)
                }
                if let party { standings(party, holes, box) } else { solo(holes, box) }
            }
            .modifier(RiseIn(t: Club.sheet))
        }
        .onAppear { SFX.fanfare() }
    }

    private func rows(_ party: Party?, _ holes: [Hole]) -> [CardRow] {
        guard let party else { return [CardRow(player: nil, score: { app.progress.holes[$0.key]?.best }, won: { _ in false })] }
        return (0..<party.n).map { p in CardRow(player: p, score: { party.scores[$0.key]?[p] }, won: { party.won($0.key, p) }) }
    }

    // MARK: one player
    @ViewBuilder private func solo(_ holes: [Hole], _ box: ClubLayout.Card) -> some View {
        let total = holes.reduce(0) { $0 + (app.progress.holes[$1.key]?.best ?? $1.par) }, diff = total - holes.reduce(0) { $0 + $1.par }
        let marks = holes.compactMap { h in app.progress.holes[h.key].map { ScoreMark(score: $0.best, par: h.par) } }, tight = box.rail.height < 300
        VStack(alignment: .leading, spacing: 0) {
            HStack(alignment: .firstTextBaseline, spacing: st.s(18)) {
                Text("\(total)").font(Club.font(tight ? 72 : 96, .bold, st)).foregroundStyle(Club.ink900).tag("cardTotal", "\(total) strokes")
                Text(ScoreText.relative(diff)).font(Club.font(tight ? 40 : 52, .bold, st)).foregroundStyle(diff < 0 ? Club.claret500 : Club.ink700).tag("cardDiff", "\(ScoreText.relative(diff)) against par")
            }
            .fixedSize()
            Hair(color: Club.ruleStrong, across: true).padding(.vertical, st.s(tight ? 8 : 24))
            let tally = [("ace", marks.filter { $0 == .ace }.count), ("eagle", marks.filter { $0 == .doubleCircle }.count), ("birdie", marks.filter { $0 == .circle }.count)]
            VStack(alignment: .leading, spacing: st.s(tight ? 8 : 14)) {
                ForEach(tally, id: \.0) { k, n in
                    HStack(spacing: st.s(18)) { Feat(kind: k, size: tight ? 36 : 44).foregroundStyle(Club.claret500); Text("\(n)").font(Club.font(tight ? 30 : 36, .semibold, st)).foregroundStyle(Club.ink900) }
                        .accessibilityElement(children: .ignore).accessibilityLabel("\(Feat.name(k)), \(n)")
                }
            }
            Spacer(minLength: 0)
        }
        .at(box.rail, st)
        ClubButton(glyph: .map, id: "cardMap", label: "course map", kind: .paper) { app.go(.map(course)) }.at(box.map, st)
        if let next = nextCourse {
            Button { app.go(.world(app.catalog.world(of: next))) } label: {
                HStack(spacing: st.s(14)) { Medal(course: next, 52); Text("\(app.catalog.badge(next))"); Ic(.play, 34) }
            }
            .buttonStyle(ClubButtonStyle(kind: .green, size: box.next.size)).tag("cardNext", "next course").at(box.next, st)
        }
    }

    /// where the card's play button leads: this world's next course, else the next world, if open
    private var nextCourse: Int? {
        let c = app.catalog
        guard !c.isExtra(course) else { return nil }
        let w = c.world(of: course), list = c.playableWorlds
        let n: Int? = c.has(course: course + c.courseStep) && c.world(of: course + c.courseStep) == w ? course + c.courseStep
            : list.firstIndex(of: w).flatMap { $0 + 1 < list.count ? list[$0 + 1] : nil }
        return n.flatMap { app.progress.worlds.contains($0) ? $0 : nil }
    }

    // MARK: a party
    /// best first: tied players share a rank and are dressed alike; the trophy is only for a winner alone
    @ViewBuilder private func standings(_ party: Party, _ holes: [Hole], _ box: ClubLayout.Card) -> some View {
        let totals = (0..<party.n).map(party.total), ranks = Standings.ranks(totals), par = holes.reduce(0) { $0 + $1.par }
        // the rail holds four rows, the first the tallest
        let row = min(76, box.rail.height / 4.4), firstH = min(92, row * 1.2)
        VStack(spacing: 0) {
            ForEach(Standings.order(totals), id: \.self) { p in
                let first = ranks[p] == 1, d = totals[p] - par, shape = RoundedRectangle(cornerRadius: st.s(Club.rMd), style: .continuous)
                HStack(spacing: st.s(box.rail.width < 280 ? 8 : 14)) {
                    Text("\(ranks[p])").font(Club.font(24, .semibold, st)).foregroundStyle(Club.ink500).frame(width: st.s(16))
                    PartyBall(p: p, size: st.s(min(first ? 56 : 42, row - 14)))
                    Text("\(totals[p])").font(Club.font(first ? min(48, row * 0.66) : 36, .bold, st)).foregroundStyle(Club.ink900)
                    Spacer(minLength: 0)
                    Text(ScoreText.relative(d)).font(Club.font(28, .semibold, st)).foregroundStyle(d < 0 ? Club.claret500 : Club.ink900)
                    if party.winner == p { Ic(.trophy, 34).foregroundStyle(Club.brass600).accessibilityIdentifier("crown") }
                }
                .lineLimit(1).minimumScaleFactor(0.7)
                .padding(.horizontal, st.s(box.rail.width < 280 ? 10 : 16)).frame(height: st.s(first ? firstH : row))
                .background { if first { shape.fill(Club.best); shape.strokeBorder(Club.brass500, lineWidth: st.s(2)) } }
                .overlay(alignment: .bottom) { if !first { Hair(color: Club.ruleStrong, across: true) } }
                .padding(.bottom, st.s(first ? 4 : 0))
                .accessibilityElement(children: .ignore).accessibilityLabel("rank \(ranks[p]), player \(p + 1), total \(totals[p])" + (party.winner == p ? ", winner" : ""))
            }
            Spacer(minLength: 0)
        }
        .at(box.rail, st)
        ClubButton(glyph: .map, id: "cardMap", label: "map", kind: .paper) { app.endParty(); app.go(.map(party.course)) }.at(box.map, st)
        // the same players, the same course, again
        Button { app.startParty(party.n, course: party.course) } label: { HStack(spacing: st.s(14)) { Ic(.retry, 38); PartyBalls(n: party.n, size: 32, overlap: 10) } }
            .buttonStyle(ClubButtonStyle(kind: .green, size: box.next.size)).tag("cardRetry", "play again, same players").at(box.next, st)
    }
}

/// one line of the card under par: whose, their score on a hole, and whether it was the hole's one best
struct CardRow { let player: Int?, score: (Hole) -> Int?, won: (Hole) -> Bool }

/// nine holes: the numbers on the room's dye, par, then a line a player, with the nine's totals at the end
private struct CardNine: View {
    @Environment(\.stage) private var st
    let holes: [Hole], from: Int, rows: [CardRow], box: ClubLayout.Card, room: Club.Room
    var body: some View {
        let solo = rows.count == 1, size: CGFloat = min(solo ? 27 : 22, box.rowH * 0.74), shape = RoundedRectangle(cornerRadius: st.s(Club.rMd), style: .continuous)
        let mark = min(solo ? 44 : 40, box.rowH - (box.rowH < 40 ? 3 : 8))
        VStack(spacing: 0) {
            line(Color.clear, holes.indices.map { "\(from + $0 + 1)" }, "\(from + 1)\u{2013}\(from + holes.count)", size: size, ink: Club.ivory50, sum: Club.brass300, weight: .bold, fill: room.mid, end: room.lo)
            line(Ic(.flag, 22).foregroundStyle(Club.ink500), holes.map { "\($0.par)" }, "\(holes.reduce(0) { $0 + $1.par })", size: size, ink: Club.ink500, sum: Club.ink500, weight: .medium, fill: Club.paperCell, end: Club.paperLow)
            ForEach(rows.indices, id: \.self) { j in
                HStack(spacing: 0) {
                    Group { if let p = rows[j].player { PartyBall(p: p, size: st.s(min(30, box.rowH - 4))) } else { Ic(.putter, 32).foregroundStyle(Club.ink500) } }
                        .frame(width: st.s(box.lab)).frame(maxHeight: .infinity).background(Club.paperCell)
                    ForEach(holes.indices, id: \.self) { i in
                        Group { if let s = rows[j].score(holes[i]) { MarkView(score: s, par: holes[i].par, size: mark, numeral: size) } else { Color.clear } }
                            .frame(width: st.s(box.cell)).frame(maxHeight: .infinity)
                            .background(rows[j].won(holes[i]) ? Club.best : Club.paperCell)
                            .overlay(alignment: .leading) { Hair(color: Club.rule) }
                    }
                    Text("\(holes.reduce(0) { $0 + (rows[j].score($1) ?? 0) })").font(Club.font(size, .bold, st)).foregroundStyle(Club.ink900)
                        .frame(maxWidth: .infinity, maxHeight: .infinity).background(Club.paperLow).overlay(alignment: .leading) { Hair(color: Club.rule) }
                }
                .overlay(alignment: .top) { Hair(color: Club.rule, across: true) }
            }
        }
        .lineLimit(1)
        .clipShape(shape).overlay(shape.strokeBorder(Club.ruleStrong, lineWidth: max(0.5, st.s(1))))
        .accessibilityElement(children: .contain)
    }
    private func line(_ label: some View, _ cells: [String], _ sum: String, size: CGFloat, ink: Color, sum sumInk: Color, weight: Font.Weight, fill: Color, end: Color) -> some View {
        HStack(spacing: 0) {
            label.frame(width: st.s(box.lab))
            ForEach(cells.indices, id: \.self) { i in Text(cells[i]).foregroundStyle(ink).frame(width: st.s(box.cell)).frame(maxHeight: .infinity).overlay(alignment: .leading) { Hair(color: Club.rule) } }
            Text(sum).foregroundStyle(sumInk).font(Club.font(min(size, 24), weight, st)).minimumScaleFactor(0.7).padding(.horizontal, st.s(6)).frame(maxWidth: .infinity, maxHeight: .infinity).background(end).overlay(alignment: .leading) { Hair(color: Club.rule) }
        }
        .font(Club.font(size, weight, st)).frame(maxHeight: .infinity).background(fill)
    }
}
