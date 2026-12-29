// Where everything sits. The stage is the web's: every layout is written in its stage pixels (a 1200 x 700
// design) and scaled to the screen like the web's fit(). One rule bends it: an 88 stage px button must never
// render under 64 pt, so on a small phone the scale stops shrinking and the stage itself gets smaller
// instead. An 11 inch iPad's stage is about 1200 x 807; an iPhone 18 Pro Max's, inside its safe area, 1144 x 576.
//
// ClubLayout holds the boxes of the glass and broadcast look (docs/design/glass/spec.md) for whatever stage there
// is. The spec's pictures are drawn in points on that iPhone, where one point is 1.375 stage px: a 78 pt bar is 107
// here. Every screen is the same three things: buttons along the top, one bar along the foot, and the course, or a
// field of pictures, between them. Pure sums, so the tests hold every screen on every device.
import Foundation
#if canImport(CoreGraphics)
import CoreGraphics
#endif

public struct StageMetrics: Equatable, Sendable {
    /// the stage's size in stage px
    public var size: CGSize
    /// points per stage px
    public var scale: CGFloat

    public init(size: CGSize, scale: CGFloat) { self.size = size; self.scale = scale }

    public static let design = CGSize(width: 1200, height: 700)
    public static let minScale: CGFloat = 64.0 / 88.0

    public static func fit(_ s: CGSize) -> StageMetrics {
        guard s.width > 0, s.height > 0 else { return StageMetrics(size: design, scale: 1) }
        let k = max(min(s.width / design.width, s.height / design.height), minScale)
        return StageMetrics(size: CGSize(width: s.width / k, height: s.height / k), scale: k)
    }
    /// stage px to points
    @inline(__always) public func s(_ v: CGFloat) -> CGFloat { v * scale }
    public func pt(_ x: CGFloat, _ y: CGFloat) -> CGPoint { CGPoint(x: x * scale, y: y * scale) }
    public var w: CGFloat { size.width }
    public var h: CGFloat { size.height }
}

private func box(_ x: CGFloat, _ y: CGFloat, _ w: CGFloat, _ h: CGFloat) -> CGRect { CGRect(x: x, y: y, width: w, height: h) }

/// the one bar along a screen's foot: its segments, and the coloured end that is the screen's main action
public struct ClubBar: Sendable {
    public let frame: CGRect, segs: [CGRect], go: CGRect
}

public struct ClubLayout: Sendable {
    public let W: CGFloat, H: CGFloat
    /// an iPhone: the rows tighten
    public let short: Bool
    /// the side margin, the clear strip under the bar, and the top buttons' top and bottom
    public let m: CGFloat, foot: CGFloat, top: CGFloat, bar: CGFloat
    /// between two plates
    public let g: CGFloat
    public static let target: CGFloat = 88
    private let T = ClubLayout.target

    public init(_ st: StageMetrics) {
        W = st.w; H = st.h
        short = H < 620
        // an iPhone's safe area already stands clear of the island and the corners; a phone with a home button has
        // no such insets, so there the margin is ours (its stage is the only one under 940)
        m = !short ? 30 : W < 940 ? 16 : 0
        // the pictures' 24 pt under the bar are 21 of home indicator and these
        foot = short ? 8 : 30
        top = short ? (H * 0.05).rounded() : 30
        g = W < 940 ? 8 : 14
        bar = top + ClubLayout.target
    }
    private func left(_ i: CGFloat) -> CGRect { box(m + i * (T + g), top, T, T) }
    private func right(_ i: CGFloat) -> CGRect { box(W - m - T - i * (T + g), top, T, T) }
    /// the bar `h` high, its segments sharing what that end (`go` wide) leaves by their weights
    private func dock(_ h: CGFloat, _ weights: [CGFloat], go: CGFloat, leading: Bool = false) -> ClubBar {
        let f = box(m, H - foot - h, W - 2 * m, h), end = min(go, (f.width * 0.32).rounded()), all = weights.reduce(0, +)
        var x = leading ? f.minX + end : f.minX, segs: [CGRect] = []
        for w in weights { let sw = (f.width - end) * w / all; segs.append(box(x, f.minY, sw, h)); x += sw }
        return ClubBar(frame: f, segs: segs, go: box(leading ? f.minX : f.maxX - end, f.minY, end, h))
    }
    /// how high the bar stands on home, and after a hole
    private var barH: CGFloat { H < 540 ? 96 : 107 }

