// The gold effects as numbers (src/shop.js, "the gold effects"): sprites, ribbon and the poses of each show's
// parts, step by step, with the web's own dice so the two can be held side by side (goldfx.json). The app's
// GoldStageView and GoldPlay only draw what this says. They read the ball and the hole and never write to them.
import Foundation

public typealias GoldV3 = SIMD3<Double>
private let TAU = Double.pi * 2

/// the web's rng32
public struct GoldDice: Sendable {
    private var s: UInt32
    public init(_ seed: UInt32) { s = seed == 0 ? 1 : seed }
    public mutating func next() -> Double { s = (s ^ (s >> 15)) &* 2_246_822_519 &+ 0x6d2b_79f5; return Double(s) / 4_294_967_296 }
}

public struct GoldTurn: Sendable, Equatable {
    public var x = 0.0, y = 0.0, z = 0.0, w = 1.0
    public init(x: Double = 0, y: Double = 0, z: Double = 0, w: Double = 1) { self.x = x; self.y = y; self.z = z; self.w = w }
    /// three's Euler angles, in its XYZ order
    public init(_ a: Double, _ b: Double, _ c: Double) {
        let s1 = sin(a / 2), c1 = cos(a / 2), s2 = sin(b / 2), c2 = cos(b / 2), s3 = sin(c / 2), c3 = cos(c / 2)
        self.init(x: s1 * c2 * c3 + c1 * s2 * s3, y: c1 * s2 * c3 - s1 * c2 * s3, z: c1 * c2 * s3 + s1 * s2 * c3, w: c1 * c2 * c3 - s1 * s2 * s3)
    }
    /// the shortest turn from straight up to n
    init(upTo n: GoldV3) {
        let l = (n.z * n.z + n.x * n.x + (n.y + 1) * (n.y + 1)).squareRoot()
        self.init(x: n.z / l, y: 0, z: -n.x / l, w: (n.y + 1) / l)
    }
    /// +z looking along d, up as near +y as it can be
    init(looking d: GoldV3) {
        let z = unit(d); var x = cross(GoldV3(0, 1, 0), z)
        if (x * x).sum() == 0 { x = GoldV3(1, 0, 0) }
        x = unit(x); let y = cross(z, x), t = x.x + y.y + z.z
        if t > 0 { let s = 0.5 / (t + 1).squareRoot(); self.init(x: (y.z - z.y) * s, y: (z.x - x.z) * s, z: (x.y - y.x) * s, w: 0.25 / s) }
        else if x.x > y.y && x.x > z.z { let s = 2 * (1 + x.x - y.y - z.z).squareRoot(); self.init(x: 0.25 * s, y: (y.x + x.y) / s, z: (z.x + x.z) / s, w: (y.z - z.y) / s) }
        else if y.y > z.z { let s = 2 * (1 + y.y - x.x - z.z).squareRoot(); self.init(x: (y.x + x.y) / s, y: 0.25 * s, z: (z.y + y.z) / s, w: (z.x - x.z) / s) }
        else { let s = 2 * (1 + z.z - x.x - y.y).squareRoot(); self.init(x: (z.x + x.z) / s, y: (z.y + y.z) / s, z: 0.25 * s, w: (x.y - y.x) / s) }
    }
    public func act(_ v: GoldV3) -> GoldV3 { let q = GoldV3(x, y, z), t = 2 * cross(q, v); return v + w * t + cross(q, t) }
}
private func cross(_ a: GoldV3, _ b: GoldV3) -> GoldV3 { GoldV3(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x) }
private func unit(_ v: GoldV3) -> GoldV3 { let l = (v * v).sum().squareRoot(); return l > 0 ? v / l : v }

public struct GoldPose: Sendable, Equatable {
    public var at = GoldV3.zero, turn = GoldTurn(), scale = GoldV3(1, 1, 1)
    public init(at: GoldV3 = .zero, turn: GoldTurn = GoldTurn(), scale: GoldV3 = GoldV3(1, 1, 1)) { self.at = at; self.turn = turn; self.scale = scale }
    /// column by column, as three writes it
    public var matrix: [Double] {
        let x = turn.act(GoldV3(1, 0, 0)) * scale.x, y = turn.act(GoldV3(0, 1, 0)) * scale.y, z = turn.act(GoldV3(0, 0, 1)) * scale.z
        return [x.x, x.y, x.z, 0, y.x, y.y, y.z, 0, z.x, z.y, z.z, 0, at.x, at.y, at.z, 1]
    }
}

// MARK: sprites

/// the atlas, left to right and top to bottom
public enum GoldCell: Int, Sendable { case glow, star, spark, flame, flake, coin, smoke, drop, petal, bubble }

/// one sprite: where it is, how it moves (v, g down, drag), how long it lives, its size and colour from start to end
struct GoldBit {
    var cell = GoldCell.glow
    var x = 0.0, y = 0.0, z = 0.0, vx = 0.0, vy = 0.0, vz = 0.0, g = 0.0, drag = 0.0, rot = 0.0, spin = 0.0
    var life = 1.0, max = 1.0, s0 = 0.0, s1: Double?, a = 1.0, fade = 0.4
    var c0 = "#ffffff", c1: String?
    var from = GoldV3.zero, to = GoldV3.zero
}
public struct GoldSprite: Sendable, Equatable { public var at: GoldV3, size: Double, turn: Double, alpha: Double, cell: Int, color: GoldV3 }

/// up to `cap` sprites in one draw; the oldest goes when it is full
public final class GoldCloud {
    public let cap: Int
    var list: [GoldBit] = []
    public private(set) var sprites: [GoldSprite] = []
    init(_ cap: Int) { self.cap = cap; list.reserveCapacity(cap + 1); sprites.reserveCapacity(cap) }
    func step(_ dt: Double) {
        sprites.removeAll(keepingCapacity: true)
        var n = 0
        for i in list.indices {
            var p = list[i]
            p.life -= dt
            if p.life <= 0 { continue }
            let e = exp(-p.drag * dt); p.vx *= e; p.vz *= e; p.vy = p.vy * e - p.g * dt
            p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.rot += p.spin * dt
            let k = 1 - p.life / p.max, a = p.a * min(1, k / 0.06 + 0.2) * min(1, (1 - k) / p.fade)
            sprites.append(GoldSprite(at: GoldV3(p.x, p.y, p.z), size: p.s0 + ((p.s1 ?? p.s0) - p.s0) * k, turn: p.rot, alpha: a, cell: p.cell.rawValue, color: p.from + (p.to - p.from) * k))
            list[n] = p; n += 1
        }
        list.removeSubrange(n...)
    }
    func clear() { list.removeAll(keepingCapacity: true); sprites.removeAll(keepingCapacity: true) }
}

// MARK: trails

