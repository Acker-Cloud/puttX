// The course surfaces the app grows itself, from the same sim data the physics uses: the turf grid,
// the collar round the cup, each zone, the slab's skirt and the ground plane (src/game.js
// gridGeometry, floorShade, collarGeometry, skirtGeometry and buildHoleScene's ground). They are most
// of a hole's vertices and every one follows groundH, so they are not exported; TerrainTests holds
// them to the web's own geometry.
import Foundation

/// a triangle mesh as plain arrays; `shade` is the web's grey vertex colour (baked light), when it has one
public struct MeshData: Sendable {
    public var positions: [Float] = []
    public var normals: [Float] = []
    public var uvs: [Float] = []
    public var shade: [Float]? = nil
    public var indices: [UInt32] = []
    public var vertexCount: Int { positions.count / 3 }

    /// smooth normals from the faces, as three's computeVertexNormals: each face's (unnormalised) normal summed into its corners
    public mutating func computeNormals() {
        var n = [Float](repeating: 0, count: positions.count)
        let p = positions
        for t in stride(from: 0, to: indices.count - 2, by: 3) {
            let a = Int(indices[t]) * 3, b = Int(indices[t + 1]) * 3, c = Int(indices[t + 2]) * 3
            let ex = p[c] - p[b], ey = p[c + 1] - p[b + 1], ez = p[c + 2] - p[b + 2]
            let fx = p[a] - p[b], fy = p[a + 1] - p[b + 1], fz = p[a + 2] - p[b + 2]
            let nx = ey * fz - ez * fy, ny = ez * fx - ex * fz, nz = ex * fy - ey * fx
            for v in [a, b, c] { n[v] += nx; n[v + 1] += ny; n[v + 2] += nz }
        }
        for v in stride(from: 0, to: n.count, by: 3) {
            let l = (n[v] * n[v] + n[v + 1] * n[v + 1] + n[v + 2] * n[v + 2]).squareRoot()
            if l > 0 { n[v] /= l; n[v + 1] /= l; n[v + 2] /= l }
        }
        normals = n
    }
}

/// the web's seeded noise: rng32 (mulberry-style), a tileable value-noise lattice of Float32s, and fbm
public enum Noise {
    public static func rng32(_ seed: UInt32) -> () -> Double {
        var s: UInt32 = seed == 0 ? 1 : seed
        return {
            s = (s ^ (s >> 15)) &* 2_246_822_519 &+ 0x6d2b_79f5
            return Double(s) / 4_294_967_296
        }
    }
    /// tileable value noise on a period x period lattice, smoothstepped
    public static func field(_ seed: UInt32, _ period: Int) -> (Double, Double) -> Double {
        let r = rng32(seed)
        let g = (0..<(period * period)).map { _ in Double(Float(r())) }
        func at(_ i: Int, _ j: Int) -> Double { g[((j % period + period) % period) * period + ((i % period + period) % period)] }
        return { u, v in
            let x = u * Double(period), y = v * Double(period), i = Int(x.rounded(.down)), j = Int(y.rounded(.down))
            let fx = x - Double(i), fy = y - Double(j)
            let sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy)
            let a = at(i, j) + (at(i + 1, j) - at(i, j)) * sx, b = at(i, j + 1) + (at(i + 1, j + 1) - at(i, j + 1)) * sx
            return a + (b - a) * sy
        }
    }
    public static func fbm(_ seed: UInt32, _ base: Int, _ octaves: Int) -> (Double, Double) -> Double {
        let fs = (0..<octaves).map { field(seed + UInt32($0 * 101), base << $0) }
        return { u, v in
            var s = 0.0, a = 0.5, n = 0.0
            for f in fs { s += f(u, v) * a; n += a; a *= 0.5 }
            return s / n
        }
    }
}

public enum Terrain {
    /// the grid stops this far from the cup; a fine ring of the same turf runs from there to the rim
    public static let COLLAR_R = 0.26

