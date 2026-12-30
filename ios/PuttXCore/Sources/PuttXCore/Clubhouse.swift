// The look's rules, apart from any drawing: how a score is written (src/game.js rel, num), how it is
// marked against par, and who leads a party when players tie.

/// a putt in golf's units, from the metres the game is in
public enum PuttDistance {
    /// whole feet to the cup, never none while there is a putt left
    public static func feet(_ m: Double) -> Int { max(1, Int((m / 0.3048).rounded())) }
    /// whole inches up or down; none is flat
    public static func inches(_ m: Double) -> Int { Int((m / 0.0254).rounded()) }
    /// and as it is said: 23 feet to the cup, 16 inches up
    public static func said(_ m: Double, rise: Double) -> String {
        let f = feet(m), i = inches(rise), n = abs(i)
        return "\(f) \(f == 1 ? "foot" : "feet") to the cup" + (i == 0 ? "" : ", \(n) \(n == 1 ? "inch" : "inches") \(i > 0 ? "up" : "down")")
    }
}

public enum ScoreText {
    /// a score against par, as a leaderboard has it: a true minus, a plus, and E for even
    public static func relative(_ d: Int) -> String { d < 0 ? "\u{2212}\(-d)" : d > 0 ? "+\(d)" : "E" }
    /// and as it is said: even par, two under, one over
    public static func spoken(_ d: Int) -> String {
        let words = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"], n = abs(d)
        return d == 0 ? "even par" : (n < words.count ? words[n] : String(n)) + (d < 0 ? " under" : " over")
    }
    /// 1,240: thousands take a comma
    public static func number(_ n: Int) -> String {
        let s = String(abs(n))
        var out = ""
        for (i, c) in s.enumerated() { if i > 0 && (s.count - i) % 3 == 0 { out.append(",") }; out.append(c) }
        return (n < 0 ? "\u{2212}" : "") + out
    }
}

/// a party's places, from each player's total (or one hole's scores), lowest first
public enum Standings {
    /// tied players share a rank and the next one is skipped: 1, 1, 3
    public static func ranks(_ totals: [Int]) -> [Int] { totals.map { t in 1 + totals.filter { $0 < t }.count } }
    /// the players best first; a tie keeps their order
    public static func order(_ totals: [Int]) -> [Int] { totals.indices.sorted { (totals[$0], $0) < (totals[$1], $1) } }
    /// the one player alone on the lowest score; nobody when it is shared
    public static func aloneBest(_ scores: [Int]) -> Int? {
        guard let low = scores.min() else { return nil }
        let at = scores.indices.filter { scores[$0] == low }
        return at.count == 1 ? at[0] : nil
    }
}
