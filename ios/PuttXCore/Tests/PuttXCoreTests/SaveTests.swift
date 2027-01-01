// Saves on two and three devices against a fake iCloud (FakeCloud.swift): nothing earned is ever lost, an erased profile
// stays erased, and it always goes quiet. The first suite plays the same scenes with the app as it was.
import Foundation
import Testing
@testable import PuttXCore

private func today(_ c: FakeCloud, _ n: Int) -> any Handset { TodaysPhone(c) }
private func now(_ c: FakeCloud, _ n: Int) -> any Handset { var t = 1000 * n; return Phone(c, n) { t += 5; return t } }
private typealias Make = (FakeCloud, Int) -> any Handset

@Suite(.rebuiltWorld7) struct SavesOnTwoDevices {
    // each scene is played by the app as it was, which fails it, and by the app now

    /// a new phone opens the profile before iCloud's copy has come down; the old phone is gone
    private func newPhone(_ make: Make, drops: Bool) -> Seen {
        let c = FakeCloud(), a = make(c, 1)
        a.open(); for n in 1...9 { a.finish("1-\(n)", 2) }
        a.link.sendAll(); c.links.removeAll { $0 === a.link }
        let b = make(c, 2); b.link.dropsFirst = drops
        b.open(); b.finish("1-1", 3)
        // it reached iCloud before anything came down
        b.link.sendAll()
        c.links.removeAll { $0 === b.link }
        let d = make(c, 3)
        settle(c); d.launch()
        return d.seen
    }
    @Test func aNewPhoneNeverEmptiesTheCloud() {
        #expect(newPhone(today, drops: false).holes.count == 1, "the app as it was wrote its empty profile over nine holes")
        let s = newPhone(now, drops: false)
        #expect(s.holes.count == 9 && s.holes["1-1"]?.best == 2 && s.coins == 100 && s.tally == ["birdie": 9])
    }

    /// two devices with other settings, both running
    private func chatter(_ make: Make) -> (rounds: Int?, a: Seen, b: Seen) {
        let c = FakeCloud(), a = make(c, 1), b = make(c, 2)
        a.open(); a.finish("1-1", 2); settle(c); b.launch(); settle(c)
        a.change { $0.sound = false }; b.change { $0.hand = "L" }; b.change { $0.neon = true }; a.change { $0.neon = true }; a.change { $0.neon = false }
        return (settle(c, rounds: 40), a.seen, b.seen)
    }
    @Test func devicesWithOtherSettingsAgreeAndGoQuiet() {
        #expect(chatter(today).rounds == nil, "the app as it was answered itself for ever")
        let r = chatter(now)
        #expect(r.rounds != nil && r.a == r.b)
        #expect(!r.a.sound && r.a.hand == "L")
    }

    @Test func theLastChangeOfASettingWins() {
        let c = FakeCloud(); var t = 100
        let a = Phone(c, 1) { t }, b = Phone(c, 2) { t }
        a.open(); a.finish("1-1", 2); a.finish("1-2", 2); a.finish("1-3", 2); a.finish("1-4", 2); a.finish("1-5", 2); settle(c)
        t = 200; a.buy("p2"); t = 210; a.change { $0.players = 3 }; settle(c)
        #expect(b.seen.equipped["putter"] == "p2" && b.seen.players == 3)
        // apart: b changes hands, then a wears another putter and b the first one again, last
        t = 300; b.change { $0.hand = "L" }
        t = 310; a.progress.equip("p1", shop: .shared); a.save()
        t = 320; b.change { $0.players = 2 }
        t = 330; a.change { $0.players = 4 }
        settle(c)
        #expect(a.seen == b.seen && a.seen.hand == "L" && a.seen.players == 4 && a.seen.equipped["putter"] == "p1")
        // a clock an hour behind still has the last word when it speaks last
        t = -3300; b.change { $0.players = 1 }; settle(c)
        #expect(a.seen.players == 1 && b.seen.players == 1)
    }