    public struct Bounds: Sendable { public let x0, x1, z0, z1: Double; public var cx: Double { (x0 + x1) / 2 }; public var cz: Double { (z0 + z1) / 2 } }
    public static func bounds(_ h: Hole) -> Bounds {
        var x0 = Double.infinity, x1 = -Double.infinity, z0 = Double.infinity, z1 = -Double.infinity
        for f in h.data.floors { for p in f.pts { x0 = min(x0, p.x); x1 = max(x1, p.x); z0 = min(z0, p.z); z1 = max(z1, p.z) } }
        return Bounds(x0: x0, x1: x1, z0: z0, z1: z1)
    }

    /// clear of the cup's collar and every tube mouth: where the grid may lay turf
    static func offCup(_ h: Hole, _ x: Double, _ z: Double) -> Bool {
        hypot(x - h.cup.x, z - h.cup.z) >= COLLAR_R && h.data.tubes.allSatisfy { $0.loop != 0 || hypot(x - $0.a.x, z - $0.a.z) >= Sim.TUBE_R * 0.9 }
    }

    /// a grid over the hole's bounding box keeping cells whose centre passes `keep`; heights follow
    /// groundH. With `cut`, a cell the edge of `keep` runs through is cut along it, so the edge has no stairs
    public static func grid(_ h: Hole, lift: Double = 0, shade: ((Double, Double) -> Double)? = nil, cut: Bool = false, keep: (Double, Double) -> Bool) -> MeshData {
        let B = bounds(h), C = (B.x1 - B.x0) * (B.z1 - B.z0) > 60 ? 0.07 : 0.05
        let nx = Int(((B.x1 - B.x0) / C).rounded(.up)), nz = Int(((B.z1 - B.z0) / C).rounded(.up))
        var m = MeshData()
        if shade != nil { m.shade = [] }
        let e = 0.02
        func put(_ x: Double, _ y: Double, _ z: Double) {
            m.positions += [Float(x), Float(y), Float(z)]
            m.uvs += [Float(x * 1.5), Float(z * 1.5)]
            if let shade { m.shade!.append(Float(shade(x, z))) }
            // normals from the ground's own shape (central differences): no seams where the grid is cut
            let gx = h.groundH(x - e, z) - h.groundH(x + e, z), gz = h.groundH(x, z - e) - h.groundH(x, z + e)
            let l = (gx * gx + 4 * e * e + gz * gz).squareRoot()
            m.normals += [Float(gx / l), Float(2 * e / l), Float(gz / l)]
        }
        for j in 0...nz { for i in 0...nx {
            let x = B.x0 + Double(i) * C, z = B.z0 + Double(j) * C
            put(x, h.groundH(x, z) + lift, z)
        } }
        /// src/game.js cutCell: 4 x 4 finer cells, each cut where the edge crosses its sides, their heights in
        /// the cell's own two triangles as the turf's under them. False when the cell is all in or all out
        let walk = [(0.0, 0.0), (0.0, 1.0), (1.0, 1.0), (1.0, 0.0)]
        func cutCell(_ x0: Double, _ z0: Double) -> Bool {
            func at(_ u: Double, _ v: Double) -> Bool { keep(x0 + u * C, z0 + v * C) }
            var some = false, all = true
            for q in 0..<9 { if at(Double(q % 3) / 2, Double(q / 3) / 2) { some = true } else { all = false } }
            if some == all { return false }
            func y(_ i: Double, _ j: Double) -> Double { h.groundH(B.x0 + i * C, B.z0 + j * C) + lift }
            let ci = ((x0 - B.x0) / C).rounded(), cj = ((z0 - B.z0) / C).rounded()
            let ya = y(ci, cj), yb = y(ci + 1, cj), yc = y(ci, cj + 1), yd = y(ci + 1, cj + 1)
            func lay(_ p: (Double, Double)) {
                let (u, v) = p
                put(x0 + u * C, u + v <= 1 ? ya + (yb - ya) * u + (yc - ya) * v : yd + (yc - yd) * (1 - u) + (yb - yd) * (1 - v), z0 + v * C)
            }
            for j in 0..<4 { for i in 0..<4 {
                let c = walk.map { ((Double(i) + $0.0) / 4, (Double(j) + $0.1) / 4) }, on = c.map { at($0.0, $0.1) }, first = UInt32(m.vertexCount)
                for k in 0..<4 {
                    let n = (k + 1) % 4
                    if on[k] { lay(c[k]) }
                    if on[k] == on[n] { continue }
                    var a = on[k] ? c[k] : c[n], b = on[k] ? c[n] : c[k]
                    for _ in 0..<8 { let mid = ((a.0 + b.0) / 2, (a.1 + b.1) / 2); if at(mid.0, mid.1) { a = mid } else { b = mid } }
                    lay(a)
                }
                let count = UInt32(m.vertexCount) - first
                if on.allSatisfy({ $0 }) { m.indices += [first, first + 1, first + 3, first + 3, first + 1, first + 2] }
                else if count > 2 { for k in 2..<count { m.indices += [first, first + k - 1, first + k] } }
            } }
            return true
        }
        for j in 0..<nz { for i in 0..<nx {
            if cut && cutCell(B.x0 + Double(i) * C, B.z0 + Double(j) * C) { continue }
            if !keep(B.x0 + (Double(i) + 0.5) * C, B.z0 + (Double(j) + 0.5) * C) { continue }
            let a = UInt32(j * (nx + 1) + i), b = a + 1, c = a + UInt32(nx + 1), d = c + 1
            m.indices += [a, c, b, b, c, d]
        } }
        return m
    }

