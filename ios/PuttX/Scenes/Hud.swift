// The hole's controls and readouts, on glass over the live course (docs/design/glass/4-play.jpg): HOLE, PAR and
// SHOT; the mode and party chips; the pin tag; the last shot; the row that introduces a hole. Boxes from
// ClubLayout.hud.
import SwiftUI
import PuttXCore

/// HOLE, PAR and SHOT, as on television: three equal cells of one plate, the hole's number the biggest. SHOT is the one
/// being played; under them a tick for each shot par allows, gold once it is taken, and an outline for each one past it
struct HudBug: View {
    @Environment(\.stage) private var st
    let play: HolePlay, box: ClubLayout.Hud
    var body: some View {
        let n = Catalog.number(of: play.hole.key), par = play.hole.par, shot = play.round.shot, taken = play.round.strokes
        Plate(boxes: [box.hole, box.par, box.shot], live: true) {
            cell(.hole) { Fig(n, 52) }.at(box.hole, st)
            cell(.par) { Fig(par, 44) }.at(box.par, st)
            cell(.shot) { Rolling("\(shot)", 44).foregroundStyle(Club.accent) }.at(box.shot, st)
            Ticks((0..<par).map { $0 < taken }, height: 6, past: max(0, taken - par))
                .at(CGRect(x: box.hole.minX + 22, y: box.hole.maxY - 14.5, width: box.shot.maxX - box.hole.minX - 44, height: 6), st)
        }
        .foregroundStyle(.white)
        .accessibilityElement(children: .ignore).tag("hudShot", "hole \(n), par \(par), shot \(shot)")
    }
    /// the labels hang from one line and the numbers stand on another
    private func cell(_ word: Lab.Word, @ViewBuilder _ number: () -> some View) -> some View {
        ZStack(alignment: .top) {
            Lab(word).padding(.top, st.s(9))
            number().frame(height: st.s(37), alignment: .bottom).padding(.top, st.s(29))
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .top)
    }
}

/// practice (a target), or the hole of the day (a calendar and the days in a row)
struct ModeChip: View {
    @Environment(\.stage) private var st
    let practice: Bool, streak: Int?
    var body: some View {
        HStack(spacing: 8) { Ic(practice ? .target : .cal); if let streak { Fig(streak, Club.fig) } }
            .foregroundStyle(.white).frame(maxWidth: .infinity, maxHeight: .infinity).glass(st, live: true)
            .accessibilityElement(children: .ignore).tag("hudMode", practice ? "practice" : "hole of the day" + (streak.map { ", \($0) in a row" } ?? ""))
    }
}

/// whose turn it is, large, and the order they putt in with that ball ringed
struct PartyChip: View {
    @Environment(\.stage) private var st
    let party: Party, now: CGRect, order: CGRect
    var body: some View {
        Plate(boxes: [now, order], live: true) {
            PartyBall(p: party.player, size: 55).at(now, st)
            HStack(spacing: 8) {
                ForEach(party.order, id: \.self) { p in
                    PartyBall(p: p, size: 27.5).overlay { if p == party.player { Circle().strokeBorder(Club.accent, lineWidth: 2).padding(-4) } }
                }
            }
            .at(order, st)
        }
        .accessibilityElement(children: .ignore).tag("partyChip", "player \(party.player + 1) of \(party.n)")
    }
}

