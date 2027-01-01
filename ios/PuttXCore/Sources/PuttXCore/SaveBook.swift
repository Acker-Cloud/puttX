// How saves on several devices are joined with nothing lost (docs/IOS.md, Saves). A save's plain fields are what the game
// reads; its book is where each thing in them came from: which device earned it, and that device's own count of its
// changes (a stamp). Joining two books is the same whichever comes first, however often it is done and however late, so
// devices that have heard the same things always agree.
//
// - A finished hole, a found ball, an item: kept for good once any device has it.
// - Coins, tokens and birdies: each device counts its own, and the sum is what the player has, so what two devices earn
//   apart adds up. Two devices that spend the same coins keep both items and owe nothing.
// - Settings: each device's last word on each, and the last of those wins.
// - An erase: it takes with it exactly what the device that erased had seen, by stamp, on every device and for good.
//   What it had not seen (a hole finished since, or on a device that was offline) is not its to take, so it stays. No
//   two clocks are ever compared for that, so a wrong one cannot wipe a profile.
import Foundation

public struct SaveBook: Sendable, Codable, Equatable {
    /// the newest book this build can read. A build that adds something an older one must not drop raises it: an older build
    /// then leaves that save alone
    public static let version = 3
    /// device 0: from before devices were told apart (a save written by an older build), with no stamp
    static let before = "0"

    /// what a device calls its changes: `at` only ever grows on one device
    struct Mark: Sendable, Hashable { var at: Int, by: Int }
    /// one finish of a hole (or of a day's daily, under "d" and the day's number). A rebuilt hole's are apart from those on it
    /// as it was (Catalog.runs): both are kept, and only the best score is not carried over
    struct Run: Sendable, Hashable { var best: Int, stars: Int, at: Int, by: Int }
    struct Choice: Sendable, Codable, Equatable { var v: String, at: Int }
    enum Count: Int, CaseIterable { case earned, spent, got, used, birdie, eagle, alb, ace }
    /// everything an erase saw: the stamps up to which each device's things are gone, and for what has no stamp the things themselves
    struct Gone: Sendable, Codable, Equatable { var clock: [String: Int] = [:], runs: [String: Score] = [:], kept: Set<String> = [], counts: [String: [Int]] = [:] }

    /// the last stamp of each device
    var clock: [String: Int] = [:]
    var runs: [String: [Run]] = [:]
    /// what is had or not: "w:" an open course, "i:" an item, "g:" a gold one, "l:" a lost ball, "1:" "2:" "4:" a goal, "k:" a lesson learned
    var kept: [String: [Mark]] = [:]
    /// gold balls paid for a gold item
    var paid: [String: Int] = [:]
    /// setting -> device -> its last word
    var sets: [String: [String: Choice]] = [:]
    /// device -> its counts, in the order of Count
    var counts: [String: [Int]] = [:]
    var gone: Gone?

    init() {}
    /// nothing earned and nothing erased: a profile nobody has played
    var isEmpty: Bool { runs.isEmpty && kept.isEmpty && gone == nil && counts.isEmpty }

    // MARK: reading
    private enum Keys: String, CodingKey { case clock, runs, kept, paid, sets, counts, gone }
    /// a book that cannot be right is not read at all, so nothing is ever written over it
    public init(from d: Decoder) throws {
        let c = try d.container(keyedBy: Keys.self)
        clock = try c.decode([String: Int].self, forKey: .clock); runs = try c.decode([String: [Run]].self, forKey: .runs); kept = try c.decode([String: [Mark]].self, forKey: .kept)
        paid = try c.decode([String: Int].self, forKey: .paid); sets = try c.decode([String: [String: Choice]].self, forKey: .sets); counts = try c.decode([String: [Int]].self, forKey: .counts)
        gone = try c.decodeIfPresent(Gone.self, forKey: .gone)
        // a hole with no run, or a thing nobody has: neither
        runs = runs.filter { !$0.value.isEmpty }; kept = kept.filter { !$0.value.isEmpty }
        let top = 1 << 50, n = Count.allCases.count
        func ok(_ x: Int) -> Bool { x >= 0 && x < top }
        func tables(_ t: [String: [Int]]) -> Bool { t.values.allSatisfy { $0.count == n && $0.allSatisfy { $0 >= 0 && $0 < 1 << 40 } } }
        var good = clock.values.allSatisfy(ok) && paid.values.allSatisfy(ok) && tables(counts)
        good = good && runs.values.allSatisfy { $0.allSatisfy { ok($0.at) && ok($0.by) && ok($0.best) && ok($0.stars) } }
        good = good && kept.values.allSatisfy { $0.allSatisfy { ok($0.at) && ok($0.by) } }
        good = good && sets.values.allSatisfy { $0.values.allSatisfy { ok($0.at) } }
        if let g = gone { good = good && g.clock.values.allSatisfy(ok) && tables(g.counts) }
        if !good { throw DecodingError.dataCorrupted(.init(codingPath: d.codingPath, debugDescription: "not a save's book")) }
    }