/// what a rolling ball leaves behind: a ribbon on the green, and sprites every `gap` metres
public enum GoldTrail: String, Sendable, CaseIterable {
    case glitter, petals, bubbles, comet, aurora, fire
    public var gap: Double { switch self { case .glitter: 0.013; case .petals: 0.015; case .bubbles: 0.021; case .comet: 0.012; case .aurora: 0.02; case .fire: 0.011 } }
    public var width: Double { switch self { case .glitter: 0.026; case .petals: 0.03; case .bubbles: 0.044; case .comet: 0.046; case .aurora: 0.12; case .fire: 0.05 } }
    public var life: Double { switch self { case .glitter: 0.9; case .petals: 1.1; case .bubbles: 1.3; case .comet: 1.7; case .aurora: 1.9; case .fire: 1.2 } }
    /// the ribbon's colour and strength from edge to edge
    public var bands: [(String, Double)] {
        switch self {
        case .glitter: [("#ffb300", 0), ("#ffd54a", 0.7), ("#fff6c8", 0.95), ("#ffd54a", 0.7), ("#ffb300", 0)]
        case .petals: [("#ff8fc0", 0), ("#ffc2dc", 0.55), ("#fff4fa", 0.9), ("#ffc2dc", 0.55), ("#ff8fc0", 0)]
        case .bubbles: [("#7fe0ff", 0), ("#bff2ff", 0.5), ("#ffffff", 0.8), ("#ffd0f2", 0.5), ("#ffd0f2", 0)]
        case .comet: [("#2b3cff", 0), ("#3f8dff", 0.55), ("#f2fbff", 1), ("#3f8dff", 0.55), ("#2b3cff", 0)]
        case .aurora: [("#19e0a0", 0), ("#2cf0a8", 0.6), ("#38d8e8", 0.7), ("#6f8cff", 0.65), ("#b05cff", 0.5), ("#b05cff", 0)]
        case .fire: [("#3a0b00", 0), ("#e2300a", 0.75), ("#ffb02e", 0.95), ("#e2300a", 0.75), ("#3a0b00", 0)]
        }
    }
    func emit(_ r: GoldRig, _ x: Double, _ y: Double, _ z: Double, _ vx: Double, _ vz: Double) {
        switch self {
        case .glitter:
            let a = r.rnd() * TAU, d = r.rnd() * 0.035, cell = r.rnd() < 0.7 ? GoldCell.spark : .star
            r.glow(cell) { b in b.x = x + cos(a) * d; b.y = y + 0.01 + r.rnd() * 0.04; b.z = z + sin(a) * d; b.vy = 0.03 + r.rnd() * 0.09; b.rot = a; b.spin = (r.rnd() - 0.5) * 5; b.life = 0.6 + r.rnd() * 0.7; b.s0 = 0.034 + r.rnd() * 0.034; b.s1 = 0.006; b.c0 = r.pick(["#fff3b0", "#ffd34a", "#ffffff", "#ffc2e0"]); b.c1 = "#ff9d1e" }
            r.glow(.glow) { b in b.x = x; b.y = y + 0.02; b.z = z; b.life = 0.35; b.s0 = 0.075; b.s1 = 0.02; b.a = 0.3; b.c0 = "#ffb52e" }
        case .petals:
            let a = r.rnd() * TAU, d = r.rnd() * 0.03, s = 0.034 + r.rnd() * 0.02, w = (r.rnd() - 0.5) * 7
            r.plain(.petal) { b in b.x = x + cos(a) * d; b.y = y + 0.02 + d; b.z = z + sin(a) * d; b.vx = cos(a) * 0.08; b.vz = sin(a) * 0.08; b.vy = 0.13 + d * 4; b.g = 0.2; b.drag = 0.8; b.rot = a; b.spin = w; b.life = 1 + d * 14; b.s0 = s; b.s1 = s * 0.75; b.c0 = r.pick(["#ffffff", "#ffc8de", "#ff9cc4"]); b.c1 = "#ff86b4" }
        case .bubbles:
            let a = r.rnd() * TAU, d = r.rnd() * 0.034, s = 0.018 + r.rnd() * 0.036, c = r.pick(["#ffffff", "#c4f2ff", "#ffd6f4", "#d8ffe8"])
            r.plain(.bubble) { b in b.x = x + cos(a) * d; b.y = y + 0.014; b.z = z + sin(a) * d; b.vx = cos(a) * 0.045; b.vz = sin(a) * 0.045; b.vy = 0.08 + d * 3; b.g = -0.06; b.drag = 0.4; b.life = 0.8 + s * 16; b.s0 = s; b.s1 = s * 1.3; b.a = 0.95; b.fade = 0.08; b.c0 = c }
            if r.rnd() < 0.2 { r.glow(.spark) { b in b.x = x; b.y = y + 0.03; b.z = z; b.rot = a; b.life = 0.5; b.s0 = 0.045; b.s1 = 0.01; b.c0 = "#e8fbff" } }
        case .comet:
            let a = r.rnd() * TAU
            r.glow(.glow) { b in b.x = x; b.y = y + 0.024; b.z = z; b.vx = vx * 0.25; b.vz = vz * 0.25; b.life = 0.3; b.s0 = 0.082; b.s1 = 0.03; b.a = 0.45; b.c0 = "#a9e0ff"; b.c1 = "#2b4dff" }
            if r.rnd() < 0.5 { r.glow(.glow) { b in b.x = x; b.y = y + 0.02; b.z = z; b.vx = cos(a) * 0.05; b.vz = sin(a) * 0.05; b.vy = 0.02 + r.rnd() * 0.05; b.life = 0.8 + r.rnd() * 0.9; b.s0 = 0.012 + r.rnd() * 0.01; b.s1 = 0.003; b.c0 = "#eaf8ff"; b.c1 = "#6a5bff" } }
            if r.rnd() < 0.1 { r.glow(.spark) { b in b.x = x; b.y = y + 0.03; b.z = z; b.rot = a; b.life = 0.6; b.s0 = 0.06; b.s1 = 0.01; b.c0 = "#ffffff"; b.c1 = "#7fc4ff" } }
        case .aurora:
            let u = r.rnd() - 0.5
            r.glow(.flame) { b in b.x = x + u * 0.07; b.y = y + 0.045; b.z = z + (r.rnd() - 0.5) * 0.07; b.vy = 0.07; b.life = 0.9 + r.rnd() * 0.6; b.s0 = 0.1; b.s1 = 0.15; b.a = 0.2; b.fade = 0.7; b.c0 = r.pick(["#2cf0a8", "#38d8e8", "#7f7cff"]); b.c1 = "#8a3cff" }
            if r.rnd() < 0.3 { r.glow(.glow) { b in b.x = x + u * 0.1; b.y = y + 0.03; b.z = z; b.vy = 0.1; b.life = 1.1; b.s0 = 0.013; b.s1 = 0.004; b.c0 = "#d8fff2"; b.c1 = "#8f8cff" } }
        case .fire:
            let a = r.rnd() * TAU, d = r.rnd() * 0.02
            r.plain(.flame) { b in b.x = x + cos(a) * d; b.y = y + 0.03; b.z = z + sin(a) * d; b.vx = vx * 0.12; b.vz = vz * 0.12; b.vy = 0.12 + r.rnd() * 0.2; b.rot = (r.rnd() - 0.5) * 0.7; b.life = 0.45 + r.rnd() * 0.4; b.s0 = 0.095; b.s1 = 0.03; b.a = 0.9; b.c0 = "#ffc531"; b.c1 = "#e8280a" }
            r.glow(.flame) { b in b.x = x; b.y = y + 0.028; b.z = z; b.vy = 0.14; b.life = 0.24; b.s0 = 0.062; b.s1 = 0.02; b.a = 0.75; b.c0 = "#fff0a8"; b.c1 = "#ff7a1a" }
            if r.rnd() < 0.22 { r.glow(.glow) { b in b.x = x; b.y = y + 0.05; b.z = z; b.vx = cos(a) * 0.15; b.vz = sin(a) * 0.15; b.vy = 0.35 + r.rnd() * 0.4; b.life = 0.9; b.s0 = 0.016; b.s1 = 0.006; b.c0 = "#ffd24a"; b.c1 = "#ff3d00" } }
            if r.rnd() < 0.14 { r.plain(.smoke) { b in b.x = x; b.y = y + 0.09; b.z = z; b.vy = 0.22; b.spin = 1; b.life = 0.9; b.s0 = 0.05; b.s1 = 0.13; b.a = 0.3; b.c0 = "#4a3f3a" } }
        }
    }
}