    /// erased on one device while the other is off, then the other comes back
    private func erased(_ make: Make) -> (a: Seen, b: Seen, quiet: Bool) {
        let c = FakeCloud(), a = make(c, 1), b = make(c, 2)
        a.open(); for n in 1...5 { a.finish("1-\(n)", 2) }
        settle(c); b.launch(); settle(c)
        a.erase()
        return { let q = settle(c); a.launch(); b.launch(); return (a.seen, b.seen, q != nil && settle(c) != nil) }()
    }
    @Test func anErasedProfileStaysErased() {
        #expect(erased(today).a.holes.count == 5, "the other device wrote it all back")
        let r = erased(now)
        // and starts again as a new one does, the bonus for a first finish and all
        let c = FakeCloud(), a = Phone(c, 1) { 1 }; a.finish("1-1", 2); a.erase()
        a.progress.record("1-1", score: 3, par: 3, catalog: .shared)
        #expect(a.progress.payFinish("1-1", score: 3, par: 3, shop: .shared) == 15)
        #expect(r.a.holes.isEmpty && r.b.holes.isEmpty && r.a.coins == 0 && r.b.coins == 0 && r.b.tokens == 5 && r.b.worlds == [1] && r.quiet)
    }
    @Test func whatIsPlayedAfterAnEraseIsKept() {
        let c = FakeCloud(); var t = 0
        let a = Phone(c, 1) { t += 1; return t }, b = Phone(c, 2) { t += 1; return t }
        a.open(); for n in 1...5 { a.finish("1-\(n)", 2) }
        settle(c)
        // b is off the net: a erases, b plays a new hole and one again, a starts over
        a.erase(); a.link.sendAll()
        b.finish("1-6", 3); b.finish("1-1", 4)
        a.finish("1-2", 3)
        settle(c)
        #expect(a.seen == b.seen)
        #expect(a.seen.holes == ["1-1": HoleRecord(best: 4, stars: 1), "1-2": HoleRecord(best: 3, stars: 2), "1-6": HoleRecord(best: 3, stars: 2)])
        #expect(a.seen.coins == 30 && a.seen.tally.isEmpty)
        // erased again, with everything seen: all of it goes
        b.erase(); settle(c); a.launch(); b.launch(); settle(c)
        #expect(a.seen.holes.isEmpty && b.seen.holes.isEmpty && a.seen.coins == 0)
    }
    /// a clock a year ahead on the device that erases takes nothing played later
    @Test func aWrongClockCannotWipeAProfile() {
        let c = FakeCloud(); var t = 0
        let a = Phone(c, 1) { t += 1; return t + 31_536_000 }, b = Phone(c, 2) { t += 1; return t }
        a.open(); a.finish("1-1", 2); settle(c)
        a.erase(); b.finish("1-2", 2); settle(c); b.finish("1-3", 2); settle(c)
        #expect(a.seen == b.seen && Set(a.seen.holes.keys) == ["1-2", "1-3"])
    }
    /// a new phone erases the hole it just played; what then comes down it had never seen
    @Test func anEraseTakesOnlyWhatItHasSeen() {
        let c = FakeCloud(), a = now(c, 1)
        a.open(); for n in 1...9 { a.finish("1-\(n)", 2) }
        a.link.sendAll()
        let b = now(c, 2)
        b.open(); b.finish("1-1", 5); b.erase()
        settle(c)
        #expect(b.seen.holes.count == 9 && a.seen == b.seen)
    }