    // MARK: joining
    mutating func join(_ o: SaveBook) {
        clock.merge(o.clock, uniquingKeysWith: max)
        for (k, r) in o.runs { runs[k] = runs[k].map { $0 + r } ?? r }
        for (k, m) in o.kept { kept[k] = kept[k].map { $0 + m } ?? m }
        paid.merge(o.paid, uniquingKeysWith: max)
        for (k, all) in o.sets { sets[k, default: [:]].merge(all) { SaveBook.later($0, $1) ? $1 : $0 } }
        counts.merge(o.counts, uniquingKeysWith: SaveBook.most)
        if let g = o.gone { gone = gone.map { $0.joined(g) } ?? g }
    }
    static func most(_ a: [Int], _ b: [Int]) -> [Int] { zip(a, b).map { max($0, $1) } }
    /// b is the later word. The same stamp twice (or none: an older build's) is settled by the value, the same on every device
    static func later(_ a: Choice, _ b: Choice) -> Bool { a.at != b.at ? a.at < b.at : a.v < b.v }

    /// out with what was erased, and with what another entry says better
    mutating func settle() {
        if let g = gone {
            for (k, r) in runs { runs[k] = r.filter { !g.took($0, k) } }
            for (k, m) in kept { kept[k] = m.filter { !g.took($0, k) } }
            for (k, all) in sets { sets[k] = all.filter { !g.took($0.value, by: $0.key) } }
        }
        // an entry goes only when every erase that takes the one that beats it takes it too: the same device's later one, or
        // any at all when it has no stamp
        for (k, r) in runs where r.count > 1 {
            let u = Set(r)
            let best = u.filter { x in !u.contains { y in y != x && y.best <= x.best && y.stars >= x.stars && (x.at == 0 ? y.at > 0 || y.best < x.best || y.stars > x.stars : y.by == x.by && y.at >= x.at) } }
            runs[k] = best.sorted { ($0.by, $0.at, $0.best, $0.stars) < ($1.by, $1.at, $1.best, $1.stars) }
        }
        for (k, m) in kept where m.count > 1 {
            var last: [Int: Int] = [:]
            for x in m where x.at > 0 { last[x.by] = max(last[x.by] ?? 0, x.at) }
            let marks = last.map { Mark(at: $0.value, by: $0.key) }
            kept[k] = marks.isEmpty ? [Mark(at: 0, by: 0)] : marks.sorted { $0.by < $1.by }
        }
        runs = runs.filter { !$0.value.isEmpty }; kept = kept.filter { !$0.value.isEmpty }; sets = sets.filter { !$0.value.isEmpty }
        paid = paid.filter { kept["g:" + $0.key] != nil }
        counts = counts.filter { $0.value.contains { $0 != 0 } }
    }
    /// the same coins spent on two devices: both items are had and nothing is left. What is earned from here on is the
    /// player's, not the debt's
    mutating func forgive() {
        forgive(.earned, less: .spent, start: 0)
        forgive(.got, less: .used, start: PlayerProgress.startTokens)
    }
    private mutating func forgive(_ a: Count, less b: Count, start: Int) {
        let short = total(b) - total(a) - start
        if short > 0 { add(short, a, by: SaveBook.before) }
    }
    mutating func add(_ n: Int, _ c: Count, by device: String) {
        var t = counts[device] ?? [Int](repeating: 0, count: Count.allCases.count)
        t[c.rawValue] += n
        counts[device] = t
    }
    /// every device's count together, less what an erase took
    func total(_ c: Count) -> Int {
        counts.reduce(0) { $0 + max(0, $1.value[c.rawValue] - (gone?.counts[$1.key]?[c.rawValue] ?? 0)) }
    }

