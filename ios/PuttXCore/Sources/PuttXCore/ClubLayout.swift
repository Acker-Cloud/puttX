// Where everything sits (docs/design/glass/geometry.md). The boxes are worked out in points on a grid of 8, from the
// edges of the screen, and handed out in stage pixels: the web's 1200 x 700 design, whose sizes the type and the
// drawings keep. A phone draws a stage px at 64/88 pt, so an 88 px button is 64 pt; an iPad draws it at 1 pt.
//
// Four lines hold every screen: the left edge, the right edge, the top row's centre line, and the bar's foot. Two
// gaps part things: 8 where they belong together, 16 where they do not. What stretches between them takes what is
// left, so a column shared equally may stand off the grid but never its outer edges. Pure sums, so the tests hold
// every screen on every device.
import Foundation
#if canImport(CoreGraphics)
import CoreGraphics
#endif

public struct StageMetrics: Equatable, Sendable {
    /// the stage's size in stage px
    public var size: CGSize
    /// points per stage px
    public var scale: CGFloat
    /// points of screen under the stage (the home indicator's), and at each side of it (the island's)
    public var below: CGFloat, beside: CGFloat

    public init(size: CGSize, scale: CGFloat, below: CGFloat = 0, beside: CGFloat = 0) { self.size = size; self.scale = scale; self.below = below; self.beside = beside }

    public static let design = CGSize(width: 1200, height: 700)
    public static let minScale: CGFloat = 64.0 / 88.0

    /// a phone's scale or an iPad's, and nothing between, so 8 points stay 8 points
    public static func fit(_ s: CGSize, below: CGFloat = 0, beside: CGFloat = 0) -> StageMetrics {
        guard s.width > 0, s.height > 0 else { return StageMetrics(size: design, scale: 1) }
        let k = min(s.width / design.width, s.height / design.height) < 0.9 ? minScale : 1
        return StageMetrics(size: CGSize(width: s.width / k, height: s.height / k), scale: k, below: below, beside: beside)
    }
    /// stage px to points
    @inline(__always) public func s(_ v: CGFloat) -> CGFloat { v * scale }
    public func pt(_ x: CGFloat, _ y: CGFloat) -> CGPoint { CGPoint(x: x * scale, y: y * scale) }
    public var w: CGFloat { size.width }
    public var h: CGFloat { size.height }
}

/// how wide a figure can get, for the boxes that must hold the largest: the font's own advances, in thousandths
public enum FigureWidth {
    private static let wide: [Character: CGFloat] = ["1": 449, "4": 493, ",": 216, ".": 228, "+": 424, "\u{2212}": 424,
        "A": 493, "E": 428, "F": 414, "H": 469, "I": 228, "L": 423, "N": 506, "O": 464, "P": 459, "R": 467, "S": 441, "T": 470, "U": 466, "X": 475, "D": 465, "W": 685, "Y": 477, "B": 463, "C": 456, "G": 459, "K": 490, "J": 448, "M": 541, "Q": 453, "V": 490, "Z": 406, " ": 200]
    public static func of(_ s: String, _ size: CGFloat) -> CGFloat { s.reduce(0) { $0 + (wide[$1] ?? 449) } * size / 1000 }
    /// the largest that can happen
    public static let coins = "9,999,999", stars = "1,620", balls = "540", day = "31", strokes = "10", hole = "18"
}

/// the one bar along a screen's foot: its segments, and the coloured end that is the screen's main action. The end's
/// edge is cut at the slant; its box starts at the middle of the cut, so what is centred in it is centred by eye
public struct ClubBar: Sendable {
    public let frame: CGRect, segs: [CGRect], go: CGRect
    /// how much of their full size its icons and figures have: 1, or less on a narrow phone
    public let k: CGFloat
}

/// where a number made of the world's stuff and its character stand on a course's picture: either side of the flag, on
/// one ground line. Stage px; one unit is the height of a number (docs/design/glass/spec.md, The cast)
public struct ClubStand: Sendable {
    public let flag: CGFloat, ground: CGFloat, unit: CGFloat, off: CGFloat
    public init(flag: CGFloat, ground: CGFloat, unit: CGFloat, off: CGFloat) { self.flag = flag; self.ground = ground; self.unit = unit; self.off = off }
    /// the character's middle
    public var buddy: CGFloat { flag + off }
    /// the middle of a number that stands `wide` units across, nothing of it left of `left`
    public func number(_ wide: CGFloat, clear left: CGFloat = 0) -> CGFloat { max(flag - off, left + unit * wide / 2) }
    /// the widest number, 14
    public static let widest: CGFloat = 1.1
    /// how much of a number's height the character is drawn at
    public static let small: CGFloat = 0.97
}

public struct ClubLayout: Sendable {
    public let W: CGFloat, H: CGFloat
    /// an iPhone: the rows tighten
    public let short: Bool
    /// stage px: the side margin, the top row's top and foot, and the bar's foot
    public let m: CGFloat, top: CGFloat, bar: CGFloat, foot: CGFloat
    /// stage px a point, and the two gaps in stage px
    public let u: CGFloat, near: CGFloat, far: CGFloat
    /// how much of their full size a row's icons and figures have
    public let k: CGFloat
    public static let target: CGFloat = 88