/// the distance to the cup and how far it rises or falls
struct PinTag: View {
    @Environment(\.stage) private var st
    let metres: Double, rise: Double
    /// the tag hangs under the cup
    var under = false
    /// how far the cup is from the tag's middle when the tag cannot stand over it, stage px: a small point says where
    var caret: CGFloat = 0
    var body: some View {
        HStack(spacing: 8) {
            Ic(.flag, 27); Measure(PuttDistance.feet(metres), .feet, 35)
            if PuttDistance.inches(rise) != 0 { Hair(length: 28); Rise(rise, size: 35) }
        }
        .foregroundStyle(.white).fixedSize()
        .padding(.horizontal, 16).frame(height: st.s(55)).glass(st, radius: Club.rCell, live: true)
        .overlay(alignment: under ? .top : .bottom) {
            if caret != 0 {
                Path { $0.addLines([.zero, CGPoint(x: st.s(20), y: 0), CGPoint(x: st.s(10), y: st.s(10))]); $0.closeSubpath() }
                    .fill(Club.ink.opacity(0.75)).frame(width: st.s(20), height: st.s(10))
                    .rotationEffect(.degrees(under ? 180 : 0)).offset(x: st.s(caret), y: st.s(under ? -10 : 10))
            }
        }
        .accessibilityElement(children: .ignore)
        .tag("pinTag", PuttDistance.said(metres, rise: rise))
    }
}
/// a number and its unit on one line of type
struct Measure: View {
    let n: Int, word: Lab.Word, size: CGFloat
    init(_ n: Int, _ word: Lab.Word, _ size: CGFloat) { self.n = n; self.word = word; self.size = size }
    var body: some View { HStack(alignment: .bottom, spacing: 4) { Fig(n, size); Lab(word, 22) } }
}
/// inches up or down, from metres: the arrow says which
struct Rise: View {
    let inches: Int, size: CGFloat
    init(_ m: Double, size: CGFloat) { inches = PuttDistance.inches(m); self.size = size }
    var body: some View { HStack(spacing: 4) { Ic(.up, size * 0.76).rotationEffect(.degrees(inches < 0 ? 180 : 0)); Measure(abs(inches), .inches, size) }.foregroundStyle(Club.accent).fixedSize() }
}

/// the distance tag over the cup. The 3D view moves it every frame the camera turns, so it reads the
/// cup's spot in its own body: only the tag redraws, not the whole hole screen
struct PinLayer: View {
    @Environment(\.stage) private var st
    let play: HolePlay
    let dx: CGFloat
    /// the safe area round the stage, in points
    let inset: EdgeInsets
    let lefty: Bool
    var body: some View {
        if let p = play.pinOnScreen {
            // over the cup, or under it when that would tuck the tag behind the top bar
            let h = play.hole, b = play.ball, high = inset.top + st.s(ClubLayout(st).bar + 8 + 26), under = p.y - st.s(36) < high
            let far = hypot(h.cup.x - b.x, h.cup.z - b.z), rise = h.groundH(h.cup.x, h.cup.z) - b.y
            let at = ClubLayout(st).pin(cup: (p.x - dx - inset.leading) / st.s(1), width: ClubLayout(st).pinWidth(far: PuttDistance.feet(far), rise: PuttDistance.inches(rise)), lefty: lefty)
            PinTag(metres: far, rise: rise, under: under, caret: at.caret)
                .position(x: inset.leading + st.s(at.x), y: under ? max(high + st.s(10), p.y + st.s(40)) : p.y - st.s(36))
                .allowsHitTesting(false)
        }
    }
}

/// a slow ball can be hurried: three arrows, dim while it only could be, lit one after another while a finger holds it
struct HurryTag: View {
    @Environment(\.stage) private var st
    let on: Bool
    var body: some View {
        TimelineView(.animation(minimumInterval: 1 / 30, paused: !on)) { t in
            let n = Int(t.date.timeIntervalSinceReferenceDate * 9) % 3
            HStack(spacing: 3) { ForEach(0..<3, id: \.self) { i in PlayMark(26).foregroundStyle(on ? Club.accent.opacity(i == n ? 1 : 0.55) : .white.opacity(0.8)) } }
        }
        .padding(.horizontal, 16).frame(height: st.s(52)).glass(st, radius: Club.rCell, live: true)
        .opacity(on ? 1 : 0.6).scaleEffect(on ? 1.08 : 1).animation(Club.ease(Club.state), value: on)
        .accessibilityElement(children: .ignore).tag("hurry", on ? "hurrying" : "hold to hurry the ball")
    }
}