    /// the profile is erased here: all of this goes, on every device
    mutating func erase() {
        var g = Gone(clock: clock, counts: counts)
        for k in runs.keys {
            // older builds are told of a rebuilt hole's under its own key, and may yet say so again
            for name in Set([k, SaveBook.hole(k)]) { g.runs[name] = g.runs[name]?.and(record(k)!) ?? record(k) }
        }
        g.kept = Set(kept.keys)
        gone = gone.map { $0.joined(g) } ?? g
        settle()
    }

    func record(_ key: String) -> Score? { runs[key].map { r in Score(best: r.map(\.best).min()!, stars: r.map(\.stars).max()!) } }
    /// the hole whose runs these are: "7-1@2" is 7-1 rebuilt
    static func hole(_ runs: String) -> String {
        guard let at = runs.lastIndex(of: "@"), Int(runs[runs.index(after: at)...]) != nil else { return runs }
        return String(runs[..<at])
    }
    /// every hole finished, as it is now or as it was: its best score is of the runs on it as it is now, its stars are of all
    var holes: [String: HoleRecord] {
        var all: [String: HoleRecord] = [:]
        for k in runs.keys where k.first != "d" {
            let hole = SaveBook.hole(k), s = record(k)!
            var r = all[hole] ?? HoleRecord(best: nil, stars: 0)
            r.stars = max(r.stars, s.stars)
            if k == Catalog.shared.runs(hole) { r.best = s.best }
            else if r.before.map({ (s.best, -s.stars) < ($0.best, -$0.stars) }) ?? true { r.before = s }
            all[hole] = r
        }
        return all
    }
    /// a setting's last word: nil when nobody has changed it
    func choice(_ name: String) -> Choice? { sets[name].flatMap { all in all.values.reduce(nil) { a, b in a.map { SaveBook.later($0, b) ? b : $0 } ?? b } } }

    // MARK: what an older build is told
    // It keeps one total of all it has heard of, a new device's part and its own alike, and hands it on when it is updated. So
    // its copy says whose is what, a line a device ("=", its number, its counts, and what an erase took of them, if only
    // noughts: a line without that is from before the erase), among
    // the holes that have paid: a list of names that older builds keep and join as it is. Read back, each line is that
    // device's count, and only what the totals have beyond them all is from before.
    static func isShare(_ s: String) -> Bool { s.first == "=" }
    var shares: [String] {
        counts.filter { $0.key != SaveBook.before }.map { id, n in
            func row(_ n: [Int]) -> String { n.map(String.init).joined(separator: ".") }
            return "=\(id):\(row(n))" + (gone.map { ":" + row($0.counts[id] ?? n.map { _ in 0 }) } ?? "")
        }.sorted()
    }
    /// an older build's save read into the book: its lines, and what `totals` has beyond them. Its totals are the most of what it
    /// had and what it was told, not the two together. So one that has not heard of an erase still stands on what it was told
    /// before it, until it has been told of more than that: only what is beyond the greater of the two is new
    mutating func take(_ totals: [Int], shares lines: [String]) {
        let none = [Int](repeating: 0, count: Count.allCases.count)
        var rows: [String: [Int]] = [:], told: [(id: String, own: [Int], out: [Int]?)] = []
        for s in lines where SaveBook.isShare(s) {
            let p = s.dropFirst().split(separator: ":", omittingEmptySubsequences: false)
            let own = p.dropFirst().map { $0.split(separator: ".").compactMap { Int($0) } }
            guard (1...2).contains(own.count), !p[0].isEmpty, p[0] != SaveBook.before, own.allSatisfy({ $0.count == none.count && $0.allSatisfy { $0 >= 0 && $0 < 1 << 40 } }) else { continue }
            let id = String(p[0])
            counts[id] = SaveBook.most(counts[id] ?? none, own[0]); rows[id] = SaveBook.most(rows[id] ?? none, own[0])
            told.append((id, own[0], own.count == 2 ? own[1] : nil))
            if own.count == 2, own[1] != none { let g = Gone(counts: [id: own[1]]); gone = gone.map { $0.joined(g) } ?? g }
        }
        let old = gone?.counts[SaveBook.before] ?? none
        counts[SaveBook.before] = SaveBook.most(counts[SaveBook.before] ?? none, none.indices.map { i in
            // the most it was told of each device by a line that is behind the erase
            var stood: [String: Int] = [:]
            for l in told where l.out.map({ $0[i] < gone?.counts[l.id]?[i] ?? 0 }) ?? true { stood[l.id] = max(stood[l.id] ?? 0, l.own[i] - (l.out?[i] ?? 0)) }
            let since = rows.reduce(0) { $0 + max(0, $1.value[i] - (gone?.counts[$1.key]?[i] ?? 0)) }
            return max(0, totals[i] - max(stood.values.reduce(0, +), since - old[i]))
        })
    }