    // all in points from here: the edges, a button, the bar, the top row's foot, the bar's top and foot, the screen
    private let x0: CGFloat, x1: CGFloat, T: CGFloat, B: CGFloat, c1: CGFloat, yb: CGFloat, yf: CGFloat, screen: CGFloat, across: CGFloat
    /// between the rows of a screen: 16, or 8 where a phone is low
    private let v: CGFloat
    /// a phone's drawing sizes, and what an iPad makes of them
    private let q: CGFloat
    private var cw: CGFloat { x1 - x0 }

    public init(_ st: StageMetrics) {
        W = st.w; H = st.h; u = 1 / st.scale
        let w = st.w * st.scale
        short = st.scale < 0.9
        screen = st.h * st.scale + st.below; across = w + 2 * st.beside
        // an iPhone's safe area already stands clear of the island and the corners; one with a home button has no
        // such insets, so there the margin is ours
        x0 = !short ? 24 : w < 700 ? 12 : 0; x1 = w - x0
        T = short ? 64 : 88; B = short ? 80 : 104; q = short ? 1 : 1.375
        c1 = 24 + T; yf = screen - 24; yb = yf - B; v = screen < 420 ? 8 : 16
        k = !short || w >= 800 ? 1 : w >= 740 ? 0.9 : 0.7
        near = 8 * u; far = 16 * u
        m = x0 * u; top = 24 * u; bar = c1 * u; foot = yf * u
    }

    // MARK: sums
    /// a box in points, as stage px
    private func box(_ x: CGFloat, _ y: CGFloat, _ w: CGFloat, _ h: CGFloat) -> CGRect { CGRect(x: x * u, y: y * u, width: w * u, height: h * u) }
    private func down(_ x: CGFloat) -> CGFloat { ((x + 0.001) / 8).rounded(.down) * 8 }
    private func up(_ x: CGFloat) -> CGFloat { ((x - 0.001) / 8).rounded(.up) * 8 }
    /// room for an icon, 8, and its largest figure (`more`, what it is out of, 8 on from there), and `pad` clear in all
    private func hold(_ s: String, _ more: String? = nil, size: CGFloat = 36, k: CGFloat = 1, pad: CGFloat = 24) -> CGFloat {
        max(T, up((28 + FigureWidth.of(s, size)) * q * k + 8 + (more.map { 8 + FigureWidth.of($0, 24) * q * k } ?? 0) + pad))
    }
    /// room for a button's name under its picture, 8 clear either side
    private func named(_ s: String) -> CGFloat { max(T, up(FigureWidth.of(s, 14.55) * q + 16)) }
    /// coins and gold balls, each 8 from its count, 16 between
    private func purse(_ k: CGFloat) -> CGFloat { (56 + FigureWidth.of(FigureWidth.coins, 36) + FigureWidth.of(FigureWidth.balls, 36)) * q * k + 32 }
    /// a top row box, from the left or the right edge
    private func left(_ x: CGFloat, _ w: CGFloat? = nil) -> CGRect { box(x0 + x, 24, w ?? T, T) }
    private func right(_ x: CGFloat, _ w: CGFloat? = nil) -> CGRect { box(x1 - x - (w ?? T), 24, w ?? T, T) }
    /// the bar: segments as wide as asked, what is over shared out by `grow` in steps of 8, the last of those taking the
    /// odd points; the end `go` wide
    private func dock(_ want: [CGFloat], grow: [CGFloat], go: CGFloat, leading: Bool = false) -> ClubBar {
        let end = min(go, cw - want.reduce(0, +)), over = cw - end - want.reduce(0, +), all = grow.reduce(0, +), last = grow.lastIndex { $0 > 0 }
        var ws = zip(want, grow).map { $0 + down(over * $1 / max(all, 1)) }
        if let last { ws[last] += cw - end - ws.reduce(0, +) }
        var x = leading ? x0 + end : x0, segs: [CGRect] = []
        for w in ws { segs.append(box(x, yb, w, B)); x += w }
        return ClubBar(frame: box(x0, yb, cw, B), segs: segs, go: box(leading ? x0 : x1 - end, yb, end, B), k: k)
    }
    /// the next button: the same on every screen of its kind, so it stays under the thumb
    private var next: CGFloat { cw < 700 ? 160 : up(208 * q) }

    // MARK: the cast
    /// the course's picture is 3 by 2 with the flag in its middle, and fills the screen: this is what the lens that took it
    /// makes of one unit, of the ground, and of the turf there is either side
    private var stand: ClubStand {
        let pic = max(across, screen * 1.5), mid = (x0 + x1) / 2, ground = min(screen / 2 + 0.0976 * pic, yb - 8), room = mid - x0 - 16
        let unit = min(0.2155 * pic, ground - c1 - 8, room / ClubStand.widest)
        return ClubStand(flag: mid * u, ground: ground * u, unit: unit * u, off: min(0.2594 * pic, mid - x0 - unit * ClubStand.widest / 2) * u)
    }
    /// a character's own box: a tap makes it hop
    public func touch(_ s: ClubStand) -> CGRect { let w = max(T * u, s.unit * 0.92), h = max(T * u, s.unit); return CGRect(x: s.buddy - w / 2, y: s.ground - h, width: w, height: h) }