    /// the turf's baked light: contact shadow at walls, posts and the foot of a step, and a slow mottle
    public static func floorShade(_ h: Hole) -> (Double, Double) -> Double {
        let mott = Noise.field(UInt32(97 + h.key.utf16.count), 64)
        return { x, z in
            var ao = 1.0
            for (i, s) in h.segs.enumerated() {
                let bb = h.segBox[i]
                if x < bb.x0 - 0.1 || x > bb.x1 + 0.1 || z < bb.z0 - 0.1 || z > bb.z1 + 0.1 { continue }
                let p = closestOnSeg(s.ax, s.az, s.bx, s.bz, x, z), d = hypot(x - p.0, z - p.1) - Sim.WALL_HALF
                ao = min(ao, 1 - 0.34 * exp(-max(0, d) / 0.045))
            }
            for p in h.data.posts { let d = hypot(x - p.x, z - p.z) - p.r; if d < 0.25 { ao = min(ao, 1 - 0.3 * exp(-max(0, d) / 0.035)) } }
            let y = h.groundH(x, z)
            var rise = 0.0
            for (ox, oz) in [(0.05, 0.0), (-0.05, 0.0), (0.0, 0.05), (0.0, -0.05)] { rise = max(rise, h.groundH(x + ox, z + oz) - y) }
            if rise > 0.02 { ao *= 1 - min(0.28, (rise - 0.02) * 4) }
            return ao * (0.96 + 0.08 * mott(x / 9, z / 9))
        }
    }

