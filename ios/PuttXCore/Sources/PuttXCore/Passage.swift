// How one screen turns into the next: the lens goes to what was touched. The leaving screen and the arriving one move as
// one picture, so a thing that is on both (a world's ground) stays one thing, in one place, all the way.
import CoreGraphics

public struct Passage: Equatable, Sendable {
    /// a thing on a screen: its middle and how wide it is
    public struct Spot: Equatable, Sendable {
        public let mid: CGPoint, width: CGFloat
        public init(_ mid: CGPoint, _ width: CGFloat) { self.mid = mid; self.width = width }
    }
    /// how a whole screen lies when it is not itself: scaled about its middle, then moved
    public struct Move: Equatable, Sendable {
        public let scale: CGFloat, offset: CGSize
        public init(scale: CGFloat, offset: CGSize) { self.scale = scale; self.offset = offset }
    }

    private let p: CGPoint, q: CGPoint, k: CGFloat
    /// from where the thing is on the leaving screen to where it is on the arriving one. `most`: no more than this much larger or smaller
    public init(from a: Spot, to b: Spot, most: CGFloat = 4) { p = a.mid; q = b.mid; k = min(most, max(1 / most, b.width / a.width)) }
    /// where the leaving screen ends; `c` is the screens' middle
    public func leaving(about c: CGPoint) -> Move { Move(scale: k, offset: CGSize(width: q.x - c.x - k * (p.x - c.x), height: q.y - c.y - k * (p.y - c.y))) }
    /// where the arriving one begins
    public func arriving(about c: CGPoint) -> Move { Passage(p: q, q: p, k: 1 / k).leaving(about: c) }
    private init(p: CGPoint, q: CGPoint, k: CGFloat) { self.p = p; self.q = q; self.k = k }
}