    // MARK: days
    /// a "yyyy-mm-dd" day as a number, one more each day
    static func day(_ s: String) -> Int? {
        let p = s.split(separator: "-", omittingEmptySubsequences: false).compactMap { Int($0) }
        guard p.count == 3, (1...9999).contains(p[0]), (1...12).contains(p[1]), (1...31).contains(p[2]) else { return nil }
        let y = p[1] > 2 ? p[0] : p[0] - 1, m = (p[1] + 9) % 12, days = 365 * y + y / 4 - y / 100 + y / 400
        return days + (m * 306 + 5) / 10 + p[2] - 1
    }
    static func date(_ n: Int) -> String {
        var y = (10000 * n + 14780) / 3652425, d = n - (365 * y + y / 4 - y / 100 + y / 400)
        if d < 0 { y -= 1; d = n - (365 * y + y / 4 - y / 100 + y / 400) }
        let m = (100 * d + 52) / 3060
        return String(format: "%04d-%02d-%02d", y + (m + 2) / 12, (m + 2) % 12 + 1, d - (m * 306 + 5) / 10 + 1)
    }
    /// the last daily played, and the days in a row up to it
    /// (a year past 2200 was written by an older build on a phone set to another calendar)
    var daily: DailyRecord? {
        let days = runs.keys.compactMap { $0.first == "d" ? Int($0.dropFirst()) : nil }.filter { (0..<SaveBook.day("2200-01-01")!).contains($0) }
        guard let last = days.max(), let r = record("d\(last)") else { return nil }
        var n = 1
        while runs["d\(last - n)"] != nil { n += 1 }
        return DailyRecord(d: SaveBook.date(last), best: r.best, streak: n)
    }
}

extension SaveBook.Gone {
    func joined(_ o: SaveBook.Gone) -> SaveBook.Gone {
        var g = self
        g.clock.merge(o.clock, uniquingKeysWith: max)
        g.runs.merge(o.runs) { $0.and($1) }
        g.kept.formUnion(o.kept)
        g.counts.merge(o.counts, uniquingKeysWith: SaveBook.most)
        return g
    }
    /// this erase had seen it. With no stamp it goes when it is no better than what was erased
    func took(_ r: SaveBook.Run, _ key: String) -> Bool {
        r.at > 0 ? r.at <= clock[String(r.by)] ?? 0 : runs[key].map { r.best >= $0.best && r.stars <= $0.stars } ?? false
    }
    func took(_ m: SaveBook.Mark, _ key: String) -> Bool { m.at > 0 ? m.at <= clock[String(m.by)] ?? 0 : kept.contains(key) }
    /// a setting from before stamps does not outlive an erase
    func took(_ c: SaveBook.Choice, by device: String) -> Bool { c.at <= clock[device] ?? 0 }
}

