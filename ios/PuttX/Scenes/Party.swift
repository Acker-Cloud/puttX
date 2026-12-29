// Pass and play (src/game.js party): two to four players share one device on a course. Each takes
// the hole in turn with their own coloured ball; the lowest score on a hole putts first on the next
// (ties keep the order); each hole ends on a scoreboard with a crown for its best and running totals.
// How many play is chosen in the options and kept in the save (PlayerProgress.players).
// Nothing is saved: no stars, coins or tokens, like practice.
import SwiftUI
import PuttXCore

struct Party: Equatable {
    static let balls = ["#fffdf7", "#ffd66e", "#ef7d6d", "#6fc0df"]
    let n: Int, course: Int
    var order: [Int]
    var turn = 0
    var scores: [String: [Int: Int]] = [:]
    /// between players: whose ball comes up next
    var passing: Int?
    /// everyone is in: this hole's scoreboard
    var board: String?
    init(n: Int, course: Int) { self.n = n; self.course = course; order = Array(0..<n) }
    var player: Int { order[turn] }
    func total(_ p: Int) -> Int { scores.values.reduce(0) { $0 + ($1[p] ?? 0) } }
    /// where a player stands: tied players share a rank and the next one is skipped
    func rank(_ p: Int) -> Int { 1 + (0..<n).filter { total($0) < total(p) }.count }
    /// a winner alone; nil when first place is shared
    var winner: Int? { let first = (0..<n).filter { rank($0) == 1 }; return first.count == 1 ? first[0] : nil }
    /// alone with a hole's best score: a tie is nobody's
    func won(_ key: String, _ p: Int) -> Bool {
        guard let sc = scores[key], let mine = sc[p] else { return false }
        return sc.allSatisfy { $0.key == p || $0.value > mine }
    }

    /// a player finished the hole: the next one, or the hole's board (and the honour for the next)
    mutating func finish(_ key: String, score: Int) {
        scores[key, default: [:]][player] = score
        if turn + 1 < n { turn += 1; passing = player; return }
        let sc = scores[key] ?? [:], was = order
        order = order.sorted { (sc[$0] ?? 0, was.firstIndex(of: $0)!) < (sc[$1] ?? 0, was.firstIndex(of: $1)!) }
        turn = 0
        board = key
    }
}

/// a player's numbered ball
struct PartyBall: View {
    let p: Int
    var size: CGFloat
    var body: some View {
        Text("\(p + 1)").font(.system(size: size * 0.48, weight: .heavy, design: .rounded)).foregroundStyle(Toy.inkDark)
            .frame(width: size, height: size)
            .background(Circle().fill(Color(hex: Party.balls[p])))
            .overlay(Circle().fill(.black.opacity(0.12)).mask(Circle().strokeBorder(lineWidth: size * 0.1).offset(x: -size * 0.06, y: -size * 0.08)))
            .overlay(Circle().strokeBorder(Color(hex: "#4a3826").opacity(0.35), lineWidth: max(3, size * 0.08)))
            .accessibilityLabel("player \(p + 1)")
    }
}

/// the count badge on whatever opens the options (src/shell.html .cnt)
struct PlayerCount: ViewModifier {
    @Environment(\.stage) private var st
    let n: Int
    func body(content: Content) -> some View {
        content.overlay(alignment: .bottomTrailing) {
            Text("\(n)").font(Toy.font(24, st)).foregroundStyle(Toy.inkDark)
                .frame(width: st.s(38), height: st.s(38))
                .background(Circle().fill(Toy.yellow)).overlay(Circle().strokeBorder(Toy.yellowLine, lineWidth: st.s(3)))
                .offset(x: st.s(10), y: st.s(10))
                .allowsHitTesting(false).accessibilityHidden(true)
        }
    }
}

/// the three balls with the count: shows how many are playing and opens the options
struct PlayersButton: View {
    @Environment(\.stage) private var st
    let n: Int
    let action: () -> Void
    var body: some View {
        Button(action: action) { PartyGlyph().frame(width: st.s(64), height: st.s(64)) }
            .buttonStyle(ToyButtonStyle()).modifier(PlayerCount(n: n))
            .accessibilityLabel(n == 1 ? "1 player" : "\(n) players")
    }
}

