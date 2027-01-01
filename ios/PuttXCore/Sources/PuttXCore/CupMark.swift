import Foundation
#if canImport(CoreGraphics)
import CoreGraphics
#endif

/// a cup out of the picture is pointed at from the very top edge of the screen, over everything else and off the course
public enum CupMark {
    /// the middle of the mark, from the top of the screen in points
    public static let edge: CGFloat = 12
    /// where the mark stands along the top of `r`, the part of the picture that shows, `inset` in from its sides, and how far
    /// it is turned from straight up, clockwise. `cup` is where the cup would be drawn. nil: it is in the picture
    public static func place(_ cup: CGPoint, in r: CGRect, inset: CGFloat) -> (x: CGFloat, turn: Double)? {
        if r.contains(cup) { return nil }
        let x = min(max(cup.x, r.minX + inset), r.maxX - inset)
        return (x, atan2(Double(cup.x - x), Double(r.minY + edge - cup.y)))
    }
    /// a cup behind the player, to the left (-1) or the right (1)
    public static func place(behind side: Double, in r: CGRect, inset: CGFloat) -> (x: CGFloat, turn: Double)? {
        (side < 0 ? r.minX + inset : r.maxX - inset, (side < 0 ? -1 : 1) * 0.7 * .pi)
    }
}
