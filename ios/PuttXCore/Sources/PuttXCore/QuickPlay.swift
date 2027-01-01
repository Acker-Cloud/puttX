// What the main menu needs to know: which hole quick play picks, and how a player's name is written.
import Foundation

/// any hole you have reached: the one you pick, or one after another by the dice
public enum QuickPlay {
    /// the course its screen opens on: the one you last picked from, or else the one you are in
    public static func opens(_ p: PlayerProgress, _ c: Catalog, last: Int?) -> Int {
        func open(_ n: Int) -> Bool { !c.isExtra(n) && p.worlds.contains(n) }
        if let last, open(last) { return last }
        return p.nextHole(catalog: c).map { Catalog.course(of: $0) } ?? c.allCourses.last(where: open) ?? 1
    }
    /// the course a world opens on: the one on screen if it is one of its own, or else the last of them you have reached. None, and it is closed
    public static func course(inWorld w: Int, _ p: PlayerProgress, _ c: Catalog, on: Int) -> Int? {
        let open = c.courses(ofWorld: w).filter(p.worlds.contains)
        return open.contains(on) ? on : open.last
    }
    /// every hole that is open in the ten worlds. With only a few of those, Par 2 as well, where every hole always is
    public static func pool(_ p: PlayerProgress, _ c: Catalog) -> [String] {
        let open = c.allCourses.filter { !c.isExtra($0) }.flatMap { c.holes(course: $0) }.map(\.key).filter { p.unlocked($0, catalog: c) }
        return open.count < 6 ? open + c.holes(course: Catalog.classic).map(\.key) : open
    }
    /// any of them but the last few that were played: twelve, or half of a small pool
    public static func pick(_ pool: [String], after seen: [String], using dice: inout some RandomNumberGenerator) -> String {
        let late = Set(seen.suffix(min(12, pool.count / 2)))
        return pool.filter { !late.contains($0) }.randomElement(using: &dice) ?? pool[0]
    }
}

/// what a player is called: ten letters or figures at most, in capitals, as the app's own words are
public enum PlayerName {
    public static let most = 10
    public static func clean(_ s: String) -> String {
        String(plain(s).split(separator: " ").joined(separator: " ").prefix(most)).trimmingCharacters(in: .whitespaces)
    }
    /// the same while it is being typed: a space at the end may have more to come
    public static func typed(_ s: String) -> String { String(plain(s).drop { $0 == " " }.prefix(most)) }
    private static func plain(_ s: String) -> String { String(s.uppercased().map { $0.isLetter || $0.isNumber ? $0 : " " }) }
}