    // MARK: home
    /// num: the hole number's capitals, `size` its type
    public struct Home: Sendable { public let logo, profile, settings, num: CGRect, size: CGFloat, bar: ClubBar }
    /// segments: the hole of the day, the stars, the players, the wallet
    public var home: Home {
        let b = dock(barH, [1, 1, 1, 1.9], go: 324, leading: true), size: CGFloat = 256, cap = size * 0.7
        let set = right(0)
        return Home(logo: box(m + 6, top + 22, 190, 44), profile: box(set.minX - 116, top, 116, T), settings: set,
                    num: box(m, b.frame.minY - 32 - cap, min(560, W * 0.5), cap), size: size, bar: b)
    }

    // MARK: options
    public struct Options: Sendable { public let panel, close, players, sound, night, hand: CGRect }
    public var options: Options {
        let w = min(908, W - 2 * m - 16), h = min(516, H - 16), x = (W - w) / 2, y = (H - h) / 2, p: CGFloat = short ? 30 : 36
        let room = h - 2 * p - T, gap = min(24, room * 0.06), sh = max(T, ((room - 2 * gap) * 0.41).rounded(.down)), ph = room - 2 * gap - sh
        let py = y + p + T + gap, sy = py + ph + gap, sw = (w - 2 * p - 40) / 3
        func s(_ i: CGFloat) -> CGRect { box(x + p + i * (sw + 20), sy, sw, sh) }
        return Options(panel: box(x, y, w, h), close: box(x + w - p - 116, y + p, 116, T), players: box(x + p, py, w - 2 * p, ph), sound: s(0), night: s(1), hand: s(2))
    }

    // MARK: profiles
    /// a card per save, and under it one plate: the bin, how many play when there are two or more, and the way on
    public struct Profiles: Sendable { public let back: CGRect, cards, plates: [CGRect]
        public func bin(_ i: Int) -> CGRect { let p = plates[i]; return CGRect(x: p.minX, y: p.minY, width: 88, height: p.height) }
        public func players(_ i: Int) -> CGRect { bin(i).offsetBy(dx: 88, dy: 0) }
        public func play(_ i: Int, party: Bool) -> CGRect { let p = plates[i], x = p.minX + (party ? 176 : 88); return CGRect(x: x, y: p.minY, width: p.maxX - x, height: p.height) }
    }
    public var profiles: Profiles {
        let gap: CGFloat = W < 940 ? 14 : 20, w = min(380, (W - 2 * m - 2 * gap) / 3), x0 = (W - 3 * w - 2 * gap) / 2, under: CGFloat = 12
        let y0 = bar + (short ? 14 : 24), h = min(480, H - y0 - foot - T - under), y = y0 + (H - y0 - foot - T - under - h) / 2
        let cards = (0..<3).map { box(x0 + CGFloat($0) * (w + gap), y, w, h) }
        return Profiles(back: left(0), cards: cards, plates: cards.map { box($0.minX, $0.maxY + under, w, T) })
    }

    // MARK: worlds
    /// stars: as wide as it gets; it hugs its left edge
    public struct Worlds: Sendable { public let home, stars, classic, bonus, shop: CGRect, cards: [CGRect] }
    public var worlds: Worlds {
        let shop = right(0), ew: CGFloat = 131, b = box(shop.minX - g - ew, top, ew, T), c = box(b.minX - ew, top, ew, T), x = m + T + g
        let gap: CGFloat = 14, w = (W - 2 * m - 4 * gap) / 5, y = bar + (short ? 20 : 26), h = (H - foot - y - gap) / 2
        return Worlds(home: left(0), stars: box(x, top, min(300, c.minX - g - x), T), classic: c, bonus: b, shop: shop,
                      cards: (0..<10).map { box(m + CGFloat($0 % 5) * (w + gap), y + CGFloat($0 / 5) * (h + gap), w, h) })
    }