public struct GoldRibbon {
    public static let cap = 72
    struct Point { var at: GoldV3, age = 0.0, cut: Bool }
    public struct Edge: Sendable { public var left: GoldV3, right: GoldV3, alpha: Double, joined: Bool }
    public internal(set) var style: GoldTrail?
    var pts: [Point] = []
    /// across the ribbon at each point; `joined` to the one before it unless the ball jumped
    public private(set) var edges: [Edge] = []
    public var quads: Int { edges.reduce(0) { $0 + ($1.joined ? 1 : 0) } }
    mutating func step(_ dt: Double) {
        edges.removeAll(keepingCapacity: true)
        guard let style, !pts.isEmpty else { return }
        for i in pts.indices { pts[i].age += dt }
        while let p = pts.first, p.age > style.life { pts.removeFirst() }
        for i in pts.indices {
            let p = pts[i], a = i > 0 && !p.cut ? pts[i - 1].at : p.at, b = i + 1 < pts.count && !pts[i + 1].cut ? pts[i + 1].at : p.at
            var dx = b.x - a.x, dz = b.z - a.z, d = (dx * dx + dz * dz).squareRoot(); if d == 0 { d = 1 }
            let k = 1 - p.age / style.life, w = style.width / 2 * (0.35 + 0.65 * max(0, k).squareRoot())
            dx = dx / d * w; dz = dz / d * w
            edges.append(Edge(left: GoldV3(p.at.x + dz, p.at.y + 0.005, p.at.z - dx), right: GoldV3(p.at.x - dz, p.at.y + 0.005, p.at.z + dx), alpha: min(1, k * 1.6), joined: i > 0 && !p.cut))
        }
    }
}

// MARK: shows

/// the cup's celebrations and the holes in one: `dur` seconds long; `hero` is the moment the calm version holds
public enum GoldFX: String, Sendable, CaseIterable {
    case splash, frost, kintsugi, ghost, treasure, fireworks, ufo, volcano, dragon
    public var isAce: Bool { [.fireworks, .ufo, .volcano, .dragon].contains(self) }
    public var dur: Double { switch self { case .splash: 1.3; case .frost: 1.7; case .kintsugi: 2.1; case .ghost, .treasure: 1.9; case .fireworks: 3; case .ufo: 3.1; case .volcano: 3.3; case .dragon: 3.7 } }
    public var hero: Double { switch self { case .splash: 0.35; case .frost: 0.7; case .kintsugi, .ghost: 0.8; case .treasure: 0.42; case .fireworks: 0; case .ufo: 1.1; case .volcano: 1.2; case .dragon: 1.75 } }
    /// a hole in one starts this long after the ball drops
    public static let aceDelay = 0.3
    /// how much longer than the plain 1.45 s the cup stays in view for a hole in one
    public var hold: Double { max(0, GoldFX.aceDelay + dur - 1.45) }
    /// how far the cup camera steps back, and how much higher it looks
    public static func view(ace: Bool, sink: Bool) -> (k: Double, up: Double) { ace ? (2.5, 0.33) : sink ? (1.45, 0.09) : (1, 0) }
}

/// a part of a show the app poses: a mesh of the item's gear file, or one it draws itself (waveN, net, rim)
public final class GoldNode {
    public let name: String, parent: String?
    public var on = true, pose = GoldPose()
    /// opacity, glow, how many indices are drawn, how far its picture has run, its colour; nil = never changes
    public var fade = 1.0   // the whole part and everything on it, on top of its own opacity
    public var alpha: Double?, glow: Double?, part: Int?, scroll: Double?, color: GoldV3?
    /// one mesh, many copies
    public var swarm: [GoldPose] = []
    init(_ name: String, _ parent: String? = nil) { self.name = name; self.parent = parent }
}

public final class GoldShow {
    public let fx: GoldFX, at: GoldV3, calm: Bool, lean: GoldTurn
    public fileprivate(set) var nodes: [GoldNode] = [], up = false
    var t: Double
    fileprivate var step: (Double, Double) -> Void = { _, _ in }
    fileprivate init(_ fx: GoldFX, at: GoldV3, calm: Bool, delay: Double, lean: GoldTurn) { self.fx = fx; self.at = at; self.calm = calm; self.lean = lean; t = -delay }
    fileprivate func node(_ name: String, _ parent: String? = nil) -> GoldNode { let n = GoldNode(name, parent); nodes.append(n); return n }
}

func clamp01(_ k: Double) -> Double { min(1, max(0, k)) }
private func ease(_ k: Double) -> Double { let u = clamp01(k); return u * u * (3 - 2 * u) }
/// overshoots a little, then settles
private func spring(_ k: Double) -> Double { k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.2 * pow(k - 1, 3) + 1.2 * pow(k - 1, 2) }
private func one(_ s: Double) -> GoldV3 { GoldV3(s, s, s) }
/// lies flat on the green
private let flat = GoldTurn(-Double.pi / 2, 0, 0)

/// one per scene (the course, and the shop's stage): two sprite clouds, a ribbon, and the running shows
public final class GoldRig {
    public let glow = GoldCloud(460), plain = GoldCloud(360)
    public internal(set) var ribbon = GoldRibbon()
    public private(set) var shows: [GoldShow] = []
    /// where the camera is: some things look at it
    public var eye = GoldV3(0, 1, 1)
    /// the green's height; shows lean with it
    public var ground: ((Double, Double) -> Double)?
    private var dice = GoldDice(11), quiet = false, last: GoldV3?, run = 0.0, flameT = 0.0, rgb: [String: GoldV3] = [:]
    public init() {}

    public var idle: Bool { shows.isEmpty && glow.list.isEmpty && plain.list.isEmpty && ribbon.pts.isEmpty }
    func rnd() -> Double { dice.next() }
    func pick(_ a: [String]) -> String { a[Int(rnd() * Double(a.count))] }
    func rgb(_ h: String) -> GoldV3 {
        if let c = rgb[h] { return c }
        let n = UInt32(h.dropFirst(), radix: 16)!, c = GoldV3(Double(n >> 16), Double(n >> 8 & 255), Double(n & 255)) / 255
        rgb[h] = c; return c
    }
    func glow(_ cell: GoldCell, _ make: (inout GoldBit) -> Void) { add(glow, cell, make) }
    func plain(_ cell: GoldCell, _ make: (inout GoldBit) -> Void) { add(plain, cell, make) }
    private func add(_ c: GoldCloud, _ cell: GoldCell, _ make: (inout GoldBit) -> Void) {
        var b = GoldBit(); b.cell = cell
        make(&b)
        if quiet { return }
        b.max = b.life; b.from = rgb(b.c0); b.to = rgb(b.c1 ?? b.c0)
        if c.list.count >= c.cap { c.list.removeFirst() }
        c.list.append(b)
    }
    /// sprites set out in a circle: the calm version of most shows
    private func stillRing(_ at: GoldV3, _ c: GoldCloud, _ cell: GoldCell, _ color: String, size: Double = 0.06, life: Double = 1.6, alpha: Double = 1, n: Int = 12, R: Double = 0.15) {
        ring(n) { a, _ in add(c, cell) { b in b.x = at.x + cos(a) * R; b.y = at.y + 0.03; b.z = at.z + sin(a) * R; b.life = life; b.s0 = size; b.a = alpha; b.c0 = color } }
    }
    private func ring(_ n: Int, _ f: (Double, Int) -> Void) { for i in 0..<n { f(Double(i) / Double(n) * TAU, i) } }

