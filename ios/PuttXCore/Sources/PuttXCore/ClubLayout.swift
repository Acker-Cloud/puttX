// Where everything sits. The stage is the web's: every layout is written in its stage pixels (a 1200 x 700
// design) and scaled to the screen like the web's fit(). One rule bends it: an 88 stage px button must never
// render under 64 pt, so on a small phone the scale stops shrinking and the stage itself gets smaller
// instead. An 11 inch iPad's stage is about 1200 x 807; an iPhone 17 Pro's, inside its safe area, 1031 x 524.
//
// ClubLayout holds the boxes of docs/design/ui-overhaul/final-spec.md section 4 for whatever stage there is:
// the design's own numbers at 1200 x 700, bars pinned to the top, docks to the bottom and sheets centred on a
// taller one, and tighter rows on a shorter one. Pure sums, so the tests hold every screen on every device.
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

public struct ClubLayout: Sendable {
    public let W: CGFloat, H: CGFloat
    /// an iPhone: the rows tighten
    public let short: Bool
    /// the side margin, and the top bar's top and bottom
    public let m: CGFloat, top: CGFloat, bar: CGFloat
    /// a top bar gap
    let g: CGFloat
    public static let target: CGFloat = 88
    private let T = ClubLayout.target

    public init(_ st: StageMetrics) {
        W = st.w; H = st.h
        short = H < 620
        m = W >= 1100 ? 24 : 12
        top = short ? 12 : 24
        g = W >= 1100 ? 12 : 10
        bar = top + ClubLayout.target
    }
    private func left(_ i: CGFloat) -> CGRect { box(m + i * (T + g), top, T, T) }
    private func right(_ i: CGFloat) -> CGRect { box(W - m - T - i * (T + g), top, T, T) }

    // MARK: 4.1 home
    public struct Home: Sendable { public let logo, go, courses, players, shop, profile, settings, daily: CGRect }
    public var home: Home {
        let x = W >= 1100 ? m + 24 : m, w = min(496, (W * 0.48).rounded(.down))
        let d = short ? 0 : ((H - 700) * 0.4).rounded(.down)
        let logo = short ? box(x + 4, 6, 300, 80) : box(x + 4, 42 + d, 420, 112)
        let go = short ? box(x, 94, w, 116) : box(x, 176 + d, w, 144)
        func row(_ i: CGFloat) -> CGRect { short ? box(x, 220 + 96 * i, w, T) : box(x, 334 + 102 * i + d, w, 90) }
        let dw = min(472, W - m - go.maxX - 16), dh: CGFloat = short ? 96 : 108
        return Home(logo: logo, go: go, courses: row(0), players: row(1), shop: row(2), profile: right(1), settings: right(0),
                    daily: box(W - m - dw, H - dh - (short ? 12 : 28), dw, dh))
    }

    // MARK: 4.2 options
    public struct Options: Sendable { public let panel: CGRect, header: CGFloat, close, players, sound, night, hand: CGRect, rule: CGFloat }
    public var options: Options {
        let w = min(900, W - 2 * m), h: CGFloat = short ? 456 : 544, x = (W - w) / 2, y = (H - h) / 2
        let header: CGFloat = short ? 96 : 104, inset: CGFloat = short ? 24 : 32, seg: CGFloat = short ? 112 : 124
        let px = x + inset + 72, sw = (w - 2 * inset - 56) / 3, sy = y + h - inset - seg - (short ? 0 : 16)
        func s(_ i: CGFloat) -> CGRect { box(x + inset + i * (sw + 28), sy, sw, seg) }
        let players = box(px, y + header + (short ? 18 : 28), x + w - inset - px, short ? 162 : 176)
        return Options(panel: box(x, y, w, h), header: header, close: box(x + w - 8 - T, y + (header - T) / 2, T, T), players: players,
                       sound: s(0), night: s(1), hand: s(2), rule: (players.maxY + sy) / 2)
    }

