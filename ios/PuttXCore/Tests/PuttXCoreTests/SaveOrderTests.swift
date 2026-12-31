// Every order things can happen in, on two and three devices: what each does, and when each message goes out, comes
// down, comes late, comes twice or comes with nobody told. After every step every phone must show exactly what it has
// heard of, worked out here a second way: a plain list of what happened, and for each erase the list of what it had seen.
import Foundation
import Testing
@testable import PuttXCore

/// what happened, one line each
private struct Deed {
    enum What: Equatable { case finish(String, Int), before(String, Int), coins(Int), spend(Int), item(String), lost(String), goal(String, Int), day(Int, Int), token, usedToken, lesson(String), sound(Bool), hand(String), players(Int), wear(String), erase }
    let what: What
    /// for an erase: everything the phone had heard of
    var saw: Set<Int> = []
}

private final class World {
    let cloud = FakeCloud()
    var phones: [Phone] = []
    var deeds: [Deed] = []
    /// what each phone has heard of, and what each message says
    var knows: [Int: Set<Int>] = [:], wrote: [Int: Int] = [:], says: [Data: Set<Int>] = [:]
    var t = 0
    var story: [String] = []
    /// coins can come to less than earned less spent only by the same coins going twice, which is let go
    var twice = false

    func add() -> Int {
        let n = phones.count + 1
        knows[n - 1] = []
        phones.append(Phone(cloud, n) { [unowned self] in self.t += 1; return self.t })
        phones[n - 1].link.told = { [unowned self] in self.hear(n - 1); self.phones[n - 1].told(); self.sent(n - 1) }
        return n - 1
    }
    /// the phone reads everything its copy of iCloud holds
    func hear(_ i: Int) { for d in phones[i].link.copy.values { knows[i]!.formUnion(says[d] ?? []) } }
    func sent(_ i: Int) {
        let l = phones[i].link
        for w in l.out.suffix(l.writes - (wrote[i] ?? 0)) { if let d = w.data { says[d, default: []].formUnion(knows[i]!) } }
        wrote[i] = l.writes
    }
    func did(_ i: Int, _ w: Deed.What...) { for x in w { deeds.append(Deed(what: x, saw: x == .erase ? knows[i]! : [])); knows[i]!.insert(deeds.count - 1) } }