/// the options' first row: one to four players
struct PlayersSegment: View {
    @Environment(AppModel.self) private var app
    @Environment(\.stage) private var st
    var body: some View {
        HStack(spacing: st.s(14)) {
            ForEach(1...4, id: \.self) { n in
                let on = app.progress.players == n
                Button { app.setPlayers(n) } label: {
                    VStack(spacing: st.s(2)) {
                        Text("\(n)").font(Toy.font(46, st)).foregroundStyle(on ? Toy.inkDark : Toy.inkStrong)
                        HStack(spacing: st.s(4)) {
                            ForEach(0..<n, id: \.self) { Circle().fill(Color(hex: Party.balls[$0])).overlay(Circle().strokeBorder(.black.opacity(0.45), lineWidth: st.s(2))).frame(width: st.s(18), height: st.s(18)) }
                        }
                    }
                }
                .buttonStyle(ToyButtonStyle(kind: on ? .yellow : .plain, size: CGSize(width: 118, height: 104)))
                .accessibilityLabel(n == 1 ? "1 player" : "\(n) players").accessibilityAddTraits(on ? .isSelected : [])
            }
        }
    }
}

/// the hole's overlay in a party: the pass to the next player, or the board
struct PartyOverlay: View {
    @Environment(AppModel.self) private var app
    @Environment(\.stage) private var st
    let key: String
    var body: some View {
        ZStack { overlay }.animation(.easeInOut(duration: 0.25), value: app.party)
    }
    @ViewBuilder private var overlay: some View {
        if let party = app.party {
            if party.passing != nil {
                // the device changes hands, so this waits for a tap: who has putted (and their score), who is up, who waits
                let sc = party.scores[key] ?? [:]
                ZStack {
                    Toy.scrim.ignoresSafeArea()
                    VStack(spacing: st.s(22)) {
                        HStack(spacing: st.s(30)) {
                            ForEach(Array(party.order.enumerated()), id: \.element) { i, p in
                                if i == party.turn {
                                    PartyBall(p: p, size: st.s(150))
                                        .overlay(Circle().strokeBorder(Toy.yellow, lineWidth: st.s(8)))
                                        .shadow(color: Toy.yellow.opacity(0.55), radius: st.s(17))
                                } else {
                                    VStack(spacing: st.s(10)) {
                                        PartyBall(p: p, size: st.s(84)).opacity(i < party.turn ? 1 : 0.55)
                                        Group {
                                            if i < party.turn { Text("\(sc[p] ?? 0)").font(Toy.font(48, st)).foregroundStyle(Toy.inkStrong) }
                                            else { Image(systemName: "ellipsis").font(.system(size: st.s(36), weight: .black)).foregroundStyle(Toy.inkSoft) }
                                        }
                                        .frame(height: st.s(48))
                                    }
                                }
                            }
                        }
                        Image(systemName: "play.fill").font(.system(size: st.s(40), weight: .black)).foregroundStyle(.white)
                            .frame(width: st.s(184), height: st.s(88))
                            .background(RoundedRectangle(cornerRadius: st.s(Toy.rLg), style: .continuous).fill(ToyKind.go.fill))
                            .overlay(RoundedRectangle(cornerRadius: st.s(Toy.rLg), style: .continuous).strokeBorder(ToyKind.go.rim, lineWidth: st.s(4)))
                    }
                    .padding(.horizontal, st.s(44)).padding(.vertical, st.s(32))
                    .toyCard(st, radius: Toy.rXl)
                    .popIn()
                }
                .contentShape(Rectangle())
                .onTapGesture { SFX.tap(); app.partyGo() }
                .onAppear { SFX.tap() }
                .transition(.opacity)
                .accessibilityElement(children: .ignore)
                .accessibilityAddTraits(.isButton).accessibilityLabel("player \(party.player + 1) is up")
                .accessibilityAction { app.partyGo() }
            } else if party.board == key, let sc = party.scores[key] {
                let best = sc.values.min() ?? 0
                ZStack {
                    Toy.scrim.ignoresSafeArea()
                    VStack(spacing: st.s(10)) {
                        ForEach(party.order, id: \.self) { p in
                            HStack(spacing: st.s(16)) {
                                PartyBall(p: p, size: st.s(56))
                                Text("\(sc[p] ?? 0)").font(Toy.font(52, st)).foregroundStyle(Toy.inkStrong).frame(width: st.s(80))
                                Group { if sc[p] == best { Crown() } else { Color.clear } }.frame(width: st.s(52), height: st.s(52))
                                Text("\(party.total(p))").font(Toy.font(36, st)).foregroundStyle(Toy.inkSoft).frame(width: st.s(90), alignment: .trailing)
                            }
                            .accessibilityElement(children: .ignore).accessibilityLabel("player \(p + 1), \(sc[p] ?? 0), total \(party.total(p))")
                        }
                        HStack(spacing: st.s(60)) {
                            Button { app.endParty(); app.go(.map(party.course)) } label: { HudIconView(icon: .home).frame(width: st.s(48), height: st.s(48)) }
                                .buttonStyle(ToyButtonStyle()).accessibilityLabel("map")
                            Button { app.partyNext(after: key) } label: { Image(systemName: "play.fill").font(.system(size: st.s(40), weight: .black)) }
                                .buttonStyle(ToyButtonStyle(kind: .go, size: CGSize(width: 140, height: 88))).accessibilityLabel("next hole")
                        }
                        .padding(.top, st.s(20))
                    }
                    .padding(st.s(40))
                    .frame(width: st.s(520))
                    .toyCard(st, radius: Toy.rXl)
                    .popIn()
                    .onAppear { SFX.star(2) }
                }
                .transition(.opacity)
            }
        }
    }
}

