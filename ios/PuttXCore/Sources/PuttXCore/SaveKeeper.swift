// Where saves are kept and when they go to iCloud (docs/IOS.md, Saves). Every device writes a copy of its own, so none can
// write over another's, not even one that has not heard from iCloud yet; what iCloud holds is all of them joined. One
// more copy is kept for the app as it was before (the key it reads and writes): written only over one this build has
// read, or where iCloud has said there is none.
import Foundation

/// the device's own saves, or iCloud's key-value store
public protocol SaveStore: AnyObject {
    var keys: [String] { get }
    func data(_ key: String) -> Data?
    /// nil takes it away
    func put(_ d: Data?, _ key: String)
}

public enum SaveCodec {
    /// as it is kept on the device, and as an older build reads it
    public static func plain(_ p: PlayerProgress) -> Data? {
        if let d = try? JSONEncoder().encode(p) { return d }
        // a run that cannot be written must not take the save with it
        var q = p; q.ghosts = [:]
        return try? JSONEncoder().encode(q)
    }
    /// as this device's own copy is kept in iCloud, which has 1 MB for everything: a long save packs to a quarter
    static func packed(_ p: PlayerProgress) -> Data? {
        var q = p; q.v = SaveBook.version
        guard let d = plain(q) else { return nil }
        #if canImport(Darwin)
        return (try? (d as NSData).compressed(using: .zlib) as Data) ?? d
        #else
        return d
        #endif
    }
    /// nil: a newer build's, or broken. Never write over it
    static func read(_ d: Data) -> PlayerProgress? {
        var raw = d
        #if canImport(Darwin)
        if d.first != 0x7B { guard let o = try? (d as NSData).decompressed(using: .zlib) as Data else { return nil }; raw = o }
        #endif
        guard let p = try? JSONDecoder().decode(PlayerProgress.self, from: raw), p.v <= SaveBook.version else { return nil }
        return p
    }
    /// what can be read of a save on this device that is broken or a newer build's: the plain fields
    static func salvage(_ d: Data) -> PlayerProgress? {
        let j = JSONDecoder(); j.userInfo[PlayerProgress.bookless] = true
        guard var p = try? j.decode(PlayerProgress.self, from: d) else { return nil }
        // whose counts are whose, if that much can be read: else what came from other devices would count twice
        if let b = (try? j.decode(Tally.self, from: d))?.book {
            var t = SaveBook(); t.counts = b.counts
            if let g = b.gone { t.gone = .init(counts: g.counts) }
            p.firsts = (p.firsts ?? Array(p.holes.keys)) + t.shares
        }
        return p
    }
    private struct Tally: Decodable {
        struct Gone: Decodable { let counts: [String: [Int]] }
        struct Book: Decodable { let counts: [String: [Int]], gone: Gone? }
        let book: Book?
    }
}

/// what to keep and what to write, from what this device has and what iCloud holds
public struct SaveVerdict: Sendable {
    /// the copy an older build reads
    public enum OldCopy: Sendable { case none, unreadable, save(PlayerProgress) }
    /// everything known, joined: nil when nobody has played this profile
    public let keep: PlayerProgress?
    /// it holds more than this device had
    public let news: Bool
    /// write `keep` as this device's own copy: iCloud lacks something of it
    public let writeOwn: Bool
    /// and as the one for older builds: that lacks something they could use
    public let writeOld: Bool

    /// - device: this device's number
    /// - copies: every device's own copy that could be read, this one's too
    /// - saving: the player has just done something; else this is only what another device's news calls for
    /// - answered: iCloud has told this device what it holds; until then a copy that is not there may only not have come yet
    public init(device: Int, local: PlayerProgress?, copies: [PlayerProgress], old: OldCopy, answered: Bool, saving: Bool) {
        var there = copies
        if case .save(let p) = old { there.append(p) }
        let mine = local.map { PlayerProgress.joined([$0]) }
        guard mine != nil || !there.isEmpty else { keep = nil; news = false; writeOwn = false; writeOld = false; return }
        let cloud = PlayerProgress.joined(there), all = PlayerProgress.joined(there + (mine.map { [$0] } ?? []))
        keep = all
        news = mine.map { !$0.same(as: all) } ?? true
        // nothing for a profile nobody has played, unless iCloud holds something for it: even back to nothing is news then
        writeOwn = !(all.unplayed && cloud.unplayed) && !all.same(as: cloud)
        // by a device that has done something itself, not by a new one that is still hearing the others
        let did = all.book?.clock[String(device)] != nil && !all.unplayed
        writeOld = switch old {
        case .unreadable: false
        // never on another device's news: that comes a key at a time, and the old copy may be the next
        case .none: did && answered && saving && all.started && writeOwn
        case .save(let p): did && !p.covers(all)
        }
    }
}

