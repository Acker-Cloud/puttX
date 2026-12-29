// After a hole: the paper dock along the bottom, so the cup, the confetti and a bought celebration stay in
// view. One player gets the score, stars, goals and pay; a party gets a column each (src/shell.html
// #holeDone, #partyDone). Between players, the pass screen waits for a tap. Boxes from ClubLayout.
import SwiftUI
import PuttXCore

/// the dock: the hole's spine at the left, whatever `inside` puts on the paper, and the buttons at the right
private struct Dock<Inside: View>: View {
    @Environment(\.stage) private var st
    let hole: Hole, box: ClubLayout.Done
    /// the map and the way on carry the web's ids for their screen
    let mapId: String, nextId: String
    let next: DockNext.Face
    let onMap: () -> Void, onNext: () -> Void
    var onRetry: (() -> Void)?
    @ViewBuilder let inside: Inside
    var body: some View {
        ZStack(alignment: .topLeading) {
            LinearGradient(colors: [.clear, Club.scrim.opacity(0.84)], startPoint: .top, endPoint: .bottom)
                .frame(height: st.s(380)).frame(maxHeight: .infinity, alignment: .bottom).ignoresSafeArea().allowsHitTesting(false)
            ZStack(alignment: .topLeading) {
                Color.clear.paperSheet(st).at(box.card, st)
                HoleColumn(n: Catalog.number(of: hole.key), par: hole.par, size: box.spine.size, numeral: box.compact ? 54 : 62, radius: 0)
                    .clipShape(UnevenRoundedRectangle(topLeadingRadius: st.s(Club.rXl), bottomLeadingRadius: st.s(Club.rXl), style: .continuous)).at(box.spine, st)
                inside
                ClubButton(glyph: .map, id: mapId, label: "map", kind: .paper, action: onMap).at(onRetry == nil ? box.retry : box.map, st)
                if let onRetry { ClubButton(glyph: .retry, id: "doneRetry", label: "play this hole again", kind: .paper, action: onRetry).at(box.retry, st) }
                Button(action: onNext) { DockNext(face: next, tight: box.compact) }
                    .buttonStyle(ClubButtonStyle(kind: .green, size: box.next.size, radius: Club.rXl)).tag(nextId, "next hole").at(box.next, st)
            }
            .modifier(RiseIn(by: 40, t: Club.sheet))
        }
        .accessibilityElement(children: .contain)
    }
}
/// the way on: the next hole drawn over its number, or the scorecard after the last
struct DockNext: View {
    enum Face { case hole(Hole), glyph(ClubGlyph) }
    @Environment(\.stage) private var st
    let face: Face, tight: Bool
    var body: some View {
        switch face {
        case .hole(let h):
            VStack(spacing: st.s(4)) {
                HoleMap(h, tight ? 84 : 92, .dark)
                HStack(spacing: st.s(12)) { Text("\(Catalog.number(of: h.key))").font(Club.font(44, .bold, st)); Ic(.play, 30) }
            }
        case .glyph(let g): Ic(g, 72)
        }
    }
}
/// comes up into place as it fades in; at once under reduced motion
struct RiseIn: ViewModifier {
    @Environment(\.stage) private var st
    @Environment(\.accessibilityReduceMotion) private var still
    var by: CGFloat = 24
    var t = Club.card
    var delay = 0.0
    @State private var shown = false
    func body(content: Content) -> some View {
        content.opacity(shown || still ? 1 : 0).offset(y: shown || still ? 0 : st.s(by)).onAppear { withAnimation(Club.ease(t)?.delay(delay)) { shown = true } }
    }
}
/// a star or a tick stamped on: from .8 to full, no bounce
struct StampIn: ViewModifier {
    @Environment(\.accessibilityReduceMotion) private var still
    let on: Bool, delay: Double
    @State private var shown = false
    func body(content: Content) -> some View {
        let up = shown || still || !on
        content.opacity(up ? 1 : 0).scaleEffect(up ? 1 : 0.8).onAppear { withAnimation(Club.ease(Club.card)?.delay(delay)) { shown = true } }
    }
}

struct DoneCard: View {
    @Environment(AppModel.self) private var app
    @Environment(\.stage) private var st
    let play: HolePlay
    let rec: HoleRecord

