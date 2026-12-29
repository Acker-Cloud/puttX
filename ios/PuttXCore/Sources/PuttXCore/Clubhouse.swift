// The Clubhouse look's rules, apart from any drawing: how a score is written (src/game.js rel, num),
// the mark a golfer puts round it (markClass), and who leads a party when players tie.

public enum ScoreText {
    /// a score against par: a true minus, a plus, and plus-or-minus nothing
    public static func relative(_ d: Int) -> String { d < 0 ? "\u{2212}\(-d)" : d > 0 ? "+\(d)" : "\u{00B1}0" }
    /// 1 240: thousands part with a thin no-break space
    public static func number(_ n: Int) -> String {
        let s = String(abs(n))
        var out = ""
        for (i, c) in s.enumerated() { if i > 0 && (s.count - i) % 3 == 0 { out.append("\u{202F}") }; out.append(c) }
        return (n < 0 ? "\u{2212}" : "") + out
    }
}

/// a circle under par, two for two or more under, a box over, two for two or more over, and a brass
/// disc for a hole in one
public enum ScoreMark: Sendable, Equatable {
    case par, circle, doubleCircle, box, doubleBox, ace
    public init(score: Int, par: Int) {
        let d = score - par
        self = score == 1 ? .ace : d <= -2 ? .doubleCircle : d == -1 ? .circle : d == 1 ? .box : d >= 2 ? .doubleBox : .par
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