/// the last shot (src/game.js drawShot): where the ball started against the aim (the marker drifts the way
/// the ball did; the coloured stretch is dead on), and the power
struct ShotPanel: View {
    @Environment(\.stage) private var st
    let stroke: Stroke, width: CGFloat
    var body: some View {
        let k = max(-1, min(1, -stroke.turn / 6)), t = abs(stroke.turn), power = Int((stroke.power * 100).rounded())
        HStack(spacing: 16) {
            Canvas { ctx, size in
                let s = size.width / 220
                ctx.fill(Path(roundedRect: CGRect(x: 8 * s, y: 18 * s, width: 204 * s, height: 8 * s), cornerRadius: 4 * s), with: .color(.white.opacity(0.24)))
                ctx.fill(Path(CGRect(x: 98 * s, y: 18 * s, width: 24 * s, height: 8 * s)), with: .color(Club.earned))
                ctx.stroke(Path { $0.move(to: CGPoint(x: 112 * s, y: 8 * s)); $0.addLine(to: CGPoint(x: 108 * s, y: 36 * s)) }, with: .color(.white), lineWidth: 2 * s)
                let c = Path(ellipseIn: CGRect(x: (110 + k * 92 - 10) * s, y: 12 * s, width: 20 * s, height: 20 * s))
                ctx.fill(c, with: .color(t < 0.75 ? Club.earned : .white)); ctx.stroke(c, with: .color(Club.ink), lineWidth: 3 * s)
            }
            .frame(width: st.s(width) - 32 - 32 - 5 - st.s(82), height: (st.s(width) - 69 - st.s(82)) / 5)
            Hair(length: 44)
            // as wide as the most there can be, so the line under it stands still
            Fig(power, Club.line).foregroundStyle(.white).frame(width: st.s(82))
        }
        .frame(width: st.s(width), height: st.s(88)).glass(st, live: true)
        .accessibilityElement(children: .ignore).tag("shotPanel", "power \(power)")
    }
}

/// the hole introduces itself on one row of glass: its number and par, its layout, how far and how steep, and the
/// course it is on
struct HoleIntro: View {
    @Environment(\.stage) private var st
    let hole: Hole
    /// between live controls on a phone: the pin's own tag already says how far and how steep
    var brief = false
    var body: some View {
        let n = Catalog.number(of: hole.key)
        let far = hypot(hole.cup.x - hole.tee.x, hole.cup.z - hole.tee.z), rise = hole.groundH(hole.cup.x, hole.cup.z) - hole.groundH(hole.tee.x, hole.tee.z)
        Snug {
            HStack(spacing: 16) {
                HStack(alignment: .bottom, spacing: 16) { Stacked(.hole, n, 88, label: 26); Hair(length: 60.5); Stacked(.par, hole.par, 88, label: 26) }
                Hair(length: 60.5)
                HoleMap(hole, 104, snug: true)
                if !brief {
                    Hair(length: 60.5)
                    HStack(spacing: 16) { HStack(spacing: 8) { Ic(.flag, Club.fig * 0.76); Measure(PuttDistance.feet(far), .feet, Club.fig) }; if PuttDistance.inches(rise) != 0 { Rise(rise, size: Club.fig) } }
                }
                Hair(length: 60.5)
                CourseMark(c: Catalog.course(of: hole.key))
            }
        }
        .foregroundStyle(.white).padding(.horizontal, 16).frame(maxWidth: .infinity, maxHeight: .infinity).glass(st, live: true)
        .accessibilityElement(children: .ignore).tag("holeBanner", "hole \(n), par \(hole.par)")
    }
}
/// comes up 24 px in 260 ms, and only fades on the way out
extension AnyTransition { static func rise(_ st: StageMetrics) -> AnyTransition { .asymmetric(insertion: .offset(y: st.s(24)).combined(with: .opacity), removal: .opacity) } }
