import XCTest
@testable import PuttXCore

final class FlightTests: XCTestCase {
    private func ends(_ h: Hole) -> (CameraFlight.End, CameraFlight.End) {
        let s = HeroShot.find(h, wide: 0.6), v = AimView.of(h, x: h.tee.x, z: h.tee.z, yaw: atan2(h.cup.x - h.tee.x, h.cup.z - h.tee.z))
        return (CameraFlight.End(eye: s.eye, look: s.look), CameraFlight.End(eye: v.eye, look: v.look))
    }
    /// a flight leaves from where the camera is and lands where it was going
    func testItStartsAndEndsWhereItSays() {
        let h = Catalog.shared.hole("3-7")!, (a, b) = ends(h), f = CameraFlight(a, b, over: h, Skyline(h))
        XCTAssertLessThan(f.at(0).eye.distance(a.eye) + f.at(0).look.distance(a.look), 1e-6)
        XCTAssertLessThan(f.at(1).eye.distance(b.eye) + f.at(1).look.distance(b.look), 1e-6)
    }
    /// on every hole: no jump, never through a wall or under the ground, and the picture never whips round
    func testItIsSmoothAndClearOnEveryHole() {
        for h in Catalog.shared.allCourses.flatMap(Catalog.shared.holes(course:)) {
            let (a, b) = ends(h), sky = Skyline(h), f = CameraFlight(a, b, over: h, sky), n = 240
            var was = f.at(0), inside = 0
            for i in 1...n {
                let q = f.at(Double(i) / Double(n)), step = q.eye.distance(was.eye)
                XCTAssertLessThan(step, 0.35, "\(h.key) jumps")
                let da = simd3(was.look - was.eye), db = simd3(q.look - q.eye), turn = acos(min(1, max(-1, da.x * db.x + da.y * db.y + da.z * db.z)))
                XCTAssertLessThan(turn, 0.09, "\(h.key) whips round at \(i)")
                if h.onFloor(q.eye.x, q.eye.z) { XCTAssertGreaterThan(q.eye.y, h.groundH(q.eye.x, q.eye.z) + 0.05, h.key) }
                if sky.blocked(q.eye.x, q.eye.z, q.eye.y - 0.03, q.eye.y + 0.03) { inside += 1 }
                was = q
            }
            XCTAssertLessThan(inside, n / 20, "\(h.key) flies through something")
        }
    }
    private func simd3(_ v: SIMD3<Double>) -> SIMD3<Double> { let l = (v.x * v.x + v.y * v.y + v.z * v.z).squareRoot(); return v / max(l, 1e-9) }
}
private extension SIMD3 where Scalar == Double {
    func distance(_ o: SIMD3<Double>) -> Double { let d = self - o; return (d.x * d.x + d.y * d.y + d.z * d.z).squareRoot() }
}
