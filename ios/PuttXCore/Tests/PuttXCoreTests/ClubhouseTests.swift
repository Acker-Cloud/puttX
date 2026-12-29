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
    /// a bar: its segments and its main action side by side from one end to the other, every one a target
    private func check(_ name: String, _ size: CGSize, _ b: ClubBar, with others: [CGRect] = []) {
        check(name, size, b.segs + [b.go] + others)
        check(name + " bar", size, b.segs + [b.go], in: b.frame)
        #expect(abs((b.segs + [b.go]).reduce(0) { $0 + $1.width } - b.frame.width) < 0.01, "\(name) \(size)")
    }
    /// nothing at the top touches the edge, and the bar keeps off the foot
    @Test func theEdgesStayClear() {
        for s in Layouts.screens {
            let st = StageMetrics.fit(s), l = ClubLayout(st)
            #expect(st.s(l.top) >= 17 && l.home.logo.minY >= l.top && l.home.bar.frame.maxY <= st.h - 8, "\(s)")
            // a phone without side insets of its own (667 points) is given a margin
            #expect(l.m >= (l.short && s.width > 700 ? 0 : 16), "\(s)")
        }
    }
    @Test func home() {
        for s in Layouts.screens {
            let l = ClubLayout(StageMetrics.fit(s)).home
            check("home", s, l.bar, with: [l.profile, l.settings])
            check("figures", s, [l.logo, l.num, l.bar.frame, l.profile], targets: false)
            #expect(l.bar.segs.count == 4 && l.bar.go.minX == l.bar.frame.minX)
        }
        // the design's own numbers, on its own stage
        let l = ClubLayout(StageMetrics(size: StageMetrics.design, scale: 1)).home
        #expect(l.bar.frame == CGRect(x: 30, y: 563, width: 1140, height: 107) && l.bar.go.width == 324 && l.size == 256 && l.settings == CGRect(x: 1082, y: 30, width: 88, height: 88))
    }
    @Test func shop() {
        for s in Layouts.screens {
            for tabs in [3, 4] {
                let l = ClubLayout(StageMetrics.fit(s)).shop(tabs: tabs)
                check("shop", s, [l.back, l.tabs, l.action, l.grid])
                check("shop's left", s, [l.back, l.view, l.stats, l.action, l.grid], targets: false)
                #expect(l.action.height > 87.99 && (l.tabs.width - 14) / CGFloat(tabs) > 87.99, "\(s)")
                #expect(l.view.height >= 120 && l.stats.height >= 104, "\(s) \(l.view)")
                // the picked card's ring (4 px) clears the tabs
                #expect(l.grid.minY - 4 > l.tabs.maxY, "\(s)")
                // the wallet has room for five figures and a count, clear of the tabs
                #expect(l.wallet.minX >= l.tabs.maxX + 8 - 0.01 && l.wallet.width >= 250, "\(s) \(l.wallet)")
                for kind in ["putter", "ball", "gold", "mull"] {
                    let n = l.cols(kind), one = kind == "mull", w = (l.grid.width - CGFloat(n - 1) * l.gap) / CGFloat(n), h = l.card(rows: one ? 1 : 2)
                    #expect(w > 87.99 && h > 119.99, "\(kind) \(s) \(w) \(h)")
                    // two rows leave the page's ticks their 24
                    #expect(l.grid.minY + (one ? h : 2 * h + l.gap + 24) <= l.grid.maxY + 0.01, "\(kind) \(s)")
                    #expect(l.grid.minX > l.view.maxX && l.grid.maxX <= StageMetrics.fit(s).w)
                }
            }
        }
        // the design's own numbers, on its own stage
        let l = ClubLayout(StageMetrics(size: StageMetrics.design, scale: 1)).shop(tabs: 4)
        #expect(l.view == CGRect(x: 30, y: 144, width: 454, height: 248) && l.action == CGRect(x: 30, y: 582, width: 454, height: 88))
        #expect(l.grid == CGRect(x: 508, y: 144, width: 662, height: 526) && l.cols("putter") == 5 && l.cols("gold") == 4 && l.card(rows: 2) == 245 && l.card(rows: 1) == 440)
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
    /// the three cards used to run past an iPhone's safe area. A profile set to two or more has the player count
    /// between the bin and the way on, all on one plate under its own card
    @Test func profiles() {
        for s in Layouts.screens { for party in [false, true] {
            let l = ClubLayout(StageMetrics.fit(s)).profiles, three = 0..<3
            check("profiles", s, [l.back] + l.cards + three.map(l.bin) + three.map { l.play($0, party: party) } + (party ? three.map(l.players) : []))
            #expect(l.cards.count == 3)
            for i in three {
                check("plate", s, [l.bin(i), l.play(i, party: party)] + (party ? [l.players(i)] : []), in: l.plates[i])
                #expect(l.plates[i].minX == l.cards[i].minX && l.plates[i].width == l.cards[i].width && l.play(i, party: party).minX >= (party ? l.players(i) : l.bin(i)).maxX, "\(s)")
            }
        } }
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
        for s in Layouts.screens { let l = ClubLayout(StageMetrics.fit(s)).worlds; check("worlds", s, [l.home, l.stars, l.classic, l.bonus, l.shop] + l.cards); #expect(l.cards.count == 10 && l.stars.width >= 290, "\(s)") }
    }
    @Test func world() {
        for s in Layouts.screens { for now in [nil, 0, 1, 2] {
            let l = ClubLayout(StageMetrics.fit(s)).world(current: now)
            check("world", s, [l.back, l.badge, l.night, l.trophy] + l.cards)
            for (i, c) in l.cards.enumerated() where i != now { if let now { #expect(l.cards[now].width > c.width * 1.4) } }
        } }
    }
    @Test func map() {
        for s in Layouts.screens { for holes in [9, 18] {
            let l = ClubLayout(StageMetrics.fit(s)).map(holes: holes)
            // the whole cell is the target
            check("map", s, l.bar, with: [l.back, l.badge, l.practice, l.players] + l.cells)
            #expect(l.cells.count == holes)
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
            let l = ClubLayout(StageMetrics.fit(s)), H = StageMetrics.fit(s).h
            for pay in 0...2 {
                let d = l.done(pay: pay)
                check("done", s, d.bar)
                check("done figures", s, [d.hole, d.num, d.bar.frame], targets: false)
                #expect(d.bar.segs.count == (pay == 0 ? 3 : 4))
                // the course stays in view: nothing but figures over the bar, and those keep to the left
                #expect(d.bar.frame.minY >= H * 0.5 && d.num.maxX <= StageMetrics.fit(s).w * 0.75, "\(s)")
            }
            let p = l.done(pay: 0, party: true)
            check("board bar", s, p.bar)
            for n in 2...4 { check("board", s, p.players(n), in: p.board) }
            // docked low: the cup stays in view over it
            #expect(p.board.minY >= H * 0.5 - 0.01 && p.board.maxY < p.bar.frame.minY, "\(s)")
        }
    }
    @Test func pass() {
        for s in Layouts.screens { let l = ClubLayout(StageMetrics.fit(s)).pass; check("pass", s, [l.hole, l.ball, l.strip(4)], targets: false); #expect(l.ball.width >= 240 && l.hole.width >= 200, "\(s) \(l)") }
    }
    @Test func card() {
        for s in Layouts.screens { for holes in [9, 18] { for players in [1, 2, 3, 4] { for onward in [false, true] {
            let l = ClubLayout(StageMetrics.fit(s)).card(holes: holes, players: players, onward: onward)
            check("card bar", s, l.bar)
            check("card", s, l.rows + [l.total, l.info, l.bar.frame] + (players > 1 ? [l.head] : []), targets: false)
            #expect(l.rows.count == (players == 1 ? holes / 9 : players))
            // a numeral of 20 has room in every cell: on a solo row its hole, score and par stand over each other
            #expect(l.rows.allSatisfy { $0.height >= (players == 1 ? 120 : 50) } && l.cell >= 39.5, "rows \(l.rows[0].height) cells \(l.cell) at \(s)")
            #expect(abs(l.lab + l.cell * CGFloat(players == 1 ? 9 : holes) + l.tot - l.rows[0].width) < 0.01)
        } } } }
    }
    @Test func tracker() {
        for s in Layouts.screens { let l = ClubLayout(StageMetrics.fit(s)).tracker; check("tracker", s, [l.close] + l.totals + [l.grid], in: l.sheet); #expect(l.totals.count == 4 && l.totals[0].width >= 130, "\(s)") }
    }
}