// a stamp is written as a row of numbers: there are thousands in a long save
extension SaveBook.Mark: Codable {
    init(from d: Decoder) throws { var c = try d.unkeyedContainer(); at = try c.decode(Int.self); by = try c.decode(Int.self) }
    func encode(to e: Encoder) throws { var c = e.unkeyedContainer(); try c.encode(at); try c.encode(by) }
}
extension SaveBook.Run: Codable {
    init(from d: Decoder) throws { var c = try d.unkeyedContainer(); best = try c.decode(Int.self); stars = try c.decode(Int.self); at = try c.decode(Int.self); by = try c.decode(Int.self) }
    func encode(to e: Encoder) throws { var c = e.unkeyedContainer(); for x in [best, stars, at, by] { try c.encode(x) } }
}

// MARK: - a save and its book
extension PlayerProgress {
    static let startTokens = 5
    /// the settings, as the book keeps them; one nobody chose is not written down
    private static let plain: [String: String] = ["sound": "1", "hand": "R", "neon": "0", "players": "1", "eq.putter": "p1", "eq.ball": "b1"]
    private var settings: [String: String] {
        var s = ["sound": sound ? "1" : "0", "hand": hand, "neon": neon ? "1" : "0", "players": String(players), "name": name, "face": face == 0 ? "" : String(face)]
        for (slot, id) in equipped { s["eq." + slot] = id }
        return s
    }
    private var totals: [Int] {
        let used = max(0, mulligansSpent, PlayerProgress.startTokens - mulligans)
        return [max(0, coins) + max(0, coinsSpent), max(0, coinsSpent), max(0, mulligans + used - PlayerProgress.startTokens), used, tally["birdie"] ?? 0, tally["eagle"] ?? 0, tally["alb"] ?? 0, tally["ace"] ?? 0]
            .map { min($0, 1 << 32) }
    }
    /// what this save has or has not, as the book names it
    private var things: Set<String> {
        var s = Set(owned.filter { $0 != "p1" && $0 != "b1" }.map { "i:" + $0 })
        for w in worlds where w != 1 { s.insert("w:\(w)") }
        for (id, _) in gold { s.insert("g:" + id) }
        for (k, n) in lost where n == 1 { s.insert("l:" + k) }
        for (k, bits) in obj { for b in [1, 2, 4] where bits & b != 0 { s.insert("\(b):" + k) } }
        for id in taught { s.insert("k:" + id) }
        return s
    }

    /// any number of saves of one profile as one, in any order. A save without a book was written by an older build: what it has
    /// is had, and what it counts beyond the parts of the devices it names is from before they were counted
    public static func joined(_ all: [PlayerProgress]) -> PlayerProgress {
        var book = SaveBook()
        for p in all { if let b = p.book { book.join(b) } }
        for raw in all where raw.book == nil {
            var p = raw; p.repairGear(Shop.shared)
            for (k, r) in p.holes {
                if let s = r.before { book.runs[k, default: []].append(.init(best: s.best, stars: s.stars, at: 0, by: 0)) }
                if let n = r.best { book.runs[Catalog.shared.runs(k), default: []].append(.init(best: n, stars: r.stars, at: 0, by: 0)) }
            }
            if let d = p.daily, let n = SaveBook.day(d.d) {
                // the days before the last: played, for how many is not known
                for i in 0..<min(d.streak, 4000) { book.runs["d\(n - i)", default: []].append(.init(best: i == 0 ? d.best : 99, stars: 0, at: 0, by: 0)) }
            }
            for k in p.things { book.kept[k, default: []].append(.init(at: 0, by: 0)) }
            book.paid.merge(p.gold, uniquingKeysWith: max)
            // what was worn as it was written: this build may not know the item
            p.equipped = raw.equipped
            for (k, v) in p.settings where v != plain[k] && !v.isEmpty {
                let c = SaveBook.Choice(v: v, at: 0), was = book.sets[k]?[SaveBook.before]
                book.sets[k, default: [:]][SaveBook.before] = was.map { SaveBook.later($0, c) ? c : $0 } ?? c
            }
            book.take(p.totals, shares: p.firsts ?? [])
        }
        book.settle()
        var m = PlayerProgress(book)
        // a ghost is the best run's: fewest putts, and between two of those the same one everywhere
        for p in all {
            for (k, g) in p.ghosts {
                // none from before the hole was rebuilt
                let hole = SaveBook.hole(k)
                guard k == Catalog.shared.runs(hole), let best = m.holes[hole]?.best, g.count >= best else { continue }
                if let a = m.ghosts[k], !(g.count < a.count || g.count == a.count && a.lazy.joined().lexicographicallyPrecedes(g.lazy.joined())) { continue }
                m.ghosts[k] = g
            }
        }
        // no list: from before the shop, when every hole finished had paid
        let paid = Set(all.flatMap { p in p.firsts ?? Array(p.holes.keys) }).filter { !SaveBook.isShare($0) }
        m.firsts = paid.filter { book.gone == nil || m.holes[$0] != nil }.sorted()
        return m
    }

