// After a hole (docs/design/glass/3-done, 3b-over, 3c-birdie): once the ball has dropped and had its moment, bought
// celebration and all, the scene gives way to the course's picture. The strokes stand left of the flag, made of the
// world, and its characters mind how you did; the bar has the challenges, the pay and the way on. A party gets its
// leaderboard, over the course itself. Between players the pass screen waits for a tap. Boxes from
// ClubLayout.
import SwiftUI
import PuttXCore

/// where you are: the course, HOLE and PAR, in one line, a hairline between each
struct HoleLine: View {
    let hole: Hole
    var body: some View {
        let n = Catalog.number(of: hole.key)
        HStack(spacing: 16) {
            CourseMark(c: Catalog.course(of: hole.key), size: Club.line)
            Hair(length: Club.icon)
            Labelled(.hole, n, Club.line)
            Hair(length: Club.icon)
            Labelled(.par, hole.par, Club.line)
        }
        .foregroundStyle(.white).accessibilityElement(children: .ignore).accessibilityLabel("hole \(n), par \(hole.par)")
    }
}
/// the way on: the next hole's layout and number, or where a course ends
struct NextFace: View {
    enum Face { case hole(Hole), glyph(ClubGlyph) }
    let face: Face
    var body: some View {
        switch face {
        case .hole(let h): HoleMap(h, 77, .accent, snug: true); Stacked(.hole, Catalog.number(of: h.key), 60); PlayMark()
        case .glyph(let g): Ic(g, 55); PlayMark()
        }
    }
}

struct DoneCard: View {
    @Environment(AppModel.self) private var app
    @Environment(\.stage) private var st
    let play: HolePlay
    let rec: HoleRecord
    @State private var pokes = 0

