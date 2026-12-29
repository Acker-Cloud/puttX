// After a hole (docs/design/glass/3-done.jpg): the strokes stand large over the live course, with nothing behind
// them but a shade, so the cup, the confetti and a bought celebration stay in view; the bar has the challenges, the
// pay and the way on. A party gets a row of glass with a column each. Between players the pass screen waits for a
// tap. Boxes from ClubLayout.
import SwiftUI
import PuttXCore

/// where you are: the course, the hole and its par, in one quiet line at the top
struct HoleLine: View {
    @Environment(\.stage) private var st
    let hole: Hole
    var body: some View {
        let n = Catalog.number(of: hole.key)
        HStack(spacing: st.s(24)) { CourseMark(c: Catalog.course(of: hole.key), size: 44); Fig(n, 44); ParMark(hole.par, 44) }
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
        case .hole(let h): HoleMap(h, 80, .accent); Fig(Catalog.number(of: h.key), 77); PlayMark(41)
        case .glyph(let g): Ic(g, 56); PlayMark(41)
        }
    }
}

struct DoneCard: View {
    @Environment(AppModel.self) private var app
    @Environment(\.stage) private var st
    let play: HolePlay
    let rec: HoleRecord

    var body: some View {
        let score = play.round.score ?? 0, stars = Scoring.stars(score, play.hole.par), diff = score - play.hole.par, coins = play.coinsWon > 0, pays = (coins ? 1 : 0) + (play.tokenWon ? 1 : 0)
        let box = ClubLayout(st).done(pay: pays), c = Catalog.course(of: play.hole.key), segs = box.bar.segs, map = segs[segs.count - 2], again = segs[segs.count - 1]
        let next: NextFace.Face = play.daily != nil ? .glyph(.map) : app.catalog.nextKey(play.hole.key).flatMap(app.catalog.hole).map { .hole($0) } ?? .glyph(.card)
        ZStack(alignment: .topLeading) {
            let ink = Color(hex: "#090A0C")
            LinearGradient(stops: [.init(color: ink.opacity(0.62), location: 0), .init(color: ink.opacity(0.12), location: 0.56), .init(color: ink.opacity(0), location: 1)], startPoint: .leading, endPoint: .trailing).ignoresSafeArea().allowsHitTesting(false)
            // and more in the corner: the hole's line is small, and may stand on snow
            RadialGradient(stops: [.init(color: ink.opacity(0.5), location: 0), .init(color: ink.opacity(0.42), location: 0.5), .init(color: ink.opacity(0), location: 1)], center: .topLeading, startRadius: 0, endRadius: st.s(620)).ignoresSafeArea().allowsHitTesting(false)
            Group {
                HoleLine(hole: play.hole).at(box.hole, st)
                HStack(alignment: .bottom, spacing: st.s(30)) {
                    Fig(score, box.size).foregroundStyle(.white).tag("doneStrokes", "\(score) strokes")
                    VStack(alignment: .leading, spacing: st.s(28)) {
                        Against(diff: diff, size: 94).foregroundStyle(.white).modifier(StampIn(on: true, delay: 0.2))
                            .tag("doneDiff", (play.bird.map { Feat.name($0) + ", " } ?? "") + (diff > 0 ? "\(diff) over par" : "\(-diff) under par"))
                        HStack(spacing: st.s(10)) { ForEach(0..<3) { k in Star(69, k < stars ? .white : .white.opacity(0.28)).modifier(StampIn(on: k < stars, delay: 0.25 + Double(k) * 0.15)) } }
                            .accessibilityElement(children: .ignore).accessibilityLabel("\(stars) stars")
                    }
                    .padding(.bottom, st.s(4))
                }
                .frame(maxWidth: .infinity, alignment: .leading).at(box.num, st)
                GlassBar(bar: box.bar, id: "doneNext", label: "next hole", live: true, action: { app.go(play.daily != nil ? app.afterDaily(play.hole.key) : app.next(after: play.hole.key)) }) {
                    GoalsRow(all: play.goals?.all ?? 0, fresh: play.goals?.fresh ?? 0).at(segs[0], st)
                    if pays > 0 {
                        Snug {
                            HStack(spacing: st.s(26)) {
                                if coins { Amount(won: .coin, play.coinsWon).accessibilityElement(children: .ignore).tag("doneCoins", "\(play.coinsWon) coins won") }
                                if play.tokenWon { Amount(won: .token, 1).accessibilityElement(children: .ignore).tag("doneTok", "a mulligan won") }
                            }
                        }
                        .foregroundStyle(.white).padding(.horizontal, st.s(10)).at(segs[1], st)
                    }
                    BarButton(id: "doneMap", label: "map", action: { app.go(.map(c)) }) { Ic(.map, 40) }.at(map, st)
                    BarButton(id: "doneRetry", label: "play this hole again", action: { app.retry(play) }) { Ic(.retry, 40) }.at(again, st)
                } end: { NextFace(face: next) }
            }
            .modifier(RiseIn(t: Club.sheet))
        }
        .accessibilityElement(children: .contain)
        .onAppear { sounds(stars, coins: coins) }
    }
    private func sounds(_ stars: Int, coins: Bool) {
        func at(_ t: Double, _ f: @escaping () -> Void) { DispatchQueue.main.asyncAfter(deadline: .now() + t, execute: f) }
        for k in 0..<stars { at(0.25 + Double(k) * 0.15) { SFX.star(k); if k == stars - 1 { Haptics.star() } } }
        if let b = play.bird { at(0.38) { if b == "birdie" { SFX.star(2) } else { SFX.fanfare() } } }
        if coins { at(0.6) { SFX.coin() } }
    }
}

