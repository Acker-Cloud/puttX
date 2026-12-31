// Holes rebuilt since they shipped (courses/editions.json): the best score, its ghost and all that is counted from best
// scores start again on them, and nothing else does. 7-1 to 7-3 and 9-1 are such holes, 1-1 to 1-3 are not.
import Foundation
import Testing
@testable import PuttXCore

@Suite(.rebuiltWorld7) struct RebuiltHoles {
    let cat = Catalog.shared
    /// a save of the shipped app: world 1 and six holes of course 7, with all there is to have on them
    private func shipped() -> TodaysSave {
        var p = TodaysSave()
        p.worlds = [1, 2, 3, 4, 5, 6, 7, 11, 21]
        for h in cat.holes(course: 1) { p.holes[h.key] = .init(best: h.par, stars: 2) }
        for n in 1...6 { p.holes["7-\(n)"] = .init(best: n == 2 ? 1 : 2, stars: n == 3 ? 1 : 3) }
        p.firsts = p.holes.keys.sorted(); p.lost = ["7-1": 1, "1-1": 1]; p.obj = ["7-1": 7, "7-2": 3]; p.coins = 321; p.coinsSpent = 40; p.owned = ["p1", "b1", "p2"]
        p.tally = ["birdie": 9, "ace": 1]; p.mulligans = 8; p.daily = DailyRecord(d: "2026-12-30", best: 2, streak: 4)
        p.ghosts = ["7-1": [[0, 0.5, 0], [0, 0.4, 0]], "1-1": [[0, 0.5, 0], [0, 0.4, 0]]]
        return p
    }
    /// a phone updated from the shipped app
    private func updated(_ c: FakeCloud, _ n: Int, _ p: TodaysSave) -> Phone {
        var t = 1000 * n
        let a = Phone(c, n) { t += 5; return t }
        a.local.held[TodaysPhone.key] = try! JSONEncoder().encode(p); a.launch()
        return a
    }

    @Test func theCatalogKnowsWhichTheyAre() {
        #expect(cat.runs("7-1") == "7-1@2" && cat.runs("1-1") == "1-1" && cat.runs("40-1") == "40-1")
        #expect(SaveBook.hole("7-1@2") == "7-1" && SaveBook.hole("7-1") == "7-1" && SaveBook.hole("7-1@x") == "7-1@x")
    }