    @discardableResult
    public func play(_ fx: GoldFX, at: GoldV3, calm: Bool, delay: Double) -> GoldShow {
        var lean = GoldTurn()
        if let g = ground { let q = 0.16, f = { g(at.x + $0, at.z + $1) }; lean = GoldTurn(upTo: unit(GoldV3(f(-q, 0) - f(q, 0), 2 * q, f(0, -q) - f(0, q)))) }
        let s = GoldShow(fx, at: at, calm: calm, delay: delay, lean: lean)
        make(s); shows.append(s)
        return s
    }
    public func step(_ dt: Double) {
        for s in shows {
            s.t += dt
            if s.t < 0 { continue }
            // calm: the hero moment once, sprites laid out still, and nothing moves until it goes
            if !s.up { s.up = true; if s.calm { quiet = true; s.step(s.fx.hero, 0); quiet = false; still(s) } }
            if !s.calm { s.step(s.t, dt) }
            if s.t > s.fx.dur { shows.removeAll { $0 === s } }
        }
        plain.step(dt); glow.step(dt); ribbon.step(dt)
    }
    public func clear() { shows.removeAll(); last = nil; run = 0; glow.clear(); plain.clear(); ribbon.pts.removeAll(); ribbon.step(0) }

    /// the ball is at `at` (y on the green), moving at (vx, vz); on = rolling where a trail shows
    public func trail(_ style: GoldTrail, on: Bool, at p: GoldV3, vx: Double, vz: Double, calm: Bool) {
        if ribbon.style != style { ribbon.style = style; ribbon.pts.removeAll() }
        guard on else { last = nil; return }
        let flatD = { (a: GoldV3, b: GoldV3) in ((a.x - b.x) * (a.x - b.x) + (a.z - b.z) * (a.z - b.z)).squareRoot() }
        guard let was = last, flatD(p, was) <= 0.3 else { last = p; run = 0; ribbon.pts.append(.init(at: p, cut: true)); return }
        let d = flatD(p, was)
        if d < 0.004 { return }
        let l = ribbon.pts.last
        if l == nil || flatD(p, l!.at) > 0.02 { ribbon.pts.append(.init(at: p, cut: l == nil)); if ribbon.pts.count > GoldRibbon.cap { ribbon.pts.removeFirst() } }
        if !calm {
            run += d
            while run >= style.gap { let k = 1 - run / max(d, run), q = was + (p - was) * k; style.emit(self, q.x, q.y, q.z, vx, vz); run -= style.gap }
        }
        last = p
    }
    /// the torch flag's fire, at the top of its stick
    public func flame(at p: GoldV3, dt: Double) {
        flameT += dt
        if flameT < 0.035 { return }
        flameT = 0
        let j = { [self] in (rnd() - 0.5) * 0.034 }
        plain(.flame) { b in b.x = p.x + j(); b.y = p.y + 0.02; b.z = p.z + j(); b.vy = 0.24 + rnd() * 0.16; b.rot = j() * 9; b.life = 0.45; b.s0 = 0.1; b.s1 = 0.03; b.a = 0.9; b.c0 = "#ffc531"; b.c1 = "#e8280a" }
        if rnd() < 0.4 { glow(.glow) { b in b.x = p.x + j(); b.y = p.y + 0.05; b.z = p.z + j(); b.vx = j() * 5; b.vz = j() * 5; b.vy = 0.4; b.life = 0.8; b.s0 = 0.016; b.s1 = 0.005; b.c0 = "#ffd24a"; b.c1 = "#ff3d00" } }
    }
    /// the gold putter's dust through a stroke, 40 a second; `spot` turns an offset across the head (-0.5...0.5) into a place
    public func dust(_ dt: Double, spot: (Double) -> GoldV3) {
        guard rnd() < dt * 40 else { return }
        let p = spot(rnd() - 0.5)
        glow(.spark) { b in b.x = p.x; b.y = p.y; b.z = p.z; b.vy = 0.08; b.rot = rnd() * TAU; b.spin = 3; b.life = 0.7; b.s0 = 0.05; b.s1 = 0.008; b.c0 = "#fff3b0"; b.c1 = "#ffae1e" }
    }
    /// the royal ball's crown floats over it and never tumbles with it; p is where the ball touches the green
    public static func crown(over p: GoldV3, t: Double) -> GoldPose {
        GoldPose(at: GoldV3(p.x, p.y + Sim.BALL_R * 2 + 0.006 + sin(t * 3.2) * 0.003, p.z), turn: GoldTurn(0, t * 1.2, 0.09))
    }

    // MARK: each show

    private func still(_ s: GoldShow) {
        let at = s.at
        switch s.fx {
        case .splash: stillRing(at, plain, .drop, "#8fdcff")
        case .frost: stillRing(at, plain, .flake, "#ffffff", size: 0.075, n: 10, R: 0.25)
        case .kintsugi: stillRing(at, glow, .spark, "#ffe9a8", size: 0.05, n: 9, R: 0.27)
        case .ghost: stillRing(at, plain, .smoke, "#a98be8", size: 0.13, alpha: 0.6, n: 10, R: 0.17)
        case .treasure: stillRing(at, glow, .spark, "#ffe37a", size: 0.09, n: 12, R: 0.2)
        case .ufo: stillRing(at, glow, .star, "#8dffb8", life: 2.4, n: 12, R: 0.2)
        case .dragon: stillRing(at, glow, .spark, "#ffd34a", size: 0.1, life: 2.4, n: 14, R: 0.3)
        case .fireworks:
            for (x, y, c) in [(-0.24, 0.4, "#ff5fa8"), (0.22, 0.46, "#59d8ff"), (0, 0.3, "#ffe14a")] {
                for (n, R) in [(18, 0.12), (11, 0.07)] { ring(n) { a, _ in glow(.glow) { b in b.x = at.x + x + cos(a) * R; b.y = at.y + y + sin(a) * R; b.z = at.z; b.life = 2.4; b.s0 = 0.03; b.c0 = c } } }
                glow(.spark) { b in b.x = at.x + x; b.y = at.y + y; b.z = at.z; b.life = 2.4; b.s0 = 0.12; b.c0 = "#ffffff" }
            }
        case .volcano:
            for i in 0..<26 { let a = Double(i) * 2.4, d = 0.03 + Double(i) * 0.0055
                add(i % 3 == 0 ? plain : glow, .flame) { b in b.x = at.x + cos(a) * d; b.y = at.y + 0.42 - Double(i) * 0.007; b.z = at.z + sin(a) * d; b.life = 2.4; b.s0 = 0.1; b.c0 = i % 2 == 1 ? "#ffb02e" : "#ff5a1a" } }
        }
    }

    /// the rings of light, water or frost opening on the green: colour, and whether it glows (nil: this show has none there)
    public static func waves(_ fx: GoldFX) -> [(color: String, glow: Bool)] {
        switch fx {
        case .splash: [("#dff8ff", false), ("#7fd4ff", false), ("#dff8ff", false)]
        case .ghost: [("#a06bff", true)]
        case .treasure: [("#ffd66e", true)]
        case .ufo: [("#8dffb8", true), ("#8dffb8", true), ("#8dffb8", true)]
        case .volcano: [("#ff8a2a", true)]
        case .dragon: [("#ffd34a", true), ("#ff8a2a", true)]
        case .frost, .kintsugi, .fireworks: []
        }
    }
    private func wave(_ s: GoldShow, _ i: Int, _ r0: Double, _ r1: Double, _ t0: Double, _ len: Double) -> (Double) -> Void {
        let n = s.node("wave\(i)"); n.pose.at.y = 0.008; n.pose.turn = flat; n.alpha = 0
        return { t in let k = (t - t0) / len; n.on = k > 0 && k < 1; n.pose.scale = one(r0 + (r1 - r0) * clamp01(k).squareRoot() + 1e-4); n.alpha = 0.9 * (1 - clamp01(k)) }
    }

    private func make(_ s: GoldShow) {
        switch s.fx {
        case .splash: splash(s)
        case .frost: frost(s)
        case .kintsugi: kintsugi(s)
        case .ghost: ghost(s)
        case .treasure: treasure(s)
        case .fireworks: fireworks(s)
        case .ufo: ufo(s)
        case .volcano: volcano(s)
        case .dragon: dragon(s)
        }
    }

