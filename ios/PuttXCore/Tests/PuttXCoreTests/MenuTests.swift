// The main menu's own rules: which hole quick play picks, and who the three players are.
import Foundation
import Testing
@testable import PuttXCore

@Suite struct QuickPlayTests {
    private let c = Catalog.shared
    private struct Dice: RandomNumberGenerator { var s: UInt64; mutating func next() -> UInt64 { s = s &* 6364136223846793005 &+ 1442695040888963407; return s ^ (s >> 29) } }

    /// every hole that is open in the ten worlds, and nothing else
    @Test func itPicksFromWhatIsOpen() {
        var p = PlayerProgress(catalog: c)
        for h in c.holes(course: 1).prefix(9) { p.record(h.key, score: 2, par: h.par, catalog: c) }
        let pool = QuickPlay.pool(p, c)
        #expect(Set(pool) == Set((1...10).map { "1-\($0)" }))
        #expect(pool.allSatisfy { p.unlocked($0, catalog: c) && !c.isExtra(Catalog.course(of: $0)) })
    }
    /// a new player has one hole open: Par 2's as well, which always are, rather than that one over and over. Whatever comes
    /// is open, so what is scored on it is kept
    @Test func aNewPlayerGetsPar2() {
        var p = PlayerProgress(catalog: c)
        #expect(Set(QuickPlay.pool(p, c)) == Set(["1-1"] + c.holes(course: Catalog.classic).map(\.key)))
        for h in c.holes(course: 1).prefix(8) {
            #expect(QuickPlay.pool(p, c).allSatisfy { p.unlocked($0, catalog: c) })
            p.record(h.key, score: 2, par: h.par, catalog: c)
        }
    }
    /// none of the last few comes round again, however small the pool
    @Test func nothingComesTwiceInAShortWhile() {
        for n in [2, 6, 18, 540] {
            let pool = c.allCourses.filter { !c.isExtra($0) }.flatMap { c.holes(course: $0).map(\.key) }.prefix(n).map { $0 }
            var d = Dice(s: 7), seen: [String] = []
            for _ in 0..<400 { seen.append(QuickPlay.pick(pool, after: seen, using: &d)) }
            let gap = min(12, n / 2)
            for i in seen.indices { #expect(!seen[max(0, i - gap)..<i].contains(seen[i]), "\(n)") }
            // and all of it turns up
            if n <= 18 { #expect(Set(seen) == Set(pool)) }
        }
    }
}

@Suite struct PickerTests {
    private let c = Catalog.shared
    /// it opens where you last picked, or else where you are in the career; never on what is closed
    @Test func itOpensWhereYouAre() {
        var p = PlayerProgress(catalog: c)
        #expect(QuickPlay.opens(p, c, last: nil) == 1 && QuickPlay.opens(p, c, last: 11) == 1)
        for n in [1, 11] { for h in c.holes(course: n) { p.record(h.key, score: 2, par: h.par, catalog: c) } }
        #expect(QuickPlay.opens(p, c, last: nil) == Catalog.course(of: p.nextHole(catalog: c)!))
        #expect(QuickPlay.opens(p, c, last: 1) == 1 && QuickPlay.opens(p, c, last: 30) == QuickPlay.opens(p, c, last: nil) && QuickPlay.opens(p, c, last: Catalog.bonus) == QuickPlay.opens(p, c, last: nil))
    }
    /// a world opens on the course you have on screen if that is its own, or else the last of its courses you have reached; one
    /// you have not reached does not open
    @Test func aWorldOpensOnACourseYouCanPlay() {
        var p = PlayerProgress(catalog: c)
        #expect(QuickPlay.course(inWorld: 1, p, c, on: 1) == 1 && (2...10).allSatisfy { QuickPlay.course(inWorld: $0, p, c, on: 1) == nil })
        for h in c.holes(course: 1) { p.record(h.key, score: 2, par: h.par, catalog: c) }
        let reached = c.courses(ofWorld: 1).filter(p.worlds.contains)
        #expect(QuickPlay.course(inWorld: 1, p, c, on: 1) == 1 && QuickPlay.course(inWorld: 1, p, c, on: 2) == reached.last)
        for w in 1...10 { if let n = QuickPlay.course(inWorld: w, p, c, on: 1) { #expect(p.worlds.contains(n) && c.courses(ofWorld: w).contains(n) && p.unlocked("\(n)-1", catalog: c)) } }
    }
}

@Suite struct PlayerNameTests {
    @Test func aNameIsShortAndPlain() {
        #expect(PlayerName.clean("  zac  ") == "ZAC" && PlayerName.clean("Anna   Lena") == "ANNA LENA")
        #expect(PlayerName.clean("abcdefghijklmnop") == "ABCDEFGHIJ" && PlayerName.clean("\n\u{202E}😀") == "" && PlayerName.clean("José 2") == "JOSÉ 2")
        #expect(PlayerName.clean("ß") == "SS" && PlayerName.clean("abcdefghi jk") == "ABCDEFGHI")
        #expect(PlayerName.typed("anna ") == "ANNA " && PlayerName.typed(" a") == "A" && PlayerName.typed("abcdefghijk") == "ABCDEFGHIJ" && PlayerName.typed("") == "")
    }
    /// it is saved, it reaches the other device, the last change wins, and an erase takes it along
    @Test func itGoesWhereTheSaveGoes() {
        let cloud = FakeCloud(); var t = 100
        let a = Phone(cloud, 1) { t }, b = Phone(cloud, 2) { t }
        a.open(); a.progress.name = "ZAC"; a.progress.face = 8; a.save(); settle(cloud)
        #expect(a.progress.started && b.progress.name == "ZAC" && b.progress.face == 8)
        t = 200; b.progress.name = "MAX"; b.save(); settle(cloud)
        #expect(a.progress.name == "MAX" && a.progress.face == 8)
        t = 300; b.progress.name = ""; b.save(); settle(cloud)
        #expect(a.progress.name == "" && a.progress.face == 8)
        t = 400; a.progress.name = "ZAC"; a.save(); settle(cloud); t = 500; a.erase(); settle(cloud)
        #expect(a.progress.name == "" && a.progress.face == 0 && b.progress.name == "" && b.progress.face == 0 && !b.progress.started)
    }
    /// a save from before there were names reads as it did; one with nonsense in it still loads
    @Test func anySaveLoads() throws {
        func read(_ j: String) throws -> PlayerProgress { try JSONDecoder().decode(PlayerProgress.self, from: Data(j.utf8)) }
        let old = try read(#"{"v":2,"holes":{"1-1":{"best":2,"stars":3}},"worlds":[1]}"#)
        #expect(old.name == "" && old.face == 0 && old.started)
        let odd = try read(#"{"v":2,"worlds":[1],"name":"a very long name indeed","face":77}"#)
        #expect(odd.name == "A VERY LON" && odd.face == 0)
        #expect(try read(#"{"v":2,"worlds":[1],"name":5,"face":"x"}"#).name == "")
    }
}