public final class SaveKeeper {
    /// a slot's save on the device, and in iCloud the copy older builds read
    public static func key(_ slot: Int) -> String { "puttx.save.\(slot)" }
    /// in iCloud, a device's own copy of a slot. Not under the key above: an older build must not take it for a slot
    static func own(_ slot: Int) -> String { "puttx.v3.\(slot)." }
    static let heardKey = "puttx.cloud"

    private let device: Int, local: SaveStore, cloud: SaveStore, now: () -> Int, backup: (Int, Data) -> Void
    /// what each key's bytes read as: a save is looked at far more often than it changes
    private var seen: [String: (Data, PlayerProgress?)] = [:]

    /// - device: this device's number, its own for as long as the app stays on it (never 0)
    /// - backup: keeps a slot's save as it was before one from iCloud, or an erase, takes its place
    public init(device: Int, local: SaveStore, cloud: SaveStore, now: @escaping () -> Int, backup: @escaping (Int, Data) -> Void) {
        self.device = device; self.local = local; self.cloud = cloud; self.now = now; self.backup = backup
    }

    /// when iCloud first told this device what it holds
    private var heardAt: Int? { local.data(SaveKeeper.heardKey).flatMap { Int(String(decoding: $0, as: UTF8.self)) } }
    /// that is a day ago or more. What it holds comes down a key at a time, so one that has come is no proof that another is
    /// not there
    var answered: Bool { heardAt.map { now() - $0 >= 86_400 } ?? false }
    public func heard() { if heardAt.map({ $0 > now() }) ?? true { local.put(Data(String(now()).utf8), SaveKeeper.heardKey) } }

    /// the app is on another device now, or on another iCloud account: whatever iCloud has told it, that was another
    public static func moved(_ local: SaveStore) { local.put(nil, heardKey) }

    private func read(_ store: String, _ key: String, _ d: Data, _ how: (Data) -> PlayerProgress?) -> PlayerProgress? {
        if let s = seen[store + key], s.0 == d { return s.1 }
        let p = how(d)
        seen[store + key] = (d, p)
        return p
    }

    /// a slot's save on this device
    public func load(_ slot: Int) -> PlayerProgress? {
        guard let d = local.data(SaveKeeper.key(slot)) else { return nil }
        return read("local ", SaveKeeper.key(slot), d) { d in
            if let p = SaveCodec.read(d) { return PlayerProgress.joined([p]) }
            // broken, or a newer build's: kept as it is, and played on with what can be read of it
            backup(slot, d)
            return SaveCodec.salvage(d).map { PlayerProgress.joined([$0]) }
        }
    }
    private func store(_ slot: Int, _ p: PlayerProgress) {
        guard let d = SaveCodec.plain(p) else { return }
        local.put(d, SaveKeeper.key(slot)); seen["local " + SaveKeeper.key(slot)] = (d, p)
    }

    /// the game changed the save: signed, kept on the device at once, joined with what iCloud holds and sent if that lacks any
    /// of it. Returns the save to play on with
    @discardableResult
    public func save(_ slot: Int, _ p: PlayerProgress) -> PlayerProgress { save(slot, p, saving: true) }
    /// the slot being played, with whatever iCloud holds joined in
    public func pull(_ slot: Int, playing p: PlayerProgress) -> PlayerProgress { save(slot, p, saving: false) }
    private func save(_ slot: Int, _ p: PlayerProgress, saving: Bool) -> PlayerProgress {
        let mine = p.signed(by: device, at: now()), had = load(slot)
        // a new profile nobody has touched is not a save yet
        if had == nil ? mine != PlayerProgress(catalog: .shared).signed(by: device, at: 0) : !mine.same(as: had!) { store(slot, mine) }
        return sync(slot, mine, saving: saving) ?? mine
    }
    /// a slot with whatever iCloud holds joined in; nil when it has never been played
    @discardableResult
    public func pull(_ slot: Int) -> PlayerProgress? { sync(slot, load(slot), saving: false) }