    // MARK: a world
    public struct World: Sendable { public let back, badge, night, trophy: CGRect, cards: [CGRect] }
    /// current: which of the three holds the next hole; it stands wider
    public func world(current: Int?) -> World {
        let gap: CGFloat = 16, y = bar + (short ? 20 : 26), parts = (0..<3).map { $0 == current ? 1.45 : CGFloat(1) }, unit = (W - 2 * m - 2 * gap) / parts.reduce(0, +)
        var x = m
        let cards = parts.map { p in let r = box(x, y, unit * p, H - foot - y); x = r.maxX + gap; return r }
        return World(back: left(0), badge: box(m + T + g, top, 372, T), night: box(W - m - 2 * T, top, T, T), trophy: right(0), cards: cards)
    }

    // MARK: the map
    public struct Map: Sendable {
        public let back, badge, practice, players: CGRect
        /// a hole's cell, 0 up; the whole of it is the target
        public let cells: [CGRect]
        /// segments: the strokes so far, the holes done
        public let bar: ClubBar
    }
    public func map(holes n: Int) -> Map {
        let rows = CGFloat((n + 8) / 9), fh: CGFloat = short ? T : 94
        let b = dock(fh, [1, 2], go: 283), gap: CGFloat = W < 940 ? 6 : 9, y0 = bar + (short ? 12 : 24), room = b.frame.minY - (short ? 12 : 24) - y0
        let w = (W - 2 * m - 8 * gap) / 9, h = min(rows == 1 ? 280 : 300, (room - (rows - 1) * gap) / rows), y = y0 + (room - rows * h - (rows - 1) * gap) / 2
        return Map(back: left(0), badge: box(m + T + g, top, 480, T), practice: box(W - m - 122 - T, top, T, T), players: box(W - m - 122, top, 122, T),
                   cells: (0..<n).map { box(m + CGFloat($0 % 9) * (w + gap), y + CGFloat($0 / 9) * (h + gap), w, h) }, bar: b)
    }

    // MARK: shop
    /// gap: between cards both ways. The page's ticks take the grid's last 24
    public struct Shop: Sendable {
        public let back, tabs, wallet, view, stats, action, grid: CGRect, gap: CGFloat
        /// as many as fit, up to the design's five; the gold market's pictures want more room
        public func cols(_ kind: String) -> Int {
            switch kind {
            case "putter", "ball": min(5, max(3, Int((grid.width + gap) / 102)))
            case "gold": 4
            default: 3
            }
        }
        /// how tall a card is: two rows over the page's ticks, or one tall pack
        public func card(rows: Int) -> CGFloat { rows == 1 ? min(440, grid.height) : ((grid.height - 24 - gap) / 2).rounded(.down) }
    }
    public func shop(tabs n: Int) -> Shop {
        let y = bar + (short ? 20 : 26), pw = min(454, ((W - 2 * m) * 0.4).rounded()), gx = m + pw + (W < 940 ? 14 : 24)
        let action = box(m, H - foot - T, pw, T), sh: CGFloat = short ? 104 : 150, gap: CGFloat = short ? 10 : 20
        let stats = box(m + 6, action.minY - gap - sh, pw - 12, sh), view = box(m, y, pw, stats.minY - gap - y)
        // the tabs stand over the grid where they and the wallet both fit there, else nearer the way back
        let tw = CGFloat(n) * T + 14, tx = min(gx, W - m - 256 - g - tw)
        return Shop(back: left(0), tabs: box(tx, top, tw, T), wallet: box(tx + tw + g, top, W - m - tx - tw - g, T), view: view, stats: stats, action: action,
                    grid: box(gx, y, W - m - gx, H - foot - y), gap: 12)
    }