    private func splash(_ s: GoldShow) {
        let at = s.at, w = [wave(s, 0, 0.09, 0.26, 0, 0.55), wave(s, 1, 0.09, 0.34, 0.12, 0.7), wave(s, 2, 0.08, 0.22, 0.34, 0.6)]
        let pool = s.node("pool"), crown = s.node("crown"); pool.pose.turn = flat; pool.alpha = 0.8; crown.alpha = 0.9
        var done = 0
        s.step = { [unowned self] t, _ in
            w.forEach { $0(t) }
            let u = t / 0.62, r = 0.075 + 0.075 * ease(u * 1.3)
            crown.on = u < 1; crown.pose.scale = GoldV3(r, max(0.001, 0.17 * sin(min(1, u) * .pi)), r); crown.alpha = 0.92 * (1 - ease(u * 1.1 - 0.1))
            pool.pose.at.y = -0.09 + 0.075 * sin(min(1, t / 0.9) * .pi); pool.on = t < 0.9
            let burst = t >= 0 && done < 1 ? 1 : t > 0.2 && done < 2 ? 2 : 0
            if burst == 0 { return }
            done = burst
            if burst == 1 { ring(44) { a, _ in let v = 0.14 + rnd() * 0.24
                plain(.drop) { b in b.x = at.x + cos(a) * 0.075; b.y = at.y; b.z = at.z + sin(a) * 0.075; b.vx = cos(a) * v; b.vz = sin(a) * v; b.vy = 0.8 + rnd() * 0.6; b.g = 3.6; b.life = 0.7 + rnd() * 0.2; b.s0 = 0.022 + rnd() * 0.024; b.c0 = pick(["#ffffff", "#a6e6ff", "#5cc4ff"]) } } }
            else { for i in 0..<22 { let a = rnd() * TAU
                plain(.drop) { b in b.x = at.x; b.y = at.y; b.z = at.z; b.vx = cos(a) * 0.07; b.vz = sin(a) * 0.07; b.vy = 0.7 + Double(i) * 0.038; b.g = 3.6; b.life = 0.85; b.s0 = 0.05 - Double(i) * 0.0012; b.c0 = i % 2 == 1 ? "#ffffff" : "#7fd4ff" } } }
        }
    }

    private func frost(_ s: GoldShow) {
        let at = s.at
        var spikes: [(GoldNode, Double)] = []
        ring(17) { a, i in let n = s.node("spike\(i)"); n.pose.at = GoldV3(cos(a) * 0.122, -0.004, sin(a) * 0.122); n.pose.turn = GoldTurn(sin(a) * 0.62, 0, -cos(a) * 0.62); spikes.append((n, 0.03 + Double(i * 7 % 17) * 0.012)) }
        let rime = s.node("rime"); rime.pose.turn = flat; rime.pose.at.y = 0.006; rime.alpha = 1
        var done = false
        s.step = { [unowned self] t, _ in
            let out = 1 - ease((t - 1.35) / 0.33)
            for (n, t0) in spikes { n.pose.scale = one(max(0.001, spring((t - t0) / 0.28) * out)) }
            rime.pose.scale = one(0.4 + 0.6 * ease(t / 0.3)); rime.alpha = ease(t / 0.15) * out
            if done { return }
            done = true
            for _ in 0..<34 { let a = rnd() * TAU, v = 0.1 + rnd() * 0.3
                plain(.flake) { b in b.x = at.x + cos(a) * 0.05; b.y = at.y + 0.02; b.z = at.z + sin(a) * 0.05; b.vx = cos(a) * v; b.vz = sin(a) * v; b.vy = 0.35 + rnd() * 0.5; b.g = 0.75; b.drag = 0.9; b.rot = a; b.spin = (rnd() - 0.5) * 5; b.life = 1 + rnd() * 0.6; b.s0 = 0.024 + rnd() * 0.034; b.c0 = pick(["#ffffff", "#cdf0ff", "#8fd8ff"]) } }
            for _ in 0..<12 { let a = rnd() * TAU
                glow(.spark) { b in b.x = at.x + cos(a) * 0.13; b.y = at.y + 0.04 + rnd() * 0.1; b.z = at.z + sin(a) * 0.13; b.rot = a; b.life = 0.5 + rnd() * 0.8; b.s0 = 0.08; b.s1 = 0.02; b.c0 = "#dff6ff" } }
        }
    }

    /// the gold seams of the kintsugi show: one mesh, its pieces in the order they open
    public struct Seams: Sendable {
        public let points: [GoldV3], quads: [[Int]], opens: [Double]
        let tips: [[(Double, Double)]]
    }
    public static let seams: Seams = {
        var R = GoldDice(17), pos: [GoldV3] = [], quads: [(at: Double, idx: [Int])] = [], tips: [[(Double, Double)]] = []
        func seam(_ pts: [(Double, Double)], _ w0: Double, _ w1: Double, _ t0: Double, _ len: Double) {
            let v = pos.count, last = Double(pts.count - 1)
            for (i, p) in pts.enumerated() {
                let a = pts[max(0, i - 1)], b = pts[min(pts.count - 1, i + 1)], dx = b.0 - a.0, dz = b.1 - a.1, d0 = (dx * dx + dz * dz).squareRoot(), d = d0 == 0 ? 1 : d0
                let w = (w0 + (w1 - w0) * Double(i) / last) * (0.8 + R.next() * 0.4), nx = dz / d * w, nz = -dx / d * w
                pos += [GoldV3(p.0 + nx, 0.01, p.1 + nz), GoldV3(p.0 - nx, 0.01, p.1 - nz)]
                if i > 0 {
                    let j = v + i * 2, k = Double(i - 1) / last
                    var u = 0.0; while u < 1 && ease(u) <= k { u += 0.01 }
                    quads.append((t0 + u * len, [j - 2, j - 1, j, j - 1, j + 1, j]))
                }
            }
        }
        for i in 0..<11 {
            var a = Double(i) / 11 * TAU + (R.next() - 0.5) * 0.3, d = Sim.CUP_R
            let far = 0.24 + R.next() * 0.16
            var pts = [(cos(a) * d, sin(a) * d)]
            while d < far { d += 0.022 + R.next() * 0.014; a += (R.next() - 0.5) * 0.3; pts.append((cos(a) * d, sin(a) * d)) }
            seam(pts, 0.0062, 0.0014, 0, 0.55); tips.append(pts)
            let k = 2 + Int(R.next() * 3), s = pts[min(k, pts.count - 1)]
            var q = [s], b = a + (R.next() < 0.5 ? 0.9 : -0.9), x = s.0, z = s.1
            for _ in 0..<4 { x += cos(b) * 0.024; z += sin(b) * 0.024; b += (R.next() - 0.5) * 0.8; q.append((x, z)) }
            seam(q, 0.0036, 0.001, 0.22, 0.4)
        }
        let order = quads.enumerated().sorted { ($0.element.at, $0.offset) < ($1.element.at, $1.offset) }.map(\.element)
        return Seams(points: pos, quads: order.map(\.idx), opens: order.map(\.at), tips: tips)
    }()
    private func kintsugi(_ s: GoldShow) {
        let at = s.at, S = GoldRig.seams
        let net = s.node("net"), rim = s.node("rim"), halo = s.node("halo")
        rim.pose.turn = flat; rim.pose.at.y = 0.008; halo.pose.turn = flat; halo.pose.at.y = 0.007
        net.alpha = 1; rim.alpha = 1; halo.alpha = 0; net.part = 0
        var next = 0.02
        s.step = { [unowned self] t, _ in
            let out = 1 - ease((t - 1.5) / 0.55)
            net.part = S.opens.reduce(0) { $0 + ($1 <= t ? 6 : 0) }
            let c = GoldV3(1, 0.42 + 0.5 * exp(-t * 3.5), 0.05 + 0.75 * exp(-t * 3.5))
            net.alpha = out; rim.alpha = out; net.color = c; rim.color = c
            halo.alpha = 0.26 * ease(t / 0.3) * (1 - 0.6 * ease((t - 0.5) / 0.8)) * out
            while t > next && next < 1.3 {
                next += 0.022
                let p = S.tips[Int(rnd() * Double(S.tips.count))], far = ease(next / 0.55) * Double(p.count - 1), e = p[min(p.count - 1, Int(far * (next < 0.55 ? 1 : rnd())))]
                let cell = rnd() < 0.3 ? GoldCell.spark : .glow
                glow(cell) { b in b.x = at.x + e.0; b.y = at.y + 0.01; b.z = at.z + e.1; b.vy = 0.1 + rnd() * 0.14; b.vx = (rnd() - 0.5) * 0.05; b.vz = (rnd() - 0.5) * 0.05; b.life = 0.7 + rnd() * 0.5; b.s0 = 0.026; b.s1 = 0.004; b.c0 = "#fff1c0"; b.c1 = "#ff9d1e" }
            }
        }
    }