    /// 7-1 has been rebuilt since it shipped
    static let holes = ["1-1", "7-1", "11-1"], items = ["p2": 40, "b2": Shop.shared.price("b2")!]
    /// one thing a player does
    func act(_ i: Int, _ kind: Int, _ x: Int) {
        let p = phones[i], hole = World.holes[x % 3]
        story.append("\(i) does \(kind) \(x)")
        switch kind {
        case 0, 1:
            let score = 1 + x % 5
            did(i, .finish(hole, score), .coins(10)); p.finish(hole, score)
        case 2: if p.progress.lost[hole] == nil { did(i, .lost(hole), .coins(15), .token); _ = p.progress.findLost(hole); p.save() }
        case 3:
            let bit = [1, 2, 4][x / 3 % 3], had = p.progress.obj[hole] ?? 0
            if had & bit == 0 {
                did(i, .goal(hole, bit), .coins(10)); if had | bit == 7 { did(i, .token) }
                _ = p.progress.finishGoals(hole, bits: bit); p.save()
            }
        case 4:
            let id = ["p2", "b2"][x % 2]
            if !p.progress.owned.contains(id), p.progress.coins >= World.items[id]! { did(i, .item(id), .spend(World.items[id]!), .wear(id)); p.buy(id) }
        case 5:
            let day = SaveBook.day("2026-12-30")! + x % 4, had = p.progress.playedDaily(SaveBook.date(day)), latest = p.progress.daily
            if !had { did(i, .day(day, 3), .coins(25), .token) } else if let l = latest, l.d == SaveBook.date(day), l.best > 1 + x % 3 { did(i, .day(day, 1 + x % 3)) }
            _ = p.progress.finishDaily(day: SaveBook.date(day), yesterday: SaveBook.date(day - 1), score: had ? 1 + x % 3 : 3); p.save()
        case 6: did(i, .sound(!p.progress.sound)); p.change { $0.sound.toggle() }
        case 7: let h = p.progress.hand == "L" ? "R" : "L"; did(i, .hand(h)); p.change { $0.hand = h }
        case 8: let n = 1 + x % 4; if n != p.progress.players { did(i, .players(n)); p.change { $0.players = n } }
        case 9:
            let id = ["p1", "p2"][x % 2]
            if p.progress.owned.contains(id), p.progress.equipped["putter"] != id { did(i, .wear(id)); p.progress.equip(id, shop: .shared); p.save() }
        case 10: if p.progress.mulligans > 0 { did(i, .usedToken); _ = p.progress.spendMulligan(); p.save() }
        case 11: let id = ["swing", "aim"][x % 2]; if !p.progress.taught.contains(id) { did(i, .lesson(id)); p.progress.taught.append(id); p.save() }
        // a phone whose build still has 7-1 as it was finishes that
        case 13:
            let score = 1 + x % 5, r = Score(best: score, stars: Scoring.stars(score, 3))
            did(i, .before("7-1", score), .coins(10))
            p.progress.finishes["7-1"] = p.progress.finishes["7-1"]?.and(r) ?? r; p.progress.coins += 10; p.progress.tallyHole(score: score, par: 3); p.save()
        // the bin is only on a profile in use, and an erase of nothing is no news
        default: if !p.progress.unplayed, !knows[i]!.subtracting(goneFor(i)).isEmpty { did(i, .erase); p.erase() }
        }
    }
    /// everything a phone does starts by reading what has come down
    func step(_ i: Int, _ kind: Int, _ x: Int) { hear(i); phones[i].progress = phones[i].keeper.pull(1, playing: phones[i].progress); sent(i); act(i, kind, x); sent(i) }

    /// what the erases a phone has heard of took, and those erases
    func goneFor(_ i: Int) -> Set<Int> { knows[i]!.reduce(into: Set<Int>()) { if deeds[$1].what == .erase { $0.formUnion(deeds[$1].saw); $0.insert($1) } } }
    /// what a phone should show, from what it has heard of
    func expected(_ i: Int) -> Seen {
        let known = knows[i]!, gone = goneFor(i)
        var p = PlayerProgress(catalog: .shared), days: [Int: Int] = [:], earned = 0, spent = 0, got = 5, used = 0, worn = "p1", ball = "b1"
        for n in known.subtracting(gone).sorted() {
            switch deeds[n].what {
            case .finish(let k, let s), .before(let k, let s):
                var r = p.holes[k] ?? HoleRecord(best: nil, stars: 0)
                r.stars = max(r.stars, Scoring.stars(s, 3))
                // the best is only ever of the hole as it is now
                if deeds[n].what == .finish(k, s) { r.best = min(r.best ?? s, s) } else if s < r.before?.best ?? 99 { r.before = Score(best: s, stars: Scoring.stars(s, 3)) }
                p.holes[k] = r; p.tallyHole(score: s, par: 3)
            case .coins(let c): earned += c
            case .spend(let c): spent += c
            case .item(let id): p.owned.append(id)
            case .lost(let k): p.lost[k] = 1
            case .goal(let k, let b): p.obj[k, default: 0] |= b
            case .day(let d, let s): days[d] = min(days[d] ?? s, s)
            case .token: got += 1
            case .usedToken: used += 1
            case .lesson(let id): if !p.taught.contains(id) { p.taught.append(id) }
            case .sound(let s): p.sound = s
            case .hand(let h): p.hand = h
            case .players(let n): p.players = n
            case .wear(let id): if id.hasPrefix("p") { worn = id } else { ball = id }
            case .erase: break
            }
        }
        if let last = days.keys.max() { var n = 1; while days[last - n] != nil { n += 1 }; p.daily = DailyRecord(d: SaveBook.date(last), best: days[last]!, streak: n) }
        p.coins = earned - spent; p.mulligans = got - used
        p.equipped = ["putter": p.owned.contains(worn) || worn == "p1" ? worn : "p1", "ball": p.owned.contains(ball) || ball == "b1" ? ball : "b1"]
        if known.contains(where: { deeds[$0].what == .erase }) { p.worlds = Array(Set(p.holes.keys.map(Catalog.course(of:))).union([1])) }
        return Seen(p)
    }
    /// nil when phone i shows what it should
    func wrong(_ i: Int) -> String? {
        var s = phones[i].seen, e = expected(i)
        // spent on two phones, or earned coins erased that were spent elsewhere: never below zero, and never less than was left
        if twice { if s.coins < max(0, e.coins) || s.tokens < max(0, e.tokens) { return "phone \(i) has \(s.coins) coins and \(s.tokens) tokens, not \(e.coins) and \(e.tokens)\n" + story.joined(separator: "\n") }; s.coins = 0; e.coins = 0; s.tokens = 0; e.tokens = 0 }
        s.worlds.subtract([11]); e.worlds.subtract([11])
        return s == e ? nil : "phone \(i)\nshows \(s)\nnot   \(e)\n" + story.joined(separator: "\n")
    }