    // MARK: home
    /// name: what this screen is, beside the way back
    public struct Home: Sendable { public let back, name, settings: CGRect, stand: ClubStand, bar: ClubBar }
    /// segments: the world and the shop, each a picture and its name over what it has. Play is the widest, and what is over goes to all three
    public var home: Home {
        let world = up(160 * q * k), shop = up(184 * q * k), all = world + shop, play = up(288 * q)
        let b = dock([world, shop], grow: [1, 1], go: min(cw - all, play + down(max(0, cw - all - play) / 3)), leading: true)
        return Home(back: left(0), name: left(T + 16, up(160 * q)), settings: right(0), stand: stand, bar: b)
    }

    // MARK: the main menu
    /// every way to play in one column at the left, standing on the bar's own foot: career across the head of it; quick play and the
    /// hole of the day side by side; multiplayer and the two extras in a lower row. Who is playing is a button in the right corner,
    /// 16 off the plate that has the shop and the options. The hole behind has the rest of the screen
    public struct Menu: Sendable {
        public let logo, career, quick, daily, multi, cosmic, par2, player, shop, options: CGRect, stand: ClubStand
        /// on the player's button: the round picture, and what is between it and the words, and at least at either end
        public var face: CGFloat { 64 }
        public var beside: CGFloat { 16 }
    }
    public var menu: Menu {
        let w = down((min(cw * 0.44, short ? 344 : 472) - 8) / 2), all = 2 * w + 8, third = (all - 16) / 3, room = yf - c1 - v
        let low = short ? max(72, down(room * 0.26)) : 120, high = short ? down(room * 0.315) : 136, big = short ? room - low - high - 16 : 168
        let y = yf - low, who = up((64 + 3 * 16 + FigureWidth.of("SWITCH PLAYER", 20)) / u)
        func row(_ x: CGFloat, _ w: CGFloat, _ y: CGFloat, _ h: CGFloat) -> CGRect { box(x0 + x, y, w, h) }
        return Menu(logo: left(0, up(200 * q)), career: row(0, all, y - 16 - high - big, big), quick: row(0, w, y - 8 - high, high), daily: row(w + 8, w, y - 8 - high, high),
                    multi: row(0, third, y, low), cosmic: row(third + 8, third, y, low), par2: row(2 * (third + 8), third, y, low),
                    player: right(2 * T + 16, who), shop: right(T), options: right(0), stand: stand)
    }

    // MARK: quick play
    /// courses: one, two and three, side by side; random: the dice. The ten worlds are one strip right across, no gap in it, and the
    /// picked course's holes have the rest, down to the bar's own foot: two rows of nine on a phone, three of six where there is the height
    public struct Picker: Sendable { public let back, name, courses, random: CGRect, worlds, cells: [CGRect] }
    public var picker: Picker {
        let y = c1 + v, w = cw / 10, d = up(FigureWidth.of("RANDOM", 14.55) * q + 32), cols = short ? 9 : 6, rows = CGFloat(18 / cols), y2 = y + T + v
        let cell = CGSize(width: (cw - 8 * CGFloat(cols - 1)) / CGFloat(cols), height: (yf - y2 - 8 * (rows - 1)) / rows)
        return Picker(back: left(0), name: left(T + 16, up(112 * q)), courses: right(d + 16, 3 * (short ? 72 : 104)), random: right(0, d),
                      worlds: (0..<10).map { box(x0 + CGFloat($0) * w, y, w, T) },
                      cells: (0..<18).map { box(x0 + CGFloat($0 % cols) * (cell.width + 8), y2 + CGFloat($0 / cols) * (cell.height + 8), cell.width, cell.height) })
    }

    // MARK: multiplayer
    /// count: two, three or four, side by side. The courses run along in a strip, a card each; the bar has the chosen one and the way on
    public struct Multi: Sendable { public let back, name, count, strip: CGRect, card: CGSize, bar: ClubBar }
    public var multi: Multi {
        let y = c1 + v, h = yb - v - y, c = 3 * (short ? 72 : 104) as CGFloat
        return Multi(back: left(0), name: left(T + 16, up(184 * q)), count: right(0, c), strip: box(x0, y, cw, h), card: CGSize(width: down(min(h * 0.86, cw * 0.4)) * u, height: h * u), bar: dock([0], grow: [1], go: next))
    }

    // MARK: who you are
    /// a name on the top row, done at its end, and ten characters under it, two rows of five
    public struct Editor: Sendable { public let back, name, done: CGRect, faces: [CGRect] }
    public var editor: Editor {
        let y = c1 + v, w = (cw - 32) / 5, h = (yf - y - 8) / 2, d = T + 24
        return Editor(back: left(0), name: left(T + 16, cw - T - d - 32), done: right(0, d), faces: (0..<10).map { box(x0 + CGFloat($0 % 5) * (w + 8), y + CGFloat($0 / 5) * (h + 8), w, h) })
    }