    /// the update itself: everything is there but the scores
    @Test func onlyTheScoreStartsAgain() {
        let was = shipped(), a = updated(FakeCloud(), 1, was), p = a.progress
        for n in 1...6 { #expect(p.holes["7-\(n)"]?.best == nil && p.holes["7-\(n)"]?.stars == was.holes["7-\(n)"]!.stars && p.unlocked("7-\(n + 1)", catalog: cat)) }
        #expect(p.holes.count == 24 && p.holes["1-1"] == HoleRecord(best: cat.hole("1-1")!.par, stars: 2) && p.stars(course: 7, catalog: cat) == 16)
        var s = Seen(p), w = Seen(was); s.holes = [:]; w.holes = [:]
        #expect(s == w && Set(p.firsts ?? []) == Set(was.firsts!) && p.coinsSpent == 40)
        // the aces of old still count for the gold market
        #expect(p.goldFeat(.init(kind: "ace", n: 5), catalog: cat).n == 1)
        #expect(!p.holes.isEmpty && p.nextHole(catalog: cat) == "11-1")
    }
    @Test func aFinishSetsANewBestAndPaysNoSecondFirst() {
        let a = updated(FakeCloud(), 1, shipped()), coins = a.progress.coins
        func finish(_ k: String, _ s: Int, par: Int) -> Int { a.progress.record(k, score: s, par: par, catalog: cat); let n = a.progress.payFinish(k, score: s, par: par, shop: .shared); a.save(); return n }
        // four over: no stars, and the three from before stay
        #expect(finish("7-1", 10, par: 6) == Shop.shared.coinsFor(score: 10, par: 6, first: false))
        #expect(a.progress.holes["7-1"]?.best == 10 && a.progress.holes["7-1"]?.stars == 3)
        #expect(finish("7-1", 7, par: 6) == Shop.shared.coinsFor(score: 7, par: 6, first: false) && finish("7-1", 8, par: 6) == Shop.shared.coinsFor(score: 8, par: 6, first: false))
        #expect(a.progress.holes["7-1"]?.best == 7 && a.progress.finishGoals("7-1", bits: 7).coins == 0 && a.progress.findLost("7-1") == 0)
        // more stars than before still count
        _ = finish("7-3", 5, par: 6)
        #expect(a.progress.holes["7-3"] .map { $0.best == 5 && $0.stars == 3 } == true)
        // one never finished before pays its first
        #expect(finish("7-7", 6, par: 6) == Shop.shared.coinsFor(score: 6, par: 6, first: true) && a.progress.coins > coins)
        a.launch()
        #expect(a.progress.holes["7-1"]?.best == 7 && a.progress.holes["7-2"]?.best == nil)
    }
    /// what is read straight from a file, before anything is joined to it
    @Test func aSaveReadsBackAsItWas() throws {
        let a = updated(FakeCloud(), 1, shipped())
        a.finish("7-1", 5)
        let back = try JSONDecoder().decode(PlayerProgress.self, from: a.local.held[TodaysPhone.key]!)
        #expect(back.holes == a.progress.holes && back.holes["7-1"]?.best == 5)
        #expect(try JSONDecoder().decode(PlayerProgress.self, from: JSONEncoder().encode(shipped())).holes["7-1"]?.best == nil)
    }

    /// two updated phones and a third that is new: the new scores join as any do, the old ones are never one
    @Test func newScoresJoinLikeAnyOther() {
        let c = FakeCloud(), a = updated(c, 1, shipped()), b = updated(c, 2, shipped())
        settle(c)
        a.finish("7-1", 5); b.finish("7-1", 4); b.finish("7-2", 6)
        settle(c)
        let d = Phone(c, 3) { 1 }; settle(c); d.launch()
        for p in [a, b, d] { #expect(p.progress.holes["7-1"]?.best == 4 && p.progress.holes["7-2"]?.best == 6 && p.progress.holes["7-3"]?.best == nil && p.progress.holes["7-2"]?.stars == 3) }
        #expect(a.seen == b.seen && a.seen == d.seen)
    }

    /// one phone still on the shipped app, one updated: 7-1 finished on each, and every order of doing, sending and hearing it
    @Test func besideTheShippedAppInEveryOrder() {
        var runs = 0
        func play(_ order: [Int]) {
            runs += 1
            let c = FakeCloud(), start = shipped(), old = TodaysPhone(c)
            old.local.held[TodaysPhone.key] = try! JSONEncoder().encode(start); old.launch()
            let a = updated(c, 1, start)
            settle(c)
            for step in order {
                switch step {
                case 0: old.finish("7-1", 1)
                case 1: a.finish("7-1", 5)
                case 2: a.finish("7-7", 4)
                case 3: old.link.sendAll()
                case 4: old.link.takeAll()
                case 5: a.link.sendAll()
                default: a.link.takeAll()
                }
                let n = a.progress.holes["7-1"]!, s = old.progress.holes["7-1"]!
                #expect((n.best == nil || n.best == 5) && n.stars == 3 && s.stars == 3 && s.best <= 2, "\(order)")
            }
            #expect(settle(c, rounds: 20) != nil, "\(order) never went quiet"); a.launch(); old.launch(); settle(c, rounds: 20)
            // the shipped app has its own ace on the hole as it was, and the door 7-7 opens
            #expect(a.progress.holes["7-1"]?.best == 5 && old.progress.holes["7-1"]?.best == 1, "\(order)")
            if order.contains(2) { #expect(a.progress.holes["7-7"]?.best == 4 && old.progress.holes["7-7"] != nil, "\(order)") }
            #expect(!old.progress.holes.keys.contains { $0.contains("@") }, "it was shown a hole it does not have")
            // and it is updated in its turn: the same as the other
            let b = Phone(c, 2) { 9999 }
            b.local.held = old.local.held; c.links.removeAll { $0 === old.link }
            b.link.takeAll(); b.launch(); settle(c, rounds: 20); a.launch()
            #expect(b.seen == a.seen && b.progress.holes["7-1"]?.best == 5, "\(order)")
        }
        func each(_ left: [Int], _ done: [Int]) { if left.isEmpty { play(done) } else { for i in left.indices { var l = left; let x = l.remove(at: i); each(l, done + [x]) } } }
        each([0, 1, 3, 4, 5, 6], []); each([0, 2, 3, 5, 6], [1])
        #expect(runs == 840)
    }

    /// the shipped app was told of a hole finished only since it was rebuilt, and says so after an erase it has not heard of
    @Test func anEraseTakesBothAndTheShippedAppCannotBringThemBack() {
        let c = FakeCloud(), old = TodaysPhone(c)
        old.open(); old.finish("1-1", 2); old.finish("7-2", 4)
        let a = Phone(c, 1) { 7 }, b = Phone(c, 2) { 8 }
        settle(c)
        a.finish("7-1", 5); a.finish("7-2", 2); settle(c)
        #expect(old.seen.holes["7-1"] != nil && old.seen.holes["7-2"]?.best == 4 && b.seen.holes["7-2"]?.best == 2)
        a.erase(); old.finish("1-2", 3); settle(c, rounds: 20); a.launch(); b.launch(); settle(c, rounds: 20)
        #expect(Set(a.seen.holes.keys) == ["1-2"] && a.seen == b.seen, "\(a.seen)")
        // and what it plays on the hole as it was from then on is stars and an open door
        old.finish("7-2", 1); settle(c, rounds: 20)
        #expect(a.seen.holes["7-2"].map { $0.best == nil && $0.stars == 3 } == true && a.seen == b.seen)
    }

    /// the same from any past: the two new phones have heard everything, one erases, and the shipped app only repeats what it
    /// has been told, some of it for the first time
    @Test func anEraseHoldsWhateverTheShippedAppRepeats() {
        for seed in 0..<300 {
            var d = Dice(seed: UInt64(seed)), t = 0
            let c = FakeCloud(), old = TodaysPhone(c), a = Phone(c, 1) { t += 1; return t }, b = Phone(c, 2) { t += 1; return t }, all: [any Handset] = [old, a, b]
            for _ in 0..<12 {
                all[d.roll(3)].finish(["1-1", "7-1", "7-2"][d.roll(3)], 1 + d.roll(5))
                if d.roll(2) == 0 { let p = all[d.roll(3)]; p.link.sendAll(); all[d.roll(3)].link.takeAll() }
            }
            settle(c, rounds: 20); for p in all { p.launch() }; settle(c, rounds: 20)
            #expect(a.seen == b.seen && !a.seen.holes.isEmpty, "seed \(seed)")
            for _ in 0..<d.roll(4) {
                (d.roll(2) == 0 ? a : b).finish(["1-1", "7-1", "7-2", "7-3"][d.roll(4)], 1 + d.roll(5))
                a.link.sendAll(); b.link.takeAll(); b.link.sendAll(); a.link.takeAll(); if d.roll(2) == 0 { old.link.takeAll() }
            }
            (seed % 2 == 0 ? a : b).erase()
            for _ in 0..<12 { let p = all[d.roll(3)]; switch d.roll(4) { case 0: p.launch(); case 1: p.link.takeAll(); case 2: p.link.told(); default: p.link.sendAll() } }
            #expect(settle(c, rounds: 20) != nil, "seed \(seed)"); for p in all { p.launch() }; settle(c, rounds: 20)
            #expect(a.seen.holes.isEmpty && b.seen.holes.isEmpty && a.seen.coins == 0, "seed \(seed): \(a.seen)")
        }
    }

    @Test func aGhostOfTheHoleAsItWasNeverPlays() {
        let c = FakeCloud(), old = [[0, 0.5, 0], [0, 0.4, 0]], a = updated(c, 1, shipped())
        // even one putted under this build's physics, from a build in between
        a.progress.ghosts = ["7-1": old, "1-1": old]; a.save()
        #expect(a.progress.ghosts["7-1"] == nil && a.progress.ghost("7-1") == nil && a.progress.ghost("1-1") == (cat.hole("1-1")!.par <= 2 ? old : nil))
        let mine = (0..<5).map { [Double($0), 0.5, 0] }, best = a.progress.holes["7-1"]?.best
        a.progress.keepGhost("7-1", log: mine, score: 5, previousBest: best, auto: false); a.finish("7-1", 5)
        #expect(a.progress.ghost("7-1") == mine)
        // another phone still has the shorter one
        let b = updated(c, 2, shipped()); b.progress.ghosts = ["7-1": old]; b.finish("7-4", 6)
        settle(c); a.launch(); b.launch(); settle(c)
        #expect(a.progress.ghost("7-1") == mine && b.progress.ghost("7-1") == mine)
        // and one long enough to be of the new best is not taken for it, nor kept
        a.progress.ghosts["7-2"] = mine + mine; a.finish("7-2", 5)
        #expect(a.progress.ghost("7-2") == nil && a.progress.ghosts["7-2"] == nil)
    }

    /// a course's total and how it stands against par count the holes with a score as they are now
    @Test func aCardCountsOnlyNewScores() {
        var was = shipped()
        for h in cat.holes(course: 7) { was.holes[h.key] = .init(best: 1, stars: 3) }
        let a = updated(FakeCloud(), 1, was), holes = cat.holes(course: 7), done = holes.filter { cat.runs($0.key) != $0.key }
        // any hole of the course that is as it was keeps its score
        let same = holes.filter { cat.runs($0.key) == $0.key }, kept = same.count
        var card = a.progress.card(course: 7, catalog: cat)
        #expect(done.count > 3 && kept > 0 && card.holes == kept && card.total == kept && a.progress.stars(course: 7, catalog: cat) == 54)
        for h in done.prefix(3) { a.finish(h.key, h.par + 1) }
        card = a.progress.card(course: 7, catalog: cat)
        #expect(card.holes == kept + 3 && card.total == kept + done.prefix(3).reduce(0) { $0 + $1.par + 1 })
        #expect(card.against == 3 + same.reduce(0) { $0 + 1 - $1.par })
        for h in done { a.finish(h.key, h.par) }
        #expect(a.progress.card(course: 7, catalog: cat).holes == 18)
        #expect(a.progress.card(course: 8, catalog: cat) == (0, 0, 0))
    }

    /// a build with a hole rebuilt once more than here, or not at all: its runs are kept, stars and doors count, scores do not
    @Test func runsOnAnotherEditionAreKept() throws {
        var b = SaveBook()
        b.runs = ["7-1": [.init(best: 2, stars: 3, at: 1, by: 1)], "7-1@3": [.init(best: 3, stars: 1, at: 4, by: 2)], "7-2@3": [.init(best: 4, stars: 2, at: 5, by: 2)], "1-1@2": [.init(best: 5, stars: 1, at: 6, by: 2)]]
        b.clock = ["1": 1, "2": 6]
        var p = PlayerProgress(catalog: cat); p.book = b; p = PlayerProgress.joined([p])
        #expect(p.holes.mapValues { [$0.best ?? 0, $0.stars] } == ["7-1": [0, 3], "7-2": [0, 2], "1-1": [0, 1]])
        p.record("7-1", score: 6, par: 6, catalog: cat); p = p.signed(by: 9, at: 9)
        #expect(p.holes["7-1"]?.best == 6 && p.book?.runs.count == 5)
        let old = try SaveFormats.old(JSONEncoder().encode(p.forOlderBuilds()))
        #expect(old.holes["7-1"] == .init(best: 2, stars: 3) && old.holes["7-2"]?.best == 4 && Set(old.holes.keys) == ["7-1", "7-2", "1-1"])
        let odd = #"{"holes":{"7-1@":{"best":1,"stars":3},"@2":{"best":1,"stars":3},"7-1@99999999999999999999":{"best":1,"stars":3},"7-1@-2":{"best":1,"stars":3}},"ghosts":{"@":[[1,2,3]]},"phys":7}"#
        let q = try #require(SaveCodec.read(Data(odd.utf8)))
        #expect(PlayerProgress.joined([q, p]).holes["7-1"]?.best == 6)
    }
    /// a save whose book cannot be read: stars and doors, and no score that is not one
    @Test func whatCanBeSavedOfABrokenOneIsNoScore() throws {
        let c = FakeCloud(), a = updated(c, 1, shipped()); a.finish("7-1", 6); a.finish("7-7", 5)
        var j = try #require(try JSONSerialization.jsonObject(with: a.local.held[TodaysPhone.key]!) as? [String: Any])
        j["book"] = "written another way"
        let b = Phone(FakeCloud(), 2) { 1 }
        b.local.held[TodaysPhone.key] = try JSONSerialization.data(withJSONObject: j); b.launch()
        #expect(b.seen.holes.count == 25 && b.seen.holes["7-1"].map { $0.best == nil && $0.stars == 3 } == true && b.seen.holes["1-1"]?.best == a.seen.holes["1-1"]?.best && b.seen.holes["7-7"] != nil)
    }
}