    var body: some View {
        let score = play.round.score ?? 0, stars = Scoring.stars(score, play.hole.par), diff = score - play.hole.par, coins = play.coinsWon > 0, paid = coins || play.tokenWon
        let c = Catalog.course(of: play.hole.key), box = ClubLayout(st).done(paid: paid, trio: diff < 0), segs = box.bar.segs, map = segs[segs.count - 2], again = segs[segs.count - 1]
        let next: NextFace.Face = play.daily != nil ? .glyph(.map) : app.catalog.nextKey(play.hole.key).flatMap(app.catalog.hole).map { .hole($0) } ?? .glyph(.card)
        ZStack(alignment: .topLeading) {
            HeroPicture(course: c, settle: false)
            CastStage(actors: cast(score, diff, c, box), poke: ("buddy", pokes), confetti: diff < 0 ? (st.s(box.stand.flag), st.s(box.stand.ground) + 16, st.s(box.stand.unit)) : nil, running: !app.optionsOpen)
            HoleLine(hole: play.hole).overPicture(st).frame(maxWidth: .infinity, alignment: .leading).at(box.hole, st)
            Color.clear.at(CGRect(x: box.chip.maxX, y: box.stand.ground - box.stand.unit, width: box.stand.flag - box.chip.maxX, height: box.stand.unit), st).allowsHitTesting(false)
                .accessibilityElement(children: .ignore).tag("doneStrokes", "\(score) strokes")
            // as on a leaderboard: red under par, E at it, a plus over it
            Fig(ScoreText.relative(diff), 71.5).foregroundStyle(.white).frame(maxWidth: .infinity, maxHeight: .infinity).background(AgainstFace(diff: diff)).at(box.chip, st).modifier(SlideIn(delay: 0.45)).accessibilityElement(children: .ignore)
                .tag("doneDiff", (play.bird.map { Feat.name($0) + ", " } ?? "") + ScoreText.spoken(diff))
            BuddyButton(stand: ClubStand(flag: box.stand.flag, ground: box.stand.ground, unit: box.stand.unit, off: box.lead - box.stand.flag), label: "say hello", pokes: $pokes)
            ZStack(alignment: .topLeading) {
                ForEach(0..<3) { k in Star(k == 1 ? 88 : 71.5, k < stars ? Club.earned : Club.unearned).shadow(color: .black.opacity(0.18), radius: st.s(6), y: st.s(2)).modifier(PunchIn(on: k < stars, delay: 0.75 + Double(k) * 0.2)).at(box.stars[k], st) }
            }
            .allowsHitTesting(false).accessibilityElement(children: .ignore).accessibilityLabel("\(stars) stars")
            GlassBar(bar: box.bar, id: "doneNext", label: "next hole", live: true, action: { app.go(play.daily != nil ? app.afterDaily(play.hole.key) : app.next(after: play.hole.key)) }) {
                GoalsRow(all: play.goals?.all ?? 0, fresh: play.goals?.fresh ?? 0).at(segs[0], st)
                if paid {
                    Snug {
                        HStack(spacing: 16) {
                            if coins { Amount(won: .coin, play.coinsWon).accessibilityElement(children: .ignore).tag("doneCoins", "\(play.coinsWon) coins won") }
                            if play.tokenWon { Amount(won: .token, 1).accessibilityElement(children: .ignore).tag("doneTok", "a mulligan won") }
                        }
                    }
                    .foregroundStyle(.white).at(segs[1], st)
                }
                BarButton(id: "doneMap", label: "map", action: { app.go(.map(c)) }) { Ic(.map) }.at(map, st)
                BarButton(id: "doneRetry", label: "play this hole again", action: { app.retry(play) }) { Ic(.retry) }.at(again, st)
            } end: { NextFace(face: next) }
        }
        .modifier(FadeIn(seconds: 0.35))
        .accessibilityElement(children: .contain)
        .onAppear { sounds(stars, coins: coins) }
    }
    /// the strokes, and the character: under par two more join it and all of them leap, at par it waves, over par it sags
    private func cast(_ score: Int, _ diff: Int, _ c: Int, _ box: ClubLayout.Done) -> [CastActor] {
        let w = CastInfo.cast(of: c, app.catalog), at = box.stand, foot = st.s(at.ground), u = at.unit
        let number = CastActor(id: "strokes", world: w, kind: .number(score), x: st.s(box.strokes(CastStore.shared.info?.number(w, score)?.wide ?? 1)), ground: foot, unit: st.s(u), act: .rise(delay: 0.1))
        func buddy(_ id: String, _ x: CGFloat, _ size: CGFloat, _ down: CGFloat, _ act: CastAct) -> CastActor { CastActor(id: id, world: w, kind: .buddy, x: st.s(x), ground: foot + st.s(u * down), unit: st.s(u * size), act: act) }
        guard diff < 0 else { return [number, buddy("buddy", at.buddy, ClubStand.small, 0, diff > 0 ? .slump(delay: 0.35) : .leap(delay: 0.35, seed: 0.217))] }
        // the two behind are smaller and stand a little further off
        return [number, buddy("left", box.lead - box.flank, 0.58, -0.048, .cheer(delay: 0.5, height: 24, beat: 0.6)), buddy("right", box.lead + box.flank, 0.58, -0.048, .cheer(delay: 0.62, height: 24, beat: 0.62)),
                buddy("buddy", box.lead, 0.88, 0.01, .cheer(delay: 0.35, height: 40, beat: 0.68))]
    }
    private func sounds(_ stars: Int, coins: Bool) {
        func at(_ t: Double, _ f: @escaping () -> Void) { DispatchQueue.main.asyncAfter(deadline: .now() + t, execute: f) }
        for k in 0..<stars { at(0.75 + Double(k) * 0.2) { SFX.star(k); if k == stars - 1 { Haptics.star() } } }
        if let b = play.bird { at(0.45) { if b == "birdie" { SFX.star(2) } else { SFX.fanfare() } } }
        if coins { at(1.4) { SFX.coin() } }
    }
}