    // MARK: options
    public struct Options: Sendable { public let panel, about, close, sound, night, hand: CGRect
        /// a switch's name, over it
        public let titles: [CGRect]
    }
    public var options: Options {
        // three switches, and a name over each
        let c: CGFloat = !short ? 800 : cw < 656 ? 512 : 608, p: CGFloat = !short ? 32 : cw < 656 ? 16 : 24, w = c + 2 * p, x = (x0 + x1 - w) / 2
        let sh: CGFloat = !short ? 96 : v == 16 ? 72 : 64, cap: CGFloat = short ? 24 : 40, h = 2 * p + T + 16 + cap + sh, y = (screen - h) / 2
        let sy = y + p + T + 16 + cap, sw = (c - 32) / 3, cx = x + w - p - T - 24
        func s(_ i: CGFloat) -> CGRect { box(x + p + i * (sw + 16), sy, sw, sh) }
        return Options(panel: box(x, y, w, h), about: box(cx - 16 - T - 16, y + p, T + 16, T), close: box(cx, y + p, T + 24, T), sound: s(0), night: s(1), hand: s(2),
                       titles: (0..<3).map { box(x + p + CGFloat($0) * (sw + 16), sy - cap, sw, cap) })
    }

    // MARK: profiles
    /// a card per player, and under it one plate: the bin, the pencil, and the way on
    public struct Profiles: Sendable { public let back: CGRect, cards, plates: [CGRect], unit: CGFloat
        public func bin(_ i: Int) -> CGRect { let p = plates[i]; return CGRect(x: p.minX, y: p.minY, width: unit, height: p.height) }
        public func edit(_ i: Int) -> CGRect { let p = plates[i]; return CGRect(x: p.minX + unit, y: p.minY, width: unit, height: p.height) }
        public func play(_ i: Int) -> CGRect { let p = plates[i], x = p.minX + 2 * unit; return CGRect(x: x, y: p.minY, width: p.maxX - x, height: p.height) }
    }
    public var profiles: Profiles {
        let w = (cw - 32) / 3, y = c1 + v, h = yf - T - 8 - y
        return Profiles(back: left(0), cards: (0..<3).map { box(x0 + CGFloat($0) * (w + 16), y, w, h) }, plates: (0..<3).map { box(x0 + CGFloat($0) * (w + 16), yf - T, w, T) }, unit: T * u)
    }

    // MARK: the climb
    /// a course's slice of ground: how wide its picture is drawn, and where the middle of its ground stands
    public struct Slab: Equatable, Sendable { public let mid: CGPoint, width: CGFloat }
    /// the ten worlds on one way up. The one in the middle stands on `slab`; the next is `pitch` along and `Climb.height` up
    public struct Worlds: Sendable {
        public let home, stars, shop: CGRect, slab: Slab, pitch: CGFloat
        /// segments: the way up from the side, the world's stars, and how hard it is
        public let bar: ClubBar
        /// how far over the bottom of the bar's first segment a world stands on the way up, drawn small
        public func step(_ world: Int) -> CGRect {
            let r = bar.segs[0].insetBy(dx: 12 * u, dy: 12 * u), w = r.width / 10, h = (0.24 + 0.76 * Climb.height(world) / Climb.height(10)) * r.height
            return CGRect(x: r.minX + CGFloat(world - 1) * w, y: r.maxY - h, width: w, height: h)
        }
        /// the world under a finger on it
        public func world(at x: CGFloat) -> Int { let r = bar.segs[0].insetBy(dx: 12 * u, dy: 0); return min(10, max(1, Int((x - r.minX) / r.width * 10) + 1)) }
        let u: CGFloat
    }
    public var worlds: Worlds {
        let room = yb - c1, w = min(cw * 0.52, room * 1.8)
        let b = dock([CGFloat(10 * 16 + 24), hold("162", "162", k: k, pad: 20), marks], grow: [1, 0, 0], go: next)
        return Worlds(home: left(0), stars: left(T + 16, hold(FigureWidth.stars, FigureWidth.stars)), shop: right(0),
                      slab: Slab(mid: CGPoint(x: (x0 + x1) / 2 * u, y: (c1 + room * 0.69) * u), width: w * u), pitch: w * 0.97 * u, bar: b, u: u)
    }
    /// room for the marks of how hard a thing is
    private var marks: CGFloat { up(68 * q * k + 24) }