    /// two devices with the app as it was, level; one is updated and plays, the other hears of it as it is, and is updated in its
    /// turn. What the first earned is in both of the second's saves, and counts once
    @Test func updatingOneDeviceAfterTheOtherCountsNothingTwice() {
        for late in [false, true] {
            let c = FakeCloud(), pad = TodaysPhone(c), phone = TodaysPhone(c)
            pad.open(); for n in 1...9 { pad.finish("1-\(n)", 2) }
            settle(c); phone.launch(); settle(c)
            func update(_ p: TodaysPhone, _ n: Int) -> Phone {
                c.links.removeAll { $0 === p.link }
                var t = 1000 * n; let q = Phone(c, n) { t += 5; return t }
                q.local.held = p.local.held; if !late { q.link.takeAll() }
                q.launch(); return q
            }
            let a = update(pad, 1); settle(c)
            for n in 10...14 { a.finish("1-\(n)", 2) }
            a.buy("p2"); settle(c)
            // and it earns some of its own before its turn
            phone.finish("1-15", 2); settle(c)
            #expect(phone.seen.coins + 40 == 150, "the old app hears of them all")
            let b = update(phone, 2); b.finish("1-16", 2)
            settle(c); a.launch(); b.launch(); settle(c)
            #expect(a.seen == b.seen && a.seen.coins == 120 && a.seen.tally == ["birdie": 16] && a.seen.tokens == 5 && a.seen.owned.contains("p2"), "\(a.seen)")
        }
    }
    /// a newer build was on this phone and is gone again: its save is played on with as far as it can be read, and what it says of
    /// other devices is not counted on top of their own copies
    @Test func aNewerBuildsSaveIsNotCountedOnTop() throws {
        let c = FakeCloud(), a = now(c, 1) as! Phone, b = now(c, 2) as! Phone
        a.open(); b.open(); a.finish("1-1", 2); b.finish("1-2", 2); settle(c)
        var j = try #require(try JSONSerialization.jsonObject(with: a.local.held["puttx.save.1"]!) as? [String: Any]), book = j["book"] as! [String: Any]
        j["v"] = 4; book["runs"] = "written another way"; j["book"] = book
        let newer = try JSONSerialization.data(withJSONObject: j)
        a.local.held["puttx.save.1"] = newer
        a.launch(); settle(c)
        #expect(a.seen.coins == 20 && a.seen.tally == ["birdie": 2] && a.seen.holes.count == 2 && a.seen == b.seen && a.backups.contains(newer))
    }
    /// players set to three and back to one before a hole is finished: the other device hears of both
    @Test func backToOnePlayerIsHeardOf() {
        let c = FakeCloud(), a = now(c, 1), b = now(c, 2)
        a.open(); a.change { $0.players = 3 }; settle(c)
        #expect(b.seen.players == 3)
        a.change { $0.players = 1 }
        #expect(settle(c) != nil && b.seen.players == 1 && a.seen == b.seen)
    }
    /// a phone that is put aside, or was wiped, leaves its copy in iCloud: once another has all of it and it has been silent for two
    /// months it goes, so a megabyte is enough for ever. Should the phone come back, nothing is missing
    @Test func copiesOfDevicesLongGoneAreClearedAway() {
        let c = FakeCloud(); var t = 1000
        let a = Phone(c, 1) { t }, b = Phone(c, 2) { t }
        a.open(); a.finish("1-1", 2); settle(c)
        t += 1000; b.finish("1-2", 2); settle(c)
        #expect(c.server.keys.filter { $0.hasPrefix("puttx.v3.1.") && c.server[$0] != nil }.count == 2)
        t += 61 * 86_400; b.finish("1-3", 2); settle(c); b.finish("1-4", 2); settle(c)
        #expect(c.server["puttx.v3.1.1"] == nil && c.server["puttx.v3.1.2"] != nil)
        a.finish("1-5", 3); settle(c)
        #expect(a.seen == b.seen && a.seen.holes.count == 5)
        // two that were both put aside, opened again at the same time with nothing new: neither clears the other away
        t += 61 * 86_400
        a.launch(); b.launch(); a.change { _ in }; b.change { _ in }; settle(c)
        #expect(c.server["puttx.v3.1.1"] != nil && c.server["puttx.v3.1.2"] != nil)
        // never one that holds something the other lacks
        let d = FakeCloud(); let e = Phone(d, 1) { t }, f = Phone(d, 2) { t }
        e.finish("1-1", 2); e.link.sendAll(); t += 61 * 86_400
        f.finish("1-2", 2); f.link.sendAll()
        #expect(d.server["puttx.v3.1.1"] != nil)
    }
    /// played on before iCloud has said a word, and what is written then is not thrown away: the older app's copy is all there
    /// is of nine holes, so nothing is put in its place unseen
    @Test func whatHasNotArrivedIsNotReplaced() {
        let c = FakeCloud(), old = today(c, 1)
        old.open(); for n in 1...9 { old.finish("1-\(n)", 2) }
        old.link.sendAll(); c.links = []
        let a = now(c, 2)
        a.link.dropsFirst = false
        a.open(); a.finish("1-10", 3); a.link.sendAll()
        #expect(c.server[TodaysPhone.key].flatMap(SaveCodec.read)?.holes.count == 9)
        settle(c)
        #expect(a.seen.holes.count == 10)
    }
    /// what other devices wrote comes down a key at a time: hearing of one is no proof that the older app's copy is not there
    @Test func anotherDevicesCopyIsNoAnswerForTheOldOne() {
        let c = FakeCloud(), old = today(c, 1), b = now(c, 2)
        b.open(); b.finish("1-10", 3); b.link.sendAll()
        old.open(); for n in 1...9 { old.finish("1-\(n)", 2) }
        old.link.sendAll(); c.links = []
        let a = now(c, 3)
        a.open(); a.finish("1-11", 3)
        a.link.take(a.link.due.firstIndex { $0 != TodaysPhone.key }!)
        #expect(a.seen.holes.count == 2 && !a.link.out.contains { $0.key == TodaysPhone.key })
        // and it plays on before that comes
        a.finish("1-12", 3)
        #expect(!a.link.out.contains { $0.key == TodaysPhone.key })
        a.link.sendAll(); settle(c)
        #expect(a.seen.holes.count == 12)
    }
    /// nor is another profile's
    @Test func anotherProfilesCopyIsNoAnswerForThisOne() {
        let c = FakeCloud(), old = TodaysPhone(c)
        old.open(); for n in 1...9 { old.finish("1-\(n)", 2) }
        old.link.sendAll(); c.links = []
        c.server["puttx.save.2"] = c.server[TodaysPhone.key]
        let a = now(c, 3)
        a.link.take(a.link.due.firstIndex(of: "puttx.save.2")!)
        a.open(); a.finish("1-10", 3); a.finish("1-11", 3); a.link.sendAll(); settle(c)
        #expect(a.seen.holes.count == 11)
    }
    /// a profile begun on this app reaches an older one once iCloud has long said that it holds none
    @Test func aNewProfileReachesTheOldAppInTheEnd() {
        let c = FakeCloud(); var t = 1000
        c.server["puttx.save.2"] = Data("{}".utf8)
        let a = Phone(c, 1) { t }, old = TodaysPhone(c)
        a.link.takeAll(); a.open(); a.finish("1-1", 2); settle(c)
        #expect(old.seen.holes.isEmpty)
        t += 86_400; a.finish("1-2", 2); settle(c)
        #expect(old.seen.holes.count == 2)
    }
    /// two devices finished the same hole; a third has heard of one of them only, the better run, and erases that
    @Test func anEraseDoesNotTakeWhatABetterRunHid() {
        let c = FakeCloud(), a = now(c, 1), b = now(c, 2), d = now(c, 3)
        a.open(); b.open(); d.open()
        b.finish("1-1", 2); b.link.sendAll(); d.link.takeAll()
        a.finish("1-1", 3)
        // a hears of the better run, and passes both on
        a.link.takeAll(); a.finish("1-2", 3); a.link.sendAll()
        #expect(d.seen.holes == ["1-1": HoleRecord(best: 2, stars: 3)])
        d.erase()
        settle(c)
        #expect(a.seen == b.seen && a.seen == d.seen)
        #expect(a.seen.holes == ["1-1": HoleRecord(best: 3, stars: 2), "1-2": HoleRecord(best: 3, stars: 2)])
    }
    /// what an older build bought, opened and found has no stamp, and goes with the erase all the same
    @Test func anEraseTakesWhatAnOlderBuildEarned() throws {
        let c = FakeCloud(), old = today(c, 1), a = now(c, 2)
        old.open(); for n in 1...9 { old.finish("1-\(n)", 2) }
        let item = try #require(["p2", "p3", "b2", "b3"].first { (Shop.shared.price($0) ?? .max) <= 90 })
        old.buy(item)
        settle(c)
        #expect(a.seen.owned.contains(item) && a.seen.holes.count == 9)
        a.erase(); settle(c)
        #expect(a.seen.owned == ["b1", "p1"] && a.seen.holes.isEmpty && a.seen.coins == 0 && a.seen.tally.isEmpty)
    }