    private func ghost(_ s: GoldShow) {
        let at = s.at, body = s.node("body"), w = wave(s, 0, 0.09, 0.27, 0, 0.8)
        var next = 0.0
        s.step = { [unowned self] t, _ in
            w(t)
            let up = ease(t / 0.55), off = ease((t - 1.45) / 0.45)
            body.pose.at = GoldV3(sin(t * 5) * 0.012, -0.21 + 0.235 * up + off * 0.2, 0)
            body.pose.turn = GoldTurn(-0.35 * up, atan2(eye.x - at.x, eye.z - at.z) + sin(t * 4) * 0.2, sin(t * 5) * 0.1)
            let k = (0.75 + 0.25 * up) * (1 - off * 0.35), sq = sin(t * 9) * 0.05
            body.pose.scale = GoldV3(k * (1 + sq), k * (1 - sq), k); body.on = off < 0.98; body.fade = 1 - off
            while t > next && next < 1.1 {
                next += 0.035; let a = rnd() * TAU
                plain(.smoke) { b in b.x = at.x + cos(a) * 0.08; b.y = at.y; b.z = at.z + sin(a) * 0.08; b.vx = cos(a) * 0.12; b.vz = sin(a) * 0.12; b.vy = 0.06 + rnd() * 0.08; b.spin = 1; b.life = 0.9; b.s0 = 0.05; b.s1 = 0.13; b.a = 0.5; b.c0 = "#c7a6ff"; b.c1 = "#5b3fa8" }
                if rnd() < 0.5 { glow(.glow) { b in b.x = at.x + cos(a) * 0.12; b.y = at.y + 0.02; b.z = at.z + sin(a) * 0.12; b.vy = 0.2; b.life = 0.9; b.s0 = 0.022; b.s1 = 0.008; b.c0 = "#9dffb0" } }
            }
        }
    }

    private func treasure(_ s: GoldShow) {
        struct Toss { let a: Double, s: Double, v: Double, t0: Double, spin: Double
            /// thrown up out of the cup, down on the green round it, flat and still
            func at(_ t: Double) -> (p: GoldV3, down: Bool, r: Double) {
                let u = max(0, t - t0), land = (v + (v * v + 0.4).squareRoot()) / 4.6, k = min(u, land), d = 0.02 + s * k
                return (GoldV3(cos(a) * d, u >= land ? 0.005 : -0.08 + v * k - 2.3 * k * k, sin(a) * d), u >= land && d > Sim.CUP_R, k * spin)
            } }
        let at = s.at, coins = s.node("coins")
        let cs = (0..<46).map { i in let v = 0.12 + rnd() * 0.22; return Toss(a: Double(i) * 2.399, s: v, v: 0.95 + rnd() * 0.45, t0: Double(i % 16) * 0.018 + rnd() * 0.04, spin: 8 + rnd() * 12) }
        let gems = (0..<4).map { i in (s.node("gem\(i)"), Toss(a: Double(i) * 1.6 + 0.4, s: 0.27, v: 1.25, t0: 0.05 + Double(i) * 0.05, spin: 6)) }
        let beam = s.node("beam"), w = wave(s, 0, 0.09, 0.3, 0, 0.7); beam.alpha = 0.3
        var n = 0
        s.step = { [unowned self] t, _ in
            w(t); let out = 1 - ease((t - 1.5) / 0.35)
            coins.swarm = cs.map { c in let f = c.at(t); return GoldPose(at: f.p, turn: GoldTurn(f.down ? 0 : f.r, c.a, f.down ? 0 : f.r * 0.6), scale: one(max(0.001, t < c.t0 || f.p.y <= 0.0051 && !f.down ? 0.001 : out))) }
            for (q, c) in gems { let f = c.at(t); q.pose = GoldPose(at: GoldV3(f.p.x, max(0.018, f.p.y), f.p.z), turn: GoldTurn(f.r, f.r * 0.7, 0), scale: one(max(0.001, out))) }
            beam.alpha = 0.28 * ease(t / 0.1) * (1 - ease((t - 0.7) / 0.7)); beam.pose.turn = GoldTurn(0, t, 0)
            while Double(n) < min(46, t * 46) { n += 1; let a = rnd() * TAU, d = rnd() * 0.24
                glow(.spark) { b in b.x = at.x + cos(a) * d; b.y = at.y + 0.02 + rnd() * 0.22; b.z = at.z + sin(a) * d; b.rot = a * 0.2; b.spin = 2; b.life = 0.45; b.s0 = 0.075; b.s1 = 0.01; b.c0 = "#fff3b0"; b.c1 = "#ffb52e" } }
        }
    }

    /// one shell of a firework: n sparks thrown to every side of a ball, half of them plain so the colour holds by day
    private func shell(_ p: GoldV3, _ n: Int, _ sp: Double, _ c0: String, _ c1: String, _ life: Double, cell: GoldCell = .glow, size: Double = 0.03, g: Double = 0.25) {
        for i in 0..<n { let u = 1 - 2 * (Double(i) + 0.5) / Double(n), q = (1 - u * u).squareRoot(), a = Double(i) * 2.39996
            add(i % 2 == 1 ? plain : glow, cell) { b in b.x = p.x; b.y = p.y; b.z = p.z; b.vx = cos(a) * q * sp; b.vy = u * sp; b.vz = sin(a) * q * sp; b.g = g; b.drag = 2; b.life = life * (0.8 + rnd() * 0.3); b.s0 = size; b.s1 = 0.012; b.c0 = c0; b.c1 = c1 } }
        glow(.glow) { b in b.x = p.x; b.y = p.y; b.z = p.z; b.life = 0.2; b.s0 = 0.24; b.s1 = 0.08; b.a = 0.55; b.c0 = "#ffffff"; b.c1 = c0 }
    }
    private func fireworks(_ s: GoldShow) {
        let at = s.at, cols = [("#ff4d6d", "#ff9ab0"), ("#4fd4ff", "#2a6bff"), ("#ffe14a", "#ff8a1e"), ("#7dff8a", "#12c45a"), ("#d07bff", "#6a2fff"), ("#ffd34a", "#ff7a00")]
        var done = [Bool](repeating: false, count: 6), trail = 0.0
        s.step = { [unowned self] t, _ in
            let puffs = t - trail > 0.014; if puffs { trail = t }
            for (i, c) in cols.enumerated() {
                let a = Double(i) * 2.4 + 0.6, d = i == 5 ? 0 : 0.2 + Double(i % 3) * 0.05, h = i == 5 ? 0.5 : 0.36 + Double(i * 5 % 4) * 0.05
                let u = (t - Double(i) * 0.3) / 0.42, x = at.x + cos(a) * d, z = at.z + sin(a) * d
                if u < 0 || done[i] { continue }
                if u < 1 {
                    let e = 1 - (1 - u) * (1 - u)
                    if puffs { for _ in 0..<2 { glow(.glow) { b in b.x = at.x + (x - at.x) * e; b.y = at.y + h * e; b.z = at.z + (z - at.z) * e; b.vx = (rnd() - 0.5) * 0.06; b.vy = -0.15; b.vz = (rnd() - 0.5) * 0.06; b.life = 0.35; b.s0 = 0.028; b.s1 = 0.006; b.c0 = "#ffe9a0"; b.c1 = "#ff7a1a" } } }
                    continue
                }
                done[i] = true
                let p = GoldV3(x, at.y + h, z)
                if d == 0 { shell(p, 90, 0.85, "#ffe27a", "#ff9d1e", 1.2, cell: .spark, size: 0.045, g: 0.55); shell(p, 34, 0.42, "#ffffff", "#ffd34a", 0.9) }
                else { shell(p, 46, 0.62, c.0, c.1, 0.95); shell(p, 16, 0.3, "#ffffff", c.0, 0.6, cell: .star, size: 0.036) }
            }
        }
    }