    // MARK: a world
    /// its three courses as three steps up, each on a slab over a plate of its own. Mark and stars share a plate, and so do
    /// night and trophy
    public struct World: Sendable { public let back, mark, stars, night, trophy: CGRect, plates: [CGRect], slabs: [Slab]
        /// the way on, at the right end of the current course's plate, and how wide that end is on any
        public let end: CGFloat
        public func go(_ i: Int) -> CGRect { let p = plates[i]; return CGRect(x: p.maxX - end, y: p.minY, width: end, height: p.height) }
        /// a course's whole column: the slab and its plate
        public func column(_ i: Int, top: CGFloat) -> CGRect { let p = plates[i]; return CGRect(x: p.minX, y: top, width: p.width, height: p.maxY - top) }
    }
    /// current: which of the three holds the next hole; it stands wider
    public func world(current: Int?) -> World {
        let side = current == nil ? (cw - 32) / 3 : down((cw - 32) * 0.29), mw = hold("3"), room = yb - c1
        var x = x0, plates: [CGRect] = [], slabs: [Slab] = []
        for i in 0..<3 {
            let w = i == current ? cw - 32 - 2 * side : side, pic = min(w * 1.13, w + 40, room * (i == current ? 1.62 : 1.3))
            plates.append(box(x, yb, w, B))
            slabs.append(Slab(mid: CGPoint(x: (x + w / 2) * u, y: (yb - room * (0.32 + 0.115 * CGFloat(i))) * u), width: pic * u))
            x += w + 16
        }
        return World(back: left(0), mark: left(T + 16, mw), stars: left(T + 16 + mw, hold("162", "162")), night: right(named("TROPHIES")), trophy: right(0, named("TROPHIES")), plates: plates, slabs: slabs, end: up(104 * q) * u)
    }

    // MARK: the map
    public struct Map: Sendable {
        /// mark, stars and lost share a plate. The mark is the world and the course, half each, or
        /// an extra's name
        public let back, mark, stars, lost, practice: CGRect
        /// a hole's cell, 0 up; the whole of it is the target
        public let cells: [CGRect]
        /// segments: the strokes so far, the holes done
        public let bar: ClubBar
    }
    /// Two rows of nine on a phone, three of six where there is the height
    public func map(holes n: Int) -> Map {
        let cols = n > 9 && !short ? 6 : 9, rows = CGFloat((n + cols - 1) / cols), mw = 2 * T, cnt = hold("54", "54")
        let b = dock([up((FigureWidth.of("TOT", 20) + FigureWidth.of("180", 36) + FigureWidth.of("+99", 26 * 1.6)) * q * k + 32), 0], grow: [0, 1], go: next)
        // nine holes keep two rows' height, standing in the middle
        let y = c1 + v, deep = max(2, rows), h = (yb - v - y - 8 * (deep - 1)) / deep, w = (cw - 8 * CGFloat(cols - 1)) / CGFloat(cols), off = rows == 1 ? (h + 8) / 2 : 0
        return Map(back: left(0), mark: left(T + 16, mw), stars: left(T + 16 + mw, cnt), lost: left(T + 16 + mw + cnt, cnt), practice: right(0, named("PRACTICE")),
                   cells: (0..<n).map { box(x0 + CGFloat($0 % cols) * (w + 8), y + off + CGFloat($0 / cols) * (h + 8), w, h) }, bar: b)
    }

    // MARK: shop
    /// gap: between cards both ways. The page's ticks take the grid's last 16
    public struct Shop: Sendable {
        public let back, tabs, wallet, view, stats, action, grid, ticks: CGRect, gap: CGFloat
        /// how much of their full size the wallet's figures have
        public let k: CGFloat
        /// a page is two rows of four, as on the web, always of this one size, however many items a tab holds. The three
        /// packs stand in one row
        public static let cols = 4, rows = 2, page = cols * rows, packs = 3
        /// how tall a card is: a page's rows over its ticks, or one tall pack
        public func card(rows n: Int) -> CGFloat { n == 1 ? grid.height : (ticks.minY - gap - grid.minY - gap * CGFloat(n - 1)) / CGFloat(n) }
    }
    public func shop(tabs n: Int) -> Shop {
        // the tabs and the wallet together are as wide as the grid under them; the narrowest phone cannot
        let tw = CGFloat(n) * T, ww: CGFloat = !short ? up(purse(1) + 12) : cw >= 800 ? 240 : cw >= 700 ? 224 : 208, pw = min(456, max(200, cw - 32 - tw - ww)), gx = x0 + pw + 16
        let y = c1 + v, sh: CGFloat = short ? 64 : 112, ay = yf - T, sy = ay - v - near - sh, tx = min(gx, x1 - ww - 16 - tw)
        return Shop(back: left(0), tabs: box(tx, 24, tw, T), wallet: box(x1 - ww, 24, ww, T), view: box(x0, y, pw, ay - v - y), stats: box(x0 + 16, sy, pw - 32, sh), action: box(x0, ay, pw, T),
                    grid: box(gx, y, x1 - gx, yf - y), ticks: box(gx, yf - 8, x1 - gx, 8), gap: near, k: min(1, (ww - 44) / (purse(1) - 32)))
    }

