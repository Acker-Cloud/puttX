// PlayerProgress (src/game.js 2g): bests and stars only ever go up; finishing a course opens the next
// course of its world, and finishing every hole of a world opens the next world.

/// strokes on a hole, and the stars they were worth
struct Score: Sendable, Codable, Equatable {
    var best: Int, stars: Int
    /// the better of each, of two runs or of many
    func and(_ o: Score) -> Score { Score(best: min(best, o.best), stars: max(stars, o.stars)) }
}

/// what a player has made of a hole, for one they have finished at all
public struct HoleRecord: Sendable, Equatable {
    /// the fewest strokes on the hole as it is now: none when it was last finished before it was rebuilt
    public var best: Int?
    /// the most stars won on it, before it was rebuilt or since
    public var stars: Int
    /// the best run on it as it was
    var before: Score?
    public init(best: Int?, stars: Int) { self.best = best; self.stars = stars }
    /// a hole in one, before it was rebuilt or since
    public var aced: Bool { best == 1 || before?.best == 1 }
    /// the best an older build is told of: it has the hole as it was, and reads no save with a hole that has none
    var told: Int { before?.best ?? best ?? 99 }
}
/// as every build reads and writes it (SaveBook has the rest)
extension HoleRecord: Codable {
    private enum Keys: String, CodingKey { case best, stars }
    public init(from d: Decoder) throws { let c = try d.container(keyedBy: Keys.self); self.init(best: try c.decode(Int.self, forKey: .best), stars: try c.decode(Int.self, forKey: .stars)) }
    public func encode(to e: Encoder) throws { var c = e.container(keyedBy: Keys.self); try c.encode(told, forKey: .best); try c.encode(stars, forKey: .stars) }
}

public struct PlayerProgress: Sendable, Codable, Equatable {
    public var v = 2
    public var holes: [String: HoleRecord] = [:]
    public var worlds: [Int]
    public var sound = true
    public var hand = "R"
    public var neon = false
    /// how many played together last, 2 to 4; 1: nobody has yet
    public var players = 1
    /// what the player is called (PlayerName), and which world's character is theirs, 1 to 10; 0: none chosen
    public var name = ""
    public var face = 0
    public var mulligans = 5
    public var coins = 0
    /// all coins and tokens ever spent: they only grow, so two devices' saves merge without a refund
    /// (earned is balance + spent, the merge keeps the most earned and the most spent)
    public var coinsSpent = 0
    /// birdies, eagles, albatrosses and aces, counted for life
    public var tally: [String: Int] = [:]
    public var mulligansSpent = 0
    public var owned: [String] = []
    public var equipped: [String: String] = [:]
    /// the gold market's receipts: item id -> gold balls paid (Shop.swift); the found ones stay in `lost`
    public var gold: [String: Int] = [:]
    /// lost balls found (key -> 1), goals met (key -> bits), the daily hole
    public var lost: [String: Int] = [:]
    public var obj: [String: Int] = [:]
    public var daily: DailyRecord?
    /// each hole's best run as putt inputs (angle, power, hole time), replayed as the ghost; inputs only
    /// mean the same run under the same physics, so a new physics version drops them
    public var ghosts: [String: [[Double]]] = [:]
    /// holes that already paid the first-clear bonus (nil in a save from before the shop: every hole
    /// finished by then counts as paid)
    public var firsts: [String]?
    public var phys = PlayerProgress.physVersion
    public static let physVersion = 8
    /// what the player has been shown how to do (Lessons.swift): once learned it never comes back
    public var taught: [String] = []
    /// where all of this came from, so that saves on several devices can be joined (SaveBook.swift). Nil: read from a save an
    /// older build wrote
    var book: SaveBook?
    /// holes finished since the save was last signed, better or not than before, by what their runs are filed under
    var finishes: [String: Score] = [:]

    public static let coinMax = 999_999

    private enum CodingKeys: String, CodingKey {
        case v, holes, worlds, sound, hand, neon, players, name, face, mulligans, coins, coinsSpent, tally, mulligansSpent, owned, equipped, gold, lost, obj, daily, ghosts, firsts, phys, taught, book
    }
    /// set in a decoder to read a save whose book is broken as if it had none
    static let bookless = CodingUserInfoKey(rawValue: "bookless")!

    /// a profile in use: a hole finished, a party set up (a party saves no holes), or somebody's name or face on it
    public var started: Bool { !holes.isEmpty || players > 1 || !name.isEmpty || face != 0 }

    public init(catalog: Catalog) {
        firsts = []; worlds = [catalog.playableWorlds.first ?? catalog.worldOrder[0]]; book = SaveBook()
        repairGear(Shop.shared)
    }

