// How the camera gets from one view of a hole to another without a cut: from home down to the tee, from the tee of one
// hole to the next, from the cup round to the flag. It swings round what it looks at, the short way, rising over
// whatever stands between, and it starts and lands without a jerk.
import Foundation

/// the view behind a ball that waits to be struck (src/game.js cameraGoal, aiming)
public enum AimView {
    /// degrees from the picture's foot to its top, in play
    public static let fov = 40.0
    public static func of(_ h: Hole, x: Double, z: Double, yaw: Double) -> (eye: SIMD3<Double>, look: SIMD3<Double>) { of(h, SIMD3(x, h.groundH(x, z), z), yaw: yaw) }
    public static func of(_ h: Hole, _ b: SIMD3<Double>, yaw: Double) -> (eye: SIMD3<Double>, look: SIMD3<Double>) {
        let ux = sin(yaw), uz = cos(yaw), cdx = h.cup.x - b.x, cdz = h.cup.z - b.z, cd = hypot(cdx, cdz)
        // as far ahead as the cup, when it is that way
        var ahead = 2.2
        if cd > 0.05 && (cdx * ux + cdz * uz) / cd > cos(35 * Double.pi / 180) { ahead = cd }
        ahead = min(5.5, max(1.4, ahead))
        // something stands between: up and over it, as far from the ball as before
        let (back, high) = h.clearOf(back: 0.62 + 0.2 * ahead, high: 0.6 + 0.27 * ahead, x: b.x, y: b.y, z: b.z, ux: ux, uz: uz)
        var eye = SIMD3(b.x - ux * back, b.y + high, b.z - uz * back)
        eye.y = max(eye.y, h.groundH(eye.x, eye.z) + 0.45)
        let ty = h.groundH(b.x + ux * ahead, b.z + uz * ahead) + (ahead == cd ? 0.4 : 0)
        let near = atan2(eye.y - b.y, back), far = atan2(eye.y - ty, back + ahead)
        // looking steeply down, the ball never slips off the bottom of the frame
        let pitch = max(near * 0.62 + far * 0.38, near - atan(0.72 * tan(fov * .pi / 360)))
        return (eye, eye + SIMD3(ux * cos(pitch), -sin(pitch), uz * cos(pitch)) * 3)
    }
}

public struct CameraFlight: Sendable {
    /// the camera at one end: where it is and a point it looks at
    public struct End: Sendable { public var eye: SIMD3<Double>, look: SIMD3<Double>; public init(eye: SIMD3<Double>, look: SIMD3<Double>) { self.eye = eye; self.look = look } }
    public let from: End, to: End
    /// how far over the straight way it rises
    let rise: Double
    /// where it stands from what it looks at: round, out and up, at each end
    private let a: (th: Double, r: Double, y: Double), turn: Double, r1: Double, y1: Double

    public init(_ from: End, _ to: End, over h: Hole, _ sky: Skyline) {
        self.from = from; self.to = to
        let p = from.eye - from.look, q = to.eye - to.look
        let a = (th: atan2(p.x, p.z), r: hypot(p.x, p.z), y: p.y), r1 = hypot(q.x, q.z), y1 = q.y, d = atan2(q.x, q.z) - a.th, turn = atan2(sin(d), cos(d))
        self.a = a; self.r1 = r1; self.y1 = y1; self.turn = turn
        // the longer the way and the turn, the higher it swings; then higher still until nothing is in the way
        let far = hypot(from.eye.x - to.eye.x, from.eye.z - to.eye.z)
        var up = min(1.1, far * 0.1 + abs(turn) * 0.12)
        for _ in 0..<14 {
            let hit = (1..<60).contains { i in
                let e = CameraFlight.eye(from, to, a, turn, r1, y1, up, Double(i) / 60), floor = h.onFloor(e.x, e.z) ? h.groundH(e.x, e.z) : -0.03
                return e.y < floor + 0.2 || sky.blocked(e.x, e.z, e.y - 0.12, e.y + 0.12)
            }
            if !hit { break }
            up += 0.22
        }
        rise = up
    }
    private static func eye(_ f: End, _ t: End, _ a: (th: Double, r: Double, y: Double), _ turn: Double, _ r1: Double, _ y1: Double, _ rise: Double, _ k: Double) -> SIMD3<Double> {
        let look = f.look + (t.look - f.look) * k, th = a.th + turn * k, r = a.r + (r1 - a.r) * k, y = a.y + (y1 - a.y) * k
        return look + SIMD3(sin(th) * r, y + rise * sin(.pi * k), cos(th) * r)
    }
    /// the camera a share of the way along, 0 to 1. It eases in and out
    public func at(_ u: Double) -> End {
        let t = min(1, max(0, u)), k = t * t * t * (t * (t * 6 - 15) + 10)
        return End(eye: CameraFlight.eye(from, to, a, turn, r1, y1, rise, k), look: from.look + (to.look - from.look) * k)
    }
}