    /// the gold market, under the shop's top row: all, then what each of the four kinds wears, in one strip from edge to edge.
    /// Under it the picked kind: the item at play, as wide as the tiles over it (over: shorter, over the button that buys it),
    /// and beside it every choice there is
    public struct Gold: Sendable { public let all: CGRect, slots: [CGRect], view, over, buy, shelf: CGRect, gap: CGFloat }
    public var gold: Gold {
        let y = c1 + v, h = yf - y, sh = min(max(down(h * 0.36), 88), short ? 120 : 176), w = (cw - 4 * 8) / 5, low = y + sh + 8, vw = 2 * w + 8
        let row = (0..<5).map { box(x0 + CGFloat($0) * (w + 8), y, w, sh) }
        return Gold(all: row[0], slots: Array(row[1...]), view: box(x0, low, vw, yf - low), over: box(x0, low, vw, yf - T - 8 - low), buy: box(x0, yf - T, vw, T), shelf: box(x0 + vw + 8, low, cw - vw - 8, yf - low), gap: near)
    }
    /// how wide each of `n` choices is, in stage px: they fill the shelf where they can, none wider than it is tall. More
    /// than four run on past the edge, the fifth half in sight, so it shows that there are more
    public static func choice(_ n: Int, in shelf: CGSize, gap: CGFloat) -> CGFloat {
        n > 4 ? (shelf.width - 4 * gap) / 4.5 : min((shelf.width - CGFloat(n - 1) * gap) / CGFloat(max(1, n)), shelf.height)
    }

    // MARK: the HUD
    /// hole, par and shot are three cells of one plate; far, how far it is to the cup, has the right corner to itself or
    /// ends the plate that stands there. The course straight ahead of the ball stays clear to the top of the screen
    public struct Hud: Sendable {
        public let home, hole, par, shot, far, tools, aim, pad, panel: CGRect
        /// how large the distance and the rise under it are written, stage px
        public static let feet: CGFloat = 40, inches: CGFloat = 33
    }
    /// tools: how many buttons stand over the aim pair (three in practice, for the guide)
    public func hud(lefty: Bool, tools n: Int) -> Hud {
        let aim = yf - T
        // the pad is the stroke's own size: a finger wide and 360 stage px of travel. Where that would come within a gap of
        // the top row it runs up to 8 under it instead
        let pw = corner, full: CGFloat = short ? 264 : 360, ph = yf - full < c1 + 16 ? yf - c1 - 8 : full
        func side(_ w: CGFloat, left: Bool) -> CGFloat { left ? x0 : x1 - w }
        // the tools stand 16 over the aim pair, in a column; in a row where the column would reach the top row
        let col = T * CGFloat(n), row = aim - 16 - col < c1 + 16, tw = row ? col : T, th = row ? T : col
        // the last shot, centred; on a phone that is where the ball lies, so it goes between ball and pad
        let mid = (x0 + x1) / 2, ball = W / u * (lefty ? 0.55 : 0.45), w: CGFloat = short ? 224 : 400
        let px = !short ? mid - w / 2 : lefty ? (x0 + pw + ball - 26 - w) / 2 : (ball + 26 + x1 - pw - w) / 2
        // on the narrowest phone the plate stands closer to home, off the line of the putt
        let on = T + (cw < 700 ? 8 : 16)
        return Hud(home: left(0), hole: left(on), par: left(on + T), shot: left(on + 2 * T), far: right(0, pw),
                   tools: box(side(tw, left: !lefty), aim - 16 - th, tw, th), aim: box(side(2 * T, left: !lefty), aim, 2 * T, T),
                   pad: box(side(pw, left: lefty), yf - ph, pw, ph), panel: box(px, yf - T, w, T))
    }
    /// how wide the swing pad is, and the distance over it
    private var corner: CGFloat { short ? 88 : 120 }
    /// beside the distance while a hole is played: whose turn it is and the order, `n` players
    public func party(_ n: Int) -> (now: CGRect, order: CGRect) {
        let o = up(((20 + inOrder) * CGFloat(n) - inOrder) * q + (cw < 700 ? 12 : 16)); return (right(corner + o), right(corner, o))
    }
    /// between the balls in the order, points: closer on the narrowest phone, to leave the line of the putt clear
    public var inOrder: CGFloat { cw < 700 ? 4 : 8 }
    /// or practice, or the hole of the day with its days in a row
    public func mode(streak: Bool) -> CGRect { right(corner, streak ? hold("999") : named("PRACTICE")) }
    /// the putt back, a button of its own beside them
    public func mulligan(practice: Bool) -> CGRect { right(corner + (practice ? named("PRACTICE") : 0) + 8) }
    /// the row of glass while the hole introduces itself
    public var intro: CGRect { let w = min(up(560 * q), cw), h: CGFloat = short ? 96 : 136; return box((x0 + x1 - w) / 2, yf - h, w, h) }

    /// the same row when there is no flight (Reduce Motion): the controls are live at once, so on a phone it
    /// stands between the aim buttons and the pad
    public func introBeside(lefty: Bool, tools: Int = 2) -> CGRect {
        let h = hud(lefty: lefty, tools: tools), l = (lefty ? h.pad.maxX : max(h.aim.maxX, h.tools.maxX)) + near, r = (lefty ? min(h.aim.minX, h.tools.minX) : h.pad.minX) - near, w = min(intro.width, r - l)
        return CGRect(x: min(max(intro.midX - w / 2, l), r - w), y: intro.minY, width: w, height: intro.height)
    }

