// The scorecard (docs/design/glass/9-card.jpg), as a paper one: a label column, 1 to 9 and OUT, 10 to 18, IN and TOT;
// lines for HOLE, PAR and the score, a line a player for a party, with golf's marks. Over it the total large, and the
// course itself, its number and its character standing behind the card's edge under their own sky; under it a bar with the
// feats or the places, and the way on. Boxes from ClubLayout.card.
import SwiftUI
import PuttXCore

struct CardView: View {
    @Environment(AppModel.self) private var app
    @Environment(\.stage) private var st
    let course: Int

    var body: some View {
        let party = app.party.flatMap { $0.course == course ? $0 : nil }, holes = app.catalog.holes(course: course)
        ZStack(alignment: .topLeading) {
            Backdrop(course: course, dim: 0.3)
            Group { if let party { standings(party, holes) } else { solo(holes) } }.modifier(RiseIn(t: Club.sheet))
        }
        .onAppear { SFX.fanfare() }
    }
    /// the course on its ground, its near side behind the card
    private func place(_ box: ClubLayout.Card, glad: Bool) -> some View {
        let w: CGFloat = st.scale < 0.9 ? 370 : 480, edge = box.tables[0].frame
        // the character leans on the card's edge
        return SliceView(course: course, number: app.catalog.badge(course), at: st.pt(edge.maxX - w * 0.58, edge.minY + w * 0.02), width: st.s(w), hops: glad, delay: 0.1, stands: st.pt(edge.maxX - 62, edge.minY + 9))
            .accessibilityHidden(true)
    }