    // MARK: 4.3 profiles
    public struct Profiles: Sendable { public let back: CGRect, cards, bins, plays: [CGRect], spine: CGFloat
        /// the row under a profile set to two or more players: the bin, the player count, the way on
        public let party: [(bin: CGRect, players: CGRect, play: CGRect)]
    }
    public var profiles: Profiles {
        let gap: CGFloat = W >= 1150 ? 40 : 20, w = min(328, ((W - 2 * m - 2 * gap) / 3).rounded(.down)), x0 = (W - 3 * w - 2 * gap) / 2
        let under: CGFloat = short ? 10 : 12, foot: CGFloat = short ? 10 : 24, y0 = bar + (short ? 10 : 24)
        let h = min(452, H - y0 - foot - T - under), y = y0 + (H - y0 - foot - T - under - h) / 2
        let cards = (0..<3).map { box(x0 + CGFloat($0) * (w + gap), y, w, h) }
        let pair = T + 8 + 146, gap3 = min(16, (w - 2 * T - 96) / 2), three = 2 * T + 96 + 2 * gap3
        return Profiles(back: left(0), cards: cards, bins: cards.map { box($0.midX - pair / 2, y + h + under, T, T) },
                        plays: cards.map { box($0.midX - pair / 2 + T + 8, y + h + under, 146, T) }, spine: short ? 56 : 72,
                        party: cards.map { let x = $0.midX - three / 2, y = y + h + under; return (box(x, y, T, T), box(x + T + gap3, y, T, T), box(x + 2 * (T + gap3), y, 96, T)) })
    }

    // MARK: 4.4 worlds
    public struct Worlds: Sendable { public let home, classic, bonus, stars, wallet, shop, settings: CGRect, cards: [CGRect], foot: CGFloat, ofAll: Bool }
    public var worlds: Worlds {
        // the total (of 1 620) shows where there is room for it
        let all = W >= 1000, cw: CGFloat = W >= 1150 ? 190 : all ? 150 : 136, ww: CGFloat = W >= 1150 ? 190 : 150
        let shop = right(1), wallet = box(shop.minX - g - ww, top, ww, T)
        let c = box(m + T + g, top, cw, T), b = box(c.maxX + g, top, cw, T)
        let stars = box(b.maxX + g, top, min(all ? 232 : 124, wallet.minX - g - b.maxX - g), T)
        let gap: CGFloat = short ? 12 : 18, w = (W - 2 * m - 4 * gap) / 5, y0 = bar + (short ? 10 : 18), foot: CGFloat = short ? 10 : 28
        let h = min((w * 1.38).rounded(.down), (H - y0 - foot - gap) / 2), y = y0 + (H - y0 - foot - gap - 2 * h) / 2
        return Worlds(home: left(0), classic: c, bonus: b, stars: stars, wallet: wallet, shop: shop, settings: right(0),
                      cards: (0..<10).map { box(m + CGFloat($0 % 5) * (w + gap), y + CGFloat($0 / 5) * (h + gap), w, h) }, foot: short ? 64 : 80, ofAll: all)
    }

    // MARK: 4.5 a world
    public struct World: Sendable { public let back, badge, stars, night, trophy: CGRect, plaques: [CGRect], foot: CGFloat }
    /// current: which of the three holds the next hole; it stands taller
    public func world(current: Int?) -> World {
        let gap: CGFloat = short ? 18 : 24, w = min(368, (W - 2 * m - 2 * gap) / 3), x0 = (W - 3 * w - 2 * gap) / 2
        let y0 = bar + (short ? 14 : 24), room = H - y0 - (short ? 14 : 32), h = min(560, room), y = y0 + (room - h) / 2, less: CGFloat = short ? 12 : 20
        let badge = box(m + T + g, top, 136, T)
        return World(back: left(0), badge: badge, stars: box(badge.maxX + g, top, 212, T), night: right(1), trophy: right(0),
                     plaques: (0..<3).map { let k: CGFloat = $0 == current ? 0 : less; return box(x0 + CGFloat($0) * (w + gap), y + k, w, h - 2 * k) }, foot: short ? 112 : 152)
    }