/// the hole's three challenges: under par, no walls, the gold ball. Coloured once met, stamped on the first time
private struct GoalsRow: View {
    @Environment(\.stage) private var st
    let all: Int, fresh: Int
    var body: some View {
        Snug {
            HStack(spacing: st.s(30)) {
                ForEach(0..<3, id: \.self) { i in
                    let on = all & (1 << i) != 0
                    Ic([.under, .nowall, .ballg][i], 44).foregroundStyle(on ? Club.earned : Club.faint).modifier(StampIn(on: on && fresh & (1 << i) != 0, delay: 0.7))
                        .accessibilityElement(children: .ignore).accessibilityLabel(["under par", "no walls", "lost ball"][i] + (on ? ", done" : ""))
                }
            }
        }
        .padding(.horizontal, st.s(12)).accessibilityElement(children: .contain).accessibilityIdentifier("doneObj")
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
                HStack(spacing: st.s(16)) {
                    PartyBall(p: p, size: 48).padding(st.s(6)).overlay { if i == party.turn { Circle().strokeBorder(Club.accent, lineWidth: st.s(4)) } }
                    if i < party.turn { ScoreCell(score: sc[p] ?? 0, par: hole.par, size: 56, numeral: 46) } else if i == party.turn { Ic(.putter, 38).foregroundStyle(Club.accent) }
                }
                .foregroundStyle(.white).opacity(i > party.turn ? 0.5 : 1).at(r, st)
                if i > 0 { Hair(length: strip.height - 50).position(st.pt(r.minX, r.midY)) }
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
        let box = ClubLayout(st).done(pay: 0, party: true), columns = box.players(party.n), tall = box.board.height > 150
        let next: NextFace.Face = app.catalog.nextKey(hole.key).flatMap(app.catalog.hole).map { .hole($0) } ?? .glyph(.card)
        ZStack(alignment: .topLeading) {
            HoleLine(hole: hole).padding(.horizontal, st.s(24)).frame(height: st.s(box.hole.height)).glass(st, live: true).fixedSize(horizontal: true, vertical: false).frame(maxWidth: .infinity, alignment: .leading).at(box.hole.offsetBy(dx: -6, dy: 0), st)
            Group {
                Color.clear.glass(st, radius: Club.rCard, live: true).at(box.board, st)
                ForEach(Array(party.order.enumerated()), id: \.element) { i, p in
                    let won = party.won(hole.key, p), r = columns[i]
                    HStack(spacing: st.s(18)) {
                        VStack(spacing: st.s(tall ? 14 : 10)) { PartyBall(p: p, size: tall ? 56 : 48); Fig(party.total(p), 33, even: true).opacity(0.62) }
                        ScoreCell(score: scores[p] ?? 0, par: hole.par, size: tall ? 100 : 88, numeral: tall ? 84 : 74)
                        if won { Ic(.tee, 38).foregroundStyle(Club.earned).accessibilityIdentifier("crown") }
                    }
                    .foregroundStyle(.white).at(r, st)
                    .accessibilityElement(children: .ignore).accessibilityLabel("player \(p + 1), \(scores[p] ?? 0), total \(party.total(p))" + (won ? ", best" : ""))
                    if i > 0 { Hair(length: r.height - 50).position(st.pt(r.minX, r.midY)) }
                }
                GlassBar(bar: box.bar, id: "partyNextBtn", label: "next hole", live: true, action: { app.partyNext(after: hole.key) }) {
                    BarButton(id: "partyMap", label: "map", action: { app.endParty(); app.go(.map(party.course)) }) { Ic(.map, 40) }.at(box.bar.segs[0], st)
                } end: { NextFace(face: next) }
            }
            .modifier(RiseIn(t: Club.sheet))
        }
        .accessibilityElement(children: .contain)
        .onAppear { SFX.star(2); Haptics.star() }
    }
}