    // MARK: one player
    private func solo(_ holes: [Hole]) -> some View {
        let next = nextCourse, box = ClubLayout(st).card(holes: holes.count, players: 1, onward: next != nil), segs = box.bar.segs
        let scores = holes.map { app.progress.holes[$0.key]?.best }, line = Leaderboard.rows(pars: holes.map(\.par), cards: [scores])[0], stars = app.progress.stars(course: course, catalog: app.catalog)
        let feats = zip(scores, holes).compactMap { n, h in n.map { ($0, h.par) } }
        let tally = [("ace", feats.filter { $0.0 == 1 }.count), ("eagle", feats.filter { $0.0 > 1 && $0.0 <= $0.1 - 2 }.count), ("birdie", feats.filter { $0.0 > 1 && $0.0 == $0.1 - 1 }.count)]
        return ZStack(alignment: .topLeading) {
            place(box, glad: line.against <= 0)
            HStack(spacing: 24) {
                HStack(spacing: 16) {
                    Labelled(.tot, line.total, 88, label: 33).accessibilityElement(children: .ignore).tag("cardTotal", "total \(line.total)")
                    Against(diff: line.against, size: 60).accessibilityElement(children: .ignore).tag("cardDiff", ScoreText.spoken(line.against))
                }
                StarCount(n: stars, of: holes.count * 3).accessibilityElement(children: .ignore).tag("cardStars", "\(stars) of \(holes.count * 3) stars")
            }
            .foregroundStyle(.white).shadow(color: .black.opacity(0.35), radius: 6, y: 2).frame(maxWidth: .infinity, alignment: .leading).at(box.total, st)
            ForEach(box.tables.indices, id: \.self) { k in
                CardTable(table: box.tables[k], holes: holes, lines: [(nil, scores)]).at(box.tables[k].frame, st)
            }
            let ids = (id: next == nil ? "cardMap" : "cardNext", label: next == nil ? "course map" : "next course")
            GlassBar(bar: box.bar, id: ids.id, label: ids.label, live: true, action: { app.go(next.map { .world(app.catalog.world(of: $0)) } ?? .map(course)) }) {
                Snug { HStack(spacing: 16) { ForEach(tally, id: \.0) { f in Over(Feat.word(f.0)) { FeatCount(kind: f.0, n: f.1, size: 44) } } } }.foregroundStyle(.white).padding(.horizontal, 8).at(segs[0], st)
                if next != nil { BarButton(id: "cardMap", label: "course map", action: { app.go(.map(course)) }) { Titled(.map) { Ic(.map, 34) } }.at(segs[1], st) }
            } end: {
                if let next { Stacked(.course, app.catalog.badge(next), 60); PlayMark() } else { Titled(.map, 24) { Ic(.map, 44) }; PlayMark() }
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
    /// lowest first: tied players share the head of the card; the trophy is only for a winner alone
    private func standings(_ party: Party, _ holes: [Hole]) -> some View {
        let box = ClubLayout(st).card(holes: holes.count, players: party.n), segs = box.bar.segs
        let rows = party.leaderboard(holes), lead = rows.filter { $0.place == rows[0].place }
        return ZStack(alignment: .topLeading) {
            place(box, glad: party.winner != nil)
            Snug {
                HStack(spacing: 16) {
                    if party.winner != nil { Ic(.trophy, 77).foregroundStyle(Club.earned).accessibilityIdentifier("crown") }
                    HStack(spacing: 8) { ForEach(lead, id: \.player) { PartyBall(p: $0.player, size: 66) } }
                    Labelled(.tot, rows[0].total, 88, label: 33)
                    Against(diff: rows[0].against, size: 60)
                }
            }
            .foregroundStyle(.white).shadow(color: .black.opacity(0.35), radius: 6, y: 2).frame(maxWidth: .infinity, alignment: .leading).at(box.total, st).accessibilityHidden(true)
            Color.clear.accessibilityElement().tag("cardCount", "\(party.n) players").allowsHitTesting(false).at(box.info, st)
            ForEach(box.tables.indices, id: \.self) { k in
                CardTable(table: box.tables[k], holes: holes, lines: rows.map { ($0.player, party.card($0.player, holes)) }).at(box.tables[k].frame, st)
            }
            // the same players, the same course, again
            GlassBar(bar: box.bar, id: "cardRetry", label: "play again, same players", live: true, action: { app.startParty(party.n, course: party.course) }) {
                Snug {
                    HStack(spacing: 24) { ForEach(rows, id: \.player) { r in HStack(spacing: 8) { Fig(r.place, Club.fig); PartyBall(p: r.player, size: Club.icon); Against(diff: r.against, size: 38.5) } } }
                }
                .foregroundStyle(.white).padding(.horizontal, 8).at(segs[0], st)
                .accessibilityElement(children: .ignore)
                .accessibilityChildren {
                    HStack { ForEach(rows, id: \.player) { r in Rectangle().accessibilityLabel("place \(r.place), player \(r.player + 1), \(ScoreText.spoken(r.against)), total \(r.total)" + (party.winner == r.player ? ", winner" : "")) } }
                }
                BarButton(id: "cardMap", label: "map", action: { app.endParty(); app.go(.map(party.course)) }) { Titled(.map) { Ic(.map, 34) } }.at(segs[1], st)
            } end: { Titled(.retry, 24) { Ic(.retry, 44) }; PartyBalls(n: party.n, size: 44, rim: true) }
        }
    }
}

/// one plate of the card. `lines`: a player's ball (nil: the player whose card it is) and a score a hole, nil not played
private struct CardTable: View {
    @Environment(\.stage) private var st
    let table: ClubLayout.Table, holes: [Hole], lines: [(player: Int?, scores: [Int?])]
    var body: some View {
        let pars = holes.map(\.par), sums = lines.map { CardSums(pars: pars, scores: $0.scores) }, cell = table.cols[1].w
        // one size a line, the hole and its par alike, two digits clear of the cell's edges
        let head = min(44, cell * 0.62, max(20, table.lines[1] * 0.8)), lab = max(20, min(28, table.lines[1] * 0.42)), mark = min(cell * 0.86, table.lines[2] - 11, 96)
        ScoreTable(table: table, live: true) { col, line, size in
            switch line {
            case 0:
                switch col {
                case .label: Lab(.hole, lab)
                case .hole(let i): Fig(i + 1, head)
                case .out: Lab(.out, lab)
                case .back: Lab(.back, lab)
                case .tot: Lab(.tot, lab)
                default: Color.clear
                }
            case 1:
                switch col {
                case .label: Lab(.par, lab)
                case .hole(let i): Fig(pars[i], head).opacity(0.72)
                case .out: sum(sums[0].par.out, head, size)
                case .back: sum(sums[0].par.in, head, size)
                case .tot: sum(sums[0].par.tot, head, size)
                default: Color.clear
                }
            default:
                let p = line - 2, s = sums[p].score, big = mark * 0.8
                switch col {
                case .label: if let b = lines[p].player { PartyBall(p: b, size: min(44, size.height - 12, size.width - 10)) } else { Ic(.user, min(Club.icon, size.height * 0.6)) }
                case .hole(let i): if let n = lines[p].scores[i] { ScoreCell(score: n, par: pars[i], size: mark) }
                case .out: sum(s.out, big, size)
                case .back: sum(s.in, big, size)
                case .tot: sum(s.tot, big, size)
                default: Color.clear
                }
            }
        }
        .accessibilityElement(children: .ignore)
        .accessibilityChildren {
            HStack {
                ForEach(table.cols.indices, id: \.self) { i in
                    switch table.cols[i].of {
                    case .hole(let h): Rectangle().accessibilityLabel("hole \(h + 1), par \(pars[h])" + said { $0.scores[h].map { "\($0), \(ScoreText.spoken($0 - pars[h]))" } })
                    case .out: Rectangle().accessibilityLabel("out, par \(sums[0].par.out)" + said(sums.map(\.score.out)))
                    case .back: Rectangle().accessibilityLabel("in, par \(sums[0].par.in ?? 0)" + said(sums.map(\.score.in)))
                    case .tot: Rectangle().accessibilityLabel("total, par \(sums[0].par.tot)" + said(sums.map(\.score.tot)))
                    default: EmptyView()
                    }
                }
            }
        }
    }
    /// nothing where nothing is played; three digits stay inside a narrow column
    @ViewBuilder private func sum(_ n: Int?, _ f: CGFloat, _ size: CGSize) -> some View { if let n { Fig(n, min(f, (size.width - 14) / (n > 99 ? 1.52 : 1.02)), even: true) } }
    private func said(_ f: ((player: Int?, scores: [Int?])) -> String?) -> String { lines.compactMap { l in f(l).map { (l.player.map { ", player \($0 + 1), " } ?? ", ") + $0 } }.joined() }
    private func said(_ n: [Int?]) -> String { zip(lines, n).compactMap { l, n in n.map { (l.player.map { ", player \($0 + 1), " } ?? ", ") + "\($0)" } }.joined() }
}
