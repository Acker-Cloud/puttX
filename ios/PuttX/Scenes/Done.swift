// After a hole (docs/design/glass/3-done, 3b-over, 3c-birdie): once the ball has dropped and had its moment, bought
// celebration and all, the camera goes round to the flag (Render/HoleDirector.swift). The strokes fall beside it, made of
// the world, its characters mind how you did, and the putt that went in is played again behind them; the bar has the
// challenges, the pay and the way on, from the first moment. A party gets its leaderboard, over the course itself.
// Between players the pass screen waits for a tap. Boxes from ClubLayout.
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
    @Environment(\.accessibilityReduceMotion) private var still
    let play: HolePlay
    let rec: HoleRecord
    /// what has happened so far, in the order of Finish.Beats
    private enum Beat: Int, Comparable { case open, chip, star1, star2, star3, coins, all; static func < (a: Beat, b: Beat) -> Bool { a.rawValue < b.rawValue } }
    @State private var beat = Beat.open
    /// the flat cast's own touches, where the course is not on the stage
    @State private var pokes = 0

    var body: some View {
        let score = play.strokes, stars = Scoring.stars(score, play.hole.par), diff = score - play.hole.par, coins = play.coinsWon > 0, paid = coins || play.tokenWon, f = play.finish
        let c = Catalog.course(of: play.hole.key), box = ClubLayout(st).done(paid: paid, trio: diff < 0 || app.staged), segs = box.bar.segs, map = segs[segs.count - 2], again = segs[segs.count - 1]
        let next: NextFace.Face = play.daily != nil ? .glyph(.map) : app.catalog.nextKey(play.hole.key).flatMap(app.catalog.hole).map { .hole($0) } ?? .glyph(.card)
        ZStack(alignment: .topLeading) {
            if app.staged { FinishLight(finish: f, on: beat >= .chip) } else {
                HeroPicture(course: c, settle: false)
                CastStage(actors: cast(score, diff, c, box), poke: ("buddy", pokes), confetti: diff < 0 ? (st.s(box.stand.flag), st.s(box.stand.ground) + 16, st.s(box.stand.unit)) : nil, running: !app.optionsOpen)
            }
            // a tap anywhere: all of it at once; after that, on someone, they hop
            Color.clear.contentShape(Rectangle()).ignoresSafeArea().onTapGesture(coordinateSpace: .global) { p in
                if beat < .all { play.hurryUp() } else if app.staged ? Theatre.shared.poke(at: p) : { pokes += 1; return true }() { SFX.boing(2); Haptics.tap() }
            }
            .accessibilityHidden(true)
            HoleLine(hole: play.hole).overPicture(st).frame(maxWidth: .infinity, alignment: .leading).at(box.hole, st)
            Color.clear.at(CGRect(x: box.chip.maxX, y: box.stand.ground - box.stand.unit, width: box.stand.flag - box.chip.maxX, height: box.stand.unit), st).allowsHitTesting(false)
                .accessibilityElement(children: .ignore).tag("doneStrokes", "\(score) strokes")
            // as on a leaderboard: red under par, E at it, a plus over it; a hole in one on gold
            Fig(ScoreText.relative(diff), 71.5).foregroundStyle(f == .ace ? Club.onEarned : .white).frame(maxWidth: .infinity, maxHeight: .infinity)
                .background { if f == .ace { Slant().fill(Club.earned) } else { AgainstFace(diff: diff) } }.at(box.chip, st)
                .modifier(Slam(on: beat >= .chip, from: .leading, hard: f == .ace || f == .eagle || f == .double)).accessibilityElement(children: .ignore)
                .tag("doneDiff", (play.bird.map { Feat.name($0) + ", " } ?? "") + ScoreText.spoken(diff))
            ZStack(alignment: .topLeading) {
                ForEach(0..<3) { k in
                    let won = k < stars
                    ZStack {
                        Star(k == 1 ? 88 : 71.5, Club.unearned)
                        if won { Star(k == 1 ? 88 : 71.5, Club.earned).modifier(PunchIn(on: beat.rawValue > k + 1)) }
                    }
                    .shadow(color: .black.opacity(0.18), radius: st.s(6), y: st.s(2)).at(box.stars[k], st)
                }
            }
            .allowsHitTesting(false).accessibilityElement(children: .ignore).accessibilityLabel("\(stars) stars")
            GlassBar(bar: box.bar, id: "doneNext", label: "next hole", live: true, action: { app.go(play.daily != nil ? app.afterDaily(play.hole.key) : app.next(after: play.hole.key)) }) {
                GoalsRow(all: play.goals?.all ?? 0, fresh: play.goals?.fresh ?? 0, on: beat >= .coins).at(segs[0], st)
                if paid {
                    Snug {
                        HStack(spacing: 16) {
                            if coins { Earned(kind: .coin, n: play.coinsWon, on: beat >= .coins, seconds: play.rush ? 0 : f.beats.count).accessibilityElement(children: .ignore).tag("doneCoins", "\(play.coinsWon) coins won") }
                            if play.tokenWon { Amount(won: .token, 1).opacity(beat >= .coins ? 1 : 0).accessibilityElement(children: .ignore).tag("doneTok", "a mulligan won") }
                        }
                    }
                    .foregroundStyle(.white).at(segs[1], st)
                }
                BarButton(id: "doneMap", label: "map", action: { app.go(.map(c)) }) { Titled(.map) { Ic(.map, 34) } }.at(map, st)
                BarButton(id: "doneRetry", label: "play this hole again", action: { app.retry(play) }) { Titled(.retry) { Ic(.retry, 34) } }.at(again, st)
            } end: { NextFace(face: next) }
            // there from the first moment: whoever only wants the next hole never waits
            .modifier(RiseIn(by: 60, t: Club.sheet))
        }
        .modifier(FadeIn(seconds: 0.25))
        .accessibilityElement(children: .contain)
        .task { await tell(f, stars: stars, coins: coins) }
        .onChange(of: play.rush) { if play.rush { withAnimation(still ? nil : .easeOut(duration: 0.2)) { beat = .all } } }
    }
    /// one thing after another, in time with the course behind (HoleDirector)
    private func tell(_ f: Finish, stars: Int, coins: Bool) async {
        let b = f.beats, start = Date.now.addingTimeInterval(-play.resultAge)
        if still || play.rush { beat = .all; if stars > 0 { SFX.star(stars - 1); Haptics.star() }; return }
        func wait(_ t: Double) async -> Bool { try? await Task.sleep(for: .seconds(max(0, t - Date.now.timeIntervalSince(start)))); return !Task.isCancelled && !play.rush }
        guard await wait(b.chip) else { return }
        beat = .chip; Haptics.knock(f == .par ? 0.6 : 1.4)
        // (a hole in one had its fanfare as it dropped)
        switch f { case .eagle: SFX.fanfare(); case .ace, .birdie: SFX.star(2); case .double: SFX.sigh(); default: SFX.tick() }
        for k in 0..<max(0, stars) {
            guard await wait(b.star + Double(k) * b.step) else { return }
            beat = [.star1, .star2, .star3][min(k, 2)]; SFX.star(k); if k == stars - 1 { Haptics.star() } else { Haptics.knock(0.8) }
        }
        guard await wait(b.coins) else { return }
        beat = .coins; if coins { SFX.coin() }
        guard await wait(b.coins + b.count) else { return }
        if coins, b.count > 0.45 { SFX.coin(); Haptics.tap() }
        beat = .all
    }
    /// where the course is not on the stage: the strokes and the character as pictures. Under par two more join it and all of
    /// them leap, at par it waves, over par it sags
    private func cast(_ score: Int, _ diff: Int, _ c: Int, _ box: ClubLayout.Done) -> [CastActor] {
        let w = CastInfo.cast(of: c, app.catalog), at = box.stand, foot = st.s(at.ground), u = at.unit
        let number = CastActor(id: "strokes", world: w, kind: .number(score), x: st.s(box.strokes(CastStore.shared.info?.number(w, score)?.wide ?? 1)), ground: foot, unit: st.s(u), act: .rise(delay: 0.1))
        func buddy(_ id: String, _ x: CGFloat, _ size: CGFloat, _ down: CGFloat, _ act: CastAct) -> CastActor { CastActor(id: id, world: w, kind: .buddy, x: st.s(x), ground: foot + st.s(u * down), unit: st.s(u * size), act: act) }
        guard diff < 0 else { return [number, buddy("buddy", at.buddy, ClubStand.small, 0, diff > 0 ? .slump(delay: 0.35) : .leap(delay: 0.35, seed: 0.217))] }
        // the two behind are smaller and stand a little further off
        return [number, buddy("left", box.lead - box.flank, 0.58, -0.048, .cheer(delay: 0.5, height: 24, beat: 0.6)), buddy("right", box.lead + box.flank, 0.58, -0.048, .cheer(delay: 0.62, height: 24, beat: 0.62)),
                buddy("buddy", box.lead, 0.88, 0.01, .cheer(delay: 0.35, height: 40, beat: 0.68))]
    }
}