    // MARK: a finished hole, and a party's
    public struct Done: Sendable {
        /// where the hole is written on the top row, how the strokes stand against par, and a star each
        public let hole, chip: CGRect, stars: [CGRect]
        /// the strokes left of the flag, the character right of it; under par two smaller ones join it, `flank` either side
        /// of `lead`
        public let stand: ClubStand, lead: CGFloat, flank: CGFloat
        public let bar: ClubBar
        /// the strokes stand clear of the chip
        public func strokes(_ wide: CGFloat) -> CGFloat { stand.number(wide, clear: chip.maxX + (chip.minY - hole.maxY) / 2) }
    }
    /// segments: the three challenges, what the hole paid, the map, again. They stand still whatever it paid; a hole
    /// that paid nothing gives that room to the challenges. A party has everyone's totals, and the map. `trio`: under par
    public func done(paid: Bool = true, party: Bool = false, trio: Bool = false) -> Done {
        let icon = cw < 700 ? T : cw < 800 ? T + 8 : up(96 * q), go = cw < 700 ? 160 : up((cw < 800 ? 192 : 232) * q)
        let won = up((56 + FigureWidth.of("+999", 36) + FigureWidth.of("+1", 36)) * q * k + 32 + 12)
        var b = party ? dock([0, icon], grow: [1, 0], go: go) : dock([up(3 * 28 * q * k + 32 + 12), won, icon, icon], grow: [1, 0, 0, 0], go: go)
        if !party && !paid { b = ClubBar(frame: b.frame, segs: [b.segs[0].union(b.segs[1])] + b.segs[2...], go: b.go, k: b.k) }
        // three characters stand closer to the flag where the last would run past the edge
        let s = stand, flank = s.unit * 0.6, lead = trio ? min(s.buddy, (x1 - 8) * u - flank - s.unit * 0.33) : s.buddy
        return Done(hole: left(0, up(304 * q)), chip: box(x0, c1 + 16, up(88 * q), T), stars: (-1...1).map { CGRect(x: lead + (CGFloat($0) - 0.5) * T * u, y: top, width: T * u, height: T * u) },
                    stand: s, lead: lead, flank: flank, bar: b)
    }
    /// a party's leaderboard after a hole, over the bar: a line of labels and one a player. It ends short of the middle of the
    /// screen, where the cup is
    public func board(_ n: Int) -> Table {
        let w = min(down((x0 + x1) / 2 - 8 - x0), short ? 384 : 560), hh: CGFloat = short ? 24 : 40, y = yb - 8, h = min(short ? 44 : 64, (y - c1 - v - hh) / CGFloat(n))
        // shares of 308 points: what each needs on the narrowest phone
        let cols: [(Table.Col, CGFloat)] = [(.place, 40), (.player, 36), (.against, 60), (.thru, 52), (.tot, 48), (.hole(0), 72)]
        return table(y - hh - h * CGFloat(n), w, cols.map { ($0.0, $0.1 / 308 * w) }, [hh] + (0..<n).map { _ in h })
    }

    // MARK: the pass screen
    public struct Pass: Sendable {
        public let hole: CGRect, ball: CGRect
        let mid: CGFloat, y: CGFloat, h: CGFloat, cell: CGFloat
        public func strip(_ n: Int) -> CGRect { let w = CGFloat(n) * cell; return CGRect(x: mid - w / 2, y: y, width: w, height: h) }
    }
    public var pass: Pass {
        let d = min(short ? 320 : 400, down(yb - 16 - 24)), y = (24 + yb - 16 - d) / 2, mid = (x0 + x1) / 2
        return Pass(hole: left(0, min(304, down(mid - d / 2 - 8 - x0))), ball: box(mid - d / 2, y, d, d), mid: mid * u, y: yb * u, h: B * u, cell: up(120 * q) * u)
    }

    // MARK: tables
    /// a scorecard's nine, or a leaderboard: what each column holds, and how high each line is. `hole`: 0 up; `back`: IN
    public struct Table: Sendable {
        public enum Col: Sendable, Equatable { case label, hole(Int), out, back, tot, place, player, against, thru }
        public let frame: CGRect, cols: [(of: Col, x: CGFloat, w: CGFloat)], lines: [CGFloat]
    }
    private func table(_ y: CGFloat, _ w: CGFloat, _ cols: [(Table.Col, CGFloat)], _ lines: [CGFloat]) -> Table {
        var x: CGFloat = 0
        return Table(frame: box(x0, y, w, lines.reduce(0, +)), cols: cols.map { c in defer { x += c.1 }; return (c.0, x * u, c.1 * u) }, lines: lines.map { $0 * u })
    }

