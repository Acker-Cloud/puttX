// The Clubhouse look's testable parts: how scores are written and marked, who leads and what a tie
// does, and every screen's layout on every iPhone and iPad we ship to.
import Foundation
#if canImport(CoreGraphics)
import CoreGraphics
#endif
import Testing
@testable import PuttXCore

@Suite struct ScoreWriting {
    @Test func relativeScores() {
        #expect(ScoreText.relative(0) == "\u{00B1}0")
        #expect(ScoreText.relative(3) == "+3")
        #expect(ScoreText.relative(-1) == "\u{2212}1")   // a true minus, never a hyphen
        #expect(ScoreText.relative(-12) == "\u{2212}12")
    }
    @Test func thousandsPartWithAThinSpace() {
        #expect(ScoreText.number(0) == "0" && ScoreText.number(999) == "999")
        #expect(ScoreText.number(1240) == "1\u{202F}240")
        #expect(ScoreText.number(999_999) == "999\u{202F}999")
        #expect(ScoreText.number(1_000_000) == "1\u{202F}000\u{202F}000")
    }
    /// the web's markClass: a for an ace, e and b under par, nothing at par, o and d over
    @Test func marks() {
        #expect(ScoreMark(score: 3, par: 3) == .par)
        #expect(ScoreMark(score: 2, par: 3) == .circle)
        #expect(ScoreMark(score: 2, par: 4) == .doubleCircle && ScoreMark(score: 2, par: 5) == .doubleCircle)
        #expect(ScoreMark(score: 4, par: 3) == .box)
        #expect(ScoreMark(score: 5, par: 3) == .doubleBox && ScoreMark(score: 9, par: 3) == .doubleBox)
        // a hole in one is a disc whatever the par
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

@Suite struct Layouts {
    /// safe areas in points, landscape: iPhone SE, 16e, 17 Pro, Air, 17 Pro Max; iPad mini, 10th, 11 and 13 inch
    static let phones = [CGSize(width: 667, height: 375), CGSize(width: 750, height: 369), CGSize(width: 750, height: 381), CGSize(width: 776, height: 399), CGSize(width: 832, height: 419)]
    static let pads = [CGSize(width: 1133, height: 724), CGSize(width: 1180, height: 800), CGSize(width: 1210, height: 814), CGSize(width: 1376, height: 1012)]
    static let screens = phones + pads

    /// every rect on the stage, no two of them touching, every target at least 88 stage px both ways
    private func check(_ name: String, _ size: CGSize, _ rects: [CGRect], targets: Bool = true, in box: CGRect? = nil) {
        let st = StageMetrics.fit(size), stage = box ?? CGRect(origin: .zero, size: st.size)
        for (i, r) in rects.enumerated() {
            #expect(stage.insetBy(dx: -0.01, dy: -0.01).contains(r), "\(name) \(i) \(r) leaves \(stage) at \(size)")
            if targets { #expect(r.width > 87.99 && r.height > 87.99, "\(name) \(i) \(r) is a small target at \(size)") }
            for (j, q) in rects.enumerated() where j > i { #expect(!r.insetBy(dx: 0.01, dy: 0.01).intersects(q), "\(name) \(i) \(r) meets \(j) \(q) at \(size)") }
        }
    }

    @Test func theStageNeverShrinksAButtonUnder64Points() {
        for s in Layouts.screens {
            let st = StageMetrics.fit(s)
            #expect(st.scale * 88 >= 63.99)
            #expect(abs(st.w * st.scale - s.width) < 0.01 && abs(st.h * st.scale - s.height) < 0.01)
        }
    }
    @Test func home() {
        for s in Layouts.screens { let l = ClubLayout(StageMetrics.fit(s)).home; check("home", s, [l.go, l.courses, l.players, l.shop, l.profile, l.settings, l.daily]); check("logo", s, [l.logo, l.go, l.profile], targets: false) }
        // the design's own numbers, on its own stage
        let l = ClubLayout(StageMetrics(size: StageMetrics.design, scale: 1)).home
        #expect(l.go == CGRect(x: 48, y: 176, width: 496, height: 144) && l.shop == CGRect(x: 48, y: 538, width: 496, height: 90) && l.daily == CGRect(x: 704, y: 564, width: 472, height: 108))
    }
    @Test func shop() {
        for s in Layouts.screens {
            for tabs in [3, 4] {
                let l = ClubLayout(StageMetrics.fit(s)).shop(tabs: tabs)
                check("shop", s, [l.back, l.tabs, l.panel, l.prev, l.next])
                check("panel", s, [l.view, l.stats, l.action], targets: false, in: l.panel)
                #expect(l.action.height > 87.99 && l.tabs.width / CGFloat(tabs) > 87.99, "\(s)")
                #expect(l.view.height >= 120 && l.stats.height >= 104, "\(s)")
                // the picked card's ring (7 px) clears the tabs
                #expect(l.grid.minY - 7 > l.tabs.maxY, "\(s)")
                // the wallet has room for five figures and a count, clear of the tabs
                #expect(l.wallet.minX >= l.tabs.maxX + 8 && l.wallet.width >= 250, "\(s) \(l.wallet)")
                for kind in ["putter", "ball", "gold", "mull"] {
                    let n = l.cols(kind), one = kind == "mull", w = (l.grid.width - CGFloat(n - 1) * l.gap) / CGFloat(n), h = l.card(rows: one ? 1 : 2)
                    #expect(w > 87.99 && h > 119.99, "\(kind) \(s) \(w) \(h)")
                    #expect(l.grid.minY + (one ? h : 2 * h + l.gap) <= (one ? l.grid.maxY : l.prev.minY) + 0.01, "\(kind) \(s)")
                    #expect(l.grid.minX > l.panel.maxX && l.grid.maxX <= StageMetrics.fit(s).w)
                }
            }
        }
        // the market's panel: a taller picture over the six slot discs, and room for a feat's meter when one guards the item
        for s in Layouts.screens {
            for feat in [false, true] {
                let l = ClubLayout(StageMetrics.fit(s)).shop(tabs: 4, gold: true, feat: feat)
                check("market", s, [l.view, l.stats, l.action], targets: false, in: l.panel)
                #expect(l.view.maxY <= l.stats.minY && l.stats.maxY <= l.action.minY, "\(s)")
                #expect(l.view.height >= 120 && l.stats.height >= (feat ? 104 : 48), "\(s) \(l.view.height)")
            }
        }
        // the design's own numbers, on its own stage
        let design = ClubLayout(StageMetrics(size: StageMetrics.design, scale: 1)), l = design.shop(tabs: 4)
        #expect(design.shop(tabs: 4, gold: true).view.height == 316 && design.shop(tabs: 4, gold: true, feat: true).view.height == 262)
        #expect(l.panel == CGRect(x: 24, y: 136, width: 372, height: 540) && l.tabs == CGRect(x: 124, y: 20, width: 404, height: 100))
        #expect(l.view == CGRect(x: 34, y: 146, width: 352, height: 238) && l.action == CGRect(x: 42, y: 572, width: 336, height: 92))
        #expect(l.grid.minX == 416 && l.grid.width == 760 && l.cols("putter") == 5 && l.cols("ball") == 6 && l.card(rows: 2) == 214 && l.card(rows: 1) == 440)
    }

    /// a cup round the corner: its distance tag stays on the stage and beside the pad, and its caret leans to the cup
    @Test func distanceTagStaysInSight() {
        for s in Layouts.screens {
            let m = StageMetrics.fit(s), l = ClubLayout(m)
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
        for s in Layouts.screens {
            let m = StageMetrics.fit(s), l = ClubLayout(m)
            for lefty in [false, true] {
                let h = l.hud(lefty: lefty, tools: 3), x = m.w * (lefty ? 0.55 : 0.45)
                let ball = CGRect(x: x - 36, y: m.h * 0.78, width: 72, height: m.h * 0.05)
                #expect(!h.panel.intersects(ball) && !h.panel.intersects(h.pad) && !h.panel.intersects(h.aim), "\(s) \(lefty)")
                #expect(h.panel.maxY <= h.dock + 0.5)
            }
        }
    }

    @Test func options() {
        for s in Layouts.screens { let l = ClubLayout(StageMetrics.fit(s)).options; check("options", s, [l.close, l.players, l.sound, l.night, l.hand], in: l.panel); check("panel", s, [l.panel]) }
    }
    /// the three cards used to run past an iPhone's safe area
    @Test func profiles() {
        for s in Layouts.screens { let l = ClubLayout(StageMetrics.fit(s)).profiles; check("profiles", s, [l.back] + l.cards + l.bins + l.plays); #expect(l.cards.count == 3) }
    }
    /// a profile set to two or more: the player count stands between the bin and the way on, under its own card
    @Test func partyProfiles() {
        for s in Layouts.screens {
            let l = ClubLayout(StageMetrics.fit(s)).profiles
            check("party profiles", s, [l.back] + l.cards + l.party.flatMap { [$0.bin, $0.players, $0.play] })
            for (card, r) in zip(l.cards, l.party) { #expect(r.bin.minX >= card.minX - 0.01 && r.play.maxX <= card.maxX + 0.01 && r.players.minX > r.bin.maxX && r.play.minX > r.players.maxX, "\(s)") }
        }
        let r = ClubLayout(StageMetrics(size: StageMetrics.design, scale: 1)).profiles, x = r.cards[0].minX
        #expect(r.party[0].bin.minX == x + 12 && r.party[0].players.minX == x + 116 && r.party[0].play.minX == x + 220)
    }
    /// with Reduce Motion the controls are live while the hole introduces itself, so its strip keeps off them
    @Test func introLeavesLiveControlsClear() {
        for s in Layouts.screens {
            let l = ClubLayout(StageMetrics.fit(s))
            for lefty in [false, true] { for tools in [2, 3] {
                let h = l.hud(lefty: lefty, tools: tools), i = l.introBeside(lefty: lefty)
                check("still intro", s, [h.home, h.bug, h.aim, h.tools, h.pad, i])
                #expect(i.width >= 440, "\(s) \(i.width)")
            } }
        }
    }
    @Test func worlds() {
        for s in Layouts.screens { let l = ClubLayout(StageMetrics.fit(s)).worlds; check("worlds", s, [l.home, l.classic, l.bonus, l.stars, l.wallet, l.shop, l.settings] + l.cards); #expect(l.cards.count == 10) }
    }
    @Test func world() {
        for s in Layouts.screens { for now in [nil, 0, 1, 2] { let l = ClubLayout(StageMetrics.fit(s)).world(current: now); check("world", s, [l.back, l.badge, l.stars, l.night, l.trophy] + l.plaques) } }
    }
    @Test func map() {
        for s in Layouts.screens { for nines in [1, 2] {
            let l = ClubLayout(StageMetrics.fit(s)).map(nines: nines)
            check("map", s, [l.back, l.badge, l.stars, l.lost, l.practice, l.players, l.sheet, l.total, l.tee])
            // the whole column is the target
            let cols = (0..<(9 * nines)).map(l.column)
            check("columns", s, cols + (0..<nines).map(l.totals).map { $0.insetBy(dx: -4, dy: 0) }.map { CGRect(x: $0.minX + 4, y: $0.minY, width: $0.width - 4, height: $0.height) }, targets: false, in: l.sheet)
            for c in cols { #expect(c.width >= 87.9 && c.height >= 88) }
        } }
    }
    @Test func hud() {
        for s in Layouts.screens { for lefty in [false, true] { for tools in [2, 3] {
            let l = ClubLayout(StageMetrics.fit(s)).hud(lefty: lefty, tools: tools)
            check("hud", s, [l.home, l.bug, l.mulligan, l.chip, l.tools, l.aim, l.pad])
            // the pad's size is the stroke's: never restyled
            #expect(l.pad.size == CGSize(width: 120, height: 360))
        } } }
    }
    @Test func done() {
        for s in Layouts.screens {
            let l = ClubLayout(StageMetrics.fit(s)).done
            check("done", s, [l.map, l.retry, l.next], in: l.card)
            check("done parts", s, [l.spine, l.score, l.goals, l.map, l.retry, l.next], targets: false, in: l.card)
            for n in 2...4 { check("board", s, l.players(n) + [l.spine, l.retry, l.next], targets: false, in: l.card) }
            // docked low: the cup stays in view over it
            #expect(l.card.minY >= StageMetrics.fit(s).h * 0.5)
        }
    }
    @Test func pass() {
        for s in Layouts.screens { let l = ClubLayout(StageMetrics.fit(s)).pass; check("pass", s, [l.hole, l.outerRing, l.strip(4)], targets: false) }
    }
    @Test func card() {
        for s in Layouts.screens { for nines in [1, 2] { for rows in [1, 2, 3, 4] {
            let l = ClubLayout(StageMetrics.fit(s)).card(nines: nines, players: rows)
            check("card", s, (0..<nines).map(l.nine) + [l.rail, l.map, l.next], targets: false, in: l.sheet)
            #expect(l.map.width >= 88 && l.map.height >= 88 && l.next.width >= 88 && l.next.height >= 88)
            // a numeral of 20 has room in every cell
            #expect(l.rowH >= 26 && l.cell >= 40, "rows \(l.rowH) cells \(l.cell) at \(s)")
        } } }
    }
    @Test func tracker() {
        for s in Layouts.screens { let l = ClubLayout(StageMetrics.fit(s)).tracker; check("tracker", s, [l.close] + l.totals + [l.grid], targets: false, in: l.sheet); #expect(l.close.width >= 88 && l.totals.count == 4) }
    }
}
