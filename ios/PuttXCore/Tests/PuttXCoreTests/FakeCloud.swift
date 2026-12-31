// iCloud's key-value store as the save tests play it: a server, and every device's own copy of it. Nothing moves unless a
// test says so, so writes can arrive late, twice, out of order, or with nobody told. No real account is ever touched.
import Foundation
import Testing
@testable import PuttXCore

/// a device's own saves (its UserDefaults)
final class MemoryStore: SaveStore {
    var held: [String: Data] = [:]
    var keys: [String] { Array(held.keys) }
    func data(_ key: String) -> Data? { held[key] }
    func put(_ d: Data?, _ key: String) { held[key] = d }
}

final class FakeCloud {
    var server: [String: Data] = [:]
    /// what each key held before
    var past: [String: [Data]] = [:]
    var links: [FakeLink] = []
    /// a device signs in: it reads an empty store until something comes down
    func link() -> FakeLink { let l = FakeLink(self); l.due = Array(server.keys).sorted(); links.append(l); return l }
}

/// one device's copy of the store
final class FakeLink: SaveStore {
    unowned let cloud: FakeCloud
    var copy: [String: Data] = [:]
    /// written here and not sent yet; changed on the server and not here yet
    var out: [(key: String, data: Data?)] = [], due: [String] = []
    /// nothing has come down yet: iCloud throws away what was written before the first download, or lets it through
    var first = true, dropsFirst = true
    private(set) var writes = 0
    /// iCloud told the app that something changed
    var told: () -> Void = {}
    init(_ c: FakeCloud) { cloud = c }

    var keys: [String] { Array(copy.keys) }
    func data(_ key: String) -> Data? { copy[key] }
    func put(_ d: Data?, _ key: String) { copy[key] = d; out.append((key, d)); writes += 1 }

    /// one of the waiting writes reaches the server
    func send(_ i: Int = 0) {
        guard out.indices.contains(i) else { return }
        let w = out.remove(at: i)
        // an older write of the same key never lands on a newer one
        out = out.enumerated().filter { !($0.offset < i && $0.element.key == w.key) }.map(\.element)
        if let was = cloud.server[w.key] { cloud.past[w.key, default: []].append(was) }
        cloud.server[w.key] = w.data
        for l in cloud.links where l !== self && !l.due.contains(w.key) { l.due.append(w.key) }
    }
    /// one changed key comes down; `quietly`: nobody is told
    func take(_ i: Int = 0, quietly: Bool = false) {
        guard due.indices.contains(i) else { return }
        let k = due.remove(at: i)
        if first && dropsFirst { for w in out { copy[w.key] = cloud.server[w.key] }; out = [] }
        first = false
        // what was written here since is newer than what comes down
        if !out.contains(where: { $0.key == k }) { copy[k] = cloud.server[k] }
        if !quietly { told() }
    }
    /// an old message turns up late: what the key held some writes ago. The latest still comes
    func takeStale(_ i: Int, _ back: Int) {
        guard due.indices.contains(i), !first, let old = cloud.past[due[i]], !old.isEmpty, !out.contains(where: { $0.key == due[i] }) else { return }
        copy[due[i]] = old[max(0, old.count - 1 - back)]
        told()
    }
    func sendAll() { while !out.isEmpty { send() } }
    func takeAll() { while !due.isEmpty { take() } }
}

/// what a player sees of a save, whichever app wrote it
struct Seen: Equatable, CustomStringConvertible {
    var holes: [String: HoleRecord], worlds: Set<Int>, coins: Int, tokens: Int, owned: Set<String>, gold: [String: Int], lost: Set<String>, obj: [String: Int], tally: [String: Int], daily: DailyRecord?
    var sound: Bool, hand: String, neon: Bool, players: Int, equipped: [String: String], taught: Set<String> = []
    init(_ p: PlayerProgress) {
        taught = Set(p.taught)
        holes = p.holes; worlds = Set(p.worlds); coins = p.coins; tokens = p.mulligans; owned = Set(p.owned); gold = p.gold; lost = Set(p.lost.keys); obj = p.obj; tally = p.tally.filter { $0.value > 0 }; daily = p.daily
        sound = p.sound; hand = p.hand; neon = p.neon; players = p.players; equipped = p.equipped
    }
    init(_ p: TodaysSave) {
        holes = p.holes.mapValues { HoleRecord(best: $0.best, stars: $0.stars) }; worlds = Set(p.worlds); coins = p.coins; tokens = p.mulligans; owned = Set(p.owned); gold = p.gold; lost = Set(p.lost.keys); obj = p.obj; tally = p.tally.filter { $0.value > 0 }; daily = p.daily
        sound = p.sound; hand = p.hand; neon = p.neon; players = p.players; equipped = p.equipped
    }
    var description: String { "holes \(holes.map { "\($0.key):\($0.value.best.map(String.init) ?? "-")/\($0.value.stars)" + ($0.value.before.map { " (\($0.best)/\($0.stars))" } ?? "") }.sorted()) worlds \(worlds.sorted()) coins \(coins) tokens \(tokens) owned \(owned.sorted()) gold \(gold) lost \(lost.sorted()) obj \(obj) tally \(tally) daily \(String(describing: daily)) sound \(sound) hand \(hand) neon \(neon) players \(players) equipped \(equipped) taught \(taught.sorted())" }
}