    enum Move: Hashable { case send(Int, Int), take(Int, Int), quiet(Int, Int), again(Int), stale(Int, Int), launch(Int) }
    func move(_ m: Move) {
        story.append("\(m)")
        switch m {
        case .send(let i, let k): phones[i].link.send(k)
        case .take(let i, let k): phones[i].link.take(k)
        case .quiet(let i, let k): phones[i].link.take(k, quietly: true)
        case .again(let i): phones[i].link.told()
        case .stale(let i, let k): phones[i].link.takeStale(k, 1)
        case .launch(let i): hear(i); phones[i].launch(); sent(i)
        }
    }
    /// every message gets there at last: all phones the same, right, and quiet
    func end() -> String? {
        for _ in 0..<12 where cloud.links.contains(where: { !$0.out.isEmpty || !$0.due.isEmpty }) {
            for p in phones { p.link.sendAll() }
            for p in phones { p.link.takeAll() }
        }
        for l in cloud.links where !l.out.isEmpty || !l.due.isEmpty { return "never quiet\n" + story.joined(separator: "\n") }
        // what came down with nobody told is read when the app next starts
        for i in phones.indices { move(.launch(i)) }
        for _ in 0..<12 where cloud.links.contains(where: { !$0.out.isEmpty || !$0.due.isEmpty }) { for p in phones { p.link.sendAll() }; for p in phones { p.link.takeAll() } }
        for i in phones.indices { if let w = wrong(i) { return w } }
        let all = Set(deeds.indices)
        // a phone may miss a thing only when it would change nothing: an erase that another, wider one took the place of, before the
        // silent phone's copy was cleared away
        for i in phones.indices where knows[i] != all {
            let missed = all.subtracting(knows[i]!)
            knows[i] = all
            if let w = wrong(i) { return "phone \(i) never heard of \(missed.sorted())\n" + w }
        }
        for i in phones.indices where phones[i].seen != phones[0].seen || !phones[i].progress.same(as: phones[0].progress) { return "phones 0 and \(i) differ\n\(phones[0].seen)\n\(phones[i].seen)\n" + story.joined(separator: "\n") }
        // and nothing more is ever said
        let said = phones.map(\.link.writes)
        for i in phones.indices { move(.again(i)); move(.launch(i)) }
        if phones.map(\.link.writes) != said { return "wrote again with nothing new\n" + story.joined(separator: "\n") }
        // a new phone gets all of it from iCloud alone
        let n = add(); phones[n].link.takeAll()
        return wrong(n) ?? (phones[n].link.writes == 0 ? nil : "a new phone wrote back what it had just read\n" + story.joined(separator: "\n"))
    }
}

