// The hole's controls and readouts, on glass over the live course (docs/design/glass/4-play.jpg): HOLE, PAR and
// SHOT; the mode and party chips; how far it is; the last shot; the row that introduces a hole. Boxes from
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
            Headed(.hole) { Fig(n, 52) }.at(box.hole, st)
            Headed(.par) { Fig(par, 44) }.at(box.par, st)
            Headed(.shot) { Rolling("\(shot)", 44).foregroundStyle(Club.accent) }.at(box.shot, st)
            Ticks((0..<par).map { $0 < taken }, height: 6, past: max(0, taken - par))
                .at(CGRect(x: box.hole.minX + 22, y: box.hole.maxY - 14.5, width: box.shot.maxX - box.hole.minX - 44, height: 6), st)
        }
        .foregroundStyle(.white)
        .accessibilityElement(children: .ignore).tag("hudShot", "hole \(n), par \(par), shot \(shot)")
    }
}

/// practice (a target), or the hole of the day (a calendar and the days in a row)
struct ModeChip: View {
    let practice: Bool, streak: Int?
    var body: some View {
        Titled(practice ? .practice : .today) { Ic(practice ? .target : .cal, 34); if let streak { Fig(streak, 40) } }
            .foregroundStyle(.white).frame(maxWidth: .infinity, maxHeight: .infinity)
            .accessibilityElement(children: .ignore).tag("hudMode", practice ? "practice" : "hole of the day" + (streak.map { ", \($0) in a row" } ?? ""))
    }
}

/// whose turn it is, large, and the order they putt in with that ball ringed
struct PartyChip: View {
    @Environment(\.stage) private var st
    let party: Party, now: CGRect, order: CGRect
    var body: some View {
        ZStack(alignment: .topLeading) {
            PartyBall(p: party.player, size: 55).at(now, st)
            HStack(spacing: ClubLayout(st).inOrder) {
                ForEach(party.order, id: \.self) { p in
                    PartyBall(p: p, size: 27.5).overlay { if p == party.player { Circle().strokeBorder(Club.accent, lineWidth: 2).padding(-4) } }
                }
            }
            .at(order, st)
        }
        .accessibilityElement(children: .ignore).tag("partyChip", "player \(party.player + 1) of \(party.n)")
    }
}

/// the distance to the cup, and under it how far it rises or falls, from where the ball lies
struct FarCell: View {
    let hole: Hole, at: Vec2
    var body: some View {
        let far = hypot(hole.cup.x - at.x, hole.cup.z - at.z), rise = hole.groundH(hole.cup.x, hole.cup.z) - hole.groundH(at.x, at.z)
        VStack(spacing: 8) {
            HStack(spacing: 8) { Ic(.flag, 30); Measure(PuttDistance.feet(far), .feet, ClubLayout.Hud.feet) }
            if PuttDistance.inches(rise) != 0 { Rise(rise, size: ClubLayout.Hud.inches) }
        }
        .foregroundStyle(.white).fixedSize().frame(maxWidth: .infinity, maxHeight: .infinity)
        .accessibilityElement(children: .ignore).tag("pinTag", PuttDistance.said(far, rise: rise))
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

/// a cup out of the picture: a small flag at the very top edge of the screen, and a point the way it is. The 3D view moves it
/// every frame the camera turns, so only this redraws
struct CupPointer: View {
    @Environment(\.stage) private var st
    let play: HolePlay
    var body: some View {
        if let m = play.cupMark {
            HStack(spacing: 4) { Ic(.flag, 24).foregroundStyle(.white); PlayMark(17).foregroundStyle(Club.accent).rotationEffect(.radians(m.turn - .pi / 2)) }
                .shadow(color: .black.opacity(0.6), radius: 2, y: 1)
                .position(x: m.x, y: CupMark.edge).allowsHitTesting(false).accessibilityHidden(true)
        }
    }
}

/// a panel the flag stands behind goes faint, so that the flag is never covered
private struct AsideOfFlag: ViewModifier {
    @Environment(\.stage) private var st
    let play: HolePlay, box: CGRect
    @State private var origin = CGPoint.zero
    func body(content: Content) -> some View {
        content.opacity(covers ? 0.16 : 1).animation(Club.ease(Club.state), value: covers)
            .onGeometryChange(for: CGPoint.self) { $0.frame(in: .global).origin } action: { origin = $0 }
    }
    private var covers: Bool {
        guard let f = play.flagAt else { return false }
        let a = st.pt(box.minX, box.minY), r = CGRect(x: origin.x + a.x, y: origin.y + a.y, width: st.s(box.width), height: st.s(box.height)).insetBy(dx: -6, dy: -2)
        // the cloth flies to one side of the stick or the other
        let w = (f.foot.y - f.top.y) * 0.3
        return r.intersects(CGRect(x: f.top.x - w, y: f.top.y, width: w * 2, height: max(1, f.foot.y - f.top.y)))
    }
}
extension View { func asideOfFlag(_ play: HolePlay, _ box: CGRect) -> some View { modifier(AsideOfFlag(play: play, box: box)) } }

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