    /// the plain fields a book stands for
    private init(_ b: SaveBook) {
        worlds = [1]; book = b; firsts = []
        holes = b.holes
        daily = b.daily.flatMap { (1...99).contains($0.best) ? $0 : nil }
        var open: Set<Int> = [1]
        for k in b.kept.keys {
            let id = String(k.dropFirst(2))
            switch k.prefix(2) {
            case "w:": if let w = Int(id) { open.insert(w) }
            case "i:": owned.append(id)
            case "g:": gold[id] = b.paid[id] ?? 1
            case "l:": lost[id] = 1
            case "1:", "2:", "4:": obj[id, default: 0] |= Int(String(k.first!))!
            case "k:": taught.append(id)
            default: break
            }
        }
        // a hole that outlived an erase was finished on an open course
        if b.gone != nil { for k in holes.keys { if let c = k.split(separator: "-").first.flatMap({ Int($0) }), !Catalog.shared.isExtra(c) { open.insert(c) } } }
        worlds = open.sorted(); owned.sort(); taught.sort()
        func set(_ k: String) -> String { b.choice(k)?.v ?? PlayerProgress.plain[k] ?? "" }
        sound = set("sound") == "1"; hand = set("hand") == "L" ? "L" : "R"; neon = set("neon") == "1"
        players = Int(set("players")).flatMap { (1...4).contains($0) ? $0 : nil } ?? 1
        name = PlayerName.clean(set("name")); face = Int(set("face")).flatMap { (1...10).contains($0) ? $0 : nil } ?? 0
        for k in Set(b.sets.keys).union(PlayerProgress.plain.keys) where k.hasPrefix("eq.") { let id = set(k); if !id.isEmpty { equipped[String(k.dropFirst(3))] = id } }
        coinsSpent = b.total(.spent); coins = min(PlayerProgress.coinMax, max(0, b.total(.earned) - coinsSpent))
        mulligansSpent = b.total(.used); mulligans = min(9999, max(0, PlayerProgress.startTokens + b.total(.got) - mulligansSpent))
        for (k, c) in [("birdie", SaveBook.Count.birdie), ("eagle", .eagle), ("alb", .alb), ("ace", .ace)] { let n = b.total(c); if n > 0 { tally[k] = n } }
        repairGear(Shop.shared)
    }

