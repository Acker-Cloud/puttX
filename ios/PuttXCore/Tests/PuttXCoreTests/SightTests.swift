// The camera behind the ball sees it: past a loop's track, which stands in the air, and over the tower a castle gate slides
// into, which stands higher than the wall it is on (tests/render-check.cjs looks for the same with rays).
import Foundation
import Testing
@testable import PuttXCore

@Suite struct Sight {
    private static let turns = Array(stride(from: 0.0, to: 360, by: 4))
    private static func long(_ v: SIMD3<Double>) -> Double { (v * v).sum().squareRoot() }
    /// where the ball's top is, and where the camera is when it is aimed `deg`
    private func line(_ h: Hole, _ x: Double, _ z: Double, _ deg: Double) -> (ball: SIMD3<Double>, eye: SIMD3<Double>) {
        (SIMD3(x, h.groundH(x, z) + Sim.BALL_R * 1.6, z), AimView.of(h, x: x, z: z, yaw: deg * .pi / 180).eye)
    }

    @Test(arguments: [("1-4", -0.13, 2.39), ("1-4", 0.02, 3.07), ("1-4", 0.3, 4.4), ("21-12", 0, 0), ("2-8", 0, 0), ("5-7", 0, 0)])
    func pastALoop(_ key: String, _ dx: Double, _ dz: Double) throws {
        let h = try #require(Catalog.shared.hole(key)), loops = h.data.tubes.filter { $0.loop != 0 }
        try #require(!loops.isEmpty)
        // a spot of its own, or each side of the loop
        var spots: [(Double, Double)] = []
        if dx != 0 || dz != 0 { spots = [(dx, dz)] } else {
            for t in loops { for out in [-0.9, 0.9] {
                let a: Double = t.dir * .pi / 180, x: Double = t.a.x + sin(a) * out, z: Double = t.a.z + cos(a) * out
                if h.onFloor(x, z) { spots.append((x, z)) }
            } }
        }
        try #require(!spots.isEmpty)
        var hid: [String] = []
        for (x, z) in spots { for deg in Self.turns {
            let (b, e) = line(h, x, z, deg), w = e - b, far = Sight.long(w), n = w / far
            for t in loops {
                let a: Double = t.dir * .pi / 180, y0 = h.groundH(t.a.x, t.a.z), y1 = h.groundH(t.b.x, t.b.z), side = SIMD3<Double>(cos(a), 0, -sin(a))
                let hit = (0...144).contains { k in
                    let u = Double(k) / 144, th: Double = u * 2 * .pi, out: Double = t.loop * sin(th)
                    let mx: Double = t.a.x + (t.b.x - t.a.x) * u + sin(a) * out
                    let my: Double = y0 + (y1 - y0) * u + t.loop * (1 - cos(th))
                    let mz: Double = t.a.z + (t.b.z - t.a.z) * u + cos(a) * out
                    guard my > b.y + 0.03 else { return false }
                    let mid = SIMD3<Double>(mx, my, mz)
                    return (-4...4).contains { v in
                        let p: SIMD3<Double> = mid + side * (0.085 * Double(v) / 4) - b, s: Double = (p * n).sum()
                        return s > 0.03 && s < far && Sight.long(p - n * s) < 0.016
                    }
                }
                if hit { hid.append("\(x), \(z) @\(Int(deg))") }
            }
        } }
        #expect(hid.isEmpty, "\(key): \(hid.count) of \(spots.count * Self.turns.count) views, \(hid.prefix(4))")
    }

    @Test(arguments: [(-1.08, 3.39), (-1.19, 2.99), (1.1, 2.35), (1.0, 2.85)])
    func overAGateTower(_ x: Double, _ z: Double) throws {
        // 7-3-6: two gates slide into the walls at z 3.2 and 2.6, each behind a tower 0.49 high, 0.13 deep
        let h = try #require(Catalog.shared.hole("27-6")), towers = [(x0: -1.42, x1: -0.78, z: 3.2), (x0: 0.78, x1: 1.42, z: 2.6)]
        let hid = Self.turns.filter { deg in
            let (b, e) = line(h, x, z, deg)
            return towers.contains { t in
                (0...400).contains { i in
                    let p = b + (e - b) * (Double(i) / 400)
                    return abs(p.z - t.z) < 0.065 && p.x > t.x0 && p.x < t.x1 && p.y < 0.49
                }
            }
        }
        #expect(hid.isEmpty, "\(x), \(z): \(hid.count) of \(Self.turns.count) views, \(hid.prefix(6))")
    }
}