    /// an older build that had both parts goes on playing after the erase: only what is new since comes back, and all of it
    @Test func whatAnOlderBuildEarnsAfterAnEraseCounts() {
        let c = FakeCloud(), old = today(c, 1), a = now(c, 2)
        old.open(); for n in 1...3 { old.finish("1-\(n)", 2) }; settle(c)
        for n in 4...5 { a.finish("1-\(n)", 2) }; settle(c)
        #expect(old.seen.coins == 50)
        a.erase(); settle(c)
        old.finish("1-6", 2); settle(c); a.launch(); settle(c)
        #expect(a.seen.coins == 10 && a.seen.tally == ["birdie": 1] && Set(a.seen.holes.keys) == ["1-6"], "\(a.seen)")
    }

    /// and what it earns counts in full, however much has been earned here since the erase
    @Test func bothEarnAfterAnEraseOnlyOneHasHeardOf() {
        for first in [2, 7] {
            let c = FakeCloud(), old = today(c, 1), a = now(c, 2)
            old.open(); for n in 1...3 { old.finish("1-\(n)", 2) }; settle(c)
            for n in 4...5 { a.finish("1-\(n)", 2) }; settle(c)
            a.erase(); settle(c)
            for n in 0..<first { a.finish("11-\(n + 1)", 2); settle(c) }
            for n in 1...4 { old.finish("21-\(n)", 2); settle(c) }
            #expect(a.seen.coins == 10 * (first + 4) && a.seen.tally == ["birdie": first + 4], "\(first): \(a.seen)")
            let b = now(c, 3) as! Phone
            b.local.held = (old as! TodaysPhone).local.held; c.links.removeAll { $0 === old.link }
            b.link.takeAll(); b.launch(); settle(c)
            #expect(b.seen == a.seen, "\(b.seen)")
        }
    }