    var body: some View {
        let box = ClubLayout(st).done, score = play.round.score ?? 0, stars = Scoring.stars(score, play.hole.par), diff = score - play.hole.par
        let c = Catalog.course(of: play.hole.key), big: CGFloat = box.compact ? 140 : 172
        let next: DockNext.Face = play.daily != nil ? .glyph(.map) : app.catalog.nextKey(play.hole.key).flatMap(app.catalog.hole).map { .hole($0) } ?? .glyph(.card)
        Dock(hole: play.hole, box: box, mapId: "doneMap", nextId: "doneNext", next: next, onMap: { app.go(.map(c)) },
             onNext: { app.go(play.daily != nil ? app.afterDaily(play.hole.key) : app.next(after: play.hole.key)) }, onRetry: { app.retry(play) }) {
            HStack(spacing: st.s(box.compact ? 14 : 24)) {
                MarkView(score: score, par: play.hole.par, size: big, numeral: (big * 0.65).rounded(), weight: 5).tag("doneStrokes", "\(score) strokes")
                Text(ScoreText.relative(diff)).font(Club.font(box.compact ? 48 : 60, .bold, st)).foregroundStyle(diff < 0 ? Club.claret500 : Club.ink700).lineLimit(1).minimumScaleFactor(0.6)
                    .tag("doneDiff", diff == 0 ? "even" : diff > 0 ? "\(diff) over par" : "\(-diff) under par")
            }
            .padding(.horizontal, st.s(8)).at(box.score, st)
            HStack { Hair(color: Club.ruleStrong); Spacer(); Hair(color: Club.ruleStrong) }.at(box.goals.insetBy(dx: 0, dy: 34), st)
            VStack(spacing: st.s(box.compact ? 16 : 24)) {
                HStack(spacing: st.s(12)) {
                    ForEach(0..<3) { k in Star(box.compact ? 56 : 64, k < stars).modifier(StampIn(on: k < stars, delay: 0.25 + Double(k) * 0.15)) }
                }
                .foregroundStyle(Club.ink900)
                .accessibilityElement(children: .ignore).accessibilityLabel("\(stars) stars")
                .onAppear { for k in 0..<stars { DispatchQueue.main.asyncAfter(deadline: .now() + 0.25 + Double(k) * 0.15) { SFX.star(k); if k == stars - 1 { Haptics.star() } } } }
                if let g = play.goals { GoalsRow(all: g.all, fresh: g.fresh) }
            }
            .at(box.goals, st)
            // the feat this finish earned, on the top edge over the score
            if let b = play.bird {
                Award(height: 44) { Feat(kind: b, size: 28, gap: Club.green800); Text(ScoreText.relative(diff)).font(Club.font(26, .bold, st)) }
                    .modifier(RiseIn(delay: 0.45)).position(st.pt(box.score.midX, box.card.minY))
                    .accessibilityElement(children: .ignore).tag("doneBadge", Feat.name(b))
                    .onAppear { DispatchQueue.main.asyncAfter(deadline: .now() + 0.38) { if b == "birdie" { SFX.star(2) } else { SFX.fanfare() } } }
            }
            HStack(spacing: st.s(12)) {
                if play.tokenWon { Award { Money(.token, 32); Text("+1") }.accessibilityElement(children: .ignore).tag("doneTok", "a mulligan won") }
                if play.coinsWon > 0 {
                    Award { Money(.coin, 32); Text("+\(play.coinsWon)") }.accessibilityElement(children: .ignore).tag("doneCoins", "\(play.coinsWon) coins won")
                        .onAppear { DispatchQueue.main.asyncAfter(deadline: .now() + 0.6) { SFX.coin() } }
                }
            }
            .modifier(RiseIn(delay: 0.6))
            .frame(width: st.s(box.card.width - 32), alignment: .trailing).position(st.pt(box.card.midX - 16, box.card.minY))
        }
    }
}

/// a pill on the dock's top edge: what the hole paid
private struct Award<Content: View>: View {
    @Environment(\.stage) private var st
    var height: CGFloat = 52
    @ViewBuilder let content: Content
    var body: some View {
        HStack(spacing: st.s(8)) { content }.font(Club.font(28, .bold, st)).foregroundStyle(Club.brass200)
            .padding(.leading, st.s(12)).padding(.trailing, st.s(20)).frame(height: st.s(height))
            .background(Capsule().fill(Club.green800).e2(st)).overlay(Capsule().strokeBorder(Club.brass400, lineWidth: st.s(1.5))).fixedSize()
    }
}