    // MARK: the HUD
    public struct Hud: Sendable { public let home, bug, mulligan, chip, tools, aim, pad, panel: CGRect, dock: CGFloat }
    /// tools: how many buttons stand over the aim pair (three in practice, for the guide)
    public func hud(lefty: Bool, tools: Int) -> Hud {
        let e = m, th = T * CGFloat(tools), aw: CGFloat = 2 * T, dock = H - foot, aim = dock - T, bw: CGFloat = 316
        func side(_ w: CGFloat, left: Bool) -> CGFloat { left ? e : W - e - w }
        // the last shot, centred; on a short stage that is where the ball lies, so it goes between ball and pad
        let ball = W * (lefty ? 0.55 : 0.45), pw: CGFloat = short ? 304 : 396
        let px = !short ? (W - pw) / 2 : lefty ? (e + 120 + ball - 36 - pw) / 2 : (ball + 36 + W - e - 120 - pw) / 2
        return Hud(home: box(e, top, T, T), bug: box(e + T + g, top, bw, T), mulligan: box(e + T + 2 * g + bw, top, T, T),
                   // the widest it gets, four players: it hugs the right edge
                   chip: box(W - e - 288, top, 288, T),
                   // halfway between the top row and the aim pair
                   tools: box(side(T, left: !lefty), bar + (aim - bar - th) / 2, T, th), aim: box(side(aw, left: !lefty), aim, aw, T),
                   pad: box(side(120, left: lefty), dock - 360, 120, 360), panel: box(px, dock - 84, pw, 84), dock: dock)
    }
    /// the distance tag's centre over a cup at `cup`, kept on the stage and off the swing pad, and how far its caret leans to the cup
    public func pin(cup: CGFloat, width w: CGFloat, lefty: Bool) -> (x: CGFloat, caret: CGFloat) {
        let pad = hud(lefty: lefty, tools: 2).pad, lo = (lefty ? pad.maxX : 0) + 12 + w / 2, hi = (lefty ? W : pad.minX) - 12 - w / 2
        let x = min(max(cup, lo), hi)
        return (x, min(max(cup - x, 24 - w / 2), w / 2 - 24))
    }
    /// the row of glass while the hole introduces itself
    public var intro: CGRect { let w = min(780, W - 2 * m), h: CGFloat = 132; return box((W - w) / 2, H - foot - h, w, h) }

    /// the same row when there is no flight (Reduce Motion): the controls are live at once, so on a phone it
    /// stands between the aim buttons and the pad
    public func introBeside(lefty: Bool) -> CGRect {
        if !short { return intro }
        let h = hud(lefty: lefty, tools: 2), l = lefty ? h.pad.maxX : h.aim.maxX, r = lefty ? h.aim.minX : h.pad.minX
        return box(l + 12, intro.minY, r - l - 24, intro.height)
    }

    // MARK: a finished hole, and a party's
    public struct Done: Sendable {
        /// where the hole is written at the top, and the strokes' capitals (`size` their type)
        public let hole, num: CGRect, size: CGFloat, bar: ClubBar
        /// a party's row of glass over the bar
        public let board: CGRect
        public func players(_ n: Int) -> [CGRect] { let w = board.width / CGFloat(n); return (0..<n).map { box(board.minX + CGFloat($0) * w, board.minY, w, board.height) } }
    }
    /// segments: the three challenges, what the hole paid (`pay` amounts, 0 for none), the map, again; a party has only its map
    public func done(pay: Int, party: Bool = false) -> Done {
        let b = dock(barH, party ? [1] : [1.8] + (pay == 0 ? [] : [pay == 1 ? 1.25 : 2]) + [1, 1], go: 346), size: CGFloat = 360, cap = size * 0.7
        let gap: CGFloat = 12, bh = min(168, H * 0.5 - foot - b.frame.height - gap)
        return Done(hole: box(m + 6, top, 420, T), num: box(m, b.frame.minY - 36 - cap, min(760, W * 0.7), cap), size: size, bar: b, board: box(m, b.frame.minY - gap - bh, W - 2 * m, bh))
    }