/// the light a result is seen in: gold from the flag for a hole in one, a little of it for an eagle, a cold shade over a
/// hole that went badly. Always enough shade at the head for what is written there
private struct FinishLight: View {
    @Environment(\.accessibilityReduceMotion) private var still
    let finish: Finish, on: Bool
    var body: some View {
        ZStack {
            PictureShade(dark: 0.34)
            switch finish {
            case .ace, .eagle:
                EllipticalGradient(stops: [.init(color: Club.earned.opacity(finish == .ace ? 0.5 : 0.26), location: 0), .init(color: Club.earned.opacity(finish == .ace ? 0.16 : 0.07), location: 0.5), .init(color: .clear, location: 1)], center: UnitPoint(x: 0.5, y: 0.62), startRadiusFraction: 0, endRadiusFraction: 0.75)
                    .blendMode(.plusLighter).opacity(on ? 1 : 0)
            case .bogey, .double:
                LinearGradient(colors: [Color(hex: "#0A1526").opacity(finish == .double ? 0.66 : 0.3), Color(hex: "#0A1526").opacity(finish == .double ? 0.34 : 0.12)], startPoint: .top, endPoint: .bottom).opacity(on ? 1 : 0)
            default: Color.clear
            }
        }
        .animation(still ? nil : .easeOut(duration: 0.7), value: on)
        .ignoresSafeArea().allowsHitTesting(false).accessibilityHidden(true)
    }
}
/// a number that counts up from nothing to what was won
private struct Earned: View {
    @Environment(\.accessibilityReduceMotion) private var still
    let kind: Money.Kind, n: Int, on: Bool, seconds: Double
    @State private var since: Date?
    var body: some View {
        // as wide as the whole of it from the start, so the row stands still
        HStack(spacing: 8) {
            Money(kind)
            Fig("+\(ScoreText.number(n))", Club.fig, even: true).opacity(0).overlay(alignment: .leading) {
                if on {
                    TimelineView(.animation(paused: over(.now))) { t in
                        let u = still || seconds <= 0 ? 1 : min(1, max(0, t.date.timeIntervalSince(since ?? t.date) / seconds))
                        Fig("+\(ScoreText.number(Int((Double(n) * (1 - pow(1 - u, 2))).rounded())))", Club.fig, even: true).fixedSize()
                    }
                }
            }
        }
        .opacity(on ? 1 : 0.35).onChange(of: on, initial: true) { if on { since = .now } }
    }
    private func over(_ d: Date) -> Bool { since.map { d.timeIntervalSince($0) > seconds + 0.2 } ?? false }
}
/// in from an edge, fast, and stops dead
private struct Slam: ViewModifier {
    @Environment(\.accessibilityReduceMotion) private var still
    let on: Bool, from: Edge, hard: Bool
    func body(content: Content) -> some View {
        content.scaleEffect(on || still ? 1 : hard ? 1.9 : 1.25).opacity(on ? 1 : 0).offset(x: on || still ? 0 : hard ? 0 : -60)
            .animation(still ? nil : hard ? .spring(duration: 0.32, bounce: 0.34) : .timingCurve(0.215, 0.61, 0.355, 1, duration: 0.28), value: on)
    }
}
/// a star earned punches in from close by
private struct PunchIn: ViewModifier {
    @Environment(\.accessibilityReduceMotion) private var still
    let on: Bool
    func body(content: Content) -> some View {
        content.scaleEffect(on || still ? 1 : 2.1).rotationEffect(.degrees(on || still ? 0 : -30)).opacity(on ? 1 : 0).animation(still ? nil : .spring(duration: 0.34, bounce: 0.38), value: on)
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
    /// the new ones are stamped
    var on = true
    var body: some View {
        Snug {
            HStack(spacing: 16) {
                ForEach(0..<3, id: \.self) { i in
                    let got = all & (1 << i) != 0, new = fresh & (1 << i) != 0
                    Ic([.under, .nowall, .ballg][i]).frame(width: st.s(Club.icon)).foregroundStyle(got && (on || !new) ? Club.earned : Club.faint).scaleEffect(new && !on ? 0.86 : 1).animation(.spring(duration: 0.3, bounce: 0.4), value: on)
                        .accessibilityElement(children: .ignore).accessibilityLabel(["under par", "no walls", "lost ball"][i] + (got ? ", done" : ""))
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
                    BarButton(id: "partyMap", label: "map", action: { app.endParty(); app.go(.map(party.course)) }) { Titled(.map) { Ic(.map, 34) } }.at(box.bar.segs[1], st)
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