/// a feat without its number: one ring under par, two, three, and a brass disc for an ace
struct Feat: View {
    @Environment(\.stage) private var st
    let kind: String, size: CGFloat
    /// what shows between the rings
    var gap: Color = Club.paperCell
    static func name(_ k: String) -> String { ["birdie": "birdie", "eagle": "eagle", "alb": "albatross"][k] ?? "hole in one" }
    var body: some View {
        let d = st.s(size), rings = ["birdie": 1, "eagle": 2, "alb": 3][kind] ?? 0
        ZStack {
            if rings == 0 { Circle().fill(Club.brassFace); Circle().strokeBorder(Club.brass600, lineWidth: d * 0.05) }
            ForEach(0..<rings, id: \.self) { Circle().strokeBorder(.foreground, lineWidth: d * 0.07).padding(d * 0.16 * CGFloat($0)) }
        }
        .frame(width: d, height: d).accessibilityLabel(Feat.name(kind))
    }
}

/// the hole's three goals: under par, no walls, the lost ball. Met ones stand on green with a brass tick;
/// ones met for the first time have it stamped on
struct GoalsRow: View {
    @Environment(\.stage) private var st
    let all: Int, fresh: Int
    var body: some View {
        HStack(spacing: st.s(16)) {
            ForEach(0..<3, id: \.self) { i in
                let on = all & (1 << i) != 0
                Ic([.under, .nowall, .ballg][i]).foregroundStyle(on ? Club.brass200 : Club.ink500)
                    .frame(width: st.s(64), height: st.s(64))
                    .background { if on { Circle().fill(Club.greenFace) } }
                    .overlay(Circle().strokeBorder(on ? Club.brass400 : Club.ruleStrong, lineWidth: st.s(2)))
                    .overlay(alignment: .bottomTrailing) { if on { Tick(size: 26).offset(x: st.s(7), y: st.s(5)).modifier(StampIn(on: fresh & (1 << i) != 0, delay: 0.7)) } }
                    .accessibilityElement(children: .ignore).accessibilityLabel(["under par", "no walls", "lost ball"][i] + (on ? ", done" : ""))
            }
        }
        .accessibilityElement(children: .contain).accessibilityIdentifier("doneObj")
    }
}
/// a brass disc with a tick
struct Tick: View {
    @Environment(\.stage) private var st
    let size: CGFloat
    var body: some View {
        Ic(.check, size * 0.64).foregroundStyle(Club.green900).frame(width: st.s(size), height: st.s(size))
            .background(Circle().fill(Club.brassFace).shadow(color: Club.ink900.opacity(0.2), radius: st.s(2), y: st.s(2))).overlay(Circle().strokeBorder(Color(hex: "#A47F3C"), lineWidth: max(0.5, st.s(1))))
    }
}

/// the hole's overlay in a party: the pass to the next player, or the board
struct PartyOverlay: View {
    @Environment(AppModel.self) private var app
    let hole: Hole
    var body: some View {
        if let party = app.party {
            if party.passing != nil { PartyPass(party: party, hole: hole) }
            else if party.board == hole.key, let sc = party.scores[hole.key] { PartyBoard(party: party, hole: hole, scores: sc) }
        }
    }
}