    /// a save from any version: anything missing takes its default, so old saves always load
    public init(from d: Decoder) throws {
        let c = try d.container(keyedBy: CodingKeys.self)
        v = try c.decodeIfPresent(Int.self, forKey: .v) ?? 2
        for (k, s) in try c.decodeIfPresent([String: Score].self, forKey: .holes) ?? [:] {
            let s = Score(best: Swift.max(1, Swift.min(999, s.best)), stars: Swift.max(0, Swift.min(3, s.stars))), rebuilt = Catalog.shared.runs(k) != k
            // these are of the hole as it was
            holes[k] = HoleRecord(best: rebuilt ? nil : s.best, stars: s.stars)
            if rebuilt { holes[k]!.before = s }
        }
        worlds = try c.decodeIfPresent([Int].self, forKey: .worlds) ?? [1]
        sound = try c.decodeIfPresent(Bool.self, forKey: .sound) ?? true
        hand = try c.decodeIfPresent(String.self, forKey: .hand) ?? "R"
        neon = try c.decodeIfPresent(Bool.self, forKey: .neon) ?? false
        players = ((try? c.decodeIfPresent(Int.self, forKey: .players)) ?? nil) ?? 1
        if !(1...4).contains(players) { players = 1 }
        name = PlayerName.clean(((try? c.decodeIfPresent(String.self, forKey: .name)) ?? nil) ?? "")
        face = ((try? c.decodeIfPresent(Int.self, forKey: .face)) ?? nil) ?? 0
        if !(1...10).contains(face) { face = 0 }
        mulligans = try c.decodeIfPresent(Int.self, forKey: .mulligans) ?? 5
        coins = Swift.max(0, Swift.min(PlayerProgress.coinMax, try c.decodeIfPresent(Int.self, forKey: .coins) ?? 0))
        let most = 1 << 32
        coinsSpent = Swift.min(most, max(0, (try? c.decodeIfPresent(Int.self, forKey: .coinsSpent)) ?? 0))
        tally = ((try? c.decodeIfPresent([String: Int].self, forKey: .tally)) ?? [:]).filter { ["birdie", "eagle", "alb", "ace"].contains($0.key) && (0...most).contains($0.value) }
        mulligansSpent = Swift.min(most, max(0, (try? c.decodeIfPresent(Int.self, forKey: .mulligansSpent)) ?? 0))
        owned = try c.decodeIfPresent([String].self, forKey: .owned) ?? []
        // entry by entry: one bad value costs that item (repairGear puts the starter back), never the save
        equipped = ((try? c.decodeIfPresent([String: Worn].self, forKey: .equipped)) ?? [:]).compactMapValues(\.id)
        // one bad receipt must not take the others with it: read as 0, repairGear sets the list price
        gold = ((try? c.decodeIfPresent([String: Receipt].self, forKey: .gold)) ?? [:]).mapValues { Swift.max(0, $0.paid) }
        lost = (try? c.decodeIfPresent([String: Int].self, forKey: .lost)) ?? [:]
        obj = (try? c.decodeIfPresent([String: Int].self, forKey: .obj)) ?? [:]
        daily = try? c.decodeIfPresent(DailyRecord.self, forKey: .daily)
        ghosts = (try? c.decodeIfPresent([String: [[Double]]].self, forKey: .ghosts)) ?? [:]
        firsts = (try? c.decodeIfPresent([String].self, forKey: .firsts)) ?? nil
        phys = (try? c.decodeIfPresent(Int.self, forKey: .phys)) ?? 0
        if phys != PlayerProgress.physVersion { ghosts = [:]; phys = PlayerProgress.physVersion }
        // repairExtras: tokens in range, goal bits in range
        if mulligans < 0 { mulligans = 5 }
        mulligans = Swift.min(mulligans, 9999)
        lost = lost.filter { $0.value == 1 }
        obj = obj.filter { (1...7).contains($0.value) }
        if let d = daily, !(1...99).contains(d.best) || d.streak < 1 { daily = nil }
        taught = (try? c.decodeIfPresent([String].self, forKey: .taught)) ?? []
        // a book that cannot be read makes the whole save unreadable, so it is left alone (SaveKeeper)
        if d.userInfo[PlayerProgress.bookless] == nil { book = try c.decodeIfPresent(SaveBook.self, forKey: .book) }
        if let book { holes = book.holes }
    }

    private struct Receipt: Decodable {
        let paid: Int
        init(from d: Decoder) throws { paid = (try? d.singleValueContainer().decode(Int.self)) ?? 0 }
    }

    private struct Worn: Decodable {
        let id: String?
        init(from d: Decoder) throws { id = try? d.singleValueContainer().decode(String.self) }
    }

    /// stars won on a course
    public func stars(course c: Int, catalog: Catalog) -> Int { catalog.holes(course: c).reduce(0) { $0 + (holes[$1.key]?.stars ?? 0) } }
    /// a course's strokes and how they stand against par, over its holes with a score as they are now, and how many those are
    public func card(course c: Int, catalog: Catalog) -> (total: Int, against: Int, holes: Int) {
        catalog.holes(course: c).reduce((0, 0, 0)) { t, h in holes[h.key]?.best.map { (t.0 + $0, t.1 + $0 - h.par, t.2 + 1) } ?? t }
    }
    /// the first hole open but not yet finished, course by course
    public func nextHole(catalog: Catalog) -> String? {
        for w in catalog.worldOrder { for c in catalog.courses(ofWorld: w) where worlds.contains(c) {
            for h in catalog.holes(course: c) where holes[h.key] == nil && unlocked(h.key, catalog: catalog) { return h.key }
        } }
        return nil
    }