    // MARK: 4.6 the map
    public struct Map: Sendable {
        public let back, badge, stars, lost, practice, players, sheet, total, tee: CGRect
        /// the denominators show where there is room
        public let ofAll: Bool
        public let pad: CGFloat, gap: CGFloat, nineH: CGFloat, colW: CGFloat, totW: CGFloat, header: CGFloat
        /// one hole's column, 0 up; the whole of it is the target
        public func column(_ i: Int) -> CGRect { box(sheet.minX + pad + CGFloat(i % 9) * colW, nineY(i / 9), colW, nineH) }
        public func totals(_ nine: Int) -> CGRect { box(sheet.minX + pad + 9 * colW, nineY(nine), totW, nineH) }
        private func nineY(_ n: Int) -> CGFloat { sheet.minY + pad + CGFloat(n) * (nineH + gap) }
    }
    public func map(nines: Int) -> Map {
        let n = CGFloat(nines), pad: CGFloat = short ? 6 : 9, gap: CGFloat = short ? 6 : 10, fh: CGFloat = short ? 88 : 92
        let fy = H - fh - (short ? 8 : 12), y0 = bar + (short ? 8 : 14), room = fy - (short ? 8 : 12) - y0
        let nineH = min(nines == 1 ? 260 : 280, (room - 2 * pad - (n - 1) * gap) / n), h = 2 * pad + n * nineH + (n - 1) * gap
        let sheet = box(m, y0 + (room - h) / 2, W - 2 * m, h), inner = sheet.width - 2 * pad
        let colW = ((inner - (W < 1000 ? 80 : short ? 92 : 110)) / 9).rounded(.down)
        let all = W >= 1000, badge = box(m + T + g, top, all ? 136 : 124, T), stars = box(badge.maxX + g, top, all ? 184 : 112, T)
        return Map(back: left(0), badge: badge, stars: stars, lost: box(stars.maxX + g, top, all ? 172 : 104, T), practice: right(1), players: right(0),
                   sheet: sheet, total: box(m, fy, 230, fh), tee: box(W - m - 348, fy, 348, fh), ofAll: all,
                   pad: pad, gap: gap, nineH: nineH, colW: colW, totW: inner - 9 * colW, header: short ? 32 : 44)
    }

    // MARK: 4.14 shop
    /// gap: between cards both ways. The grid runs to the foot of the panel; the pager takes its last 88
    public struct Shop: Sendable {
        public let back, tabs, wallet, panel, view, stats, action, grid, prev, next: CGRect, gap: CGFloat
        /// as many as fit, up to the design's five putters and six balls
        public func cols(_ kind: String) -> Int {
            switch kind {
            case "putter": min(5, max(3, Int(grid.width / 132)))
            case "ball": min(6, max(4, Int(grid.width / 108)))
            case "gold": 4
            default: 3
            }
        }
        /// how tall a card is: two rows over the pager, or one tall pack
        public func card(rows: Int) -> CGFloat { rows == 1 ? min(440, grid.height) : min(230, ((prev.minY - grid.minY - gap * 2) / 2).rounded(.down)) }
    }
    /// gold: the market's panel, its picture taller over one row of discs; `feat`: with a feat's meter under them
    public func shop(tabs n: Int, gold: Bool = false, feat: Bool = false) -> Shop {
        let y = short ? bar + 16 : bar + 24, h = H - y - (short ? 12 : 24), pw: CGFloat = W >= 1100 ? 372 : 330
        let ah: CGFloat = short ? T : 92, foot: CGFloat = 12, sh: CGFloat = gold ? (feat ? (short ? 104 : 144) : (short ? 48 : 82)) : short ? 112 : 150
        let action = box(m + 18, y + h - foot - ah, pw - 36, ah)
        let vh = short ? action.minY - 8 - sh - 8 - (y + 10) : min(330, h - 302) + (gold ? (feat ? 24 : 78) : 0)
        let view = box(m + 10, y + 10, pw - 20, vh)
        let left = action.minY - view.maxY, stats = box(m + 24, view.maxY + (left - sh) / 2, pw - 48, sh)
        let gx = m + pw + (W >= 1100 ? 20 : 12), gw = W - m - gx
        let tw = CGFloat(n) * 100 + 4, tx = m + T + g, pager = y + h - T
        return Shop(back: box(m, top, T, T), tabs: box(tx, top - 4, tw, 100), wallet: box(tx + tw + g, top, W - m - tx - tw - g, T),
                    panel: box(m, y, pw, h), view: view, stats: stats, action: action, grid: box(gx, y, gw, h),
                    prev: box(gx, pager, T, T), next: box(W - m - T, pager, T, T), gap: 12)
    }

