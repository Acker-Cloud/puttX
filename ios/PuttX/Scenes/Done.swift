// After a hole (docs/design/glass/3-done, 3b-over, 3c-birdie): once the ball has dropped and had its moment, bought
// celebration and all, the scene gives way to the course's picture. The strokes stand left of the flag, made of the
// world, and its characters mind how you did; the bar has the challenges, the pay and the way on. A party gets a row
// of glass with a column each, over the course itself. Between players the pass screen waits for a tap. Boxes from
// ClubLayout.
import SwiftUI
import PuttXCore

/// where you are: the course, the hole and its par, in one quiet line at the top
struct HoleLine: View {
    let hole: Hole
    var body: some View {
        let n = Catalog.number(of: hole.key)
        HStack(spacing: 16) { CourseMark(c: Catalog.course(of: hole.key), size: Club.line); Fig(n, Club.line); ParMark(hole.par, Club.line) }
            .foregroundStyle(.white).frame(maxWidth: .infinity, alignment: .leading)
            .accessibilityElement(children: .ignore).accessibilityLabel("hole \(n), par \(hole.par)")
    }
}
/// the way on: the next hole's layout and number, or where a course ends
struct NextFace: View {
    enum Face { case hole(Hole), glyph(ClubGlyph) }
    let face: Face
    var body: some View {
        switch face {
        case .hole(let h): HoleMap(h, 77, .accent, snug: true); Fig(Catalog.number(of: h.key), 77); PlayMark()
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
            HoleLine(hole: play.hole).at(box.hole, st)
            Color.clear.at(CGRect(x: box.chip.maxX, y: box.stand.ground - box.stand.unit, width: box.stand.flag - box.chip.maxX, height: box.stand.unit), st).allowsHitTesting(false)
                .accessibilityElement(children: .ignore).tag("doneStrokes", "\(score) strokes")
            if diff != 0 {
                ParChip(diff: diff).at(box.chip, st).modifier(SlideIn(delay: 0.45)).accessibilityElement(children: .ignore)
                    .tag("doneDiff", (play.bird.map { Feat.name($0) + ", " } ?? "") + (diff > 0 ? "\(diff) over par" : "\(-diff) under par"))
            }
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

/// how the strokes stand against par, on a slanted chip: the world's colour under it, ink over it
private struct ParChip: View {
    @Environment(\.worldTint) private var tint
    let diff: Int
    var body: some View { Fig(ScoreText.relative(diff), 71.5).foregroundStyle(diff < 0 ? Club.onTint : .white).frame(maxWidth: .infinity, maxHeight: .infinity).background(Slant().fill(diff < 0 ? tint : Club.ink)) }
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
            HoleLine(hole: hole).at(box.hole, st)
            PartyBall(p: party.player, size: box.ball.width).shadow(color: .black.opacity(0.4), radius: st.s(30), y: st.s(20)).at(box.ball, st)
            Color.clear.glass(st).at(strip, st)
            ForEach(Array(party.order.enumerated()), id: \.element) { i, p in
                let r = CGRect(x: strip.minX + CGFloat(i) * w, y: strip.minY, width: w, height: strip.height)
                HStack(spacing: 8) {
                    PartyBall(p: p, size: 49.5).padding(st.s(5.5)).overlay { if i == party.turn { Circle().strokeBorder(Club.accent, lineWidth: st.s(4)) } }
                    if i < party.turn { ScoreCell(score: sc[p] ?? 0, par: hole.par, size: 56, numeral: 46) } else if i == party.turn { Ic(.putter).foregroundStyle(Club.accent) }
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

/// everyone is in: a column a player with their score and running total. One player alone with the best score
/// has the tee (they putt first on the next)
private struct PartyBoard: View {
    @Environment(AppModel.self) private var app
    @Environment(\.stage) private var st
    let party: Party, hole: Hole, scores: [Int: Int]
    var body: some View {
        let box = ClubLayout(st).done(party: true), columns = box.players(party.n), tall = box.board.height > 150
        let next: NextFace.Face = app.catalog.nextKey(hole.key).flatMap(app.catalog.hole).map { .hole($0) } ?? .glyph(.card)
        ZStack(alignment: .topLeading) {
            HoleLine(hole: hole).fixedSize().padding(.horizontal, 16).frame(height: st.s(box.hole.height)).glass(st, live: true).frame(maxWidth: .infinity, alignment: .leading).at(box.hole, st)
            Group {
                Color.clear.glass(st, radius: Club.rCard, live: true).at(box.board, st)
                ForEach(Array(party.order.enumerated()), id: \.element) { i, p in
                    let won = party.won(hole.key, p), r = columns[i]
                    HStack(spacing: 16) {
                        VStack(spacing: 8) { PartyBall(p: p, size: tall ? 56 : 48); Fig(party.total(p), 33, even: true).opacity(0.62) }
                        ScoreCell(score: scores[p] ?? 0, par: hole.par, size: tall ? 100 : 88, numeral: tall ? 84 : 74)
                        if won { Ic(.tee).foregroundStyle(Club.earned).accessibilityIdentifier("crown") }
                    }
                    .foregroundStyle(.white).at(r, st)
                    .accessibilityElement(children: .ignore).accessibilityLabel("player \(p + 1), \(scores[p] ?? 0), total \(party.total(p))" + (won ? ", best" : ""))
                    if i > 0 { Hair(length: r.height - 49.5).position(st.pt(r.minX, r.midY)) }
                }
                GlassBar(bar: box.bar, id: "partyNextBtn", label: "next hole", live: true, action: { app.partyNext(after: hole.key) }) {
                    BarButton(id: "partyMap", label: "map", action: { app.endParty(); app.go(.map(party.course)) }) { Ic(.map) }.at(box.bar.segs[1], st)
                    // how far round the course the party is, as on its map
                    Ticks(Catalog.number(of: hole.key), of: app.catalog.holes(course: party.course).count).padding(.horizontal, 24).at(box.bar.segs[0], st).accessibilityHidden(true)
                } end: { NextFace(face: next) }
            }
            .modifier(RiseIn(t: Club.sheet))
        }
        .accessibilityElement(children: .contain)
        .onAppear { SFX.star(2); Haptics.star() }
    }
}
