// The scorecard (docs/design/glass/9-card.jpg): the total large, a row of glass a nine, scores marked against par,
// and a bar with the feats and the way on. A party gets the winner's total, a row a player from the best down, and
// the same players again. Boxes from ClubLayout.card.
import SwiftUI
import PuttXCore

struct CardView: View {
    @Environment(AppModel.self) private var app
    @Environment(\.stage) private var st
    let course: Int

    var body: some View {
        let party = app.party.flatMap { $0.course == course ? $0 : nil }, holes = app.catalog.holes(course: course)
        ZStack(alignment: .topLeading) {
            RoomBackground(course: course)
            Group { if let party { standings(party, holes) } else { solo(holes) } }.modifier(RiseIn(t: Club.sheet))
        }
        .onAppear { SFX.fanfare() }
    }

    // MARK: one player
    private func solo(_ holes: [Hole]) -> some View {
        let next = nextCourse, box = ClubLayout(st).card(holes: holes.count, players: 1, onward: next != nil), segs = box.bar.segs
        let total = holes.reduce(0) { $0 + (app.progress.holes[$1.key]?.best ?? $1.par) }, diff = total - holes.reduce(0) { $0 + $1.par }, stars = app.progress.stars(course: course, catalog: app.catalog)
        let feats = holes.compactMap { h in app.progress.holes[h.key].map { ($0.best, h.par) } }
        let tally = [("ace", feats.filter { $0.0 == 1 }.count), ("eagle", feats.filter { $0.0 > 1 && $0.0 <= $0.1 - 2 }.count), ("birdie", feats.filter { $0.0 > 1 && $0.0 == $0.1 - 1 }.count)]
        return ZStack(alignment: .topLeading) {
            HStack(spacing: 16) {
                Fig(total, 121).tag("cardTotal", "\(total) strokes")
                Against(diff: diff, size: 60).tag("cardDiff", "\(diff == 0 ? "even" : ScoreText.relative(diff)) against par")
            }
            .foregroundStyle(.white).frame(maxWidth: .infinity, alignment: .leading).at(box.total, st)
            HStack(spacing: 16) {
                CourseMark(c: course)
                StarCount(n: stars, of: holes.count * 3).accessibilityElement(children: .ignore).tag("cardStars", "\(stars) of \(holes.count * 3) stars")
            }
            .foregroundStyle(.white).frame(maxWidth: .infinity, alignment: .trailing).at(box.info, st)
            ForEach(box.rows.indices, id: \.self) { k in
                NineRow(holes: Array(holes[(k * 9)..<min(k * 9 + 9, holes.count)]), from: k * 9, box: box, height: box.rows[k].height) { app.progress.holes[$0.key]?.best }.at(box.rows[k], st)
            }
            let ids = (id: next == nil ? "cardMap" : "cardNext", label: next == nil ? "course map" : "next course")
            GlassBar(bar: box.bar, id: ids.id, label: ids.label, action: { app.go(next.map { .world(app.catalog.world(of: $0)) } ?? .map(course)) }) {
                Snug { HStack(spacing: 16) { ForEach(tally, id: \.0) { FeatCount(kind: $0.0, n: $0.1, size: 44) } } }.foregroundStyle(.white).padding(.horizontal, 8).at(segs[0], st)
                if next != nil { BarButton(id: "cardMap", label: "course map", action: { app.go(.map(course)) }) { Ic(.map) }.at(segs[1], st) }
            } end: {
                if let next { CourseMark(c: next, icon: 44, size: 66); PlayMark() } else { Ic(.map, 44); PlayMark() }
            }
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
    /// best first: tied players share the head of the card; the trophy is only for a winner alone
    private func standings(_ party: Party, _ holes: [Hole]) -> some View {
        let box = ClubLayout(st).card(holes: holes.count, players: party.n), segs = box.bar.segs
        let totals = (0..<party.n).map(party.total), ranks = Standings.ranks(totals), order = Standings.order(totals), par = holes.reduce(0) { $0 + $1.par }, lead = order.filter { ranks[$0] == 1 }
        return ZStack(alignment: .topLeading) {
            HStack(spacing: 16) {
                if party.winner != nil { Ic(.trophy, 77).foregroundStyle(Club.earned).accessibilityIdentifier("crown") }
                HStack(spacing: 8) { ForEach(lead, id: \.self) { PartyBall(p: $0, size: 77) } }
                Fig(totals[lead[0]], 121)
                Against(diff: totals[lead[0]] - par, size: 60)
            }
            .foregroundStyle(.white).frame(maxWidth: .infinity, alignment: .leading).at(box.total, st).accessibilityHidden(true)
            HStack(spacing: 16) {
                CourseMark(c: course)
                HStack(spacing: 8) { Ic(.users); Fig(party.n, Club.fig) }.accessibilityElement(children: .ignore).tag("cardCount", "\(party.n) players")
            }
            .foregroundStyle(.white).frame(maxWidth: .infinity, alignment: .trailing).at(box.info, st)
            PartyHead(holes: holes, box: box).at(box.head, st)
            ForEach(Array(order.enumerated()), id: \.element) { i, p in
                PartyRow(party: party, p: p, holes: holes, box: box, height: box.rows[i].height, first: ranks[p] == 1).at(box.rows[i], st)
                    .accessibilityElement(children: .ignore).accessibilityLabel("rank \(ranks[p]), player \(p + 1), total \(totals[p])" + (party.winner == p ? ", winner" : ""))
            }
            // the same players, the same course, again
            GlassBar(bar: box.bar, id: "cardRetry", label: "play again, same players", action: { app.startParty(party.n, course: party.course) }) {
                Snug {
                    HStack(spacing: 16) { ForEach(order, id: \.self) { p in let d = totals[p] - par; HStack(spacing: 8) { PartyBall(p: p, size: Club.icon); Fig(ScoreText.relative(d), Club.fig).foregroundStyle(d < 0 ? Club.earned : .white) } } }
                }
                .foregroundStyle(.white).padding(.horizontal, 8).at(segs[0], st).accessibilityHidden(true)
                BarButton(id: "cardMap", label: "map", action: { app.endParty(); app.go(.map(party.course)) }) { Ic(.map) }.at(segs[1], st)
            } end: { Ic(.retry, 44); PartyBalls(n: party.n, size: 44, rim: true) }
        }
    }
}

/// nine holes on one row of glass: number, score, par, and the nine's totals at the end
private struct NineRow: View {
    @Environment(\.stage) private var st
    let holes: [Hole], from: Int, box: ClubLayout.Card, height: CGFloat, score: (Hole) -> Int?
    var body: some View {
        // the score and its mark take what the two quiet lines leave
        let mark = min(box.cell - 12, height - 78, 77), pad: CGFloat = 11 + max(0, min(11, (height - 150) / 2))
        HStack(spacing: 0) {
            ForEach(holes.indices, id: \.self) { i in
                VStack(spacing: 0) {
                    Fig(from + i + 1, 28).opacity(0.62)
                    Spacer(minLength: 0)
                    if let s = score(holes[i]) { ScoreCell(score: s, par: holes[i].par, size: mark, numeral: mark * 0.79) }
                    Spacer(minLength: 0)
                    ParMark(holes[i].par, 24).opacity(0.62)
                }
                .padding(.vertical, st.s(pad)).frame(width: st.s(box.cell)).frame(maxHeight: .infinity)
            }
            VStack(spacing: 8) { Fig(holes.reduce(0) { $0 + (score($1) ?? 0) }, Club.fig, even: true); Fig(holes.reduce(0) { $0 + $1.par }, 28, even: true).opacity(0.62) }
                .frame(maxWidth: .infinity, maxHeight: .infinity).background(.white.opacity(0.08))
        }
        .foregroundStyle(.white).clipShape(RoundedRectangle(cornerRadius: st.s(Club.rCard), style: .continuous)).glass(st, radius: Club.rCard, cell: true)
        .accessibilityElement(children: .contain)
    }
}
/// a party's card: the holes and their pars once, over everyone's rows
private struct PartyHead: View {
    @Environment(\.stage) private var st
    let holes: [Hole], box: ClubLayout.Card
    private var height: CGFloat { box.head.height }
    var body: some View {
        HStack(spacing: 0) {
            Color.clear.frame(width: st.s(box.lab))
            ForEach(holes.indices, id: \.self) { i in VStack(spacing: height < 60 ? 4 : 8) { Fig(i + 1, 24, even: true).foregroundStyle(.white); Fig(holes[i].par, 20, even: true).foregroundStyle(Club.quiet) }.frame(width: st.s(box.cell)) }
            HStack(spacing: 4) { Ic(.flag, 20); Fig(holes.reduce(0) { $0 + $1.par }, 27, even: true) }.foregroundStyle(Club.quiet).frame(maxWidth: .infinity)
        }
        .frame(maxHeight: .infinity)
    }
}
private struct PartyRow: View {
    @Environment(\.stage) private var st
    let party: Party, p: Int, holes: [Hole], box: ClubLayout.Card, height: CGFloat, first: Bool
    var body: some View {
        let mark = min(box.cell - 4, height - 8, 64)
        HStack(spacing: 0) {
            PartyBall(p: p, size: min(44, height - 12)).frame(width: st.s(box.lab))
            ForEach(holes, id: \.key) { h in
                Group { if let s = party.scores[h.key]?[p] { ScoreCell(score: s, par: h.par, size: mark, numeral: mark * 0.79) } else { Color.clear } }.frame(width: st.s(box.cell))
            }
            Fig(party.total(p), min(52, height * 0.72), even: true).foregroundStyle(first ? Club.earned : .white).frame(maxWidth: .infinity, maxHeight: .infinity).background(.white.opacity(0.08))
        }
        .foregroundStyle(.white).clipShape(RoundedRectangle(cornerRadius: st.s(Club.rCell), style: .continuous)).glass(st, radius: Club.rCell, cell: true)
    }
}
