// Scores as golf writes them (docs/design/glass/spec.md, "Scores, the way golf writes them"): the marks on a card,
// its OUT, IN and TOT, a leaderboard's places and THRU, and which shot is being played. No screen writes its own.

/// round a score on a card: a birdie has a circle, an eagle or better two, a bogey a square, a double or worse two
public enum ScoreMark: Sendable, Equatable {
    case none, circle, circles, square, squares
    public init(score: Int, par: Int) {
        let d = score - par
        self = d == 0 ? .none : d == -1 ? .circle : d < 0 ? .circles : d == 1 ? .square : .squares
    }
    public var lines: Int { switch self { case .none: 0; case .circle, .square: 1; case .circles, .squares: 2 } }
    public var round: Bool { self == .circle || self == .circles }
}

/// a card's sums. A hole that is not played counts for nothing, and a sum of nothing is blank; nine holes have no IN
public struct CardSums: Sendable, Equatable {
    public struct Sum<Of: Sendable & Equatable>: Sendable, Equatable { public let out: Of, `in`: Int?, tot: Of }
    public let par: Sum<Int>, score: Sum<Int?>
    public init(pars: [Int], scores: [Int?]) {
        func add(_ s: ArraySlice<Int?>) -> Int? { let p = s.compactMap(\.self); return p.isEmpty ? nil : p.reduce(0, +) }
        par = Sum(out: pars.prefix(9).reduce(0, +), in: pars.count > 9 ? pars.dropFirst(9).reduce(0, +) : nil, tot: pars.reduce(0, +))
        score = Sum(out: add(scores.prefix(9)), in: add(scores.dropFirst(9)), tot: add(scores[...]))
    }
}

/// who leads, by the score against par: place, player, against par, THRU, total
public enum Leaderboard {
    public struct Row: Sendable, Equatable { public let place: String, player: Int, against: Int, thru: String, total: Int }
    /// `cards`: each player's score a hole, nil where not played yet
    public static func rows(pars: [Int], cards: [[Int?]]) -> [Row] {
        let against = cards.map { c in c.indices.reduce(0) { sum, i in sum + (c[i].map { $0 - pars[i] } ?? 0) } }, places = places(against)
        return Standings.order(against).map { p in Row(place: places[p], player: p, against: against[p], thru: thru(cards[p]), total: cards[p].compactMap(\.self).reduce(0, +)) }
    }
    /// lowest first; level players share a place, with a T: 1, T2, T2, 4
    public static func places(_ against: [Int]) -> [String] {
        let r = Standings.ranks(against)
        return r.map { n in (r.filter { $0 == n }.count > 1 ? "T" : "") + String(n) }
    }
    /// the last hole finished, F when that is the last there is
    public static func thru(_ card: [Int?]) -> String {
        guard let last = card.lastIndex(where: { $0 != nil }) else { return "" }
        return last == card.count - 1 ? "F" : String(last + 1)
    }
}

extension Round {
    /// the shot being played: 1 on the tee and while that ball rolls, 2 once it has stopped, the score when the ball is in
    public var shot: Int { score ?? strokes + 1 }
}