    /// the height the turf mesh is drawn at over (x, z): the ground at its grid's corners, cut straight
    /// across each cell's two triangles as `grid` lays them, so a flat decal can lie on what is seen
    public static func floorHeight(_ h: Hole, _ x: Double, _ z: Double) -> Double {
        let B = bounds(h), C = (B.x1 - B.x0) * (B.z1 - B.z0) > 60 ? 0.07 : 0.05
        let fi = (x - B.x0) / C, fj = (z - B.z0) / C, i = fi.rounded(.down), j = fj.rounded(.down), fx = fi - i, fz = fj - j
        let x0 = B.x0 + i * C, z0 = B.z0 + j * C
        let ha = h.groundH(x0, z0), hb = h.groundH(x0 + C, z0), hc = h.groundH(x0, z0 + C), hd = h.groundH(x0 + C, z0 + C)
        return fx + fz <= 1 ? ha + fx * (hb - ha) + fz * (hc - ha) : hd + (1 - fx) * (hc - hd) + (1 - fz) * (hb - hd)
    }
    /// a box on the ground, seen from above
    public struct Patch: Sendable {
        let x0, z0, x1, z1: Double
        public func meets(_ ax: Double, _ az: Double, _ bx: Double, _ bz: Double) -> Bool { bx >= x0 && ax <= x1 && bz >= z0 && az <= z1 }
    }
    /// where the drawn turf bends or steps: the edges of its ramps, tiers and zones, its bumps, its drains and the dish round
    /// the cup, each with a cell of the turf's grid round it. What meets none of these has one slope under it
    public static func folds(_ h: Hole) -> [Patch] {
        let C = 0.071
        var out: [Patch] = []
        func edge(_ a: Vec2, _ b: Vec2) { out.append(Patch(x0: min(a.x, b.x) - C, z0: min(a.z, b.z) - C, x1: max(a.x, b.x) + C, z1: max(a.z, b.z) + C)) }
        func ring(_ p: [Vec2]) { for i in p.indices { edge(p[i], p[(i + 1) % p.count]) } }
        func round(_ x: Double, _ z: Double, _ r: Double) { out.append(Patch(x0: x - r - C, z0: z - r - C, x1: x + r + C, z1: z + r + C)) }
        for r in h.data.ramps { ring([Vec2(r.x0, r.z0), Vec2(r.x1, r.z0), Vec2(r.x1, r.z1), Vec2(r.x0, r.z1)]) }
        for t in h.data.tiers { ring(t.poly.pts) }
        for z in h.data.zones { ring(z.poly.pts) }
        // a bump fades out for ever: as far as it stands a tenth of a millimetre
        for b in h.data.bumps where abs(b.h) > 0.0001 { round(b.x, b.z, b.r * log(abs(b.h) / 0.0001).squareRoot()) }
        for d in h.data.drains { round(d.x, d.z, d.r) }
        round(h.cup.x, h.cup.z, Sim.DISH_R)
        return out
    }
    /// the edges of its floors
    public static func brinks(_ h: Hole) -> [Patch] {
        h.data.floors.flatMap { f in f.pts.indices.map { i in
            let a = f.pts[i], b = f.pts[(i + 1) % f.pts.count]
            return Patch(x0: min(a.x, b.x), z0: min(a.z, b.z), x1: max(a.x, b.x), z1: max(a.z, b.z))
        } }
    }
    public static func floor(_ h: Hole) -> MeshData {
        grid(h, shade: floorShade(h)) { x, z in h.onFloor(x, z) && offCup(h, x, z) }
    }
    /// zone i (in the hole's order), lifted as the web lifts it (water 2 mm, the rest 4 mm)
    public static func zone(_ h: Hole, _ i: Int) -> MeshData {
        let zn = h.data.zones[i], lift = zn.surf == .water ? 0.002 : 0.004
        return grid(h, lift: lift, cut: true) { x, z in
            // the first zone containing the point is the one it belongs to, as zoneAt decides
            h.data.zones.firstIndex { $0.poly.contains(x, z) } == i && h.onFloor(x, z) && offCup(h, x, z)
        }
    }

    /// a fine ring of turf from the grid's edge to the cup's rim
    public static func collar(_ h: Hole) -> MeshData {
        let cx = h.cup.x, cz = h.cup.z, N = 96, rings = [Sim.CUP_R, Sim.CUP_R + 0.02, 0.06 + Sim.CUP_R, 0.17, COLLAR_R + 0.07], shade = floorShade(h)
        var m = MeshData(); m.shade = []
        for r in rings { for i in 0...N {
            let a = Double(i) / Double(N) * Double.pi * 2, x = cx + cos(a) * r, z = cz + sin(a) * r
            m.positions += [Float(x), Float(h.groundH(x, z) + 0.0015), Float(z)]; m.uvs += [Float(x * 1.5), Float(z * 1.5)]; m.shade!.append(Float(shade(x, z)))
        } }
        for k in 0..<(rings.count - 1) { for i in 0..<N {
            let a = UInt32(k * (N + 1) + i), b = a + 1, c = a + UInt32(N + 1), d = c + 1
            m.indices += [a, b, c, b, d, c]
        } }
        m.computeNormals()
        return m
    }

