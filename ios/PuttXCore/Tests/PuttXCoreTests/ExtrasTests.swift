import Foundation
import Testing
@testable import PuttXCore

/// the extras against the web's own code (scripts/export-ios.cjs extrasGolden)
@Suite struct Extras {
    struct G: Decodable { let lost: [String: [Double]?]; let daily: [String: String] }
    let g: G = try! JSONDecoder().decode(G.self, from: Data(contentsOf: Bundle.module.url(forResource: "extras", withExtension: "json")!))

    @Test func lostBallsLieWhereTheWebPutsThem() {
        for (key, want) in g.lost {
            let got = LostBall.spot(Catalog.shared.hole(key)!)
            let ok = want == nil ? got == nil : got.map { $0.x.bitPattern == want![0].bitPattern && $0.z.bitPattern == want![1].bitPattern } ?? false
            #expect(ok, Comment(rawValue: "\(key): \(String(describing: got)) vs \(String(describing: want))"))
        }
    }
    @Test func dailyHoleMatches() {
        for (day, key) in g.daily { #expect(Daily.key(day, catalog: Catalog.shared) == key, Comment(rawValue: day)) }
    }
    @Test func goalsPayOnce() {
        var p = PlayerProgress(catalog: Catalog.shared)
        let t0 = p.mulligans
        #expect(p.finishGoals("1-1", bits: 3).coins == 20)
        #expect(p.finishGoals("1-1", bits: 3).coins == 0)
        #expect(p.finishGoals("1-1", bits: 4).coins == 10 && p.obj["1-1"] == 7 && p.mulligans == t0 + 1)
        #expect(p.findLost("2-1") == 15 && p.findLost("2-1") == 0 && p.mulligans == t0 + 2)
    }
    /// the streak on show: alive if the daily was played today or yesterday, gone after a missed day
    @Test func liveStreak() {
        var p = PlayerProgress(catalog: Catalog.shared)
        #expect(p.liveStreak(day: "2026-11-12", yesterday: "2026-11-11") == nil)
        p.daily = DailyRecord(d: "2026-11-11", best: 3, streak: 11)
        #expect(p.liveStreak(day: "2026-11-11", yesterday: "2026-11-10") == 11)
        #expect(p.liveStreak(day: "2026-11-12", yesterday: "2026-11-11") == 11)
        #expect(p.liveStreak(day: "2026-11-13", yesterday: "2026-11-12") == nil)
    }
    /// the day is the web's whatever calendar the phone is set to, and a day an older build wrote in another one is not the last played
    @Test func theDailyIsOnTheWebsCalendar() {
        #expect(Daily.calendar.identifier == .gregorian && Daily.calendar.timeZone == Calendar.current.timeZone)
        let noon = Date(timeIntervalSince1970: 1_798_718_400)   // 2026-12-31 12:00 UTC
        #expect(Daily.day(noon) == "2026-12-31" && Daily.dayBefore("2027-01-01") == "2026-12-31")
        var book = SaveBook()
        book.runs["d\(SaveBook.day("2569-12-30")!)"] = [SaveBook.Run(best: 2, stars: 1, at: 0, by: 0)]
        book.runs["d\(SaveBook.day("2026-12-31")!)"] = [SaveBook.Run(best: 3, stars: 1, at: 1, by: 1)]
        #expect(book.daily == DailyRecord(d: "2026-12-31", best: 3, streak: 1))
    }
    @Test func dailyStreaks() {
        var p = PlayerProgress(catalog: Catalog.shared)
        #expect(p.finishDaily(day: "2026-11-12", yesterday: "2026-11-11", score: 4) == 25)
        #expect(p.finishDaily(day: "2026-11-12", yesterday: "2026-11-11", score: 3) == 0 && p.daily?.best == 3)
        _ = p.finishDaily(day: "2026-11-13", yesterday: "2026-11-12", score: 5)
        #expect(p.daily?.streak == 2)
        _ = p.finishDaily(day: "2026-11-15", yesterday: "2026-11-14", score: 5)
        #expect(p.daily?.streak == 1)
    }
}