    /// both earn while apart
    private func apart(_ make: Make) -> (Seen, Seen) {
        let c = FakeCloud(), a = make(c, 1), b = make(c, 2)
        a.open(); a.finish("1-1", 3); settle(c); b.launch(); settle(c)
        for n in 2...6 { a.finish("1-\(n)", 2) }
        for n in 7...9 { b.finish("1-\(n)", 2) }
        settle(c)
        return (a.seen, b.seen)
    }
    @Test func coinsEarnedApartAddUp() {
        #expect(apart(today).0.coins == 60, "the fewer coins were lost")
        let (a, b) = apart(now)
        #expect(a == b && a.coins == 90 && a.tally == ["birdie": 8] && a.holes.count == 9)
    }
    /// the same coins spent on both: both items are kept, nothing is owed, and what is earned next is the player's
    @Test func theSameCoinsSpentTwiceOweNothing() {
        let c = FakeCloud(), a = now(c, 1), b = now(c, 2)
        a.open(); for n in 1...9 { a.finish("1-\(n)", 2) }
        settle(c)
        a.buy("p3"); b.buy("p2"); b.buy("b2")
        settle(c)
        #expect(a.seen == b.seen && a.seen.owned.isSuperset(of: ["p2", "p3"]) && a.seen.coins >= 0)
        let had = a.seen.coins
        a.finish("1-1", 3); settle(c)
        #expect(a.seen.coins == had + 10 && b.seen.coins == had + 10)
    }
    /// the streak: today's hole played before yesterday's news came down
    @Test func aStreakPlayedOnTwoDevicesIsOneStreak() {
        let c = FakeCloud(); var t = 0
        let a = Phone(c, 1) { t += 1; return t }, b = Phone(c, 2) { t += 1; return t }
        a.open(); a.finish("1-1", 3); settle(c)
        let days = (25...31).map { "2026-12-\($0)" } + ["2027-01-01"]
        for i in 0..<days.count {
            let p = i % 2 == 0 ? a : b
            _ = p.progress.finishDaily(day: days[i], yesterday: Daily.dayBefore(days[i]), score: 3); p.save()
        }
        settle(c)
        #expect(a.seen == b.seen && a.seen.daily == DailyRecord(d: "2027-01-01", best: 3, streak: 8))
        // a clock put back pays nothing twice
        let had = a.progress.coins
        #expect(a.progress.finishDaily(day: "2026-12-30", yesterday: "2026-12-29", score: 2) == 0 && a.progress.coins == had)
    }

    @Test func anUnplayedProfileIsNeverWritten() {
        let c = FakeCloud(), a = Phone(c, 1) { 1 }
        a.open(); a.told(); a.change { $0.sound = false }; a.change { $0.sound = true }
        #expect(a.link.writes == 0)
        a.finish("1-1", 3)
        #expect(a.link.writes > 0)
    }