    /// the sides of every floor, so raised and floating floors read as solid slabs
    public static func skirt(_ h: Hole, bottom: Double) -> MeshData {
        var m = MeshData()
        let TILE = 0.5
        for f in h.data.floors {
            let pts = f.pts, n = Double(pts.count)
            let cx = pts.reduce(0) { $0 + $1.x } / n, cz = pts.reduce(0) { $0 + $1.z } / n
            var run = 0.0
            for i in 0..<pts.count {
                let a = pts[i], b = pts[(i + 1) % pts.count], L = hypot(b.x - a.x, b.z - a.z), segs = max(1, Int((L / 0.08).rounded(.up)))
                for k in 0...segs {
                    let u = Double(k) / Double(segs), x = a.x + (b.x - a.x) * u, z = a.z + (b.z - a.z) * u
                    let dd = hypot(cx - x, cz - z), d = dd == 0 ? 1 : dd
                    let y = h.groundH(x + (cx - x) / d * 0.02, z + (cz - z) / d * 0.02), lo = min(bottom, y - 0.05), s = (run + L * u) / TILE
                    if k > 0 { let v = UInt32(m.vertexCount); m.indices += [v - 2, v - 1, v, v - 1, v + 1, v] }
                    m.positions += [Float(x), Float(y), Float(z), Float(x), Float(lo), Float(z)]
                    m.uvs += [Float(s), Float(y / TILE), Float(s), Float(lo / TILE)]
                }
                run += L
            }
        }
        m.computeNormals()
        return m
    }

    /// the ground beyond the course: a 120 m plane at -3 cm with a slow fbm shade, its texture tiled 48 times
    public static func ground() -> MeshData {
        let n = 60, size = 120.0, gn = Noise.fbm(113, 4, 3)
        var m = MeshData(); m.shade = []
        for iy in 0...n { for ix in 0...n {
            // three's PlaneGeometry, laid flat: its local y becomes -z
            let lx = Double(ix) / Double(n) * size - size / 2, ly = size / 2 - Double(iy) / Double(n) * size
            m.positions += [Float(lx), -0.03, Float(-ly)]
            m.normals += [0, 1, 0]
            m.uvs += [Float(Double(ix) / Double(n)), Float(1 - Double(iy) / Double(n))]
            m.shade!.append(Float(0.82 + 0.3 * gn(lx / 60 + 0.5, ly / 60 + 0.5)))
        } }
        for iy in 0..<n { for ix in 0..<n {
            let a = UInt32(iy * (n + 1) + ix), b = UInt32((iy + 1) * (n + 1) + ix), c = b + 1, d = a + 1
            m.indices += [a, b, d, b, c, d]
        } }
        return m
    }