    private func ufo(_ s: GoldShow) {
        let at = s.at, ship = s.node("ship"), ray = s.node("ray"), prize = s.node("prize"), w = (0..<3).map { wave(s, $0, 0.09, 0.22, 0.65 + Double($0) * 0.5, 0.6) }
        var lamps: [GoldNode] = []
        ring(12) { a, i in let l = s.node("lamp\(i)", "ship"); l.pose.at = GoldV3(cos(a) * 0.135, 0.017, sin(a) * 0.135); l.glow = 1; lamps.append(l) }
        let pilot = s.node("pilot", "ship"); ray.alpha = 0.5; ray.scroll = 0
        var next = 0.6
        s.step = { [unowned self] t, dt in
            w.forEach { $0(t) }
            let come = ease(t / 0.6), go = pow(clamp01((t - 2.35) / 0.6), 2), y = 1.2 - 0.79 * come + go * 1.3
            ship.pose.at = GoldV3((1 - come) * 0.9 + sin(t * 2.6) * 0.012 * come - go * 0.9, y + sin(t * 5) * 0.007, 0); ship.pose.turn = GoldTurn(0.12, 0, (1 - come) * 0.5 + sin(t * 3.1) * 0.05 + go * 0.6)
            pilot.pose.turn = GoldTurn(0, atan2(eye.x - at.x, eye.z - at.z) + sin(t * 6) * 0.25, 0)
            for (i, l) in lamps.enumerated() { l.glow = (Int((t * 9).rounded(.down)) + i) % 3 != 0 ? 0.35 : 2.4 }
            let on = ease((t - 0.6) / 0.15) * (1 - ease((t - 2.15) / 0.15))
            ray.on = on > 0; ray.pose.at = GoldV3(ship.pose.at.x, y - 0.02, 0); ray.pose.scale = GoldV3(1, y, 1); ray.alpha = 0.5 * on; ray.scroll! += dt * 1.4
            let lift = ease((t - 0.8) / 1.25)
            prize.on = t > 0.65 && t < 2.08; prize.pose = GoldPose(at: GoldV3(0, -0.12 + (y + 0.06) * lift, 0), turn: GoldTurn(t * 5, t * 3, 0), scale: one(1.25 - 0.7 * lift))
            while t > next && next < 2.15 {
                next += 0.03; let a = rnd() * TAU, d = 0.03 + rnd() * 0.09, cell = rnd() < 0.4 ? GoldCell.star : .glow
                glow(cell) { b in b.x = at.x + cos(a) * d; b.y = at.y + 0.01; b.z = at.z + sin(a) * d; b.vy = 0.45; b.vx = -cos(a) * d * 0.5; b.vz = -sin(a) * d * 0.5; b.spin = 3; b.life = 0.8; b.s0 = 0.03; b.s1 = 0.012; b.c0 = "#eafff0"; b.c1 = "#4dff8f" }
            }
            if t > 2.4 && t < 2.8 { glow(.spark) { b in b.x = at.x + ship.pose.at.x; b.y = at.y + y; b.z = at.z; b.life = 0.4; b.s0 = 0.14; b.s1 = 0.02; b.c0 = "#ffffff"; b.c1 = "#59f3ff" } }
        }
    }

    private func volcano(_ s: GoldShow) {
        let at = s.at, mount = s.node("mount"), runs = (0..<6).map { s.node("run\($0)", "mount") }, pool = s.node("pool", "mount"), w = wave(s, 0, 0.2, 0.55, 0.62, 0.7)
        pool.pose.turn = flat; pool.pose.at.y = 0.205
        var next = 0.6, puff = 0.1
        s.step = { [unowned self] t, _ in
            w(t)
            let up = spring(t / 0.6), off = ease((t - 2.8) / 0.45), rumble = t < 0.65 || (t > 0.6 && t < 2.5) ? 0.003 : 0
            mount.pose.at = GoldV3(sin(t * 91) * rumble, -0.27 + 0.27 * up - 0.29 * off, cos(t * 83) * rumble); mount.on = t > 0 && off < 1
            let hot = 1.2 + 0.5 * sin(t * 11); pool.glow = hot
            for (i, r) in runs.enumerated() { r.glow = hot; r.part = Int(24 * ease((t - 0.65 - Double(i) * 0.06) / 0.7)) * 8 * 6 }
            while t > puff && puff < 0.6 { puff += 0.02; let a = rnd() * TAU
                plain(.smoke) { b in b.x = at.x + cos(a) * 0.3; b.y = at.y + 0.01; b.z = at.z + sin(a) * 0.3; b.vx = cos(a) * 0.25; b.vz = sin(a) * 0.25; b.vy = 0.1; b.drag = 2; b.life = 0.8; b.s0 = 0.06; b.s1 = 0.16; b.a = 0.55; b.c0 = "#a58b78" } }
            while t > next && next < 2.6 {
                next += 0.0125; let a = rnd() * TAU, v = 0.05 + rnd() * 0.3, big = rnd()
                add(big < 0.55 ? glow : plain, big < 0.3 ? .glow : .flame) { b in b.x = at.x; b.y = at.y + 0.22; b.z = at.z; b.vx = cos(a) * v; b.vz = sin(a) * v; b.vy = 0.85 + rnd() * 0.65; b.g = 2.3; b.rot = rnd() - 0.5; b.life = 0.75 + rnd() * 0.35; b.s0 = 0.05 + rnd() * 0.05; b.s1 = 0.025; b.c0 = big < 0.5 ? "#ffe27a" : "#ff9a2a"; b.c1 = "#e8280a" }
                if rnd() < 0.16 { plain(.smoke) { b in b.x = at.x + (rnd() - 0.5) * 0.08; b.y = at.y + 0.36; b.z = at.z + (rnd() - 0.5) * 0.08; b.vx = 0.05; b.vy = 0.3; b.spin = 0.8; b.life = 1.3; b.s0 = 0.09; b.s1 = 0.28; b.a = 0.45; b.c0 = "#6b4a40"; b.c1 = "#2e2a2c" } }
            }
        }
    }