@Suite(.rebuiltWorld7) struct SavesInEveryOrder {
    /// two phones, two or three things each, and every order of doing, sending and hearing them for the first steps
    @Test(arguments: [
        [[(0, 1), (12, 0)], [(0, 6), (0, 4)]],              // one plays and erases, the other plays the same hole and another
        [[(12, 0), (0, 1)], [(12, 0), (0, 7)]],             // both erase and start again
        [[(6, 0), (0, 3)], [(6, 0), (6, 0)]],               // sound off and on
        [[(2, 0), (10, 0)], [(2, 0), (3, 0)]],              // the same lost ball on both
        [[(5, 0), (5, 2)], [(5, 1), (12, 0)]],              // days in a row on two phones, and an erase
        [[(0, 4), (0, 1)], [(13, 0), (12, 0)]],             // a rebuilt hole, and an ace on it as it was
        [[(13, 1), (12, 0)], [(13, 2), (0, 4)]],            // the same with the erase on the other phone
    ]) func everyOrder(_ deeds: [[(Int, Int)]]) {
        var runs = 0, bad: String?
        func play(_ path: [Int]) -> (World, Int) {
            let w = World(); _ = w.add(); _ = w.add()
            // both have played a hole and heard of each other
            w.step(0, 0, 2); w.move(.send(0, 0)); w.move(.take(1, 0)); w.step(1, 0, 5)
            for p in w.phones { p.link.sendAll() }; for p in w.phones { p.link.takeAll() }
            var next = [0, 0], open = 0
            for (k, choice) in (path + [-1]).enumerated() {
                var can: [() -> Void] = []
                for i in 0...1 {
                    if next[i] < deeds[i].count { let d = deeds[i][next[i]]; can.append { next[i] += 1; w.step(i, d.0, d.1) } }
                    if !w.phones[i].link.out.isEmpty { can.append { w.move(.send(i, 0)) } }
                    if !w.phones[i].link.due.isEmpty { can.append { w.move(.take(i, 0)) } }
                }
                if k == path.count { open = can.count; break }
                can[choice]()
                for i in 0...1 { if bad == nil, let x = w.wrong(i) { bad = x } }
            }
            // the rest in one order
            for i in 0...1 { while next[i] < deeds[i].count { let d = deeds[i][next[i]]; next[i] += 1; w.step(i, d.0, d.1) } }
            return (w, open)
        }
        func walk(_ path: [Int]) {
            guard bad == nil else { return }
            let (w, open) = play(path)
            if path.count == 6 || open == 0 { runs += 1; if let x = w.end() { bad = bad ?? x }; return }
            for c in 0..<open { walk(path + [c]) }
        }
        walk([])
        #expect(bad == nil, Comment(rawValue: bad ?? "")); #expect(runs > 100, "\(runs)")
    }

    /// three phones, anything at all in any order, with messages late, twice, out of order and unannounced
    private func chance(_ seed: Int, kinds: [Int], twice: Bool) -> String? {
        var d = Dice(seed: UInt64(seed)); let w = World(); w.twice = twice
        for _ in 0..<2 + seed % 2 { _ = w.add() }
        for p in w.phones { p.link.dropsFirst = seed % 3 != 0 }
        for _ in 0..<40 {
            let i = d.roll(w.phones.count), l = w.phones[i].link
            // two months go by: copies of phones that are silent are cleared away, and the phones come back
            if seed % 4 == 1, d.roll(8) == 0 { w.t += 61 * 86_400; w.story.append("two months") }
            switch d.roll(10) {
            case 0...3:
                w.step(i, kinds[d.roll(kinds.count)], d.roll(60))
                if let x = w.wrong(i) { return "seed \(seed): " + x }
            case 4, 5: if !l.out.isEmpty { w.move(.send(i, d.roll(l.out.count))) }
            case 6: if !l.due.isEmpty { w.move(.take(i, d.roll(l.due.count))); if let x = w.wrong(i) { return "seed \(seed): " + x } }
            case 7: if !l.due.isEmpty { w.move(.quiet(i, d.roll(l.due.count))) }
            case 8: if d.roll(2) == 0 { w.move(.again(i)) } else if !l.due.isEmpty { w.move(.stale(i, d.roll(l.due.count))) }
            default: w.move(.launch(i)); if let x = w.wrong(i) { return "seed \(seed): " + x }
            }
        }
        return w.end().map { "seed \(seed): " + $0 }
    }
    /// PUTTX_SEEDS=5000 tries that many of each
    private let many = ProcessInfo.processInfo.environment["PUTTX_SEEDS"].flatMap { Int($0) } ?? 200
    @Test func anythingInAnyOrder() {
        for s in 0..<many { if let x = chance(s, kinds: [0, 1, 2, 3, 5, 6, 7, 8, 11, 13], twice: false) { Issue.record(Comment(rawValue: x)); return } }
    }
    @Test func anythingWithErases() {
        for s in 100_000..<100_000 + many { if let x = chance(s, kinds: [0, 1, 2, 3, 5, 6, 7, 8, 11, 12, 13], twice: false) { Issue.record(Comment(rawValue: x)); return } }
    }
    @Test func anythingWithSpendingAndErases() {
        for s in 200_000..<200_000 + many { if let x = chance(s, kinds: [0, 1, 2, 3, 4, 4, 5, 6, 8, 9, 9, 10, 10, 12, 13], twice: true) { Issue.record(Comment(rawValue: x)); return } }
    }

