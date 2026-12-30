// Pass and play (src/game.js party): two to four players share one device on a course. Each takes
// the hole in turn with their own coloured ball; the lowest score on a hole putts first on the next
// (ties keep the order); each hole ends on a scoreboard with its one best and running totals.
// How many play is chosen in the options and kept in the save (PlayerProgress.players).
// Nothing is saved: no stars, coins or tokens, like practice.
import Foundation
import PuttXCore

struct Party: Equatable {
    /// --p1 to --p4: the balls on the green match the ones in the menus
    static let balls = ["#F3EEE0", "#E0B44E", "#B93A45", "#3A6A9F"]
    let n: Int, course: Int
    var order: [Int]
    var turn = 0
    var scores: [String: [Int: Int]] = [:]
    /// between players: whose ball comes up next
    var passing: Int?
    /// everyone is in: this hole's scoreboard
    var board: String?
    init(n: Int, course: Int) { self.n = n; self.course = course; order = Array(0..<n) }
    var player: Int { order[turn] }
    func total(_ p: Int) -> Int { scores.values.reduce(0) { $0 + ($1[p] ?? 0) } }
    /// a player's card over these holes: nil where the hole is still to come
    func card(_ p: Int, _ holes: [Hole]) -> [Int?] { holes.map { scores[$0.key]?[p] } }
    func leaderboard(_ holes: [Hole]) -> [Leaderboard.Row] { Leaderboard.rows(pars: holes.map(\.par), cards: (0..<n).map { card($0, holes) }) }
    /// a winner alone; nil when first place is shared
    var winner: Int? { Standings.aloneBest((0..<n).map(total)) }
    /// alone with a hole's best score: a tie is nobody's
    func won(_ key: String, _ p: Int) -> Bool {
        guard let sc = scores[key], sc.count == n else { return false }
        return Standings.aloneBest((0..<n).map { sc[$0]! }) == p
    }

    /// a player finished the hole: the next one, or the hole's board (and the honour for the next)
    mutating func finish(_ key: String, score: Int) {
        scores[key, default: [:]][player] = score
        if turn + 1 < n { turn += 1; passing = player; return }
        let sc = scores[key] ?? [:], was = order
        order = order.sorted { (sc[$0] ?? 0, was.firstIndex(of: $0)!) < (sc[$1] ?? 0, was.firstIndex(of: $1)!) }
        turn = 0
        board = key
    }
}