/// in from the left edge, then a small swell
private struct SlideIn: ViewModifier {
    @Environment(\.accessibilityReduceMotion) private var still
    let delay: Double
    @State private var there = false
    @State private var swell = false
    func body(content: Content) -> some View {
        content.scaleEffect(swell ? 1.12 : 1).opacity(there || still ? 1 : 0).offset(x: there || still ? 0 : -60)
            .onAppear {
                guard !still else { return }
                withAnimation(.timingCurve(0.215, 0.61, 0.355, 1, duration: 0.35).delay(delay)) { there = true }
                withAnimation(.easeOut(duration: 0.12).delay(delay + 0.35)) { swell = true }
                withAnimation(.easeIn(duration: 0.13).delay(delay + 0.47)) { swell = false }
            }
    }
}
/// a star earned punches in from close by; the others are there from the start
private struct PunchIn: ViewModifier {
    @Environment(\.accessibilityReduceMotion) private var still
    let on: Bool, delay: Double
    @State private var there = false
    func body(content: Content) -> some View {
        let up = there || still || !on
        content.scaleEffect(up ? 1 : 1.7).rotationEffect(.degrees(up ? 0 : -24)).opacity(up ? 1 : 0)
            .onAppear { withAnimation(.timingCurve(0.215, 0.61, 0.355, 1, duration: 0.3).delay(delay)) { there = true } }
    }
}
private struct FadeIn: ViewModifier {
    @Environment(\.accessibilityReduceMotion) private var still
    let seconds: Double
    @State private var there = false
    func body(content: Content) -> some View { content.opacity(there || still ? 1 : 0).onAppear { withAnimation(.easeOut(duration: seconds)) { there = true } } }
}

/// the hole's three challenges: under par, no walls, the gold ball. Coloured once met, stamped on the first time
private struct GoalsRow: View {
    @Environment(\.stage) private var st
    let all: Int, fresh: Int
    var body: some View {
        Snug {
            HStack(spacing: 16) {
                ForEach(0..<3, id: \.self) { i in
                    let on = all & (1 << i) != 0
                    Ic([.under, .nowall, .ballg][i]).frame(width: st.s(Club.icon)).foregroundStyle(on ? Club.earned : Club.faint).modifier(StampIn(on: on && fresh & (1 << i) != 0, delay: 0.7))
                        .accessibilityElement(children: .ignore).accessibilityLabel(["under par", "no walls", "lost ball"][i] + (on ? ", done" : ""))
                }
            }
        }
        .accessibilityElement(children: .contain).accessibilityIdentifier("doneObj")
    }
}

// MARK: a party
/// the hole's overlay in a party: the pass to the next player, or the board
struct PartyOverlay: View {
    @Environment(AppModel.self) private var app
    let hole: Hole
    var body: some View {
        let party = app.party
        ZStack {
            if let party {
                if party.passing != nil { PartyPass(party: party, hole: hole).transition(.opacity) }
                else if party.board == hole.key, let sc = party.scores[hole.key] { PartyBoard(party: party, hole: hole, scores: sc) }
            }
        }
        .animation(Club.ease(Club.state), value: party)
    }
}
/// whose turn it is: their ball, large over the dimmed course, and the order on one row of glass
private struct PartyPass: View {
    @Environment(AppModel.self) private var app
    @Environment(\.stage) private var st
    @Environment(\.accessibilityReduceTransparency) private var solid
    let party: Party, hole: Hole
    /// a stray tap in the first moment does not skip it
    @State private var since = Date.now
    var body: some View {
        let l = ClubLayout(st), box = l.pass, sc = party.scores[hole.key] ?? [:], strip = box.strip(party.n), w = strip.width / CGFloat(party.n)
        ZStack(alignment: .topLeading) {
            Group { if solid { Club.ink } else { Rectangle().fill(.ultraThinMaterial).environment(\.colorScheme, .dark); Club.ink.opacity(0.5) } }.ignoresSafeArea()
            Snug { HoleLine(hole: hole) }.frame(maxWidth: .infinity, alignment: .leading).at(box.hole, st)
            PartyBall(p: party.player, size: box.ball.width).shadow(color: .black.opacity(0.4), radius: st.s(30), y: st.s(20)).at(box.ball, st)
            Color.clear.glass(st).at(strip, st)
            ForEach(Array(party.order.enumerated()), id: \.element) { i, p in
                let r = CGRect(x: strip.minX + CGFloat(i) * w, y: strip.minY, width: w, height: strip.height)
                HStack(spacing: 8) {
                    PartyBall(p: p, size: 49.5).padding(st.s(5.5)).overlay { if i == party.turn { Circle().strokeBorder(Club.accent, lineWidth: st.s(4)) } }
                    if i < party.turn { ScoreCell(score: sc[p] ?? 0, par: hole.par, size: 60) } else if i == party.turn { Stacked(.shot, 1, 40, label: 20) }
                }
                .foregroundStyle(.white).opacity(i > party.turn ? 0.5 : 1).at(r, st)
                if i > 0 { Hair(length: strip.height - 49.5).position(st.pt(r.minX, r.midY)) }
            }
        }
        .contentShape(Rectangle())
        .onTapGesture { if Date.now.timeIntervalSince(since) > 0.35 { SFX.tap(); Haptics.tap(); app.partyGo() } }
        .onAppear { since = .now; SFX.tap(); }
        .accessibilityElement(children: .ignore).accessibilityAddTraits(.isButton).tag("partyPass", "player \(party.player + 1) is up")
        .accessibilityAction { app.partyGo() }
    }
}