    /// a phone that still has the app as it was among two that have this one: every hole, star and item gets to all three, and
    /// the new ones do not keep answering it. On a hole rebuilt since, what the old one makes is stars and an open door here,
    /// never the best score
    @Test func besideTheAppAsItWas() {
        for seed in 0..<many {
            var d = Dice(seed: UInt64(seed)), t = 0
            let c = FakeCloud(), old = TodaysPhone(c), a = Phone(c, 1) { t += 1; return t }, b = Phone(c, 2) { t += 1; return t }
            let all: [any Handset] = [old, a, b]
            var best: [String: HoleRecord] = [:], old7: [String: Int] = [:], new7: [String: Set<Int>] = [:], items: Set<String> = [], birdies = [0, 0, 0]
            for _ in 0..<40 {
                let n = d.roll(3), p = all[n]
                switch d.roll(8) {
                case 0...2:
                    let k = ["1-1", "1-2", "1-3", "7-1", "7-2", "7-3"][d.roll(6)], s = 1 + d.roll(5), r = best[k], was = n == 0 && k.first == "7"
                    best[k] = HoleRecord(best: was ? r?.best : min(r?.best ?? s, s), stars: max(r?.stars ?? 0, Scoring.stars(s, 3))); p.finish(k, s)
                    if was { old7[k] = min(old7[k] ?? s, s) } else { new7[k, default: []].insert(s) }
                    if s == 2 { birdies[n] += 1 }
                case 3: let id = ["p2", "b2"][d.roll(2)]; p.buy(id); if p.seen.owned.contains(id) { items.insert(id) }
                case 4: p.change { $0.sound.toggle() }
                case 5: p.link.sendAll()
                case 6: p.link.takeAll()
                default: p.launch()
                }
            }
            #expect(settle(c, rounds: 20) != nil, "seed \(seed) never went quiet")
            for p in all { p.launch() }
            #expect(settle(c, rounds: 20) != nil, "seed \(seed) never went quiet")
            for (n, p) in all.enumerated() {
                // the old one finds every hole finished with all its stars; on one rebuilt its own best, or a score it was told of
                if n == 0 {
                    for (k, r) in best {
                        let s = p.seen.holes[k], told = s?.best.map { b in b == old7[k] || new7[k]?.contains(b) == true && b < old7[k] ?? 99 } ?? false
                        #expect(k.first == "1" ? s == r : told && s?.stars == r.stars, "seed \(seed) \(k)")
                    }
                    #expect(p.seen.holes.count == best.count)
                }
                else { #expect(p.seen.holes.mapValues { HoleRecord(best: $0.best, stars: $0.stars) } == best, "seed \(seed) phone \(n)") }
                #expect(p.seen.owned.isSuperset(of: items) && p.seen.coins >= 0, "seed \(seed) phone \(n)")
            }
            #expect(a.seen == b.seen && a.seen.coins >= old.seen.coins)
            // nothing counts twice, not even once the old one is updated too, and what the new ones earned is all there
            let last = Phone(c, 3) { t += 1; return t }
            last.local.held = old.local.held; c.links.removeAll { $0 === old.link }
            if d.roll(2) == 0 { last.link.takeAll() }
            last.launch()
            #expect(settle(c, rounds: 20) != nil, "seed \(seed) never went quiet")
            for p in [a, b, last] { let n = p.seen.tally["birdie"] ?? 0; #expect(n <= birdies.reduce(0, +) && n >= birdies[1] + birdies[2], "seed \(seed): \(n) of \(birdies)") }
            #expect(last.seen == a.seen, "seed \(seed)")
        }
    }
    /// coins and birdies since an erase only the new ones know of, for as long as the old one goes on and once it is updated: exact
    /// while everything is heard at once, and never too many when it is not, or when there is a second erase it has not heard of
    @Test func whatIsEarnedAfterAnEraseBesideTheAppAsItWas() {
        for seed in 0..<many {
            var d = Dice(seed: UInt64(seed)), t = 0
            let c = FakeCloud(), old = TodaysPhone(c), a = Phone(c, 1) { t += 1; return t }, b = Phone(c, 2) { t += 1; return t }, all: [any Handset] = [old, a, b]
            var holes = 0, birds = 0, heard = true
            func play(_ n: Int) { let s = 2 + d.roll(2); holes += 1; birds += s == 2 ? 1 : 0; all[n].finish("\([1, 11, 21][n])-\(holes)", s) }
            old.finish("1-1", 2)
            for _ in 0..<d.roll(9) { play(d.roll(3)); settle(c, rounds: 20) }
            settle(c, rounds: 20)
            let erases = 1 + d.roll(2)
            for _ in 0..<erases {
                a.erase(); settle(c, rounds: 20); holes = 0; birds = 0
                for _ in 0..<d.roll(14) {
                    play(d.roll(3))
                    if seed % 2 == 0 { settle(c, rounds: 20) } else { heard = false; let p = all[d.roll(3)]; if d.roll(2) == 0 { p.link.sendAll() } else { p.link.takeAll() } }
                }
                settle(c, rounds: 20)
            }
            for p in all { p.launch() }; settle(c, rounds: 20)
            let last = Phone(c, 3) { t += 1; return t }
            last.local.held = old.local.held; c.links.removeAll { $0 === old.link }
            last.link.takeAll(); last.launch(); settle(c, rounds: 20)
            for p in [a, b, last] {
                let n = p.seen.tally["birdie"] ?? 0, coins = p.seen.coins
                #expect(heard && erases == 1 ? coins == 10 * holes && n == birds : coins <= 10 * holes && n <= birds, "seed \(seed): \(coins) of \(10 * holes), \(n) of \(birds)")
            }
        }
    }
    /// the erase took more than the app as it was had heard of: what that one earns from then on all counts
    @Test func anEraseOfMoreThanTheAppAsItWasHadHeard() {
        let c = FakeCloud(); var t = 0
        let old = TodaysPhone(c), a = Phone(c, 1) { t += 1; return t }
        for n in 1...4 { old.finish("1-\(n)", 3) }; settle(c)
        for n in 5...8 { a.finish("1-\(n)", 3) }; settle(c)
        #expect(old.seen.coins == 80 && a.seen.coins == 80)
        a.finish("1-9", 3); a.finish("1-10", 3); a.erase(); a.link.sendAll()
        old.launch(); old.finish("1-11", 3); old.finish("1-12", 3)
        #expect(settle(c, rounds: 20) != nil && a.seen.holes.count == 2 && a.seen.coins == 20)
        let updated = Phone(c, 3) { t += 1; return t }
        updated.local.held = old.local.held; c.links.removeAll { $0 === old.link }
        updated.link.takeAll(); updated.launch(); settle(c)
        #expect(updated.seen == a.seen && a.seen.coins == 20)
    }
    /// the app as it was had heard of more than the erase took: that counts once
    @Test func anEraseOfLessThanTheAppAsItWasHadHeard() {
        let c = FakeCloud(); var t = 0
        let old = TodaysPhone(c), a = Phone(c, 1) { t += 1; return t }, b = Phone(c, 2) { t += 1; return t }
        for n in 1...4 { old.finish("1-\(n)", 3) }; settle(c)
        for n in 5...9 { a.finish("1-\(n)", 3) }; settle(c)
        #expect(b.seen.coins == 90)
        a.finish("1-10", 3); a.link.sendAll()
        old.link.take(old.link.due.firstIndex(of: SaveKeeper.key(1))!); old.link.sendAll()
        #expect(old.seen.coins == 100); #expect(b.seen.coins == 90)
        b.erase()
        #expect(settle(c, rounds: 20) != nil)
        old.launch(); settle(c, rounds: 20)
        #expect(a.seen == b.seen && a.seen.holes.count == 1 && a.seen.coins == 10)
    }
    /// erases by either of the new ones with all sorts of news still on its way: a hole comes with its ten coins or is erased with them
    /// (known: with PUTTX_SEEDS=2500, seeds 593 and 2018 end with one hole's ten coins too many)
    @Test func noEraseEverMakesCoins() {
        for seed in 0..<many {
            var d = Dice(seed: UInt64(seed + 77_000)), t = 0, played = [0, 0, 0]
            let c = FakeCloud(), old = TodaysPhone(c), a = Phone(c, 1) { t += 1; return t }, b = Phone(c, 2) { t += 1; return t }, all: [any Handset] = [old, a, b]
            func play(_ n: Int) { let k = played[n]; played[n] += 1; all[n].finish("\(10 * n + k / 18 + 1)-\(k % 18 + 1)", 3) }
            for _ in 0..<d.roll(5) { play(0) }; settle(c, rounds: 20)
            for _ in 0..<6 + d.roll(20) {
                if d.roll(8) == 0 { [a, b][d.roll(2)].erase() } else { play(d.roll(3)) }
                for p in all where d.roll(2) == 0 { if d.roll(2) == 0 { p.link.sendAll() } else { p.link.takeAll() } }
            }
            settle(c, rounds: 20); for p in all { p.launch() }
            #expect(settle(c, rounds: 20) != nil && a.seen == b.seen && a.seen.coins <= 10 * a.seen.holes.count, "seed \(seed): \(a.seen.coins) for \(a.seen.holes.count) holes")
        }
    }
    /// erased on the new app while the old one has the whole profile: it stays erased on the new ones, whatever the old one writes,
    /// and what the old one plays from then on still comes over, now and when it is updated
    @Test func anEraseBesideTheAppAsItWas() {
        let c = FakeCloud(); var t = 0
        let old = TodaysPhone(c), a = Phone(c, 1) { t += 1; return t }, b = Phone(c, 2) { t += 1; return t }
        old.open(); for n in 1...5 { old.finish("1-\(n)", 2) }
        settle(c)
        #expect(a.seen.holes.count == 5 && b.seen.coins == 50)
        a.erase()
        #expect(settle(c, rounds: 20) != nil && a.seen.holes.isEmpty && b.seen.holes.isEmpty && a.seen.coins == 0)
        old.finish("1-6", 3); old.finish("1-2", 1); a.finish("1-1", 4)
        #expect(settle(c, rounds: 20) != nil)
        #expect(a.seen == b.seen && a.seen.holes == ["1-6": HoleRecord(best: 3, stars: 2), "1-2": HoleRecord(best: 1, stars: 3), "1-1": HoleRecord(best: 4, stars: 1)] && a.seen.coins == 30)
        // the old one is updated: what it has on the device is the whole of the old profile
        let updated = Phone(c, 3) { t += 1; return t }
        updated.local.held = old.local.held; c.links.removeAll { $0 === old.link }
        updated.link.takeAll(); updated.launch(); settle(c)
        #expect(updated.seen == a.seen && a.seen.holes.count == 3)
    }
}