    /// the ground with the course's dips cut out of it. The web draws its ground first without depth, as
    /// a backdrop, so the cup, a drain's bowl or a sunken tier show through it; RealityKit cannot, so a
    /// plane 3 cm down would slice through every one of them. Cells away from any dip stay as they are;
    /// a cell over one is split into 5 cm pieces and the pieces over the dip go. A ragged edge is fine:
    /// it lies under the turf, and only shows down the dip itself.
    public static func ground(cutting h: Hole) -> MeshData {
        var m = ground()
        let n = 60, cell = 2.0, half = 60.0, fine = 0.05, sub = Int((cell / fine).rounded())
        let cup = h.cup, cupR = Sim.CUP_R + 0.05
        /// is the ground at (x, z) above the course's own surface (or in the cup)?
        func dip(_ x: Double, _ z: Double) -> Bool {
            hypot(x - cup.x, z - cup.z) < cupR || (h.onFloor(x, z) && h.groundH(x, z) < -0.02)
        }
        let B = bounds(h)
        func idx(_ v: Double) -> Int { max(0, min(n - 1, Int(((v + half) / cell).rounded(.down)))) }
        let ix0 = idx(B.x0 - 0.2), ix1 = idx(B.x1 + 0.2), iz0 = idx(B.z0 - 0.2), iz1 = idx(B.z1 + 0.2)
        var cut = Set<Int>()
        for iy in iz0...iz1 { for ix in ix0...ix1 {
            let X0 = Double(ix) * cell - half, Z0 = Double(iy) * cell - half
            var any = false
            for j in 0..<sub where !any { for i in 0..<sub where dip(X0 + (Double(i) + 0.5) * fine, Z0 + (Double(j) + 0.5) * fine) { any = true; break } }
            if any { cut.insert(iy * n + ix) }
        } }
        guard !cut.isEmpty else { return m }
        var keep: [UInt32] = []
        keep.reserveCapacity(m.indices.count)
        for c in 0..<(n * n) where !cut.contains(c) { keep += m.indices[c * 6..<c * 6 + 6] }
        m.indices = keep
        // shade between the grid's own vertices, as the grid interpolates it along its edges
        func shade(_ x: Double, _ z: Double) -> Float {
            let fx = (x + half) / cell, fz = (z + half) / cell
            let i = max(0, min(n - 1, Int(fx.rounded(.down)))), j = max(0, min(n - 1, Int(fz.rounded(.down))))
            let u = Float(fx - Double(i)), v = Float(fz - Double(j))
            func s(_ a: Int, _ b: Int) -> Float { m.shade![b * (n + 1) + a] }
            return (s(i, j) * (1 - u) + s(i + 1, j) * u) * (1 - v) + (s(i, j + 1) * (1 - u) + s(i + 1, j + 1) * u) * v
        }
        for c in cut.sorted() {
            let X0 = Double(c % n) * cell - half, Z0 = Double(c / n) * cell - half
            let base = UInt32(m.positions.count / 3)
            for j in 0...sub { for i in 0...sub {
                let x = X0 + Double(i) * fine, z = Z0 + Double(j) * fine
                m.positions += [Float(x), -0.03, Float(z)]
                m.normals += [0, 1, 0]
                m.uvs += [Float((x + half) / (2 * half)), Float(1 - (z + half) / (2 * half))]
                m.shade!.append(shade(x, z))
            } }
            for j in 0..<sub { for i in 0..<sub where !dip(X0 + (Double(i) + 0.5) * fine, Z0 + (Double(j) + 0.5) * fine) {
                // wound as the grid's own cells: +z then +x faces up
                let a = base + UInt32(j * (sub + 1) + i), b = a + UInt32(sub + 1), d = a + 1, e = b + 1
                m.indices += [a, b, d, b, e, d]
            } }
        }
        return m
    }
}

// MARK: what the camera can see