    // MARK: 4.7 the HUD
    public struct Hud: Sendable { public let home, bug, mulligan, chip, tools, aim, pad, panel: CGRect, dock: CGFloat }
    /// tools: how many buttons stand over the aim pair (three in practice, for the guide)
    public func hud(lefty: Bool, tools: Int) -> Hud {
        let e: CGFloat = 24, th = T * CGFloat(tools) + CGFloat(tools - 1), aw: CGFloat = 2 * T + 1
        func side(_ w: CGFloat, left: Bool) -> CGFloat { left ? e : W - e - w }
        // the last shot, centred; on a short stage that is where the ball lies, so it goes between ball and pad
        let ball = W * (lefty ? 0.55 : 0.45), pw: CGFloat = short ? 304 : 396
        let px = !short ? (W - pw) / 2 : lefty ? (e + 120 + ball - 36 - pw) / 2 : (ball + 36 + W - e - 120 - pw) / 2
        return Hud(home: box(e, top, T, T), bug: box(e + T + 12, top, 262, T), mulligan: box(e + T + 12 + 262 + 12, top, T, T),
                   // the widest it gets, four players: it hugs the right edge
                   chip: box(W - e - 288, top, 288, T),
                   tools: box(side(T, left: !lefty), H - 124 - th, T, th), aim: box(side(aw, left: !lefty), H - e - T, aw, T),
                   pad: box(side(120, left: lefty), H - e - 360, 120, 360), panel: box(px, H - e - 84, pw, 84), dock: H - e)
    }
    /// the distance tag's centre over a cup at `cup`, kept on the stage and off the swing pad, and how far its caret leans to the cup
    public func pin(cup: CGFloat, width w: CGFloat, lefty: Bool) -> (x: CGFloat, caret: CGFloat) {
        let pad = hud(lefty: lefty, tools: 2).pad, lo = (lefty ? pad.maxX : 0) + 12 + w / 2, hi = (lefty ? W : pad.minX) - 12 - w / 2
        let x = min(max(cup, lo), hi)
        return (x, min(max(cup - x, 24 - w / 2), w / 2 - 24))
    }
    /// 4.8: the lower third while the hole introduces itself
    public var intro: CGRect { let w = min(780, W - 2 * m), h: CGFloat = short ? 132 : 148; return box((W - w) / 2, H - h - (short ? 28 : 56), w, h) }

    /// the same strip when there is no flight (Reduce Motion): the controls are live at once, so on a phone it
    /// stands between the aim buttons and the pad
    public func introBeside(lefty: Bool) -> CGRect {
        if !short { return intro }
        let h = hud(lefty: lefty, tools: 2), l = lefty ? h.pad.maxX : h.aim.maxX, r = lefty ? h.aim.minX : h.pad.minX
        return box(l + 12, intro.minY, r - l - 24, intro.height)
    }

    // MARK: 4.9 and 4.11, the dock a finished hole and a party's hole share
    public struct Done: Sendable {
        public let card, spine, score, goals, map, retry, next: CGRect
        /// smaller marks on a narrow or a short stage
        public let compact: Bool
        /// a party's columns, between the spine and the buttons
        public func players(_ n: Int) -> [CGRect] {
            let x = spine.maxX, w = min(168, (retry.minX - 12 - x) / CGFloat(n)), x0 = x + (retry.minX - 12 - x - w * CGFloat(n)) / 2
            return (0..<n).map { box(x0 + CGFloat($0) * w, card.minY, w, card.height) }
        }
    }
    public var done: Done {
        let c = short || W < 1160, w = min(1120, W - 2 * m), h: CGFloat = c ? 224 : 270, x = (W - w) / 2, y = H - h - (short ? 14 : 32)
        let narrow = W < 1000, spine: CGFloat = c ? (narrow ? 84 : 96) : 112, nw: CGFloat = c ? 140 : 164, nh: CGFloat = c ? 180 : 200, end: CGFloat = c ? 16 : 28
        let next = box(x + w - end - nw, y + (h - nh) / 2, nw, nh), gap: CGFloat = narrow ? 8 : 12
        let retry = box(next.minX - gap - T, y + (h - T) / 2, T, T), map = box(retry.minX - gap - T, retry.minY, T, T)
        let x1 = x + spine, room = map.minX - gap - x1, goals: CGFloat = narrow ? 222 : c ? 256 : 270
        return Done(card: box(x, y, w, h), spine: box(x, y, spine, h), score: box(x1, y, room - goals, h), goals: box(x1 + room - goals, y, goals, h),
                    map: map, retry: retry, next: next, compact: c)
    }

