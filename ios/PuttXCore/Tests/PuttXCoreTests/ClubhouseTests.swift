// The look's testable parts: how scores are written and marked, who leads and what a tie
// does, and every screen's layout on every iPhone and iPad we ship to.
import Foundation
#if canImport(CoreGraphics)
import CoreGraphics
#endif
import Testing
@testable import PuttXCore

@Suite struct ScoreWriting {
    @Test func relativeScores() {
        // even is golf's E: never a nought, never a plus-or-minus
        #expect(ScoreText.relative(0) == "E")
        #expect(ScoreText.relative(3) == "+3")
        #expect(ScoreText.relative(-1) == "\u{2212}1")   // a true minus, never a hyphen
        #expect(ScoreText.relative(-12) == "\u{2212}12" && ScoreText.relative(12) == "+12")
    }
    @Test func thousandsTakeAComma() {
        #expect(ScoreText.number(0) == "0" && ScoreText.number(999) == "999")
        #expect(ScoreText.number(1240) == "1,240")
        #expect(ScoreText.number(999_999) == "999,999")
        #expect(ScoreText.number(1_000_000) == "1,000,000")
    }
    /// read aloud it stays in words
    @Test func spokenAgainstPar() {
        #expect(ScoreText.spoken(0) == "even par" && ScoreText.spoken(-2) == "two under" && ScoreText.spoken(1) == "one over" && ScoreText.spoken(12) == "twelve over" && ScoreText.spoken(23) == "23 over")
    }
    /// a card's marks, scores 1 to 7 on pars 2 to 5: a circle for a birdie, two for an eagle or better, a square for a
    /// bogey, two for a double or worse, nothing at par
    @Test func marks() {
        let o = ScoreMark.circle, oo = ScoreMark.circles, q = ScoreMark.square, qq = ScoreMark.squares, n = ScoreMark.none
        let want: [Int: [ScoreMark]] = [2: [o, n, q, qq, qq, qq, qq], 3: [oo, o, n, q, qq, qq, qq], 4: [oo, oo, o, n, q, qq, qq], 5: [oo, oo, oo, o, n, q, qq]]
        for (par, row) in want { for (i, m) in row.enumerated() { #expect(ScoreMark(score: i + 1, par: par) == m, "\(i + 1) on a par \(par)") } }
        #expect([n, o, oo, q, qq].map(\.lines) == [0, 1, 2, 1, 2] && o.round && oo.round && !q.round && !qq.round)
    }
}

/// the card and the board, as golf keeps them
@Suite struct Scoreboards {
    @Test func outAndInMakeTheTotal() {
        let pars = [2, 3, 3, 4, 2, 3, 3, 3, 4, 3, 3, 2, 4, 3, 5, 3, 3, 2], scores = pars.enumerated().map { $1 + [0, 1, -1, 2][$0 % 4] }
        let c = CardSums(pars: pars, scores: scores)
        #expect(c.par.out == 27 && c.par.in == 28 && c.par.tot == 55)
        #expect(c.score.out! + c.score.in! == c.score.tot! && c.score.tot == scores.reduce(0, +))
        // what is not played is left out, and a nine nobody has played is blank
        let half = CardSums(pars: pars, scores: scores.enumerated().map { $0 < 4 ? $1 : nil })
        #expect(half.score.out == scores[0..<4].reduce(0, +) && half.score.in == nil && half.score.tot == half.score.out)
        let none = CardSums(pars: pars, scores: pars.map { _ in nil })
        #expect(none.score.out == nil && none.score.in == nil && none.score.tot == nil && none.par.tot == 55)
        // nine holes have no IN
        let nine = CardSums(pars: Array(pars[0..<9]), scores: Array(scores[0..<9]))
        #expect(nine.par.in == nil && nine.score.in == nil && nine.par.tot == nine.par.out && nine.score.tot == nine.score.out)
    }
    @Test func tiesShareAPlaceWithAT() {
        #expect(Leaderboard.places([-1, 2, 2, 5]) == ["1", "T2", "T2", "4"])
        #expect(Leaderboard.places([0, 0]) == ["T1", "T1"] && Leaderboard.places([3]) == ["1"] && Leaderboard.places([]) == [])
        #expect(Leaderboard.places([1, 1, 1, 4]) == ["T1", "T1", "T1", "4"])
    }
    @Test func theBoardIsLowestFirst() {
        let pars = [2, 3, 4], b = Leaderboard.rows(pars: pars, cards: [[3, 3, nil], [2, 2, nil], [3, 3, nil], [2, nil, nil]])
        #expect(b.map(\.player) == [1, 3, 0, 2] && b.map(\.place) == ["1", "2", "T3", "T3"])
        #expect(b.map(\.against) == [-1, 0, 1, 1] && b.map(\.total) == [4, 2, 6, 6] && b.map(\.thru) == ["2", "1", "2", "2"])
    }
    /// the last hole finished, F once they all are, blank before the first
    @Test func thru() {
        #expect(Leaderboard.thru([nil, nil, nil]) == "" && Leaderboard.thru([3, nil, nil]) == "1" && Leaderboard.thru([3, 2, nil]) == "2" && Leaderboard.thru([3, 2, 4]) == "F")
        #expect(Leaderboard.thru([Int?](repeating: 3, count: 18)) == "F" && Leaderboard.thru([Int?](repeating: 3, count: 17) + [nil]) == "17")
    }
    /// SHOT is the one being played, as on television: a putt counts once it has stopped
    @Test func theShotBeingPlayed() {
        let h = Catalog.shared.hole("1-1")!
        var r = Round(h)
        #expect(r.shot == 1)                                             // on the tee, and still while that ball rolls
        _ = r.resolvePutt(PuttResult(end: .stop, x: h.tee.x, z: h.tee.z, t: 1, steps: 1, hits: []), from: h.tee)
        #expect(r.shot == 2)                                             // it has stopped
        _ = r.resolvePutt(PuttResult(end: .sunk, x: h.cup.x, z: h.cup.z, t: 1, steps: 1, hits: []), from: h.tee)
        #expect(r.done && r.score == 2 && r.shot == 2)                   // in with the second
        var o = Round(h)
        _ = o.resolvePutt(PuttResult(end: .oob, x: 0, z: 0, t: 1, steps: 1, hits: []), from: h.tee)
        #expect(o.done || o.shot == 3)                                   // out of bounds: the stroke and one more
    }
}

@Suite struct Standing {
    @Test func tiedPlayersShareARank() {
        #expect(Standings.ranks([50, 54, 59, 66]) == [1, 2, 3, 4])
        #expect(Standings.ranks([54, 50, 50, 66]) == [3, 1, 1, 4])
        #expect(Standings.ranks([50, 50, 50]) == [1, 1, 1])
        #expect(Standings.ranks([]) == [])
    }
    @Test func theOrderIsBestFirstAndKeepsTies() {
        #expect(Standings.order([54, 50, 50, 49]) == [3, 1, 2, 0])
    }
    @Test func onlyALoneBestIsWashed() {
        #expect(Standings.aloneBest([3, 2, 4]) == 1)
        #expect(Standings.aloneBest([2, 2, 4]) == nil)
        #expect(Standings.aloneBest([]) == nil)
        #expect(Standings.aloneBest([3]) == 0)
    }
}

/// the boxes, held to docs/design/glass/geometry.md on every screen
@Suite struct Layouts {
    /// safe areas in points, landscape: iPhone SE, 16e, 17 Pro, Air, 17 Pro Max; iPad mini, 10th, 11 and 13 inch
    static let phones = [CGSize(width: 667, height: 375), CGSize(width: 750, height: 369), CGSize(width: 750, height: 381), CGSize(width: 776, height: 399), CGSize(width: 832, height: 419)]
    static let pads = [CGSize(width: 1133, height: 724), CGSize(width: 1180, height: 800), CGSize(width: 1210, height: 814), CGSize(width: 1376, height: 1012)]
    static let screens = phones + pads
    /// the stage of a safe area, with the home indicator's strip under it (the SE has a button instead)
    static func stage(_ s: CGSize) -> StageMetrics {
        let sides: [CGFloat: CGFloat] = [369: 47, 381: 62, 399: 68, 419: 62]
        return StageMetrics.fit(s, below: s.width == 667 ? 0 : s.height < 500 ? 21 : 20, beside: sides[s.height] ?? 0)
    }
    private func each(_ body: (CGSize, StageMetrics, ClubLayout) -> Void) { for s in Layouts.screens { let st = Layouts.stage(s); body(s, st, ClubLayout(st)) } }

    /// every rect on the stage, no two of them touching, every target at least 88 stage px both ways
    private func check(_ name: String, _ size: CGSize, _ rects: [CGRect], targets: Bool = true, in box: CGRect? = nil) {
        let st = Layouts.stage(size), stage = box ?? CGRect(origin: .zero, size: st.size)
        for (i, r) in rects.enumerated() {
            #expect(stage.insetBy(dx: -0.01, dy: -0.01).contains(r), "\(name) \(i) \(r) leaves \(stage) at \(size)")
            if targets { #expect(r.width > 87.99 && r.height > 87.99, "\(name) \(i) \(r) is a small target at \(size)") }
            for (j, q) in rects.enumerated() where j > i { #expect(!r.insetBy(dx: 0.01, dy: 0.01).intersects(q), "\(name) \(i) \(r) meets \(j) \(q) at \(size)") }
        }
    }
    /// a bar: its segments and its main action side by side from one end to the other, every one a target
    private func check(_ name: String, _ size: CGSize, _ b: ClubBar, with others: [CGRect] = []) {
        check(name, size, b.segs + [b.go] + others)
        check(name + " bar", size, b.segs + [b.go], in: b.frame)
        #expect(abs((b.segs + [b.go]).reduce(0) { $0 + $1.width } - b.frame.width) < 0.01, "\(name) \(size)")
        // rule 2: one foot and one height on every screen, from the left edge to the right
        let st = Layouts.stage(size), l = ClubLayout(st), k = st.scale
        #expect(near(b.frame.minX, l.m) && near(b.frame.maxX, st.w - l.m), "\(name) \(b.frame) at \(size)")
        #expect(near(b.frame.height * k, l.short ? 80 : 104) && near(st.h * k + st.below - b.frame.maxY * k, 24), "\(name) \(b.frame) at \(size)")
    }
    private func near(_ a: CGFloat, _ b: CGFloat) -> Bool { abs(a - b) < 0.02 }
    /// rule 1: edges and sizes on the grid of 8, measured from the edge the box stands nearest to
    private func grid(_ name: String, _ size: CGSize, _ rects: [CGRect], x: Bool = true, y: Bool = true) {
        let st = Layouts.stage(size), l = ClubLayout(st), k = st.scale, x0 = l.m * k, x1 = st.w * k - x0, screen = st.h * k + st.below
        func on(_ v: CGFloat) -> Bool { let r = abs(v).truncatingRemainder(dividingBy: 8); return min(r, 8 - r) < 0.03 }
        for (i, r) in rects.enumerated() {
            if x {
                #expect(on(r.minX * k - x0) || on(x1 - r.minX * k), "\(name) \(i) left \(r.minX * k - x0) at \(size)")
                #expect(on(r.maxX * k - x0) || on(x1 - r.maxX * k), "\(name) \(i) right \(x1 - r.maxX * k) at \(size)")
            }
            if y {
                #expect(on(r.minY * k) || on(screen - r.minY * k), "\(name) \(i) top \(r.minY * k) at \(size)")
                #expect(on(r.maxY * k) || on(screen - r.maxY * k), "\(name) \(i) foot \(screen - r.maxY * k) at \(size)")
            }
        }
    }
    /// rule 3: boxes side by side, or one over the other, touch (one plate), stand 8 apart, or 16 or more
    private func gaps(_ name: String, _ size: CGSize, _ rects: [CGRect]) {
        let k = Layouts.stage(size).scale
        func fine(_ g: CGFloat) -> Bool { let g = g * k; return abs(g) < 0.03 || abs(g - 8) < 0.03 || g > 15.97 }
        for (i, r) in rects.enumerated() { for (j, q) in rects.enumerated() where j != i {
            if r.minY < q.maxY - 0.1, q.minY < r.maxY - 0.1, q.minX > r.maxX - 0.1 { #expect(fine(q.minX - r.maxX), "\(name) \(i) to \(j): \((q.minX - r.maxX) * k) across at \(size)") }
            if r.minX < q.maxX - 0.1, q.minX < r.maxX - 0.1, q.minY > r.maxY - 0.1 { #expect(fine(q.minY - r.maxY), "\(name) \(i) to \(j): \((q.minY - r.maxY) * k) down at \(size)") }
        } }
    }
    /// rule 2: the top row, 64 / 88 tall and 24 below the top, so everything on it shares a centre line
    private func topRow(_ name: String, _ size: CGSize, _ rects: [CGRect]) {
        let st = Layouts.stage(size), l = ClubLayout(st)
        for (i, r) in rects.enumerated() { #expect(near(r.minY * st.scale, 24) && near(r.height * st.scale, l.short ? 64 : 88), "\(name) \(i) \(r) at \(size)") }
    }
    /// rule 5: one width
    private func equal(_ name: String, _ size: CGSize, _ rects: [CGRect]) { for r in rects { #expect(abs(r.width - rects[0].width) * Layouts.stage(size).scale < 0.03, "\(name) \(rects.map(\.width)) at \(size)") } }
    /// rule 11: an icon of 28, 8, and the largest figure fit in a box `k` of the full size, in points
    private func holds(_ name: String, _ size: CGSize, _ r: CGRect, _ figures: [(String, CGFloat)], icon: CGFloat = 28, k: CGFloat = 1) {
        let st = Layouts.stage(size), q: CGFloat = ClubLayout(st).short ? 1 : 1.375
        let need = icon * q * k + figures.reduce(0) { $0 + 8 + FigureWidth.of($1.0, $1.1) * q * k }
        #expect(r.width * st.scale >= need + 8, "\(name) \(r.width * st.scale) holds \(need) at \(size)")
    }

    /// groups of labels and figures, 8 between the parts of one, a hairline with 16 either side between two, all in one box
    private func line(_ name: String, _ size: CGSize, _ r: CGRect, _ groups: [[(String, CGFloat)]], icon: CGFloat = 0, k: CGFloat = 1) {
        let st = Layouts.stage(size), q: CGFloat = ClubLayout(st).short ? 1 : 1.375
        let need = groups.reduce(icon * q * k) { $0 + $1.reduce(0) { $0 + FigureWidth.of($1.0, $1.1) * q * k } + CGFloat($1.count - 1) * 8 } + CGFloat(groups.count - 1) * 33
        #expect(r.width * st.scale >= need, "\(name) \(r.width * st.scale) holds \(need) at \(size)")
    }
    /// a table: its columns side by side from edge to edge, its lines from its head to its foot
    private func check(_ name: String, _ size: CGSize, _ t: ClubLayout.Table) {
        #expect(near(t.cols[0].x, 0) && near(t.cols.last!.x + t.cols.last!.w, t.frame.width) && near(t.lines.reduce(0, +), t.frame.height), "\(name) at \(size)")
        for (a, b) in zip(t.cols, t.cols.dropFirst()) { #expect(near(a.x + a.w, b.x), "\(name) at \(size)") }
    }

    @Test func theStageNeverShrinksAButtonUnder64Points() {
        for s in Layouts.screens {
            let st = Layouts.stage(s)
            #expect(st.scale * 88 >= 63.99)
            #expect(abs(st.w * st.scale - s.width) < 0.01 && abs(st.h * st.scale - s.height) < 0.01)
            // a phone's scale or an iPad's, so 8 points are 8 points on both
            #expect(st.scale == (s.height < 500 ? StageMetrics.minScale : 1))
        }
    }
    /// the four lines, the same on every screen
    @Test func theEdgesStayClear() {
        each { s, st, l in
            #expect(near(st.s(l.top), 24) && near(st.s(st.h - l.foot) + st.below, 24), "\(s)")
            // a phone without side insets of its own (667 points) is given a margin; the others start on the safe area
            #expect(near(st.s(l.m), !l.short ? 24 : s.width < 700 ? 12 : 0), "\(s)")
            #expect(near(st.s(l.near), 8) && near(st.s(l.far), 16))
        }
    }
    /// back and home top left, settings and shop top right, on every screen that has them
    @Test func theSameButtonInTheSameCorner() {
        each { s, st, l in
            let left = CGRect(x: l.m, y: l.top, width: 88, height: 88), right = CGRect(x: st.w - l.m - 88, y: l.top, width: 88, height: 88)
            func same(_ a: CGRect, _ b: CGRect) -> Bool { near(a.minX, b.minX) && near(a.minY, b.minY) && near(a.width, b.width) && near(a.height, b.height) }
            for r in [l.home.back, l.profiles.back, l.editor.back, l.multi.back, l.worlds.home, l.world(current: 0).back, l.map(holes: 18).back, l.shop(tabs: 4).back, l.hud(lefty: false, tools: 2).home, l.hud(lefty: true, tools: 2).home] { #expect(same(r, left), "\(r) at \(s)") }
            for r in [l.home.settings, l.menu.options, l.worlds.shop] { #expect(same(r, right), "\(r) at \(s)") }
            // the way on is in the bar's right corner, and one width on the map and the card; home's play is at the left
            let ends = [l.map(holes: 18).bar.go, l.card(holes: 18, players: 1).bar.go, l.card(holes: 18, players: 3).bar.go]
            for r in ends { #expect(same(r, ends[0]), "\(r) at \(s)") }
            for r in ends + [l.done().bar.go] { #expect(near(r.maxX, st.w - l.m), "\(r) at \(s)") }
            #expect(near(l.home.bar.go.minX, l.m), "\(s)")
        }
    }

    /// rule 12: the number and the character on one ground line, 8 clear of the bar and the top row, the flag between them
    private func stands(_ name: String, _ size: CGSize, _ s: ClubStand, _ l: ClubLayout, bar: CGRect) {
        let st = Layouts.stage(size), wide = ClubStand.widest
        #expect(s.ground <= bar.minY - l.near + 0.02 && s.ground - s.unit >= l.bar + l.near - 0.02, "\(name) \(s) at \(size)")
        #expect(near(s.flag, st.w / 2) && s.unit * st.scale >= 140, "\(name) \(s.unit * st.scale) at \(size)")
        for w in [0.4, 0.7, wide] {
            let x = s.number(w)
            #expect(x - s.unit * w / 2 >= l.m - 0.02 && x + s.unit * w / 2 <= s.flag - l.near + 0.02, "\(name) \(w) at \(size)")
        }
        // a character is at most .55 of a number either side of its middle, but for the digger's arm
        #expect(s.buddy - s.unit * 0.55 >= s.flag + l.near && s.buddy + s.unit * 0.55 <= st.w - l.m + 0.02, "\(name) at \(size)")
        let t = l.touch(s); #expect(t.width > 87.99 && t.height > 87.99 && t.maxY <= bar.minY && t.minY >= l.bar, "\(name) \(t) at \(size)")
    }
    @Test func home() {
        each { s, st, l in
            let h = l.home
            check("home", s, h.bar, with: [h.back, h.settings, l.touch(h.stand)])
            check("the top row", s, [h.back, h.name, h.settings, h.bar.frame], targets: false)
            grid("home", s, [h.back, h.name, h.settings, h.bar.frame, h.bar.go]); topRow("home", s, [h.back, h.name, h.settings])
            gaps("home", s, [h.back, h.name, h.settings, h.bar.frame]); stands("home", s, h.stand, l, bar: h.bar.frame)
            // play is the widest thing on the bar, at its left: HOLE 18 and the triangle. The hole of the day is not here: it is on
            // the main menu, and only there
            #expect(h.bar.segs.count == 2 && h.bar.go.minX == h.bar.frame.minX && h.bar.segs.allSatisfy { h.bar.go.width >= $0.width - 0.01 }, "\(h.bar.go.width) at \(s)")
            holds("play", s, h.bar.go, [(FigureWidth.hole, 52)], icon: 34, k: h.bar.k)
            // each of the others is a picture and, beside it, its name over what it has: the world's emblem, the next thing in the shop
            holds("world", s, h.bar.segs[0], [("WORLD", 20)], icon: 36, k: h.bar.k)
            holds("shop", s, h.bar.segs[1], [("99,999", 30)], icon: 48 + 8 + 22, k: h.bar.k)
            line("the name", s, h.name, [[("CAREER", 32)]])
        }
        // an iPhone 17 Pro Max in points: the design's own numbers
        let l = ClubLayout(Layouts.stage(CGSize(width: 832, height: 419))).home, k = StageMetrics.minScale
        #expect(near(l.bar.frame.minY * k, 336) && near(l.bar.frame.height * k, 80) && near(l.settings.minX * k, 768))
        #expect(abs(l.stand.ground * k - 313) < 1 && abs(l.stand.unit * k - 206) < 1 && abs(l.stand.number(0.4) * k - 168) < 1 && abs(l.stand.buddy * k - 664) < 1)
    }
    /// the main menu: every way to play in one column at the left. Career across its head; under it the two that are one hole at a
    /// time, quick play and the hole of the day; under those multiplayer and the two extras. Who is playing is a button of its
    /// own in the corner, off the plate with the shop and the options; the flag and the character behind stand clear of it all
    @Test func menu() {
        each { s, st, l in
            let m = l.menu, k = st.scale, two = [m.quick, m.daily], three = [m.multi, m.cosmic, m.par2], ways = [m.career] + two + three, corner = [m.player, m.shop, m.options]
            check("menu", s, ways + corner + [l.touch(m.stand)])
            check("menu's name", s, [m.logo] + corner, targets: false); topRow("menu", s, [m.logo] + corner)
            grid("menu", s, [m.logo, m.career] + two + corner); grid("menu", s, three, x: false); gaps("menu", s, [m.logo] + ways + corner); equal("one hole", s, two); equal("the rest", s, three)
            for row in [[m.career], two, three] { #expect(near(row[0].minX, l.m) && near(row.last!.maxX, m.career.maxX), "\(row) at \(s)") }
            #expect(near(m.cosmic.maxY, l.foot) && m.career.height > m.quick.height && m.quick.height > m.multi.height, "\(s)")
            #expect(m.career.maxX <= m.stand.flag - l.near, "\(m.career.maxX) at \(s)")
            #expect(near(m.shop.minX - m.player.maxX, l.far) && near(m.shop.maxX, m.options.minX) && near(m.options.maxX, st.w - l.m), "\(s)")
            // each has its name, and under it what it is
            func tile(_ r: CGRect, _ name: String, _ size: CGFloat, _ what: String) { line(name, s, r.insetBy(dx: 5.5, dy: 0), [[(name, size)]]); line(what, s, r.insetBy(dx: 5.5, dy: 0), [[(what, 14.55)]]) }
            tile(m.quick, "QUICK PLAY", 20, "PICK ANY HOLE"); tile(m.daily, "HOLE OF THE DAY", 18, "NEW EVERY DAY"); tile(m.daily, "HOLE OF THE DAY", 18, "NEW TOMORROW")
            tile(m.multi, "MULTIPLAYER", 16, "2-4 PLAYERS"); tile(m.cosmic, "COSMIC", 16, "9 RETRO HOLES"); tile(m.par2, "PAR 2", 16, "18 EASY HOLES")
            line("career", s, m.career.insetBy(dx: 11, dy: 0), [[("WORLD 10", 18), ("HOLE 18", 18)]], icon: 40)
            line("the name", s, m.logo, [[("PUTTX", 46)]])
            // a face, and beside it the player's name over what a tap does
            // as far from either end as from each other, or farther
            let chip = m.face + m.beside + FigureWidth.of("SWITCH PLAYER", 20)
            #expect((m.player.width - chip) / 2 >= m.beside && m.face <= m.player.height - 16, "\(m.player.width) for \(chip) at \(s)")
        }
    }
    /// quick play: any hole that is open. The course and the dice on the top row, the ten worlds in one strip under it, and the
    /// picked course's holes down to the bar's own foot: nothing else is on the screen, and a hole is played by touching it
    @Test func picker() {
        each { s, st, l in
            let p = l.picker, k = st.scale
            let thirds: [CGRect] = (0..<3).map { CGRect(x: p.courses.minX + CGFloat($0) * p.courses.width / 3, y: p.courses.minY, width: p.courses.width / 3, height: p.courses.height) }
            check("picker", s, [p.back, p.random] + thirds + p.worlds + p.cells)
            topRow("picker", s, [p.back, p.name, p.courses, p.random]); grid("picker", s, [p.back, p.name, p.courses, p.random]); gaps("picker", s, [p.back, p.name, p.courses, p.random])
            #expect(p.worlds.count == 10 && p.cells.count == 18, "\(s)"); equal("worlds", s, p.worlds); equal("holes", s, p.cells)
            for r in [p.worlds, p.cells] { #expect(near(r[0].minX, l.m) && near(r.last!.maxX, st.w - l.m), "\(s)") }
            for (a, b) in zip(p.worlds, p.worlds.dropFirst()) { #expect(near(a.maxX, b.minX) && near(a.minY, b.minY), "\(s)") }
            #expect(near(p.cells[17].maxY, l.foot) && (p.cells[0].minY - p.worlds[0].maxY) * k > 7.97, "\(s)")
            line("picker's name", s, p.name, [[("QUICK PLAY", 26)]]); line("what to do", s, p.name, [[("PICK A HOLE", 16)]])
        }
    }
    /// two to four on one phone: how many, which course, and off. The courses stand in one strip between the rows
    @Test func multi() {
        each { s, st, l in
            let m = l.multi, k = st.scale
            check("multi", s, m.bar, with: [m.back, m.count]); check("multi's strip", s, [m.back, m.name, m.count, m.strip, m.bar.frame], targets: false)
            topRow("multi", s, [m.back, m.name, m.count]); grid("multi", s, [m.back, m.name, m.count, m.bar.frame, m.bar.go]); gaps("multi", s, [m.back, m.name, m.count, m.strip, m.bar.frame])
            #expect(m.count.width / 3 * k >= 63.99 && m.card.width * k >= 120 && m.card.width < m.strip.width / 2 && near(m.card.height, m.strip.height), "\(m.card) at \(s)")
            line("multi's name", s, m.name, [[("MULTIPLAYER", 26)]]); line("a course", s, CGRect(origin: .zero, size: m.card).insetBy(dx: 11, dy: 0), [[("WORLD 10", 16)]])
        }
    }
    /// who you are: a name, and one of the ten characters
    @Test func editor() {
        each { s, st, l in
            let e = l.editor
            check("editor", s, [e.back, e.name, e.done] + e.faces); topRow("editor", s, [e.back, e.name, e.done]); gaps("editor", s, [e.back, e.name, e.done] + e.faces)
            #expect(e.faces.count == 10 && near(e.done.maxX, st.w - l.m) && near(e.faces[9].maxX, st.w - l.m) && near(e.faces[9].maxY, l.foot), "\(s)"); equal("faces", s, e.faces)
            line("a name", s, e.name, [[("MMMMMMMMMM", 26)]])
        }
    }
    /// a tab's cards run on in columns, so the view is full on every page, the last as well, and each item is there once
    @Test func noShopPageEndsInAGap() {
        for n in 8...80 {
            let s = ShopStrip(count: n, cols: 4, rows: 2), all = s.blocks.flatMap { $0 }, items: [Int] = all.flatMap { $0 }
            #expect(s.pages == (n + 7) / 8)
            #expect(items == Array(0..<n), "\(n)")
            for page in s.blocks.dropLast() { #expect(page.map(\.count) == [4, 4]) }
            #expect(s.start(0) == 0)
            for p in 0..<s.pages {
                let from = s.start(p)
                #expect(from >= 0 && from + 4 <= s.columns, "\(n) page \(p)")
                #expect(s.page(at: Double(from)) == p && s.page(at: Double(from) + 0.3) == p, "\(n) page \(p)")
            }
            // a column is short only where the count is odd, and then only the last one
            #expect(s.columns == (n + 1) / 2)
        }
        let ends: [(n: Int, last: Int)] = [(50, 21), (60, 26), (24, 8)]
        for e in ends { let s = ShopStrip(count: e.n, cols: 4, rows: 2); #expect(s.start(s.pages - 1) == e.last) }
        let packs = ShopStrip(count: 3, cols: 3, rows: 1)
        #expect(packs.pages == 1 && packs.columns == 3 && packs.blocks == [[[0, 1, 2]]])
    }
    @Test func shop() {
        each { s, st, layout in
            for tabs in [3, 4] {
                let l = layout.shop(tabs: tabs), k = st.scale
                check("shop", s, [l.back, l.tabs, l.wallet, l.action, l.grid])
                check("shop's left", s, [l.back, l.view, l.action, l.grid], targets: false)
                grid("shop", s, [l.back, l.tabs, l.wallet, l.view, l.action, l.grid, l.ticks]); topRow("shop", s, [l.back, l.tabs, l.wallet])
                gaps("shop", s, [l.back, l.tabs, l.wallet, l.view, l.action, l.grid])
                // the tabs stand on one plate, each a target of its own
                #expect(near(l.tabs.width / CGFloat(tabs), 88), "\(s)")
                // the stage is the whole column over the button; what the item does stands at its foot, 16 in from the sides, and the
                // item has at least a target's height over it
                #expect(l.stats.height * k >= 63.99 && l.stats.minY - l.view.minY >= 88, "\(s) \(l.view)")
                #expect(near((l.stats.minX - l.view.minX) * k, 16) && near((l.view.maxX - l.stats.maxX) * k, 16) && l.view.maxY - l.stats.maxY > 7.9, "\(s) \(l.stats)")
                #expect(near(l.grid.maxY, layout.foot) && near(l.action.maxY, layout.foot) && near(l.ticks.maxY, layout.foot), "\(s)")
                // the picked card's ring (4 px) clears the tabs
                #expect(l.grid.minY - 4 > l.tabs.maxY, "\(s)")
                // the wallet has room for the most coins and balls there can be
                #expect(l.k >= 0.69 && l.wallet.width * k >= 207.99, "\(s) \(l.wallet) \(l.k)")
                for one in [false, true] {
                    let n = one ? ClubLayout.Shop.packs : ClubLayout.Shop.cols, w = (l.grid.width - CGFloat(n - 1) * l.gap) / CGFloat(n), rows = one ? 1 : ClubLayout.Shop.rows, h = l.card(rows: rows)
                    #expect(w > 131.99 && h > 119.99, "\(s) \(w) \(h)")
                    // a page's rows and its ticks, 8 apart; a page holds the same number of the same cards however many there are
                    if !one { #expect(near(l.grid.minY + CGFloat(rows) * (h + l.gap), l.ticks.minY) && near(l.gap * k, 8), "\(s)") }
                    #expect(l.grid.minX > l.view.maxX && l.grid.maxX <= st.w)
                }
            }
        }
        // eight a page, as the web has it; ten pages' ticks still fit under the narrowest grid
        #expect(ClubLayout.Shop.page == 8)
        each { s, m, l in #expect(l.shop(tabs: 4).ticks.width * m.scale >= 10 * 36, "\(s)") }
    }

    /// the gold market: all and four named tiles from edge to edge, and under them the picked kind and its choices
    @Test func goldMarket() {
        each { s, st, layout in
            let l = layout.gold, top = layout.shop(tabs: 4), k = st.scale, row = [l.all] + l.slots
            check("gold", s, [top.back, top.tabs, top.wallet] + row + [l.view, l.shelf]); check("gold's button", s, [l.over, l.buy], targets: false, in: l.view)
            gaps("gold", s, [top.back, top.tabs, top.wallet] + row + [l.view, l.shelf])
            #expect(l.slots.count == 4 && near(l.all.minX, layout.m) && near(l.slots[3].maxX, st.w - layout.m) && near(l.shelf.maxX, l.slots[3].maxX), "\(s)")
            // the two rows share an edge: the item at play ends where a tile over it does
            #expect(near(l.view.minX, l.all.minX) && row.contains { near($0.maxX, l.view.maxX) } && near(l.view.maxY, layout.foot) && near(l.shelf.maxY, layout.foot), "\(s)")
            // every name fits its tile, and a target's height of the item is clear of the button
            for n in ["STREAK", "FLAG", "ALL", "OFF"] { #expect(FigureWidth.of(n, 27.5) + 16 <= l.all.width, "\(n) at \(s)") }
            #expect(l.buy.height * k >= 63.99 && l.over.height * k >= 79.99 && near(l.over.maxY + l.gap, l.buy.minY) && l.shelf.height * k >= 143.99, "\(s) \(l.view)")
            #expect(FigureWidth.of("BUY", 49.5) + 8 + 38.5 + 8 + FigureWidth.of("90", 49.5) + 16 <= l.buy.width, "\(s) \(l.buy.width)")
            for n in 2...7 {
                let w = ClubLayout.choice(n, in: l.shelf.size, gap: l.gap), all = CGFloat(n) * w + CGFloat(n - 1) * l.gap
                #expect(w >= 87.99 && (n > 4 ? all > l.shelf.width + w / 3 : all <= l.shelf.width + 0.01), "\(n) at \(s)")
            }
        }
    }
    /// golf's units: whole feet to the cup, never none while there is a putt left, and whole inches up or down
    @Test func distancesAreFeetAndInches() {
        #expect([7.1, 0.3, 0.08, 1.0, 12.4].map(PuttDistance.feet) == [23, 1, 1, 3, 41])
        #expect([0.41, -0.41, 0.012, -0.012, 0.013, 0].map(PuttDistance.inches) == [16, -16, 0, 0, 1, 0])
        #expect(PuttDistance.said(7.1, rise: 0) == "23 feet to the cup" && PuttDistance.said(0.3, rise: 0) == "1 foot to the cup")
        #expect(PuttDistance.said(7.1, rise: 0.41) == "23 feet to the cup, 16 inches up" && PuttDistance.said(7.1, rise: -0.0254) == "23 feet to the cup, 1 inch down")
    }
    /// how far it is stands in the top right corner, over the pad and as wide, whatever stands beside it: never on the course
    @Test func distanceStandsInTheCorner() {
        each { s, m, l in
            for lefty in [false, true] {
                let h = l.hud(lefty: lefty, tools: 2)
                #expect(near(h.far.maxX, m.w - l.m) && near(h.far.width, h.pad.width) && near(h.far.minY, h.home.minY) && near(h.far.height, h.home.height), "\(s)")
                #expect(FigureWidth.of("99", ClubLayout.Hud.feet) + 17 + 8 + 4 + FigureWidth.of("FT", 22) + 24 <= h.far.width, "\(s) \(h.far.width)")
                #expect(FigureWidth.of("99", ClubLayout.Hud.inches) + 19 + 4 + 4 + FigureWidth.of("IN", 22) + 24 <= h.far.width, "\(s) \(h.far.width)")
            }
        }
    }
    /// straight ahead of the ball, to the top of the screen, there is only the course: whichever hand, whoever plays
    @Test func nothingStandsInTheLineOfSight() {
        each { s, m, l in
            for lefty in [false, true] {
                // the picture hangs 60 stage px off the middle, away from the pad (TheatreStage)
                let h = l.hud(lefty: lefty, tools: 3), x = m.w / 2 + (lefty ? 60 : -60)
                let party = (2...4).flatMap { [l.party($0).now, l.party($0).order] }
                for r in [h.home, h.hole, h.par, h.shot, h.far, h.tools, h.aim, h.pad, l.mode(streak: true), l.mode(streak: false), l.mulligan(practice: true), l.mulligan(practice: false)] + party {
                    #expect((r.minX > x ? r.minX - x : x - r.maxX) * m.scale >= 12, "\(r) is in the way of \(x) at \(s), \(lefty ? "left" : "right")")
                }
            }
        }
    }
    /// a cup out of the picture is pointed at from the very top edge, over everything else; one in the picture is left alone
    @Test func aCupOutOfSightIsPointedAt() throws {
        let r = CGRect(x: 87, y: 0, width: 844, height: 390)
        #expect(CupMark.place(CGPoint(x: 400, y: 200), in: r, inset: 60) == nil && CupMark.place(CGPoint(x: 90, y: 5), in: r, inset: 60) == nil)
        let up = try #require(CupMark.place(CGPoint(x: 465, y: -80), in: r, inset: 60))
        #expect(up.x == 465 && abs(up.turn) < 1e-9)
        let right = try #require(CupMark.place(CGPoint(x: 1400, y: 150), in: r, inset: 60)), left = try #require(CupMark.place(CGPoint(x: -300, y: -20), in: r, inset: 60))
        #expect(right.x == 871 && right.turn > .pi / 2 && right.turn < .pi * 0.75 && left.x == 147 && left.turn < 0 && left.turn > -.pi / 2)
        // behind the player there is nowhere to point but round to its side
        for side in [-1.0, 1] {
            let b = try #require(CupMark.place(behind: side, in: r, inset: 60))
            #expect(b.x == (side < 0 ? 147 : 871) && b.turn * side > .pi / 2 && b.turn * side < .pi)
        }
    }
    /// the last shot's panel leaves the ball and the putter's head in the open, whichever hand holds the club
    @Test func shotPanelClearsTheBall() {
        each { s, m, l in
            for lefty in [false, true] {
                let h = l.hud(lefty: lefty, tools: 3), x = m.w * (lefty ? 0.55 : 0.45)
                let ball = CGRect(x: x - 36, y: m.h * 0.78, width: 72, height: m.h * 0.05)
                #expect(!h.panel.intersects(ball) && !h.panel.intersects(h.pad) && !h.panel.intersects(h.aim), "\(s) \(lefty)")
                #expect(near(h.panel.maxY, l.foot))
            }
        }
    }

    @Test func options() {
        each { s, st, layout in
            let l = layout.options, k = st.scale
            check("options", s, [l.about, l.close, l.sound, l.night, l.hand], in: l.panel); check("panel", s, [l.panel])
            gaps("options", s, [l.about, l.close, l.sound, l.night, l.hand]); gaps("titles", s, [l.close] + l.titles); equal("switches", s, [l.sound, l.night, l.hand])
            // centred on the screen, and one inset all round (rule 4)
            #expect(near(l.panel.midX, st.w / 2) && near(l.panel.midY * k, (st.h * k + st.below) / 2), "\(s)")
            let p = l.sound.minX - l.panel.minX
            #expect(near(l.close.minY - l.panel.minY, p) && near(l.panel.maxY - l.hand.maxY, p) && near(l.panel.maxX - l.close.maxX, p), "\(s)")
            #expect(near(l.panel.maxX - l.hand.maxX, p))
            for v in [p, l.panel.width, l.panel.height, l.sound.width, l.sound.height] { #expect(near((v * k / 8).rounded(), v * k / 8), "\(v * k) at \(s)") }
        }
    }
    /// the three cards used to run past an iPhone's safe area. Under each its own plate: the bin, the pencil, and the way on
    @Test func profiles() {
        each { s, st, layout in
            let l = layout.profiles, three = 0..<3
            check("profiles", s, [l.back] + l.cards + three.map(l.bin) + three.map(l.edit) + three.map(l.play))
            #expect(l.cards.count == 3)
            topRow("profiles", s, [l.back]); grid("profiles", s, l.cards + l.plates, x: false); gaps("profiles", s, [l.back] + l.cards + l.plates); equal("profiles", s, l.cards)
            #expect(near(l.cards[0].minX, layout.m) && near(l.cards[2].maxX, st.w - layout.m) && near(l.plates[0].maxY, layout.foot), "\(s)")
            for i in three {
                check("plate", s, [l.bin(i), l.edit(i), l.play(i)], in: l.plates[i])
                #expect(l.plates[i].minX == l.cards[i].minX && l.plates[i].width == l.cards[i].width, "\(s)")
            }
        }
    }
    /// with Reduce Motion the controls are live while the hole introduces itself, so its strip keeps off them
    @Test func introLeavesLiveControlsClear() {
        each { s, st, l in
            for lefty in [false, true] { for tools in [2, 3] {
                let h = l.hud(lefty: lefty, tools: tools), i = l.introBeside(lefty: lefty, tools: tools)
                check("still intro", s, [h.home, h.hole, h.par, h.shot, h.aim, h.tools, h.pad, i])
                #expect(i.width >= 440, "\(s) \(i.width)")
            } }
            #expect(near(l.intro.midX, st.w / 2) && near(l.intro.maxY, l.foot), "\(s)")
        }
    }
    /// one way up: the world in the middle stands clear of both rows, the next is along and up and still in sight, and the bar
    /// holds the way up drawn small
    @Test func worlds() {
        each { s, st, layout in
            let l = layout.worlds, top = [l.home, l.stars, l.shop], k = st.scale
            check("worlds", s, l.bar, with: top); grid("worlds", s, top + [l.bar.frame, l.bar.go]); topRow("worlds", s, top); gaps("worlds", s, top + [l.bar.frame])
            holds("stars", s, l.stars, [(FigureWidth.stars, 36), (FigureWidth.stars, 24)]); holds("a world's stars", s, l.bar.segs[1], [("162", 36), ("162", 24)], k: l.bar.k)
            #expect(near(l.slab.mid.x, st.w / 2) && l.slab.width * k >= 320, "\(l.slab) at \(s)")
            // the ground is a quarter of the picture deep: all of it over the bar, with a number on it under the top row
            #expect(l.slab.mid.y + l.slab.width * 0.135 <= l.bar.frame.minY + 8 / k && l.slab.mid.y - l.slab.width * 0.3 >= layout.bar - 8 / k, "\(l.slab) at \(s)")
            for w in 1..<10 {
                let x = l.slab.mid.x + l.pitch, y = l.slab.mid.y - (Climb.height(w + 1) - Climb.height(w)) * l.slab.width
                #expect(x - l.slab.width / 2 < st.w - 88 && y > layout.top && y < l.slab.mid.y, "\(w) at \(s)")
            }
            // the way up, small: ten steps inside its segment, each higher than the last, and a finger finds each
            let steps = (1...10).map(l.step)
            for (a, b) in zip(steps, steps.dropFirst()) { #expect(b.height > a.height && near(a.maxX, b.minX), "\(s)") }
            for (i, r) in steps.enumerated() { #expect(l.bar.segs[0].contains(r) && l.world(at: r.midX) == i + 1 && r.width * k >= 12, "\(i) \(r) at \(s)") }
            #expect(l.world(at: 0) == 1 && l.world(at: st.w) == 10)
        }
    }
    @Test func world() {
        each { s, st, layout in for now in [nil, 0, 1, 2] {
            let l = layout.world(current: now), top = [l.back, l.mark, l.stars, l.night, l.trophy]
            check("world", s, top + l.plates); topRow("world", s, top); grid("world", s, top); grid("world", s, l.plates, x: false); gaps("world", s, top + l.plates)
            #expect(near(l.mark.maxX, l.stars.minX) && near(l.night.maxX, l.trophy.minX) && near(l.plates[0].minX, layout.m) && near(l.plates[2].maxX, st.w - layout.m) && near(l.plates[0].maxY, layout.foot), "\(s)")
            holds("stars", s, l.stars, [("162", 36), ("162", 24)])
            // three steps up from the left, each over its own plate, no ground under a plate
            for (a, b) in zip(l.slabs, l.slabs.dropFirst()) { #expect(b.mid.y < a.mid.y - 8 / st.scale, "\(s)") }
            for (r, p) in zip(l.slabs, l.plates) { #expect(near(r.mid.x, p.midX) && r.mid.y + r.width * 0.135 < p.minY && r.width > p.width * 0.8 && r.width < p.width + 2 * layout.far + 2 * layout.near, "\(r) \(p) at \(s)") }
            for (i, p) in l.plates.enumerated() {
                let go = l.go(i), whole = l.column(i, top: layout.bar)
                #expect(go.width > 87.99 && p.contains(go) && near(go.maxX, p.maxX) && whole.width > 87.99 && whole.minY >= layout.bar - 0.01 && near(whole.maxY, p.maxY), "\(s)")
                if let now, i != now { #expect(l.plates[now].width > p.width * 1.4 && l.slabs[now].width > l.slabs[i].width, "\(s)") }
            }
        } }
    }
    @Test func map() {
        each { s, st, layout in for holes in [9, 18] { do {
            let l = layout.map(holes: holes), top = [l.back, l.mark, l.stars, l.lost, l.practice]
            // the whole cell is the target
            check("map", s, l.bar, with: top + l.cells)
            topRow("map", s, top); grid("map", s, top + [l.bar.frame, l.bar.go]); gaps("map", s, top + l.cells + [l.bar.frame]); equal("map", s, l.cells); equal("counts", s, [l.stars, l.lost])
            #expect(l.cells.count == holes && near(l.cells[0].minX, layout.m) && near(l.cells[holes > 9 && !layout.short ? 5 : 8].maxX, st.w - layout.m), "\(s)")
            // most of a hole's picture shows in its cell (it is 360 by 436 and fills it)
            if holes == 18 { let shown = l.cells[0].width / l.cells[0].height * 436 / 360; #expect(min(shown, 1 / shown) > 0.6, "\(l.cells[0].size) at \(s)") }
            // TOT, the strokes, and how they stand on a chip
            line("strokes", s, l.bar.segs[0].insetBy(dx: layout.near, dy: 0), [[("TOT", 20), ("180", 36), ("+99", 26 * 1.6)]], k: l.bar.k)
        } } }
    }
    @Test func hud() {
        each { s, st, layout in for lefty in [false, true] { for tools in [2, 3] {
            let l = layout.hud(lefty: lefty, tools: tools)
            // a party and the hole of the day have no putt back; practice always has, and so has a hole played alone
            for right in [[layout.party(4).now, layout.party(4).order], [layout.mode(streak: true)], [layout.mode(streak: false), layout.mulligan(practice: true)], [layout.mulligan(practice: false)]] {
                let top = [l.home, l.hole, l.par, l.shot, l.far] + right
                check("hud", s, top + [l.tools, l.aim, l.pad]); topRow("hud", s, top); grid("hud", s, top + [l.tools, l.aim, l.pad]); gaps("hud", s, top + [l.tools, l.aim, l.pad])
            }
            #expect(near(l.pad.maxY, layout.foot) && near(l.aim.maxY, layout.foot), "\(s)")
            #expect(lefty ? near(l.pad.minX, layout.m) && near(l.aim.maxX, st.w - layout.m) : near(l.aim.minX, layout.m) && near(l.pad.maxX, st.w - layout.m), "\(s)")
            // HOLE, PAR and SHOT: three equal cells of one plate, each with room for its label and its largest figure
            equal("hud", s, [l.hole, l.par, l.shot]); #expect(near(l.hole.maxX, l.par.minX) && near(l.par.maxX, l.shot.minX), "\(s)")
            let cells: [(CGRect, [(String, Double)])] = [(l.hole, [("HOLE", 14.55), (FigureWidth.hole, 38)]), (l.par, [("PAR", 14.55), ("5", 32)]), (l.shot, [("SHOT", 14.55), (FigureWidth.strokes, 32)])]
            for (r, f) in cells {
                for (t, z) in f { #expect(r.width * st.scale >= FigureWidth.of(t, z) * (layout.short ? 1 : 1.375) + 16, "\(t) at \(s)") }
            }
            // the stroke's travel is the pad's: a finger wide, and 360 stage px of pull, never restyled
            #expect(l.pad.width > 119.99 && l.pad.height > 349, "\(l.pad.size) at \(s)")
        } } }
    }
    @Test func done() {
        each { s, st, l in
            for trio in [false, true] { for paid in [true, false] {
                let d = l.done(paid: paid, trio: trio)
                check("done", s, d.bar)
                check("done's top", s, [d.hole, d.chip, d.bar.frame] + d.stars, targets: false)
                topRow("done", s, [d.hole] + d.stars); grid("done", s, [d.hole, d.chip, d.bar.frame, d.bar.go]); gaps("done", s, [d.hole, d.chip, d.bar.frame]); stands("done", s, d.stand, l, bar: d.bar.frame)
                #expect(d.bar.segs.count == (paid ? 4 : 3))
                // the map and again are one kind, and stand still whatever the hole paid
                equal("done", s, Array(d.bar.segs.suffix(2))); #expect(d.bar.segs.last == l.done().bar.segs.last)
                holds("won", s, l.done().bar.segs[1], [("+999", 36), ("", 0), ("+1", 36)], icon: 56, k: d.bar.k)
                // one digit of strokes or two: clear of the chip, and left of the flag
                for w in [0.4, 0.7, ClubStand.widest] { let x = d.strokes(w); #expect(x - d.stand.unit * w / 2 >= d.chip.maxX + l.near - 0.02 && x + d.stand.unit * w / 2 <= d.stand.flag - l.near + 0.02, "\(w) at \(s)") }
                // the stars over the character; all of it inside the edges, so nothing goes under the island
                #expect(near(d.stars[1].midX, d.lead) && d.lead <= d.stand.buddy + 0.02)
                if trio { #expect(d.lead + d.flank + d.stand.unit * 0.33 <= st.w - l.m && d.lead - d.flank - d.stand.unit * 0.33 >= d.stand.flag, "\(s)") }
            } }
            let p = l.done(party: true)
            check("board bar", s, p.bar); line("done's line", s, p.hole, [[("", 0), ("3", 40)], [("HOLE", 20), ("18", 40)], [("PAR", 20), ("5", 40)]], icon: 28)
            // the leaderboard stands left of the middle, so the cup stays in view beside it
            for n in 2...4 {
                let b = l.board(n), k = st.scale
                check("board", s, b); check("board", s, [p.hole, b.frame, p.bar.frame], targets: false); gaps("board", s, [p.hole, b.frame, p.bar.frame]); grid("board", s, [b.frame], y: false)
                #expect(b.cols.map(\.of) == [.place, .player, .against, .thru, .tot, .hole(0)] && b.lines.count == n + 1, "\(s)")
                #expect(near(b.frame.minX, l.m) && b.frame.maxX <= st.w / 2 - l.near && near(b.frame.maxY, p.bar.frame.minY - l.near), "\(b.frame) at \(s)")
                #expect(b.lines[1] * k >= 32 && b.lines[0] * k >= 20, "\(b.lines[1] * k) at \(s)")
                for (c, (t, z)) in zip(b.cols, [("T4", 22), ("", 22), ("+12", 20 * 1.6), ("THRU", 14.55), ("110", 22), ("HOLE18", 14.55)] as [(String, CGFloat)]) { #expect(c.w * k >= FigureWidth.of(t, z) + 8, "\(t) in \(c.w * k) at \(s)") }
            }
        }
    }
    @Test func pass() {
        each { s, st, layout in
            let l = layout.pass
            for n in 2...4 { check("pass", s, [l.hole, l.ball, l.strip(n)], targets: false); #expect(near(l.strip(n).midX, st.w / 2) && near(l.ball.midX, st.w / 2), "\(s)") }
            topRow("pass", s, [l.hole]); #expect(near(l.strip(4).maxY, layout.foot), "\(s)")
            #expect(l.ball.width >= 240 && l.hole.width >= 200, "\(s) \(l)")
        }
    }
    @Test func card() {
        each { s, st, layout in for holes in [9, 18] { for players in [1, 2, 3, 4] { for onward in [false, true] {
            let l = layout.card(holes: holes, players: players, onward: onward), k = st.scale, boxes = l.tables.map(\.frame)
            check("card bar", s, l.bar)
            check("card", s, boxes + [l.total, l.info, l.bar.frame], targets: false)
            topRow("card", s, [l.total, l.info]); grid("card", s, [l.total, l.info, l.bar.frame, l.bar.go]); gaps("card", s, boxes + [l.total, l.info, l.bar.frame])
            // as a paper one: a nine on each, the second under the first; only a party on a phone has both on one line
            let nines: [[ClubLayout.Table.Col]] = [[.label] + (0..<9).map { .hole($0) }, (9..<18).map { .hole($0) }]
            let want: [[ClubLayout.Table.Col]] = holes == 9 ? [nines[0] + [.tot]] : players > 1 && layout.short ? [nines[0] + [.out] + nines[1] + [.back, .tot]] : [nines[0] + [.out], [.label] + nines[1] + [.back, .tot]]
            #expect(l.tables.map { $0.cols.map(\.of) } == want, "\(s)")
            // from the left edge to the right, and centred between the top row and the bar
            for t in l.tables { check("card", s, t); #expect(near(t.frame.minX, layout.m) && near(t.frame.maxX, st.w - layout.m) && t.lines.count == players + 2, "\(s)") }
            #expect(near(boxes[0].minY - layout.bar, l.bar.frame.minY - boxes.last!.maxY), "\(s)")
            // the two nines share their columns, hole over hole
            if l.tables.count == 2 { for (a, b) in zip(l.tables[0].cols.dropLast(), l.tables[1].cols) { #expect(near(a.x, b.x) && near(a.w, b.w), "\(s)") } }
            for t in l.tables {
                #expect(t.lines[0] * k >= 17.99 && t.lines[1] * k >= 16.99 && t.lines[2] * k >= (players == 1 ? 40 : 31.99), "\(t.lines.map { $0 * k }) at \(s)")
                for c in t.cols {
                    let z: CGFloat = players > 1 && layout.short ? 18 : 22, need: CGFloat
                    switch c.of { case .label: need = FigureWidth.of("HOLE", 14.55) + 6; case .hole: need = 28; case .tot: need = max(FigureWidth.of("110", z), FigureWidth.of("TOT", 14.55)) + 6; default: need = max(FigureWidth.of("88", z), FigureWidth.of("OUT", 14.55)) + 6 }
                    #expect(c.w * k >= need, "\(c.of) \(c.w * k) for \(need) at \(s)")
                }
            }
        } } } }
    }
    /// every button has its name under its picture, and every count its name over it: each fits the box it stands in with 5 clear
    /// either side, in points
    @Test func everythingHasItsName() {
        each { s, st, layout in
            let k = st.scale, q: CGFloat = layout.short ? 1 : 1.375
            func fits(_ words: [String], _ r: CGRect, _ size: CGFloat = 14.55) { for w in words { #expect(FigureWidth.of(w, size) * q + 10 <= r.width * k + 0.01, "\(w) in \(r.width * k) at \(s)") } }
            func part(_ r: CGRect, _ n: Int) -> CGRect { r.width >= r.height ? CGRect(x: r.minX, y: r.minY, width: r.width / CGFloat(n), height: r.height) : CGRect(x: r.minX, y: r.minY, width: r.width, height: r.height / CGFloat(n)) }
            func half(_ r: CGRect) -> CGRect { part(r, 2) }
            fits(["HOME"], layout.home.back); fits(["OPTIONS"], layout.home.settings)
            let mm = layout.menu; fits(["SHOP"], mm.shop); fits(["OPTIONS"], mm.options)
            let pk = layout.picker; fits(["RANDOM"], pk.random); fits(["COURSE"], part(pk.courses, 3)); fits(["WORLD 10"], pk.worlds[9])
            let ws = layout.worlds; fits(["STARS"], ws.stars); fits(["SHOP"], ws.shop)
            let w = layout.world(current: 1); fits(["WORLD"], w.mark); fits(["STARS"], w.stars); fits(["NIGHT"], w.night); fits(["TROPHIES"], w.trophy)
            let m = layout.map(holes: 18); fits(["WORLD", "COURSE"], half(m.mark)); fits(["STARS"], m.stars); fits(["GOLD"], m.lost); fits(["PRACTICE"], m.practice)
            // an extra has its emblem, 8, and its name, on one line
            #expect(24 * q + 8 + FigureWidth.of("COSMIC", 29) * q + 16 <= m.mark.width * k, "\(s)")
            let o = layout.options
            fits(["ON", "OFF"], half(o.sound)); fits(["DAY", "NIGHT"], half(o.night)); fits(["LEFT", "RIGHT"], half(o.hand)); fits(["ABOUT"], o.about)
            fits(["PLAYERS"], part(layout.multi.count, 3))
            #expect(o.titles.count == 3); for (t, b) in zip(o.titles, [o.sound, o.night, o.hand]) { #expect(near(t.minX, b.minX) && near(t.width, b.width) && near(t.maxY, b.minY) && t.height * k >= 24, "\(t) at \(s)") }
            #expect(o.titles[0].minY >= o.close.maxY, "\(s)")
            fits(["PUTTERS", "BALLS", "GOLD"], part(layout.shop(tabs: 4).tabs, 4), 13); fits(["MULLIGANS"], part(layout.shop(tabs: 4).tabs, 4), 12.4)
            fits(["TROPHIES"], layout.tracker.cup); fits(["BIRDIES", "EAGLES", "ALBATROSS", "ACES"], layout.tracker.totals[0])
            let p = layout.profiles; fits(["ERASE"], p.bin(0)); fits(["EDIT"], p.edit(0)); fits(["SWITCH", "PLAYING"], p.play(0))
            for lefty in [false, true] { for n in [2, 3] {
                let h = layout.hud(lefty: lefty, tools: n)
                fits(["MAP", "HOLES"], h.home); fits(["GUIDE", "SLOPE", "VIEW"], part(h.tools, n))
            } }
            fits(["PRACTICE", "TODAY"], layout.mode(streak: false))
        }
    }
    @Test func tracker() {
        each { s, st, layout in
            let l = layout.tracker, k = st.scale
            check("tracker", s, [l.close] + l.totals + [l.grid], in: l.sheet); check("cup", s, [l.cup, l.close] + l.totals)
            #expect(l.totals.count == 4 && l.totals[0].width * k >= 88, "\(s) \(l.totals[0].width * k)")
            equal("feats", s, l.totals); gaps("tracker", s, [l.cup, l.close, l.grid])
            #expect(near(l.sheet.midX, st.w / 2) && near(l.sheet.minY, layout.top) && near(l.sheet.maxY, layout.foot), "\(s)")
            let p = l.grid.minX - l.sheet.minX
            #expect(near(l.sheet.maxX - l.grid.maxX, p) && near(l.sheet.maxY - l.grid.maxY, p) && near(l.cup.minY - l.sheet.minY, p) && near(l.sheet.maxX - l.close.maxX, p), "\(s)")
        }
    }
}
