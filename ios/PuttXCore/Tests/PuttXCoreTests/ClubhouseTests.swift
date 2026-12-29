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
        #expect(ScoreText.relative(0) == "0")
        #expect(ScoreText.relative(3) == "+3")
        #expect(ScoreText.relative(-1) == "\u{2212}1")   // a true minus, never a hyphen
        #expect(ScoreText.relative(-12) == "\u{2212}12")
    }
    @Test func thousandsTakeAComma() {
        #expect(ScoreText.number(0) == "0" && ScoreText.number(999) == "999")
        #expect(ScoreText.number(1240) == "1,240")
        #expect(ScoreText.number(999_999) == "999,999")
        #expect(ScoreText.number(1_000_000) == "1,000,000")
    }
    /// a filled chip under par, an outline over it, plain at par
    @Test func marks() {
        #expect(ScoreMark(score: 3, par: 3) == .par)
        #expect(ScoreMark(score: 2, par: 3) == .under && ScoreMark(score: 2, par: 4) == .under && ScoreMark(score: 2, par: 5) == .under)
        #expect(ScoreMark(score: 4, par: 3) == .over && ScoreMark(score: 5, par: 3) == .over && ScoreMark(score: 9, par: 3) == .over)
        // a hole in one is a chip whatever the par
        for par in 1...5 { #expect(ScoreMark(score: 1, par: par) == .ace) }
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
            for r in [l.profiles.back, l.worlds.home, l.world(current: 0).back, l.map(holes: 18).back, l.shop(tabs: 4).back, l.hud(lefty: false, tools: 2).home, l.hud(lefty: true, tools: 2).home] { #expect(same(r, left), "\(r) at \(s)") }
            for r in [l.home.settings, l.worlds.shop] { #expect(same(r, right), "\(r) at \(s)") }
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
            check("home", s, h.bar, with: [h.profile, h.settings, l.touch(h.stand)])
            check("the top row", s, [h.logo, h.profile, h.settings, h.bar.frame], targets: false)
            grid("home", s, [h.logo, h.profile, h.settings, h.bar.frame, h.bar.go]); topRow("home", s, [h.logo, h.profile, h.settings])
            gaps("home", s, [h.logo, h.profile, h.settings, h.bar.frame]); stands("home", s, h.stand, l, bar: h.bar.frame)
            #expect(h.bar.segs.count == 4 && h.bar.go.minX == h.bar.frame.minX && h.bar.go.width >= h.bar.segs[0].width, "\(h.bar.go.width) at \(s)")
            // the day, the stars and the players are one kind; nothing on the bar moves when a number grows
            equal("home", s, Array(h.bar.segs[..<3]))
            holds("day", s, h.bar.segs[0], [(FigureWidth.day, 36)], k: h.bar.k)
            holds("stars", s, h.bar.segs[1], [(FigureWidth.stars, 36)], k: h.bar.k)
            holds("wallet", s, h.bar.segs[3], [(FigureWidth.coins, 36), ("", 0), (FigureWidth.balls, 36)], icon: 56, k: h.bar.k)
        }
        // an iPhone 17 Pro Max in points: the design's own numbers
        let l = ClubLayout(Layouts.stage(CGSize(width: 832, height: 419))).home, k = StageMetrics.minScale
        #expect(near(l.bar.frame.minY * k, 336) && near(l.bar.frame.height * k, 80) && near(l.settings.minX * k, 768))
        #expect(abs(l.stand.ground * k - 313) < 1 && abs(l.stand.unit * k - 206) < 1 && abs(l.stand.number(0.4) * k - 168) < 1 && abs(l.stand.buddy * k - 664) < 1)
    }
    @Test func shop() {
        each { s, st, layout in
            for tabs in [3, 4] {
                let l = layout.shop(tabs: tabs), k = st.scale
                check("shop", s, [l.back, l.tabs, l.wallet, l.action, l.grid])
                check("shop's left", s, [l.back, l.view, l.stats, l.action, l.grid], targets: false)
                grid("shop", s, [l.back, l.tabs, l.wallet, l.view, l.action, l.grid, l.ticks]); topRow("shop", s, [l.back, l.tabs, l.wallet])
                gaps("shop", s, [l.back, l.tabs, l.wallet, l.view, l.stats, l.action, l.grid])
                // the tabs stand on one plate, each a target of its own
                #expect(near(l.tabs.width / CGFloat(tabs), 88), "\(s)")
                #expect(l.view.height * k >= 87.99 && l.stats.height * k >= 63.99, "\(s) \(l.view)")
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

    /// a cup round the corner: its distance tag stays on the stage and beside the pad, and its caret leans to the cup
    @Test func distanceTagStaysInSight() {
        each { s, m, l in
            for lefty in [false, true] {
                for w in [CGFloat(118), 200] {
                    let pad = l.hud(lefty: lefty, tools: 3).pad
                    for cup in stride(from: CGFloat(-200), through: m.w + 200, by: 20) {
                        let t = l.pin(cup: cup, width: w, lefty: lefty), tag = CGRect(x: t.x - w / 2, y: pad.minY, width: w, height: 52)
                        #expect(tag.minX >= 12 && tag.maxX <= m.w - 12 && !tag.intersects(pad) && abs(t.caret) <= w / 2 - 24, "\(s) \(cup)")
                        if t.caret == 0 { #expect(t.x == cup) }
                    }
                    let mid = l.pin(cup: m.w / 2, width: w, lefty: lefty)
                    #expect(mid.x == m.w / 2 && mid.caret == 0)
                }
            }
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
            check("options", s, [l.close, l.players, l.sound, l.night, l.hand], in: l.panel); check("panel", s, [l.panel])
            gaps("options", s, [l.close, l.players, l.sound, l.night, l.hand]); equal("switches", s, [l.sound, l.night, l.hand])
            // centred on the screen, and one inset all round (rule 4)
            #expect(near(l.panel.midX, st.w / 2) && near(l.panel.midY * k, (st.h * k + st.below) / 2), "\(s)")
            let p = l.players.minX - l.panel.minX
            #expect(near(l.panel.maxX - l.players.maxX, p) && near(l.close.minY - l.panel.minY, p) && near(l.panel.maxY - l.hand.maxY, p) && near(l.panel.maxX - l.close.maxX, p), "\(s)")
            #expect(near(l.sound.minX, l.players.minX) && near(l.hand.maxX, l.players.maxX))
            for v in [p, l.panel.width, l.panel.height, l.players.width, l.players.height, l.sound.width, l.sound.height] { #expect(near((v * k / 8).rounded(), v * k / 8), "\(v * k) at \(s)") }
        }
    }
    /// the three cards used to run past an iPhone's safe area. A profile set to two or more has the player count
    /// between the bin and the way on, all on one plate under its own card
    @Test func profiles() {
        each { s, st, layout in for party in [false, true] {
            let l = layout.profiles, three = 0..<3
            check("profiles", s, [l.back] + l.cards + three.map(l.bin) + three.map { l.play($0, party: party) } + (party ? three.map(l.players) : []))
            #expect(l.cards.count == 3)
            topRow("profiles", s, [l.back]); grid("profiles", s, l.cards + l.plates, x: false); gaps("profiles", s, [l.back] + l.cards + l.plates); equal("profiles", s, l.cards)
            #expect(near(l.cards[0].minX, layout.m) && near(l.cards[2].maxX, st.w - layout.m) && near(l.plates[0].maxY, layout.foot), "\(s)")
            for i in three {
                check("plate", s, [l.bin(i), l.play(i, party: party)] + (party ? [l.players(i)] : []), in: l.plates[i])
                #expect(l.plates[i].minX == l.cards[i].minX && l.plates[i].width == l.cards[i].width && l.play(i, party: party).minX >= (party ? l.players(i) : l.bin(i)).maxX, "\(s)")
            }
        } }
    }
    /// with Reduce Motion the controls are live while the hole introduces itself, so its strip keeps off them
    @Test func introLeavesLiveControlsClear() {
        each { s, st, l in
            for lefty in [false, true] { for tools in [2, 3] {
                let h = l.hud(lefty: lefty, tools: tools), i = l.introBeside(lefty: lefty, tools: tools)
                check("still intro", s, [h.home, h.hole, h.strokes, h.aim, h.tools, h.pad, i])
                #expect(i.width >= 440, "\(s) \(i.width)")
            } }
            #expect(near(l.intro.midX, st.w / 2) && near(l.intro.maxY, l.foot), "\(s)")
        }
    }
    @Test func worlds() {
        each { s, st, layout in
            let l = layout.worlds, top = [l.home, l.stars, l.classic, l.bonus, l.shop]
            check("worlds", s, top + l.cards)
            grid("worlds", s, top); grid("worlds", s, [l.cards[0].union(l.cards[9])]); topRow("worlds", s, top); gaps("worlds", s, top + l.cards); equal("worlds", s, l.cards); equal("extras", s, [l.classic, l.bonus])
            holds("stars", s, l.stars, [(FigureWidth.stars, 36), (FigureWidth.stars, 24)])
            for r in l.cards { for wide in [0.4, 0.7, ClubStand.widest] { let q = l.stand(r, wide: wide); #expect(q.number - q.unit * wide / 2 >= 0 && q.unit <= q.ground && q.ground < r.height && q.buddy + q.unit * 0.47 <= r.width + 0.02 && q.number < q.buddy, "\(s)") }; #expect(abs(r.height - l.cards[0].height) < 0.03) }
            #expect(l.cards.count == 10 && near(l.cards[0].minX, layout.m) && near(l.cards[9].maxX, st.w - layout.m) && near(l.cards[9].maxY, layout.foot), "\(s)")
        }
    }
    @Test func world() {
        each { s, st, layout in for now in [nil, 0, 1, 2] {
            let l = layout.world(current: now), top = [l.back, l.mark, l.stars, l.night, l.trophy]
            check("world", s, top + l.cards); topRow("world", s, top); grid("world", s, top); grid("world", s, l.cards, x: false); gaps("world", s, top + l.cards)
            #expect(near(l.mark.maxX, l.stars.minX) && near(l.night.maxX, l.trophy.minX) && near(l.cards[2].maxX, st.w - layout.m) && near(l.cards[0].maxY, layout.foot), "\(s)")
            holds("stars", s, l.stars, [("162", 36), ("162", 24)])
            // three numbers on one ground line, over the row with the stars and the play plate
            for (i, r) in l.cards.enumerated() { let q = l.stand(r, now: i == now); #expect(near(q.ground, l.stand(l.cards[0], now: now == 0).ground) && q.ground <= r.height - l.corner.height && q.unit < q.ground - layout.near && l.corner.width > 87.99, "\(s)") }
            for (i, c) in l.cards.enumerated() where i != now { if let now { #expect(l.cards[now].width > c.width * 1.4) } }
        } }
    }
    @Test func map() {
        each { s, st, layout in for holes in [9, 18] { for neon in [false, true] {
            let l = layout.map(holes: holes, neon: neon), top = [l.back, l.mark, l.stars, l.lost, l.practice, l.players]
            // the whole cell is the target
            check("map", s, l.bar, with: top + l.cells)
            topRow("map", s, top); grid("map", s, top + [l.bar.frame, l.bar.go]); gaps("map", s, top + l.cells + [l.bar.frame]); equal("map", s, l.cells); equal("counts", s, [l.stars, l.lost])
            #expect(l.cells.count == holes && near(l.cells[0].minX, layout.m) && near(l.cells[8].maxX, st.w - layout.m), "\(s)")
            holds("strokes", s, l.bar.segs[0], [("180", 36), ("+99", 24)], k: l.bar.k)
        } } }
    }
    @Test func hud() {
        each { s, st, layout in for lefty in [false, true] { for tools in [2, 3] {
            let l = layout.hud(lefty: lefty, tools: tools)
            for right in [[layout.party(4).now, layout.party(4).order], [layout.mode(streak: true)]] {
                let top = [l.home, l.hole, l.strokes, l.mulligan] + right
                check("hud", s, top + [l.tools, l.aim, l.pad]); topRow("hud", s, top); grid("hud", s, top + [l.tools, l.aim, l.pad]); gaps("hud", s, top + [l.tools, l.aim, l.pad])
            }
            #expect(near(l.pad.maxY, layout.foot) && near(l.aim.maxY, layout.foot), "\(s)")
            #expect(lefty ? near(l.pad.minX, layout.m) && near(l.aim.maxX, st.w - layout.m) : near(l.aim.minX, layout.m) && near(l.pad.maxX, st.w - layout.m), "\(s)")
            holds("strokes", s, l.strokes, [(FigureWidth.strokes, 40)])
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
            check("board bar", s, p.bar); grid("board", s, [p.board]); gaps("board", s, [p.board, p.bar.frame])
            for n in 2...4 { check("board", s, p.players(n), in: p.board); equal("board", s, p.players(n)) }
            // docked low: the cup stays in view over it
            #expect(p.board.minY >= st.h * 0.5 - 0.01 && p.board.maxY < p.bar.frame.minY, "\(s)")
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
            let l = layout.card(holes: holes, players: players, onward: onward), k = st.scale
            check("card bar", s, l.bar)
            check("card", s, l.rows + [l.total, l.info, l.bar.frame] + (players > 1 ? [l.head] : []), targets: false)
            topRow("card", s, [l.total, l.info]); grid("card", s, [l.total, l.info, l.bar.frame, l.bar.go]); gaps("card", s, l.rows + [l.total, l.info, l.bar.frame] + (players > 1 ? [l.head] : []))
            #expect(l.rows.count == (players == 1 ? holes / 9 : players))
            // from the left edge to the right, and centred between the top row and the bar
            let y0 = players > 1 ? l.head.minY : l.rows[0].minY, y1 = l.rows.last!.maxY
            #expect(near(l.rows[0].minX, layout.m) && near(l.rows[0].maxX, st.w - layout.m) && near(y0 - layout.bar, l.bar.frame.minY - y1), "\(s)")
            // a numeral of 20 has room in every cell: on a solo row its hole, score and par stand over each other
            #expect(l.rows.allSatisfy { $0.height * k >= (players == 1 ? 75.99 : 31.99) } && l.cell * k >= 28, "rows \(l.rows[0].height * k) cells \(l.cell * k) at \(s)")
            #expect(abs(l.lab + l.cell * CGFloat(players == 1 ? 9 : holes) + l.tot - l.rows[0].width) < 0.01)
        } } } }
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