    // MARK: 4.10 the pass screen
    public struct Pass: Sendable {
        public let hole: CGRect, ball: CGFloat, ring: CGFloat, outerRing: CGRect
        let W: CGFloat, y: CGFloat, h: CGFloat
        public func strip(_ n: Int) -> CGRect { let w = CGFloat(n) * 112 + 28; return box((W - w) / 2, y, w, h) }
    }
    public var pass: Pass {
        let hole = short ? box(W / 2 - 42, 12, 84, 84) : box(W / 2 - 46, 36, 92, 96), sh: CGFloat = 116
        let sy: CGFloat = H - sh - (short ? 12 : 52)
        let pad: CGFloat = short ? 10 : 20, a = hole.maxY + pad, b = sy - pad, outer = min(328, b - a), k = outer / 328
        return Pass(hole: hole, ball: 232 * k, ring: 280 * k, outerRing: box(W / 2 - outer / 2, (a + b - outer) / 2, outer, outer), W: W, y: sy, h: sh)
    }

    // MARK: 4.12 the scorecard
    public struct Card: Sendable {
        public let sheet: CGRect, header: CGFloat, rail, map, next: CGRect
        public let rowH: CGFloat, lab: CGFloat, cell: CGFloat, tot: CGFloat, rows: Int
        let x: CGFloat, y: CGFloat, w: CGFloat, gap: CGFloat
        public func nine(_ i: Int) -> CGRect { let h = rowH * CGFloat(rows); return box(x, y + CGFloat(i) * (h + gap), w, h) }
    }
    /// players: one on a solo card, whose rows then grow
    public func card(nines: Int, players: Int) -> Card {
        let inset: CGFloat = short ? 8 : 24, h = min(720, H - 2 * inset), sheet = box(m, (H - h) / 2, W - 2 * m, h), header: CGFloat = short ? 64 : 92
        let p: CGFloat = short ? 12 : 24, y = sheet.minY + header + (short ? 12 : 20), bottom = sheet.maxY - p
        let railW: CGFloat = W < 1000 ? 236 : short ? 260 : 294, x = sheet.minX + p, rows = 2 + players, n = CGFloat(nines), gap: CGFloat = short ? 10 : 14
        let railX = sheet.maxX - p - railW, w = railX - max(p, 20) - x
        let rowH = min(players == 1 ? 72 : 48, (bottom - y - (n - 1) * gap) / (n * CGFloat(rows)))
        let lab: CGFloat = short ? 56 : 76, tot: CGFloat = short ? 76 : 92
        let by = bottom - T
        return Card(sheet: sheet, header: header, rail: box(railX, y, railW, by - 10 - y), map: box(railX, by, T, T), next: box(railX + T + 12, by, railW - T - 12, T),
                    rowH: rowH, lab: lab, cell: (w - lab - tot) / 9, tot: tot, rows: rows, x: x, y: y, w: w, gap: gap)
    }

    // MARK: 4.13 the tracker
    public struct Tracker: Sendable { public let sheet: CGRect, header: CGFloat, close: CGRect, totals: [CGRect], grid: CGRect }
    public var tracker: Tracker {
        let w = min(1080, W - 2 * m), h = min(580, H - (short ? 16 : 48)), x = (W - w) / 2, y = (H - h) / 2, p: CGFloat = short ? 16 : 24
        let header: CGFloat = short ? 92 : 96, tw = (w - 2 * p - 3 * 16) / 4, th: CGFloat = short ? 84 : 104, ty = y + header + p
        let gy = ty + th + (short ? 12 : 20)
        return Tracker(sheet: box(x, y, w, h), header: header, close: box(x + w - 6 - T, y + (header - T) / 2, T, T),
                       totals: (0..<4).map { box(x + p + CGFloat($0) * (tw + 16), ty, tw, th) }, grid: box(x + p, gy, w - 2 * p, y + h - p - gy))
    }
}