/// the device changes hands, so this waits for a tap anywhere: who has putted (and their score), who is up
/// (their ball, large), who waits
private struct PartyPass: View {
    @Environment(AppModel.self) private var app
    @Environment(\.stage) private var st
    @Environment(\.accessibilityReduceTransparency) private var solid
    @Environment(\.accessibilityReduceMotion) private var still
    let party: Party, hole: Hole
    /// a stray tap in the first moment does not skip it
    @State private var since = Date.now
    @State private var wide = false
    var body: some View {
        let box = ClubLayout(st).pass, sc = party.scores[hole.key] ?? [:], strip = box.strip(party.n), mid = st.pt(box.outerRing.midX, box.outerRing.midY)
        ZStack(alignment: .topLeading) {
            Group { if solid { Club.green950 } else { ZStack { Rectangle().fill(.ultraThinMaterial).environment(\.colorScheme, .dark); Club.scrim } } }.ignoresSafeArea()
            HoleColumn(n: Catalog.number(of: hole.key), par: hole.par, size: box.hole.size, numeral: (box.hole.height * 0.44).rounded()).at(box.hole, st)
            Circle().strokeBorder(Club.brass300.opacity(0.38), lineWidth: st.s(2)).frame(width: st.s(box.outerRing.width), height: st.s(box.outerRing.width)).scaleEffect(wide ? 1.03 : 1).position(mid)
            Circle().strokeBorder(Club.brass300, lineWidth: st.s(3)).frame(width: st.s(box.ring), height: st.s(box.ring)).position(mid)
            PartyBall(p: party.player, size: st.s(box.ball)).position(mid)
            HStack(spacing: 0) {
                ForEach(Array(party.order.enumerated()), id: \.element) { i, p in
                    VStack(spacing: st.s(8)) {
                        PartyBall(p: p, size: st.s(38)).background { if i == party.turn { Circle().fill(Club.brass300).padding(-st.s(6)); Circle().fill(Color(hex: "#0B110E")).padding(-st.s(3)) } }
                        Group {
                            if i < party.turn { MarkView(score: sc[p] ?? 0, par: hole.par, size: 36, dark: true) }
                            else if i == party.turn { Ic(.putter, 30).foregroundStyle(Club.brass300) }
                            else { Circle().fill(Club.ivory50).frame(width: st.s(8), height: st.s(8)) }
                        }
                        .frame(height: st.s(36))
                    }
                    .frame(width: st.s(112)).opacity(i > party.turn ? 0.5 : 1)
                    .overlay(alignment: .leading) { if i > 0 { Hair(length: 92) } }
                }
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity).smokePlate(st, radius: Club.rXl).at(strip, st)
        }
        .contentShape(Rectangle())
        .onTapGesture { if Date.now.timeIntervalSince(since) > 0.35 { SFX.tap(); Haptics.tap(); app.partyGo() } }
        .onAppear { since = .now; SFX.tap(); if !still { withAnimation(.easeInOut(duration: 1.2).repeatForever()) { wide = true } } }
        .accessibilityElement(children: .ignore).accessibilityAddTraits(.isButton).tag("partyPass", "player \(party.player + 1) is up")
        .accessibilityAction { app.partyGo() }
    }
}

/// everyone is in: a column a player with their score and running total. One player alone with the best
/// score gets the wash and the tee (they putt first on the next)
private struct PartyBoard: View {
    @Environment(AppModel.self) private var app
    @Environment(\.stage) private var st
    let party: Party, hole: Hole, scores: [Int: Int]
    var body: some View {
        let box = ClubLayout(st).done, columns = box.players(party.n)
        let next: DockNext.Face = app.catalog.nextKey(hole.key).flatMap(app.catalog.hole).map { .hole($0) } ?? .glyph(.card)
        Dock(hole: hole, box: box, mapId: "partyMap", nextId: "partyNextBtn", next: next, onMap: { app.endParty(); app.go(.map(party.course)) }, onNext: { app.partyNext(after: hole.key) }) {
            ForEach(Array(party.order.enumerated()), id: \.element) { i, p in
                let won = party.won(hole.key, p), shape = RoundedRectangle(cornerRadius: st.s(Club.rMd), style: .continuous)
                VStack(spacing: 0) {
                    PartyBall(p: p, size: st.s(box.compact ? 48 : 56))
                    Spacer(minLength: 0)
                    MarkView(score: scores[p] ?? 0, par: hole.par, size: box.compact ? 62 : 72)
                    Spacer(minLength: 0)
                    Text("\(party.total(p))").font(Club.font(32, .semibold, st)).foregroundStyle(Club.ink500)
                }
                .padding(.vertical, st.s(12)).frame(maxWidth: .infinity, maxHeight: .infinity)
                .background { if won { shape.fill(Club.best); shape.strokeBorder(Club.brass500, lineWidth: st.s(2)) } }
                .overlay(alignment: .topTrailing) { if won { Ic(.tee, 28).foregroundStyle(Club.brass600).padding(st.s(10)).accessibilityIdentifier("crown") } }
                .overlay(alignment: .leading) { if i > 0 { Hair(color: Club.rule).padding(.vertical, st.s(20)).offset(x: -st.s(2)) } }
                .at(columns[i].insetBy(dx: 2, dy: box.compact ? 14 : 24), st)
                .accessibilityElement(children: .ignore).accessibilityLabel("player \(p + 1), \(scores[p] ?? 0), total \(party.total(p))" + (won ? ", best" : ""))
            }
        }
        .onAppear { SFX.star(2); Haptics.star() }
    }
}