/// a phone or an iPad with a build of the app on it
protocol Handset: AnyObject {
    var link: FakeLink { get }
    var seen: Seen { get }
    /// tap a profile
    func open()
    /// the app starts again
    func launch()
    /// a hole finished in `score` against par 3: its record, ten coins, its birdie
    func finish(_ hole: String, _ score: Int)
    func buy(_ id: String)
    func change(_ f: (inout Settings) -> Void)
    func erase()
}
struct Settings { var sound: Bool, hand: String, neon: Bool, players: Int }

/// AppModel's save code as it was (52e4b365), on slot 1
final class TodaysPhone: Handset {
    let link: FakeLink, local = MemoryStore()
    var progress = TodaysSave()
    init(_ c: FakeCloud) { link = c.link(); link.told = { [weak self] in self?.pullCloud() }; launch() }
    var seen: Seen { Seen(progress) }
    static let key = "puttx.save.1"
    private func load() -> TodaysSave? {
        guard let d = local.data(Self.key) else { return nil }
        var p = try? JSONDecoder().decode(TodaysSave.self, from: d)
        p?.repairGear(Shop.shared)
        return p
    }
    func launch() { progress = load() ?? TodaysSave(); pullCloud() }
    func pullCloud() {
        guard let remote = link.data(Self.key).flatMap({ try? JSONDecoder().decode(TodaysSave.self, from: $0) }) else { if let l = load() { write(l) }; return }
        let merged = (load() ?? remote).merged(with: remote)
        local.put(try! JSONEncoder().encode(merged), Self.key)
        write(merged); progress = merged
    }
    private func write(_ p: TodaysSave) { link.put(try! JSONEncoder().encode(p), Self.key) }
    func save() { local.put(try! JSONEncoder().encode(progress), Self.key); write(progress) }
    func open() { progress = load() ?? TodaysSave(); save() }
    func finish(_ hole: String, _ score: Int) {
        let r = progress.holes[hole], s = Scoring.stars(score, 3)
        progress.holes[hole] = TodaysSave.HoleRecord(best: min(r?.best ?? score, score), stars: max(r?.stars ?? 0, s))
        progress.coins += 10; if score == 2 { progress.tally["birdie", default: 0] += 1 }
        save()
    }
    func buy(_ id: String) {
        guard let price = Shop.shared.price(id), !progress.owned.contains(id), progress.coins >= price else { return }
        progress.coins -= price; progress.coinsSpent += price; progress.owned.append(id); progress.equipped[id.hasPrefix("p") ? "putter" : "ball"] = id
        save()
    }
    func change(_ f: (inout Settings) -> Void) {
        var s = Settings(sound: progress.sound, hand: progress.hand, neon: progress.neon, players: progress.players); f(&s)
        progress.sound = s.sound; progress.hand = s.hand; progress.neon = s.neon; progress.players = s.players
        save()
    }
    func erase() { local.put(nil, Self.key); link.put(nil, Self.key); progress = TodaysSave() }
}

/// the app now: AppModel's few lines round SaveKeeper, on slot 1
final class Phone: Handset {
    let link: FakeLink, local = MemoryStore(), device: Int
    var progress = PlayerProgress(catalog: .shared)
    private(set) var keeper: SaveKeeper!
    var clock: () -> Int
    var backups: [Data] = []
    init(_ c: FakeCloud, _ device: Int, clock: @escaping () -> Int) {
        link = c.link(); self.device = device; self.clock = clock
        link.told = { [weak self] in self?.told() }
        launch()
    }
    var seen: Seen { Seen(progress) }
    func launch() {
        keeper = SaveKeeper(device: device, local: local, cloud: link, now: { [unowned self] in self.clock() }, backup: { [unowned self] _, d in self.backups.append(d) })
        if !link.first { keeper.heard() }
        progress = keeper.pull(1) ?? PlayerProgress(catalog: .shared)
    }
    func told() { keeper.heard(); progress = keeper.pull(1, playing: progress) }
    func save() { progress = keeper.save(1, progress) }
    func open() { progress = keeper.pull(1) ?? PlayerProgress(catalog: .shared) }
    func finish(_ hole: String, _ score: Int) {
        progress.record(hole, score: score, par: 3, catalog: .shared)
        progress.coins += 10; progress.tallyHole(score: score, par: 3)
        save()
    }
    func buy(_ id: String) { if progress.buy(id, shop: .shared) { save() } }
    func change(_ f: (inout Settings) -> Void) {
        var s = Settings(sound: progress.sound, hand: progress.hand, neon: progress.neon, players: progress.players); f(&s)
        progress.sound = s.sound; progress.hand = s.hand; progress.neon = s.neon; progress.players = s.players
        save()
    }
    func erase() { keeper.erase(1); progress = keeper.load(1) ?? PlayerProgress(catalog: .shared) }
}

/// everything written gets where it is going, in rounds: how many it took, or nil if it never stopped
@discardableResult
func settle(_ c: FakeCloud, rounds: Int = 12) -> Int? {
    for n in 0..<rounds {
        if c.links.allSatisfy({ $0.out.isEmpty && $0.due.isEmpty }) { return n }
        for l in c.links { l.sendAll() }
        for l in c.links { l.takeAll() }
    }
    return nil
}

/// the save tests' own list of rebuilt holes: 7-1 to 7-17 on their second edition, every other hole as it shipped
struct Editions: SuiteTrait, TestTrait, TestScoping {
    var isRecursive: Bool { true }
    func provideScope(for test: Test, testCase: Test.Case?, performing body: @Sendable () async throws -> Void) async throws {
        try await Catalog.$pinned.withValue(Dictionary(uniqueKeysWithValues: (1...17).map { ("7-\($0)", 2) })) { try await body() }
    }
}
extension Trait where Self == Editions { static var rebuiltWorld7: Self { Editions() } }