/// everyone is in: the leaderboard, lowest first, with what each took on this hole. One player alone with the best score on
/// it has the tee (they putt first on the next)
private struct PartyBoard: View {
    @Environment(AppModel.self) private var app
    @Environment(\.stage) private var st
    let party: Party, hole: Hole, scores: [Int: Int]
    var body: some View {
        let l = ClubLayout(st), box = l.done(party: true), table = l.board(party.n), n = Catalog.number(of: hole.key), holes = app.catalog.holes(course: party.course), rows = party.leaderboard(holes)
        let next: NextFace.Face = app.catalog.nextKey(hole.key).flatMap(app.catalog.hole).map { .hole($0) } ?? .glyph(.card)
        ZStack(alignment: .topLeading) {
            HoleLine(hole: hole).padding(.horizontal, 16).frame(height: st.s(box.hole.height)).glass(st, live: true).frame(maxWidth: .infinity, alignment: .leading).at(box.hole, st)
            Group {
                ScoreTable(table: table, live: true) { col, line, size in
                    if line == 0 { head(col, n) } else { cell(col, rows[line - 1], size) }
                }
                .accessibilityElement(children: .ignore)
                .accessibilityChildren {
                    VStack { ForEach(rows, id: \.player) { r in
                        Rectangle().accessibilityLabel("place \(r.place), player \(r.player + 1), \(ScoreText.spoken(r.against)), " + (r.thru == "F" ? "finished" : "through \(r.thru)") + ", total \(r.total), \(scores[r.player] ?? 0) on this hole" + (party.won(hole.key, r.player) ? ", has the tee" : ""))
                    } }
                }
                .at(table.frame, st)
                GlassBar(bar: box.bar, id: "partyNextBtn", label: "next hole", live: true, action: { app.partyNext(after: hole.key) }) {
                    BarButton(id: "partyMap", label: "map", action: { app.endParty(); app.go(.map(party.course)) }) { Ic(.map) }.at(box.bar.segs[1], st)
                    // how far round the course the party is, as on its map
                    Ticks(n, of: holes.count).padding(.horizontal, 24).at(box.bar.segs[0], st).accessibilityHidden(true)
                } end: { NextFace(face: next) }
            }
            .modifier(RiseIn(t: Club.sheet))
        }
        .accessibilityElement(children: .contain)
        .onAppear { SFX.star(2); Haptics.star() }
    }
    @ViewBuilder private func head(_ col: ClubLayout.Table.Col, _ n: Int) -> some View {
        switch col {
        case .thru: Lab(.thru)
        case .tot: Lab(.tot)
        case .hole: Labelled(.hole, n, 24, label: 20)
        default: Color.clear
        }
    }
    @ViewBuilder private func cell(_ col: ClubLayout.Table.Col, _ r: Leaderboard.Row, _ size: CGSize) -> some View {
        let f = min(38, size.height * 0.62)
        switch col {
        case .place: Fig(r.place, f)
        case .player: PartyBall(p: r.player, size: f)
        case .against: Against(diff: r.against, size: f * 0.84)
        case .thru: Fig(r.thru, f)
        case .tot: Fig(r.total, f)
        case .hole:
            let mark = min(size.height - 10, 60)
            ScoreCell(score: scores[r.player] ?? 0, par: hole.par, size: mark)
                .overlay(alignment: .leading) { if party.won(hole.key, r.player) { Ic(.tee, mark * 0.66).foregroundStyle(Club.earned).fixedSize().offset(x: st.s(mark) + 4).accessibilityIdentifier("crown") } }
        default: Color.clear
        }
    }
}