    private func dragon(_ s: GoldShow) {
        let at = s.at, N = 58, body = s.node("body"), fins = s.node("fins"), belly = s.node("belly"), head = s.node("head"), jaw = s.node("jaw", "head")
        let w = [wave(s, 0, 0.09, 0.4, 0, 0.9), wave(s, 1, 0.09, 0.3, 0.15, 0.8)]
        jaw.pose.at = GoldV3(0, -0.016, 0.014)
        // out of the cup in a widening coil, once round overhead, then away up into the sky
        func path(_ u: Double) -> GoldV3 {
            let a = u * 3.5 + 0.4, d = 0.02 + 0.25 * ease(u / 1.3), y = u < 0 ? u * 0.5 - 0.1 : -0.1 + 0.5 * ease(u / 1.7) + 0.03 * sin(u * 5) * ease(u), up = max(0, u - 2.75)
            return GoldV3(cos(a) * d, y + up * up * 1.9, sin(a) * d)
        }
        var next = 0.0, fire = 1.45
        s.step = { [unowned self] t, _ in
            w.forEach { $0(t) }
            body.swarm.removeAll(keepingCapacity: true); fins.swarm.removeAll(keepingCapacity: true); belly.swarm.removeAll(keepingCapacity: true)
            for i in 0..<N {
                let u = t * 1.08 - 0.03 - Double(i) * 0.021, k = Double(i) / Double(N - 1), r = (0.031 - 0.004 * cos(k * 9)) * (1 - k * k * 0.82) * (i < 3 ? 0.85 : 1), z = u > -0.02 ? 1 : 0.0001
                let p = path(u), q = GoldTurn(looking: path(u + 0.02) - p)
                body.swarm.append(GoldPose(at: p, turn: q, scale: GoldV3(r * z, r * z, 0.02 * z)))
                fins.swarm.append(GoldPose(at: p, turn: q, scale: GoldV3(r * 0.55 * z, r * (i % 2 == 1 ? 0.95 : 0.7) * z, r * 0.6 * z)))
                belly.swarm.append(GoldPose(at: p + q.act(GoldV3(0, -r * 0.32, 0)), turn: q, scale: GoldV3(r * 0.78 * z, r * 0.78 * z, 0.0165 * z)))
            }
            let h = t * 1.08, p = path(h), ahead = path(h + 0.05) - p
            head.pose = GoldPose(at: p, turn: GoldTurn(looking: ahead), scale: one(1.2)); head.on = h > 0
            jaw.pose.turn = GoldTurn(t > 1.4 && t < 2.5 ? 0.55 : 0.12 + 0.1 * sin(t * 8), 0, 0)
            while t > next && next < 3.4 { next += 0.012; let i = Int(rnd() * Double(N)), a = path(next * 1.08 - Double(i) * 0.021)
                if a.y > 0 { glow(.spark) { b in b.x = at.x + a.x + (rnd() - 0.5) * 0.07; b.y = at.y + a.y + (rnd() - 0.5) * 0.07; b.z = at.z + a.z + (rnd() - 0.5) * 0.07; b.vy = -0.06; b.spin = 3; b.life = 0.7; b.s0 = 0.05; b.s1 = 0.008; b.c0 = "#fff3b0"; b.c1 = "#ffae1e" } } }
            let f = unit(ahead)
            while t > fire && fire < 2.5 {
                fire += 0.0085; let v = 0.75 + rnd() * 0.45, j = { (self.rnd() - 0.5) * 0.24 }, hot = rnd()
                add(hot < 0.5 ? glow : plain, .flame) { b in b.x = at.x + p.x + f.x * 0.11; b.y = at.y + p.y + f.y * 0.11 - 0.008; b.z = at.z + p.z + f.z * 0.11; b.vx = f.x * v + j(); b.vy = f.y * v + j() * 0.6 + 0.04; b.vz = f.z * v + j(); b.drag = 1.6; b.rot = rnd() * TAU; b.spin = 2; b.life = 0.4 + rnd() * 0.25; b.s0 = 0.035; b.s1 = 0.16; b.a = 0.85; b.c0 = hot < 0.5 ? "#ffe27a" : "#ffb02e"; b.c1 = "#e0200a" }
            }
        }
    }
}

// MARK: the shop's stage

/// the little stage every effect plays on before it is bought: the ball circles, or rolls in and drops, over and over
public final class GoldStage {
    public let kind: String, style: String, calm: Bool, rig = GoldRig()
    /// the ball's centre, and how it has turned since the last step (about an axis on the green)
    public private(set) var ball = GoldV3(0, Sim.BALL_R, 0), rolled: (axis: GoldV3, angle: Double) = (GoldV3(1, 0, 0), 0)
    public private(set) var ballShown = true, shadowShown = true, crown: GoldPose?, t = 0.0
    private var shot = false
    static let drop = 0.6

    public init(kind: String, style: String, calm: Bool) { self.kind = kind; self.style = style; self.calm = calm; rig.eye = GoldStage.camera(kind).at }
    /// the cup is open under a show or a flag, and covered under a rolling ball
    public var cupOpen: Bool { kind != "trail" && kind != "ball" }
    public static func camera(_ kind: String) -> (at: GoldV3, look: GoldV3) {
        switch kind {
        case "trail": (GoldV3(0, 0.52, 0.76), GoldV3(0, 0, 0.03))
        case "ball": (GoldV3(0, 0.135, 0.25), GoldV3(0, 0.036, 0))
        case "sink": (GoldV3(0, 0.44, 0.62), GoldV3(0, 0.045, 0))
        case "ace": (GoldV3(0, 0.68, 1.16), GoldV3(0, 0.25, 0))
        default: (GoldV3(0.1, 0.62, 1.5), GoldV3(0.085, 0.42, 0))
        }
    }
    private func place(_ x: Double, _ y: Double, _ z: Double) {
        let dx = x - ball.x, dz = z - ball.z, d = (dx * dx + dz * dz).squareRoot()
        rolled = d > 1e-5 && d < 0.2 ? (GoldV3(dz / d, 0, -dx / d), d / Sim.BALL_R) : (GoldV3(1, 0, 0), 0)
        ball = GoldV3(x, y + Sim.BALL_R, z)
    }
    public func step(_ dt: Double) {
        t += dt
        switch kind {
        case "trail", "ball":
            let k = kind == "ball" ? 0.24 : 1, w = 2.1, u = calm ? 1.1 : t * w
            let X = { sin($0) * 0.4 * k }, Z = { sin($0 * 2) * 0.22 * k }
            place(X(u), 0, Z(u))
            if kind == "ball" { if style == "royal" { crown = GoldRig.crown(over: GoldV3(X(u), 0, Z(u)), t: calm ? 0 : t) } }
            else if let trail = GoldTrail(rawValue: style) {
                if calm {
                    if !shot { shot = true; var v = u - 1.15; while v <= u { rig.trail(trail, on: true, at: GoldV3(X(v), 0, Z(v)), vx: 0, vz: 0, calm: true); v += 0.02 }; rig.step(1e-3) }
                    return
                }
                rig.trail(trail, on: true, at: GoldV3(X(u), 0, Z(u)), vx: cos(u) * 0.4 * w, vz: cos(u * 2) * 0.44 * w, calm: false)
            }
        case "sink", "ace":
            guard let fx = GoldFX(rawValue: style) else { return }
            if calm { ballShown = false; shadowShown = false; if !shot { shot = true; rig.play(fx, at: .zero, calm: true, delay: 0); rig.step(1e-3) }; return }
            // the frame that starts a new round still places the ball by the old time, as the web does
            let now = t
            if t > GoldStage.drop + fx.dur + 0.7 { t = 0; shot = false }
            let k = now / GoldStage.drop, fall = now - GoldStage.drop
            place(-0.5 * (1 - min(1, k)), k < 1 ? 0 : -min(Sim.CUP_SINK, 5 * fall * fall + 0.3 * fall), 0); shadowShown = k < 0.85
            if now > GoldStage.drop + 0.14 && !shot && t > 0 { shot = true; rig.play(fx, at: .zero, calm: false, delay: 0) }
        default: ballShown = false; shadowShown = false
        }
        if !calm { rig.step(dt) }
    }
    /// the torch flag burns on the stage as it does on the course
    public func flame(at p: GoldV3, dt: Double) { if !calm { rig.flame(at: p, dt: dt) } }
}