    @discardableResult
    public mutating func record(_ key: String, score: Int, par: Int, maxStars: Int = 3, catalog: Catalog) -> HoleRecord {
        let now = Score(best: score, stars: Swift.min(maxStars, Scoring.stars(score, par))), run = Catalog.shared.runs(key)
        var rec = holes[key] ?? HoleRecord(best: nil, stars: 0)
        rec.best = Swift.min(rec.best ?? score, score); rec.stars = Swift.max(rec.stars, now.stars)
        holes[key] = rec
        // this finish itself, better or not: it may outlive an erase made on another device that the old best does not
        finishes[run] = finishes[run]?.and(now) ?? now
        let w = Catalog.course(of: key), n = Catalog.number(of: key), list = catalog.playableWorlds
        func open(_ c: Int) { if catalog.has(course: c) && !worlds.contains(c) { worlds.append(c) } }
        if catalog.has(course: w) && n == catalog.holes(course: w).count
            && w + catalog.courseStep <= catalog.world(of: w) + (Catalog.coursesPerWorld - 1) * catalog.courseStep { open(w + catalog.courseStep) }
        let home = catalog.world(of: w)
        if !catalog.isExtra(w), let j = list.firstIndex(of: home), j + 1 < list.count,
           catalog.courses(ofWorld: home).allSatisfy({ c in catalog.holes(course: c).allSatisfy { holes[$0.key] != nil } }) { open(list[j + 1]) }
        return rec
    }

    public func unlocked(_ key: String, catalog: Catalog) -> Bool {
        let w = Catalog.course(of: key), n = Catalog.number(of: key)
        if catalog.isExtra(w) { return catalog.has(course: w) }
        return worlds.contains(w) && (n == 1 || holes["\(w)-\(n - 1)"] != nil)
    }

    // MARK: the extras (src/game.js 6c)
    private mutating func addCoins(_ n: Int) -> Int { coins = Swift.min(PlayerProgress.coinMax, coins + n); return n }

    /// the hole's lost ball, rolled over: a token and 15 coins, once per hole
    public mutating func findLost(_ key: String) -> Int {
        guard lost[key] == nil else { return 0 }
        lost[key] = 1; mulligans += 1
        return addCoins(15)
    }
    /// the goals met on a finish: 10 coins for each met for the first time, a token for all three
    public mutating func finishGoals(_ key: String, bits: Int) -> (coins: Int, fresh: Int, all: Int) {
        let prev = obj[key] ?? 0, fresh = bits & ~prev, all = prev | bits
        if all != 0 { obj[key] = all }
        if all == 7 && prev != 7 { mulligans += 1 }
        return (addCoins(10 * ((fresh & 1) + ((fresh >> 1) & 1) + ((fresh >> 2) & 1))), fresh, all)
    }
    /// the streak still alive: the daily played today, or yesterday with today to come
    public func liveStreak(day: String, yesterday: String) -> Int? { daily.flatMap { $0.d == day || $0.d == yesterday ? $0.streak : nil } }
    /// the daily hole finished: the first finish of a day pays 25 and a token, days in a row grow the streak
    public mutating func finishDaily(day: String, yesterday: String, score: Int) -> Int {
        if let d = daily, d.d == day { daily!.best = Swift.min(d.best, score); return 0 }
        // west across the date line, or a clock put back: a day already played pays nothing more
        if playedDaily(day) { return 0 }
        daily = DailyRecord(d: day, best: score, streak: daily?.d == yesterday ? daily!.streak + 1 : 1)
        mulligans += 1
        return addCoins(Daily.pay)
    }
    /// the best run on a hole as it is now, to play against
    public func ghost(_ key: String) -> [[Double]]? { ghosts[Catalog.shared.runs(key)] }
    /// a new best (or a first finish) becomes the hole's ghost, unless the cap rolled it in
    public mutating func keepGhost(_ key: String, log: [[Double]], score: Int, previousBest: Int?, auto: Bool) {
        if !auto && (previousBest == nil || score <= previousBest!) && log.count == score { ghosts[Catalog.shared.runs(key)] = log }
    }
    /// the bird a score earns against par: birdie (1 under), eagle (2), albatross (3 or more)
    public static func bird(score: Int, par: Int) -> String? { par - score >= 3 ? "alb" : par - score == 2 ? "eagle" : par - score == 1 ? "birdie" : nil }
    /// counts a finish's bird (and an ace) for life; returns the bird for the done card's badge
    @discardableResult
    public mutating func tallyHole(score: Int, par: Int) -> String? {
        let b = PlayerProgress.bird(score: score, par: par)
        if let b { tally[b, default: 0] += 1 }
        if score == 1 { tally["ace", default: 0] += 1 }
        return b
    }
    /// spend a mulligan token
    public mutating func spendMulligan() -> Bool { guard mulligans > 0 else { return false }; mulligans -= 1; mulligansSpent += 1; return true }
}