    /// what iCloud holds of a slot, as far as this build can read it, and the key this device may write
    private func holds(_ slot: Int) -> (copies: [PlayerProgress], old: SaveVerdict.OldCopy, own: String, mine: PlayerProgress?) {
        let prefix = SaveKeeper.own(slot)
        var copies: [PlayerProgress] = [], shut: Set<String> = []
        for k in cloud.keys.sorted() where k.hasPrefix(prefix) {
            guard let d = cloud.data(k) else { continue }
            if let p = read("cloud ", k, d, SaveCodec.read) { copies.append(p) } else { shut.insert(k) }
        }
        // a copy of this device's own that it cannot read (a newer build was here) is left alone too
        var own = prefix + String(device)
        while shut.contains(own) { own += "x" }
        let old = cloud.data(SaveKeeper.key(slot)).map { d in read("cloud ", SaveKeeper.key(slot), d, SaveCodec.read).map { SaveVerdict.OldCopy.save($0) } ?? .unreadable } ?? .none
        return (copies, old, own, cloud.data(own).flatMap { read("cloud ", own, $0, SaveCodec.read) })
    }
    private func sync(_ slot: Int, _ mine: PlayerProgress?, saving: Bool) -> PlayerProgress? {
        let there = holds(slot), v = SaveVerdict(device: device, local: mine, copies: there.copies, old: there.old, answered: answered, saving: saving)
        guard let keep = v.keep else { return nil }
        if v.news {
            if let d = local.data(SaveKeeper.key(slot)) { backup(slot, d) }
            store(slot, keep)
        }
        if v.writeOwn, let d = SaveCodec.packed(keep) { cloud.put(d, there.own) }
        if saving { tidy(slot, there.own, was: there.mine) }
        if v.writeOld, let d = SaveCodec.plain(keep.forOlderBuilds()) { cloud.put(d, SaveKeeper.key(slot)) }
        return keep
    }

    /// A device that is gone never takes its copy away, and iCloud has 1 MB for everything. So one not heard of for two months
    /// goes, once the copy this device wrote earlier has all of it. Should that device come back, it has it all still, and
    /// writes what is missing
    private func tidy(_ slot: Int, _ own: String, was mine: PlayerProgress?) {
        let prefix = SaveKeeper.own(slot), long = now() - SaveKeeper.silent
        // only a device that is itself heard of clears up: two that come back at once would clear away each other
        guard let mine, (mine.book?.clock.values.max() ?? 0) >= long else { return }
        for k in cloud.keys where k.hasPrefix(prefix) && k != own {
            guard let d = cloud.data(k), let p = read("cloud ", k, d, SaveCodec.read), (p.book?.clock.values.max() ?? 0) < long else { continue }
            if PlayerProgress.joined([mine, p]).same(as: mine) { cloud.put(nil, k) }
        }
    }
    static let silent = 60 * 86_400

    /// the player erased a slot: empty from here on, and its things stay gone wherever a copy of them turns up
    public func erase(_ slot: Int) {
        let there = holds(slot), v = SaveVerdict(device: device, local: load(slot), copies: there.copies, old: there.old, answered: answered, saving: false)
        guard let was = v.keep, !was.unplayed else { local.put(nil, SaveKeeper.key(slot)); return }
        if let d = local.data(SaveKeeper.key(slot)) { backup(slot, d) }
        let gone = was.erased()
        store(slot, gone)
        if let d = SaveCodec.packed(gone) { cloud.put(d, there.own) }
        if case .save = there.old { cloud.put(nil, SaveKeeper.key(slot)) }
    }
}

/// the saves a merge or an erase replaced, a few files a slot: the newest, and the first of each of the last days
public struct SaveBackups {
    let dir: URL
    static let newest = 5, days = 7
    public init(_ dir: URL) { self.dir = dir }

    /// a slot's backups, oldest first: when each was made, in seconds
    func all(_ slot: Int) -> [Int] {
        let names = (try? FileManager.default.contentsOfDirectory(atPath: dir.path)) ?? []
        return names.compactMap { n in n.hasPrefix("\(slot)-") && n.hasSuffix(".json") ? Int(n.dropFirst(2).dropLast(5)) : nil }.sorted()
    }
    func file(_ slot: Int, _ at: Int) -> URL { dir.appendingPathComponent("\(slot)-\(at).json") }
    public func keep(_ slot: Int, _ d: Data, at now: Int) {
        let had = all(slot)
        if let last = had.last, (try? Data(contentsOf: file(slot, last))) == d { return }
        try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        try? d.write(to: file(slot, max(now, (had.last ?? 0) + 1)), options: .atomic)
        let list = all(slot), stay = SaveBackups.stay(list)
        for t in list where !stay.contains(t) { try? FileManager.default.removeItem(at: file(slot, t)) }
    }
    static func stay(_ list: [Int]) -> Set<Int> {
        var first: [Int: Int] = [:]
        for t in list.sorted() where first[t / 86_400] == nil { first[t / 86_400] = t }
        return Set(list.sorted().suffix(newest)).union(first.sorted { $0.key < $1.key }.suffix(days).map(\.value))
    }
}