extension Hole {
    /// how steeply the camera has to look down on a ball at (x, y, z) to see it from `far` behind it, over the ground,
    /// the walls and the posts on the way: metres up for each metre back (src/game.js sightSlope)
    public func sightSlope(_ x: Double, _ y: Double, _ z: Double, _ ux: Double, _ uz: Double, _ far: Double) -> Double {
        let eye = y + Sim.BALL_R * 1.2
        let castle = Int(key.prefix { $0 != "-" }).map { $0 % 10 == 7 } ?? false, gates = castle ? data.movers.filter { $0.kind == .gate } : []
        var s = 0.0, d = Sim.BALL_R * 0.8
        while d < far {
            let px = x - ux * d, pz = z - uz * d
            var top = groundH(px, pz)
            for (i, w) in segs.enumerated() {
                let t = data.segTop[i][0]
                if t <= top && gates.isEmpty { continue }
                let q = closestOnSeg(w.ax, w.az, w.bx, w.bz, px, pz), off = hypot(px - q.0, pz - q.1)
                if t > top && off < Sim.WALL_HALF + 0.02 { top = t + 0.01 }
                if off < 0.085, gates.contains(where: { Hole.slides($0, into: q.0, q.1) }) { top = max(top, groundH(q.0, q.1) + 0.5) }
            }
            for o in data.posts where hypot(px - o.x, pz - o.z) < o.r * 1.35 { top = max(top, groundH(o.x, o.z) + 0.34) }
            s = max(s, (top - eye) / d)
            d *= 1.1
        }
        return s
    }
    /// the castle's gates slide into the walls, and a tower stands there, higher than the wall: is this spot of a wall in
    /// one? (src/game.js slidesInto)
    private static func slides(_ m: Mover, into x: Double, _ z: Double) -> Bool {
        guard let ax = m.ax, let az = m.az, let bx = m.bx, let bz = m.bz, let len = m.len else { return false }
        let a: Double = (m.ang ?? 0) * .pi / 180, ux = sin(a), uz = cos(a), ta = ax * ux + az * uz, tb = bx * ux + bz * uz, t = x * ux + z * uz
        return abs((x - ax) * uz - (z - az) * ux) < 0.02 && t > min(ta, tb) - len - 0.02 && t < max(ta, tb) + len + 0.02
    }
    /// how near the line from the ball to the camera a loop's track may come
    private static let loopNear = 0.05
    /// a loop's track stands in the air: the points of it on the way from the ball to the camera, metres back and metres
    /// over the ball (src/game.js loopsBehind)
    private func loopsBehind(_ x: Double, _ y: Double, _ z: Double, _ ux: Double, _ uz: Double) -> [(back: Double, up: Double, off: Double)] {
        var out: [(back: Double, up: Double, off: Double)] = []
        let eye = y + Sim.BALL_R * 1.2, half = 0.085
        for t in data.tubes where t.loop != 0 {
            let a: Double = t.dir * .pi / 180, dx = sin(a), dz = cos(a), y0 = groundH(t.a.x, t.a.z), y1 = groundH(t.b.x, t.b.z)
            for k in 0...48 {
                let u = Double(k) / 48, th: Double = u * 2 * .pi, go: Double = t.loop * sin(th)
                let up: Double = y0 + (y1 - y0) * u + t.loop * (1 - cos(th)) - eye
                if up <= 0 { continue }
                let cx: Double = t.a.x + (t.b.x - t.a.x) * u + dx * go - x, cz: Double = t.a.z + (t.b.z - t.a.z) * u + dz * go - z
                for v in -2...2 {
                    let w: Double = half * Double(v) / 2, px = cx + dz * w, pz = cz - dx * w, back: Double = -(px * ux + pz * uz)
                    let off = abs(px * uz - pz * ux)
                    if off < Hole.loopNear { out.append((back, up, off)) }
                }
            }
        }
        return out
    }
    /// how far back and up the camera stands so that nothing hides the ball: about as far from it as (back, high), steeper
    /// over what stands on the ground, and a little either way to look past a loop (src/game.js clearOf)
    public func clearOf(back: Double, high: Double, x: Double, y: Double, z: Double, ux: Double, uz: Double) -> (back: Double, high: Double) {
        let need = sightSlope(x, y, z, ux, uz, back), eye = Sim.BALL_R * 1.2, over = need * back + eye > high
        var far = hypot(back, high)
        let track = loopsBehind(x, y, z, ux, uz)
        func shut(_ a: Double, _ near: Double = Hole.loopNear) -> Bool {
            let c = cos(a), s = sin(a)
            return track.contains { p in
                let on = p.back * c + p.up * s
                return on > 0.03 && on < far && hypot(p.up * c - p.back * s, p.off) < near
            }
        }
        let steepest = 1.54, want = over ? min(atan(need) + 0.05, steepest) : atan2(high - eye, back)
        var up = want
        if shut(want) {
            let low = max(want * 0.7, need > 0 ? atan(need) + 0.05 : 0)
            // well clear of the track, or, close under it, only just (no finer: its points are up to 0.08 apart)
            var found = false
            search: for near in [Hole.loopNear, 0.04] {
                for i in 1..<50 {
                    let step = Double(i) * 0.03
                    for a in [want + step, want - step] where a <= steepest && a >= low && !shut(a, near) { up = a; found = true; break search }
                }
            }
            // the ball lies in the loop's own ring, and the aim runs along it: in under the track, where there is most room
            if !found {
                var room = 0.0, a = want
                while a <= steepest {
                    let c = cos(a), s = sin(a)
                    var free = Double.infinity
                    for p in track where hypot(p.up * c - p.back * s, p.off) < Hole.loopNear {
                        let on = p.back * c + p.up * s
                        if on > 0.03 { free = min(free, on) }
                    }
                    if free > room + 0.01 { room = free; up = a }
                    a += 0.03
                }
                far = min(far, max(0.4, room - 0.1))
            }
        } else if !over { return (back, high) }
        return (far * cos(up), far * sin(up) + eye)
    }
}