/// the end of a party: every player's total, the lowest crowned
struct PartyCard: View {
    @Environment(AppModel.self) private var app
    @Environment(\.stage) private var st
    let party: Party
    var body: some View {
        let holes = app.catalog.holes(course: party.course)
        ZStack {
            SkyBackground(colors: app.look(party.course).skyColors)
            VStack(spacing: st.s(12)) {
                // the web's party scorecard: each nine with a row per player, each row labelled by ball
                ForEach(Array(stride(from: 0, to: holes.count, by: 9)), id: \.self) { k in nine(Array(holes[k..<min(k + 9, holes.count)]), from: k) }
                HStack(spacing: st.s(8)) {
                    Button { app.endParty(); app.go(.map(party.course)) } label: { HudIconView(icon: .home).frame(width: st.s(48), height: st.s(48)) }
                        .buttonStyle(ToyButtonStyle()).accessibilityLabel("map")
                    Spacer(minLength: 0)
                    // the standings, best first; a crown only for a winner alone
                    ForEach((0..<party.n).sorted { (party.total($0), $0) < (party.total($1), $1) }, id: \.self) { p in standing(p) }
                    Spacer(minLength: 0)
                    // the same players, the same course, again
                    Button { app.startParty(party.n, course: party.course) } label: { Image(systemName: "arrow.counterclockwise").font(.system(size: st.s(40), weight: .black)) }
                        .buttonStyle(ToyButtonStyle(kind: .go, size: CGSize(width: 110, height: 88))).accessibilityLabel("play again, same players")
                }
                .padding(.top, st.s(10))
            }
            .padding(st.s(28)).toyCard(st, radius: Toy.rXl).padding(.horizontal, st.s(40)).popIn()
        }
        .onAppear { SFX.fanfare() }
    }
    private func standing(_ p: Int) -> some View {
        let first = party.rank(p) == 1, shape = RoundedRectangle(cornerRadius: st.s(Toy.rMd), style: .continuous)
        return HStack(spacing: st.s(6)) {
            Text("\(party.rank(p))").font(Toy.font(24, st)).foregroundStyle(first ? Toy.yellow : Toy.inkSoft)
            PartyBall(p: p, size: st.s(44))
            Text("\(party.total(p))").font(Toy.font(36, st)).foregroundStyle(Toy.inkStrong)
        }
        .fixedSize()
        .padding(.horizontal, st.s(12)).frame(height: st.s(72))
        .background(shape.fill(Color(hex: "#22252c"))).overlay(shape.strokeBorder(first ? Toy.yellow : Toy.surfaceLine, lineWidth: st.s(3)))
        .overlay(alignment: .top) { if party.winner == p { Crown().frame(width: st.s(44), height: st.s(44)).offset(y: -st.s(30)) } }
        .accessibilityElement(children: .ignore).accessibilityLabel("rank \(party.rank(p)), player \(p + 1), total \(party.total(p))" + (party.winner == p ? ", winner" : ""))
    }
    private var rowH: CGFloat { min(30, max(22, (st.h - 230) / (2 * (2 + CGFloat(party.n))))) }
    private func nine(_ ns: [Hole], from k: Int) -> some View {
        let cell = st.s(min(70, (st.w - 360) / 11)), lab = st.s(56), subW = st.s(84)
        let paper = Color(hex: "#22252c"), rule = Color(hex: "#3f444e")   // the solo card's dark plate (CardView)
        func t(_ s: String, _ w: CGFloat, _ c: Color) -> some View { Text(s).font(Toy.font(rowH * 0.75, st)).foregroundStyle(c).frame(width: w, height: st.s(rowH)) }
        return Grid(horizontalSpacing: 0, verticalSpacing: 0) {
            GridRow {
                Color.clear.frame(width: lab, height: st.s(rowH))
                ForEach(ns.indices, id: \.self) { i in t("\(k + i + 1)", cell, Toy.inkSoft) }
                t("\(k + 1)-\(k + ns.count)", subW, Toy.inkSoft)
            }
            .background(Color(hex: "#2c3039"))
            GridRow {
                Glyph.flag.image.resizable().scaledToFit().frame(width: st.s(rowH)).frame(width: lab, height: st.s(rowH))
                ForEach(ns.indices, id: \.self) { i in t("\(ns[i].par)", cell, Toy.inkSoft) }
                t("\(ns.reduce(0) { $0 + $1.par })", subW, Toy.inkSoft)
            }
            ForEach(0..<party.n, id: \.self) { p in
                GridRow {
                    PartyBall(p: p, size: st.s(rowH - 4)).frame(width: lab, height: st.s(rowH))
                    ForEach(ns.indices, id: \.self) { i in
                        // the hole's one best score, washed in gold
                        t(party.scores[ns[i].key]?[p].map { "\($0)" } ?? "", cell, Color(hex: "#8fd3ff"))
                            .background { if party.won(ns[i].key, p) { Toy.yellow.opacity(0.3).overlay(Rectangle().strokeBorder(Toy.yellow, lineWidth: st.s(2))).padding(.bottom, st.s(2)) } }   // clear of the ruling
                    }
                    t("\(ns.reduce(0) { $0 + (party.scores[$1.key]?[p] ?? 0) })", subW, Toy.inkStrong)
                }
                // the card's ruling under each player's line
                .overlay(alignment: .bottom) { Rectangle().fill(rule).frame(height: st.s(2)) }
            }
        }
        .overlay(alignment: .leading) { Rectangle().fill(Color(hex: "#ef9a8a")).frame(width: st.s(3)).offset(x: lab) }
        .background(paper)
        .clipShape(RoundedRectangle(cornerRadius: st.s(Toy.rMd)))
        .overlay(RoundedRectangle(cornerRadius: st.s(Toy.rMd)).strokeBorder(Color(hex: "#6b727e"), lineWidth: st.s(3)))
    }
}