    // MARK: the scorecard
    public struct Card: Sendable {
        public let total, info: CGRect
        /// segments: the tally or the standings, then the map when there is somewhere further to go
        public let bar: ClubBar
        /// a nine each, the second under the first, their holes in the same columns: HOLE, PAR, then a line a player. A party
        /// on a phone has all eighteen on one, for there is no room for its lines twice
        public let tables: [Table]
    }
    public func card(holes n: Int, players p: Int, onward: Bool = true) -> Card {
        let b = dock(onward ? [0, T + 16] : [0], grow: onward ? [1, 0] : [1], go: next), y = c1 + v, high = yb - v - y, one = n <= 9, wide = !one && p > 1 && short
        // the label column, the sum of a nine, and of the round
        let lab: CGFloat, sum: CGFloat, tot: CGFloat
        if !short { (lab, sum, tot) = (80, 72, 88) } else if wide { (lab, sum, tot) = cw < 700 ? (33, 31, 40) : cw < 800 ? (40, 36, 48) : (48, 40, 56) } else { (lab, sum, tot) = cw < 700 ? (40, 40, 48) : (56, 48, 64) }
        func holes(_ r: Range<Int>, _ w: CGFloat) -> [(Table.Col, CGFloat)] { r.map { (.hole($0), w) } }
        // the lines: a nine alone keeps the height it has of two
        let each = wide || (one && p > 1) ? high : (high - 8) / 2
        let hh: CGFloat = p == 1 ? each * 0.25 : !short ? 40 : v == 8 ? 18 : 24, ph: CGFloat = p == 1 ? each * 0.22 : !short ? 36 : v == 8 ? 18 : 24
        let row = p == 1 ? each - hh - ph : min(short ? 56 : 88, (each - hh - ph) / CGFloat(p)), lines = [hh, ph] + (0..<p).map { _ in row }, tall = lines.reduce(0, +)
        let tables: [Table]
        if wide {
            let w = (cw - lab - 2 * sum - tot) / 18
            tables = [table(y + (high - tall) / 2, cw, [(.label, lab)] + holes(0..<9, w) + [(.out, sum)] + holes(9..<18, w) + [(.back, sum), (.tot, tot)], lines)]
        } else {
            let w = (cw - lab - sum - tot) / 9
            // OUT stands over IN and TOT together
            tables = one ? [table(y + (high - tall) / 2, cw, [(.label, lab)] + holes(0..<9, w) + [(.tot, sum + tot)], lines)]
                : [table(y + (high - 2 * tall - 8) / 2, cw, [(.label, lab)] + holes(0..<9, w) + [(.out, sum + tot)], lines),
                   table(y + (high - 8) / 2 + 8, cw, [(.label, lab)] + holes(9..<18, w) + [(.back, sum), (.tot, tot)], lines)]
        }
        return Card(total: left(0, down(cw * 0.5)), info: right(0, down(cw * 0.4)), bar: b, tables: tables)
    }

    // MARK: the tracker
    /// the sheet stands from the top row's line to the bar's foot; the four feats share its first line with the cup and the way out
    public struct Tracker: Sendable { public let sheet, cup, close: CGRect, totals: [CGRect], grid: CGRect }
    public var tracker: Tracker {
        let w = min(short ? 784 : 1040, cw), x = (x0 + x1 - w) / 2, p: CGFloat = short ? 16 : 32, cx = x + w - p - T - 24, cup = named("TROPHIES"), tw = (cx - 16 - x - p - cup) / 4, gy = 24 + p + T + 16
        return Tracker(sheet: box(x, 24, w, yf - 24), cup: box(x + p, 24 + p, cup, T), close: box(cx, 24 + p, T + 24, T), totals: (0..<4).map { box(x + p + cup + CGFloat($0) * tw, 24 + p, tw, T) },
                       grid: box(x + p, gy, w - 2 * p, yf - p - gy))
    }
}

/// a shop tab's cards in one long strip, a page of `cols` by `rows` at a time. A last page that is not full keeps only the
/// columns it needs, and the strip stops with its end at the grid's edge: the view is full on every page
public struct ShopStrip: Sendable {
    public let count: Int, cols: Int, rows: Int
    public init(count: Int, cols: Int, rows: Int) { self.count = count; self.cols = cols; self.rows = rows }
    public var pages: Int { max(1, (count + cols * rows - 1) / (cols * rows)) }
    /// each page's items, row by row
    public var blocks: [[[Int]]] {
        (0..<pages).map { p in
            let from = p * cols * rows, to = min(count, from + cols * rows), wide = min(cols, max(1, (to - from + rows - 1) / rows))
            return stride(from: from, to: to, by: wide).map { Array($0..<min(to, $0 + wide)) }
        }
    }
    public var columns: Int { (pages - 1) * cols + (blocks.last?.first?.count ?? 0) }
    /// the column a page starts at
    public func start(_ page: Int) -> Int { max(0, min(page * cols, columns - cols)) }
    /// the page nearest to where the strip lies, in columns
    public func page(at x: Double) -> Int { (0..<pages).min { abs(Double(start($0)) - x) < abs(Double(start($1)) - x) } ?? 0 }
}