    /// writes what changed since the save was last signed into its book, as this device's. `now`: seconds, any clock
    public func signed(by device: Int, at now: Int) -> PlayerProgress {
        // read from an older build's save, and changed since: what it said then is not known, so all of it is from before
        guard var b = book else { return PlayerProgress.joined([self]) }
        let was = PlayerProgress(b), id = String(device)
        var fresh = b
        let words = settings.merging(was.settings.filter { settings[$0.key] == nil }.mapValues { _ in "" }) { a, _ in a }.filter { $0.value != was.settings[$0.key] ?? "" }
        // later than anything this device has done, and than any word it is taking back
        let t = device == 0 ? 0 : max(now, (b.clock[id] ?? 0) + 1, (words.keys.compactMap { b.choice($0)?.at }.max() ?? 0) + 1)
        for (k, r) in finishes { fresh.runs[k, default: []].append(.init(best: r.best, stars: r.stars, at: t, by: device)) }
        for (k, r) in holes where r != was.holes[k] {
            let run = Catalog.shared.runs(k), f = finishes[run], best = min(f?.best ?? .max, was.holes[k]?.best ?? .max), stars = max(f?.stars ?? 0, was.holes[k]?.stars ?? 0)
            if let n = r.best, n < best || r.stars > stars { fresh.runs[run, default: []].append(.init(best: n, stars: r.stars, at: t, by: device)) }
        }
        if let d = daily, d != was.daily, let n = SaveBook.day(d.d) { fresh.runs["d\(n)", default: []].append(.init(best: d.best, stars: 0, at: t, by: device)) }
        for k in things.subtracting(was.things) { fresh.kept[k, default: []].append(.init(at: t, by: device)) }
        for (k, n) in gold where was.gold[k] == nil { fresh.paid[k] = max(n, fresh.paid[k] ?? 0) }
        for (k, v) in words { fresh.sets[k, default: [:]][id] = .init(v: v, at: t) }
        let more = zip(totals, was.totals).map { $0 - $1 }
        if more.contains(where: { $0 > 0 }) { fresh.forgive() }
        for (i, n) in more.enumerated() where n > 0 { fresh.add(n, SaveBook.Count(rawValue: i)!, by: id) }
        if fresh != b {
            if device != 0 { fresh.clock[id] = t }
            b = fresh
        }
        var p = self
        p.book = b; p.finishes = [:]
        return PlayerProgress.joined([p])
    }

    /// the daily already finished on this day, whatever has been played since: it pays once
    func playedDaily(_ day: String) -> Bool { daily?.d == day || SaveBook.day(day).map { book?.runs["d\($0)"] != nil } ?? false }

    /// nothing earned, nothing erased, nobody set up to play: not worth a place in iCloud
    public var unplayed: Bool { !started && (book?.isEmpty ?? (coins == 0 && lost.isEmpty && gold.isEmpty && owned.count <= 2)) }
    /// the profile erased: empty here, and what was in it stays gone wherever it turns up
    public func erased() -> PlayerProgress {
        var b = PlayerProgress.joined([self]).book!
        b.erase()
        return PlayerProgress(b)
    }
    /// two saves of the same profile as one, nothing lost, the same whichever way round (iCloud)
    public func merged(with o: PlayerProgress) -> PlayerProgress { PlayerProgress.joined([signed(by: 0, at: 0), o.signed(by: 0, at: 0)]) }

    /// what an older build is given. It reads the plain fields, and drops the book when it writes; ghosts are left out, for room
    func forOlderBuilds() -> PlayerProgress {
        var p = self
        p.ghosts = [:]; p.finishes = [:]; p.v = 2
        if let b = book { p.firsts = (firsts ?? []) + b.shares }
        return p
    }
    /// the same save, whatever order its lists are in
    func same(as o: PlayerProgress) -> Bool { book == o.book && ghosts == o.ghosts && firsts == o.firsts }
    /// everything an older build would find in `o` is here too, at least as good (its settings are its own)
    func covers(_ o: PlayerProgress) -> Bool {
        let me = PlayerProgress.joined([self])
        for (k, r) in o.holes { guard let a = me.holes[k], a.told <= r.told, a.stars >= r.stars else { return false } }
        if let d = o.daily {
            guard let a = me.daily, a.d > d.d || a.d == d.d && a.best <= d.best && a.streak >= d.streak else { return false }
        }
        // the totals as they stand in it, other devices' parts and all
        let t = zip(totals, o.totals).allSatisfy { $0 >= $1 }
        return t && me.things.isSuperset(of: o.things.filter { !$0.hasPrefix("k:") })
    }
}