    /// a save this build cannot read, in either place, stays as it is, and the game goes on
    @Test func anUnreadableSaveIsNeverWrittenOver() throws {
        let newer = Data(#"{"v":9,"holes":{"40-1":{"best":1,"stars":3}},"worlds":[1,40],"hats":["h1"]}"#.utf8)
        let broken = [Data("not a save".utf8), Data([0x78, 1, 2, 3]), Data(), Data(#"{"holes":7}"#.utf8), Data(#"{"v":3,"worlds":[1],"book":{"clock":{"1":-5}}}"#.utf8), Data(#"{"v":3,"worlds":[1],"book":[]}"#.utf8), newer]
        for bad in broken {
            let c = FakeCloud()
            for k in ["puttx.save.1", "puttx.v3.1.1", "puttx.v3.1.7"] { c.server[k] = bad }
            let a = Phone(c, 1) { 5 }
            a.link.takeAll(); a.open(); a.finish("1-1", 2); a.launch(); a.finish("1-2", 2); settle(c)
            for k in ["puttx.save.1", "puttx.v3.1.1", "puttx.v3.1.7"] { #expect(c.server[k] == bad) }
            #expect(a.seen.holes.count == 2)
            // and it is safe in iCloud all the same, beside them
            let b = Phone(c, 2) { 5 }; settle(c); b.launch()
            #expect(b.seen.holes.count == 2)
            a.erase(); settle(c)
            for k in ["puttx.save.1", "puttx.v3.1.1", "puttx.v3.1.7"] { #expect(c.server[k] == bad) }
        }
        // the same on the device itself: a copy is kept before anything takes its place, and what can be read is played on with
        let c = FakeCloud(), a = Phone(c, 1) { 5 }
        a.local.held["puttx.save.1"] = newer; a.launch(); a.open()
        #expect(a.seen.holes["40-1"]?.best == 1)
        a.finish("1-1", 2)
        #expect(a.backups.contains(newer))
        a.local.held["puttx.save.1"] = Data("junk".utf8); a.launch(); a.open(); a.finish("1-3", 2)
        #expect(a.backups.contains(Data("junk".utf8)) && a.seen.holes.count == 3)
    }

    @Test func aMergeKeepsWhatItReplaces() throws {
        let c = FakeCloud(), a = Phone(c, 1) { 1 }, b = Phone(c, 2) { 1 }
        a.open(); a.finish("1-1", 3); b.open(); b.finish("1-2", 3)
        let before = try #require(b.local.held["puttx.save.1"])
        settle(c)
        #expect(b.seen.holes.count == 2 && b.backups.contains(before))
        let n = b.backups.count
        b.told(); b.launch()
        #expect(b.backups.count == n, "nothing new, nothing kept")

        let dir = FileManager.default.temporaryDirectory.appendingPathComponent("puttx-backups-\(UUID().uuidString)")
        defer { try? FileManager.default.removeItem(at: dir) }
        let files = SaveBackups(dir), day = 86_400
        for d in 0..<20 { for i in 0..<9 { files.keep(1, Data("\(d) \(i)".utf8), at: 700_000_000 / day * day + d * day + i * 60) } }
        files.keep(1, Data("19 8".utf8), at: 900_000_000); files.keep(2, Data("other".utf8), at: 5)
        let kept = files.all(1).map { String(decoding: try! Data(contentsOf: files.file(1, $0)), as: UTF8.self) }
        #expect(kept == ["13 0", "14 0", "15 0", "16 0", "17 0", "18 0", "19 0", "19 4", "19 5", "19 6", "19 7", "19 8"] && files.all(2).count == 1)
    }
}

@Suite(.rebuiltWorld7) struct SaveFormats {
    let cat = Catalog.shared
    /// saves the app of 30 December wrote itself (its own JSONEncoder): new, part way through world 1, a party
    static let samples = ["fresh", "mid", "party"]
    static func sample(_ n: String) -> Data { try! Data(contentsOf: Bundle.module.url(forResource: n, withExtension: "json", subdirectory: "saves")!) }
    static func old(_ d: Data) throws -> TodaysSave { var p = try JSONDecoder().decode(TodaysSave.self, from: d); p.repairGear(Shop.shared); return p }

    @Test(arguments: samples) func aSaveFromTheAppAsItWasLoadsUnchanged(_ n: String) throws {
        let d = SaveFormats.sample(n), was = try SaveFormats.old(d), store = MemoryStore()
        store.held["puttx.save.1"] = d
        let k = SaveKeeper(device: 7, local: store, cloud: MemoryStore(), now: { 1 }, backup: { _, _ in })
        for p in [try #require(k.load(1)), try #require(k.pull(1)), k.save(1, k.load(1)!)] {
            #expect(Seen(p) == Seen(was))
            #expect(Set(p.firsts ?? []) == Set(was.firsts ?? []) && p.coinsSpent == was.coinsSpent && p.mulligansSpent == was.mulligansSpent)
            // the best runs replay only on the physics they were putted on
            #expect(p.ghosts == (was.phys == PlayerProgress.physVersion ? was.ghosts : [:]) && p.phys == PlayerProgress.physVersion)
        }
        #expect(was.started == k.load(1)!.started && k.load(1)!.nextHole(catalog: cat) == (n == "mid" ? "21-6" : "1-1"))
    }
    /// what this app keeps on the device, and what it leaves in iCloud, both read by the app as it was
    @Test(arguments: samples) func theAppAsItWasReadsWhatThisOneWrites(_ n: String) throws {
        let c = FakeCloud(); c.server["puttx.save.1"] = SaveFormats.sample(n)
        var t = 0
        let a = Phone(c, 1) { t += 1; return t }
        a.link.takeAll(); a.open()
        a.finish("21-6", 1); a.finish("1-1", 5); _ = a.progress.findLost("21-6"); _ = a.progress.finishGoals("21-6", bits: 7); a.progress.coins += 900; a.buy("p6"); _ = a.progress.spendMulligan(); a.save()
        a.link.sendAll()
        for d in [try #require(a.local.held["puttx.save.1"]), try #require(c.server["puttx.save.1"])] {
            #expect(try Seen(SaveFormats.old(d)) == a.seen)
            // and again after it has been through the old app's hands
            let again = try JSONEncoder().encode(SaveFormats.old(d))
            #expect(Seen(PlayerProgress.joined([SaveCodec.read(again)!])) == a.seen)
        }
        // the old app on another device, with progress of its own, joins it and loses none
        let b = TodaysPhone(c); b.link.takeAll(); b.finish("1-2", 1); settle(c)
        #expect(b.seen.holes["21-6"]?.best == 1 && a.seen.holes["1-2"]?.best == 1 && b.seen.owned.contains("p6"))
    }

    /// a ball and a putter bought when the gold market sold them, on a device that is then updated and on one that is not yet: both
    /// keep them and what they wear, no coins go, and only the effects are still paid for
    @Test func gearBoughtForGoldBallsSurvivesTheUpdateAndTheOtherDevice() throws {
        let keys = cat.holes(course: 1).map(\.key), lost = keys.map { "\"\($0)\":1" }.joined(separator: ",")
        let d = Data("{\"v\":2,\"holes\":{\"1-1\":{\"best\":2,\"stars\":3}},\"worlds\":[1],\"coins\":1235,\"coinsSpent\":300,\"owned\":[\"p1\",\"b1\",\"b22\"],\"equipped\":{\"putter\":\"g15\",\"ball\":\"b22\",\"trail\":\"g1\"},\"gold\":{\"g1\":3,\"g24\":26,\"g15\":28},\"lost\":{\(lost)}}".utf8)
        let c = FakeCloud(), a = Phone(c, 1) { 1 }, b = Phone(c, 2) { 2 }
        a.local.held["puttx.save.1"] = d; a.launch(); a.finish("1-2", 9); settle(c)
        for p in [a.progress, b.progress] {
            #expect(Set(p.owned) == ["p1", "b1", "b22", "g15", "g24"] && p.owned.count == 5)
            #expect(p.equipped == ["putter": "g15", "ball": "b22", "trail": "g1"] && p.gold == ["g1": 3, "g24": 26, "g15": 28])
            #expect(p.goldLeft(.shared, catalog: cat) == keys.count - 3 && p.coinsSpent == 300 && p.coins >= 1235)
        }
        // a device the update has not reached reads it, plays on, and takes nothing away
        let old = TodaysPhone(c); old.link.takeAll(); old.finish("1-3", 9); settle(c)
        #expect(a.seen.owned.isSuperset(of: ["g15", "g24"]) && a.progress.gold == ["g1": 3, "g24": 26, "g15": 28] && a.progress.equipped["putter"] == "g15")
        // erased, they are gone, and do not come back from the other device
        a.erase(); settle(c)
        #expect(a.progress.owned == ["p1", "b1"] && a.progress.gold.isEmpty && b.progress.owned == ["p1", "b1"])
    }

    /// an item from a newer build's shop survives this one: worn there, kept here
    @Test func anItemThisBuildDoesNotKnowIsKept() throws {
        let d = Data(#"{"v":2,"holes":{"1-1":{"best":2,"stars":3}},"worlds":[1],"coins":5,"coinsSpent":300,"owned":["p1","b1","p77","hat3","b2"],"equipped":{"putter":"p77","ball":"b2"}}"#.utf8)
        #expect(try !SaveFormats.old(d).owned.contains("p77"), "the app as it was dropped it")
        var p = try JSONDecoder().decode(PlayerProgress.self, from: d); p.repairGear(.shared)
        #expect(p.owned == ["p1", "b1", "p77", "b2"] && p.equipped == ["putter": "p1", "ball": "b2"])
        let c = FakeCloud(), a = Phone(c, 1) { 1 }, b = Phone(c, 2) { 1 }
        a.local.held["puttx.save.1"] = d; a.launch(); a.finish("1-2", 2); settle(c)
        #expect(b.seen.owned.isSuperset(of: ["p77", "b2"]) && b.seen.equipped["putter"] == "p1")
        // what is worn there is still worn there: this build only cannot draw it
        #expect(b.progress.book?.choice("eq.putter")?.v == "p77")
        b.progress.equip("p1", shop: .shared); b.finish("1-3", 2); settle(c)
        #expect(a.progress.book?.choice("eq.putter")?.v == "p77")
        for junk in ["", "p", "77", "p77x", "../p1", "p1234567", "abc1"] { #expect(!PlayerProgress.isItemId(junk)) }
    }

    @Test func odditiesNeverCrash() throws {
        let odd = [#"{"holes":{"x":{"best":-4,"stars":99},"d5":{"best":1,"stars":1},"-":{"best":9223372036854775807,"stars":-9223372036854775808}},"coins":9223372036854775807,"coinsSpent":9223372036854775807,"mulligans":-3,"mulligansSpent":9223372036854775807,"tally":{"ace":9223372036854775807}}"#,
                   #"{"daily":{"d":"tomorrow","best":3,"streak":4},"worlds":[0,-7,1,999],"obj":{"1-1":4611686018427387904},"counted":{"1":[1]},"gold":{"g1":-9223372036854775808}}"#,
                   #"{"holes":{"d9223372036854775807":{"best":2,"stars":3},"d-9223372036854775808":{"best":2,"stars":3}},"firsts":["=","=1:","=1:9223372036854775807.0.0.0.0.0.0.0","=0:1.1.1.1.1.1.1.1","=1:-5.0.0.0.0.0.0.0"]}"#,
                   #"{"v":3,"worlds":[1],"book":{"clock":{},"runs":{"1-1":[],"7-1@2":[],"d9":[]},"kept":{"w:2":[],"i:p2":[]},"paid":{},"sets":{"hand":{}},"counts":{}}}"#,
                   #"{"book":{"clock":{},"runs":{"d9223372036854775807":[[2,3,1,1]],"d-9223372036854775807":[[2,3,1,1]]},"kept":{},"paid":{},"sets":{},"counts":{}}}"#,
                   #"{"daily":{"d":"2026-02-31","best":3,"streak":9223372036854775807},"hand":"","players":-9223372036854775808,"equipped":{"":"","ball":"p1"}}"#]
        for j in odd {
            let p = try #require(SaveCodec.read(Data(j.utf8))), c = FakeCloud(), a = Phone(c, 1) { 1 }
            if j.contains(":[]") { #expect(p.holes.isEmpty && PlayerProgress.joined([p]).worlds == [1] && PlayerProgress.joined([p]).unplayed) }
            c.server["puttx.save.1"] = Data(j.utf8); a.link.due = ["puttx.save.1"]
            settle(c); a.open(); a.finish("1-1", 2); a.erase(); a.finish("1-1", 3); a.launch()
            #expect(a.seen.holes["1-1"]?.best == 3 && PlayerProgress.joined([p, a.progress]).holes["1-1"] != nil)
            #expect(SaveCodec.read(a.local.held["puttx.save.1"]!) != nil)
        }
    }

    @Test func daysCountOneByOne() {
        var last = SaveBook.day("2019-12-31")!, cal = Calendar(identifier: .gregorian); cal.timeZone = TimeZone(identifier: "UTC")!
        for i in 0..<3000 {
            let s = Daily.day(Date(timeIntervalSince1970: 1_577_836_800 + Double(i) * 86_400), calendar: cal), n = SaveBook.day(s)
            #expect(n == last + 1 && SaveBook.date(last + 1) == s); last += 1
        }
        for bad in ["", "2026", "2026-13-01", "a-b-c", "2026-01-01-01", "2026--1"] { #expect(SaveBook.day(bad) == nil) }
    }

    /// a save of every hole, three profiles and three devices fit iCloud's 1 MB
    @Test func theLongestSavesFit() throws {
        var p = PlayerProgress(catalog: cat), rnd = Dice(seed: 3)
        for h in cat.allCourses.flatMap(cat.holes(course:)) {
            p.record(h.key, score: h.par, par: h.par, catalog: cat); _ = p.payFinish(h.key, score: h.par, par: h.par, shop: .shared); _ = p.findLost(h.key); _ = p.finishGoals(h.key, bits: 7)
            p.keepGhost(h.key, log: (0..<h.par).map { _ in [jsFixed(rnd.unit() * 360, 3), jsFixed(rnd.unit(), 4), jsFixed(rnd.unit() * 90, 6)] }, score: h.par, previousBest: nil, auto: false)
            p = p.signed(by: 1_234_567_890, at: 800_000_000 + Int(rnd.unit() * 9_000_000))
        }
        let own = try #require(SaveCodec.packed(p)).count, old = try #require(SaveCodec.plain(p.forOlderBuilds())).count
        #expect(3 * (3 * own + old) < 1_000_000, "own \(own), older \(old)")
        print("a full save: \(own) bytes packed, \(old) for older builds, \(SaveCodec.plain(p)!.count) on the device")
    }
}

/// a repeatable die (SplitMix64)
struct Dice {
    var s: UInt64
    init(seed: UInt64) { s = seed &* 0x9E37_79B9_7F4A_7C15 }
    mutating func next() -> UInt64 { s &+= 0x9E37_79B9_7F4A_7C15; var z = s; z = (z ^ (z >> 30)) &* 0xBF58_476D_1CE4_E5B9; z = (z ^ (z >> 27)) &* 0x94D0_49BB_1331_11EB; return z ^ (z >> 31) }
    mutating func roll(_ n: Int) -> Int { Int(next() % UInt64(n)) }
    mutating func unit() -> Double { Double(next() >> 11) / 9007199254740992 }
}
