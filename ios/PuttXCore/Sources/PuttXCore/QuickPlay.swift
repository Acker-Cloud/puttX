// What the main menu needs to know: which hole quick play picks, and how a player's name is written.
import Foundation

/// one hole after another from anywhere you have been
public enum QuickPlay {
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