struct Crown: View {
    var body: some View {
        Canvas { ctx, s in
            let k = s.width / 64
            let p = Path { $0.addLines([CGPoint(x: 8 * k, y: 50 * k), CGPoint(x: 12 * k, y: 18 * k), CGPoint(x: 24 * k, y: 32 * k), CGPoint(x: 32 * k, y: 12 * k), CGPoint(x: 40 * k, y: 32 * k), CGPoint(x: 52 * k, y: 18 * k), CGPoint(x: 56 * k, y: 50 * k)]); $0.closeSubpath() }
            ctx.fill(p, with: .color(Toy.yellow)); ctx.stroke(p, with: .color(Toy.yellowLine), style: StrokeStyle(lineWidth: 4 * k, lineJoin: .round))
            ctx.fill(Path(ellipseIn: CGRect(x: 27 * k, y: 35 * k, width: 10 * k, height: 10 * k)), with: .color(Toy.red))
        }
        .aspectRatio(1, contentMode: .fit).accessibilityLabel("best")
    }
}

/// the map's pass-and-play button: three balls
struct PartyGlyph: View {
    var body: some View {
        Canvas { ctx, s in
            let k = s.width / 64
            for (x, y, f, l) in [(20.0, 40.0, "#fffdf7", "#8a7360"), (44, 40, "#ffd66e", "#dca63f"), (32, 20, "#ef7d6d", "#c95a4c")] {
                let c = Path(ellipseIn: CGRect(x: (x - 13) * k, y: (y - 13) * k, width: 26 * k, height: 26 * k))
                ctx.fill(c, with: .color(Color(hex: f))); ctx.stroke(c, with: .color(Color(hex: l)), lineWidth: 4 * k)
            }
        }
        .aspectRatio(1, contentMode: .fit).accessibilityHidden(true)
    }
}

/// whose turn it is, on the hole's top bar
struct PartyChip: View {
    @Environment(\.stage) private var st
    let p: Int
    var body: some View {
        PartyBall(p: p, size: st.s(44))
            .padding(.horizontal, st.s(14)).frame(height: st.s(76))
            .background(Capsule().fill(Toy.surface)).overlay(Capsule().strokeBorder(Toy.surfaceLine, lineWidth: st.s(4)))
    }
}