    // MARK: the pass screen
    public struct Pass: Sendable {
        public let hole: CGRect, ball: CGRect
        let W: CGFloat, y: CGFloat, h: CGFloat
        public func strip(_ n: Int) -> CGRect { let w = CGFloat(n) * 168; return box((W - w) / 2, y, w, h) }
    }
    public var pass: Pass {
        let h: CGFloat = 107, y = H - foot - h, a = short ? top + 8 : bar + 10, b = y - (short ? 26 : 60), d = min(400, b - a)
        return Pass(hole: box(m + 6, top, 420 < W / 2 - d / 2 - m - 6 ? 420 : W / 2 - d / 2 - m - 6, T), ball: box(W / 2 - d / 2, (a + b - d) / 2, d, d), W: W, y: y, h: h)
    }

    // MARK: the scorecard
    public struct Card: Sendable {
        public let total, info: CGRect
        /// segments: the tally or the standings, then the map when there is somewhere further to go
        public let bar: ClubBar
        /// one player: a row a nine. A party: the holes' own line, then a row a player
        public let rows: [CGRect], head: CGRect
        public let cell: CGFloat, lab: CGFloat, tot: CGFloat
    }
    public func card(holes n: Int, players p: Int, onward: Bool = true) -> Card {
        let b = dock(short ? T : 94, onward ? [1.6, 0.6] : [1], go: 283), w = W - 2 * m, gap: CGFloat = short ? 10 : 16
        let y0 = bar + (short ? 10 : 24), y1 = b.frame.minY - (short ? 10 : 24)
        let total = box(m + 4, top, w * 0.5, T), info = box(m + w * 0.5 + 8, top, w * 0.5 - 12, T)
        if p == 1 {
            let k = CGFloat((n + 8) / 9), h = min(200, (y1 - y0 - (k - 1) * gap) / k), y = y0 + (y1 - y0 - k * h - (k - 1) * gap) / 2, tot: CGFloat = 102
            return Card(total: total, info: info, bar: b, rows: (0..<Int(k)).map { box(m, y + CGFloat($0) * (h + gap), w, h) }, head: .zero, cell: (w - tot) / 9, lab: 0, tot: tot)
        }
        let k = CGFloat(p), hh: CGFloat = 52, rg: CGFloat = short ? 6 : 12, h = min(104, (y1 - y0 - hh - k * rg) / k), y = y0 + (y1 - y0 - hh - k * (h + rg)) / 2
        let lab: CGFloat = 60, tot: CGFloat = 104
        return Card(total: total, info: info, bar: b, rows: (0..<p).map { box(m, y + hh + rg + CGFloat($0) * (h + rg), w, h) }, head: box(m, y, w, hh), cell: (w - lab - tot) / CGFloat(n), lab: lab, tot: tot)
    }

    // MARK: the tracker
    public struct Tracker: Sendable { public let sheet, close: CGRect, totals: [CGRect], grid: CGRect }
    public var tracker: Tracker {
        let w = min(1080, W - 2 * m), h = min(600, H - (short ? 16 : 40)), x = (W - w) / 2, y = (H - h) / 2, p: CGFloat = short ? 24 : 32
        let close = box(x + w - p - 116, y + p, 116, T), tw = (close.minX - 20 - x - p - 90) / 4, gy = close.maxY + (short ? 16 : 28)
        // the four feats share the first line with the cup and the way out
        return Tracker(sheet: box(x, y, w, h), close: close, totals: (0..<4).map { box(x + p + 90 + CGFloat($0) * tw, y + p, tw, T) }, grid: box(x + p, gy, w - 2 * p, y + h - p - gy))
    }
}
