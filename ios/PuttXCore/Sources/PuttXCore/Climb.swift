// The way up through the ten worlds: how hard each is, how high it stands, where the lens is as you swipe along, and
// the path from one flag to the next tee. Pure sums, in widths of a world's picture.
import Foundation
#if canImport(CoreGraphics)
import CoreGraphics
#endif

public enum Climb {
    /// how many marks a full scale has; world ten has one more
    public static let marks = 5
    private static let hard = [1, 1, 2, 2, 3, 4, 4, 4, 5, 6]
    /// how hard a world is, 1 to 6, and a course of it: its last is a step up while the scale has room
    public static func steep(_ world: Int) -> Int { hard[min(max(world, 1), 10) - 1] }
    public static func steep(_ world: Int, course k: Int) -> Int { let s = steep(world); return k < 2 || s >= marks ? s : s + 1 }

    /// how high a world stands over the first: each step is as steep as the world it leads to is hard
    public static func height(_ world: Int) -> Double { heights[min(max(world, 1), 10) - 1] }
    private static let heights: [Double] = { var h = [0.0]; for w in 2...10 { h.append(h[w - 2] + 0.115 + 0.0225 * Double(steep(w) - 1) + 0.002 * Double(w)) }; return h }()
    /// the lens' height at `p` worlds along: level with a world when it is in the middle, and eased between two
    public static func lens(_ p: Double) -> Double {
        if p <= 1 { return 0 }; if p >= 10 { return height(10) }
        let w = Int(p), f = p - Double(w), e = f * f * (3 - 2 * f)
        return height(w) + (height(w + 1) - height(w)) * e
    }
    /// how much of a world's sky there is at `p`: all of it in its middle, none a world away
    public static func light(_ world: Int, at p: Double) -> Double { max(0, 1 - abs(p - Double(world))) }

    /// the holes between you and a closed world: those left in the one before it
    public static func toGo(_ world: Int, _ p: PlayerProgress, _ c: Catalog) -> Int {
        guard let i = c.playableWorlds.firstIndex(of: world), i > 0 else { return 0 }
        return c.courses(ofWorld: c.playableWorlds[i - 1]).reduce(0) { $0 + c.holes(course: $1).filter { p.holes[$0.key] == nil }.count }
    }

    /// a ball's flight from a flag to a tee as dots `gap` apart
    public static func path(from a: CGPoint, to b: CGPoint, gap: CGFloat) -> [CGPoint] {
        let top = CGPoint(x: (a.x + b.x) / 2, y: min(a.y, b.y) - max(48, abs(b.x - a.x) * 0.42))
        func at(_ t: CGFloat) -> CGPoint { let u = 1 - t; return CGPoint(x: u * u * a.x + 2 * u * t * top.x + t * t * b.x, y: u * u * a.y + 2 * u * t * top.y + t * t * b.y) }
        var dots: [CGPoint] = [], last = a, run: CGFloat = 0
        for i in 1...400 { let p = at(CGFloat(i) / 400); run += hypot(p.x - last.x, p.y - last.y); last = p; if run >= gap { dots.append(p); run -= gap } }
        return dots
    }
}
