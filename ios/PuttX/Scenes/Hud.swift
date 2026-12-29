// The hole's controls and readouts, on glass over the live course (docs/design/glass/4-play.jpg): the hole, its par
// and the strokes; the mode and party chips; the pin tag; the last shot; the row that introduces a hole. Boxes from
// ClubLayout.hud.
import SwiftUI
import PuttXCore

/// the hole and par, then the strokes, the one accent figure in play
struct HudBug: View {
    @Environment(\.stage) private var st
    let play: HolePlay
    var body: some View {
        let n = Catalog.number(of: play.hole.key), par = play.hole.par, strokes = min(play.round.strokes, Scoring.cap(play.hole))
        HStack(spacing: st.s(20)) {
            HStack(spacing: st.s(20)) { Fig(n, 63); ParMark(par, 38).opacity(0.8) }.accessibilityElement(children: .ignore).accessibilityLabel("hole \(n), par \(par)")
            Hair(length: 44)
            HStack(spacing: st.s(12)) { Ic(.putter, 35); Rolling("\(strokes)", 55).foregroundStyle(Club.accent) }
                .accessibilityElement(children: .ignore).tag("hudStrokes", "\(play.round.strokes) strokes")
        }
        .foregroundStyle(.white).fixedSize().padding(.horizontal, st.s(27)).frame(maxHeight: .infinity).glass(st, live: true)
    }
}

/// practice (a target), or the hole of the day (a calendar and the days in a row)
struct ModeChip: View {
    @Environment(\.stage) private var st
    let practice: Bool, streak: Int?
    var body: some View {
        HStack(spacing: st.s(14)) { Ic(practice ? .target : .cal); if let streak { Fig(streak, 44) } }
            .foregroundStyle(.white).padding(.horizontal, st.s(26)).frame(height: st.s(88)).glass(st, live: true)
            .accessibilityElement(children: .ignore).tag("hudMode", practice ? "practice" : "hole of the day" + (streak.map { ", \($0) in a row" } ?? ""))
    }
}

/// whose turn it is, large, and the order they putt in with that ball ringed
struct PartyChip: View {
    @Environment(\.stage) private var st
    let party: Party
    var body: some View {
        HStack(spacing: st.s(14)) {
            PartyBall(p: party.player, size: 54)
            Hair(length: 44)
            ForEach(party.order, id: \.self) { p in
                PartyBall(p: p, size: 28).padding(st.s(5)).overlay { if p == party.player { Circle().strokeBorder(Club.accent, lineWidth: st.s(3)) } }
            }
        }
        .padding(.horizontal, st.s(18)).frame(height: st.s(88)).glass(st, live: true)
        .accessibilityElement(children: .ignore).tag("partyChip", "player \(party.player + 1) of \(party.n)")
    }
}

/// the distance to the cup and how far it rises or falls
struct PinTag: View {
    @Environment(\.stage) private var st
    let metres: Double, riseCm: Int
    /// the tag hangs under the cup
    var under = false
    /// how far the cup is from the tag's middle when the tag cannot stand over it, stage px: a small point says where
    var caret: CGFloat = 0
    var body: some View {
        HStack(spacing: st.s(15)) {
            Fig(String(format: "%.1f", metres), 35)
            if abs(riseCm) >= 2 { Hair(length: 28); Rise(cm: riseCm, size: 35) }
        }
        .foregroundStyle(.white).fixedSize()
        .padding(.horizontal, st.s(20)).frame(height: st.s(52)).glass(st, radius: Club.rCell, live: true)
        .overlay(alignment: under ? .top : .bottom) {
            if caret != 0 {
                Path { $0.addLines([.zero, CGPoint(x: st.s(20), y: 0), CGPoint(x: st.s(10), y: st.s(10))]); $0.closeSubpath() }
                    .fill(Club.ink.opacity(0.75)).frame(width: st.s(20), height: st.s(10))
                    .rotationEffect(.degrees(under ? 180 : 0)).offset(x: st.s(caret), y: st.s(under ? -10 : 10))
            }
        }
        .accessibilityElement(children: .ignore)
        .tag("pinTag", String(format: "%.1f metres to the cup", metres) + (abs(riseCm) >= 2 ? ", \(abs(riseCm)) centimetres \(riseCm > 0 ? "up" : "down")" : ""))
    }
}
/// centimetres up or down: the arrow says which
struct Rise: View {
    @Environment(\.stage) private var st
    let cm: Int, size: CGFloat
    var body: some View { HStack(spacing: st.s(5)) { Ic(.up, size * 0.76).rotationEffect(.degrees(cm < 0 ? 180 : 0)); Fig(abs(cm), size) }.foregroundStyle(Club.accent).fixedSize() }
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
            let rise = Int(((h.groundH(h.cup.x, h.cup.z) - b.y) * 100).rounded())
            let at = ClubLayout(st).pin(cup: (p.x - dx - inset.leading) / st.s(1), width: abs(rise) >= 2 ? 200 : 118, lefty: lefty)
            PinTag(metres: hypot(h.cup.x - b.x, h.cup.z - b.z), riseCm: rise, under: under, caret: at.caret)
                .position(x: inset.leading + st.s(at.x), y: under ? max(high + st.s(10), p.y + st.s(40)) : p.y - st.s(36))
                .allowsHitTesting(false)
        }
    }
}

/// the last shot (src/game.js drawShot): where the ball started against the aim (the marker drifts the way
/// the ball did; the coloured stretch is dead on), and the power
struct ShotPanel: View {
    @Environment(\.stage) private var st
    let stroke: Stroke, width: CGFloat
    var body: some View {
        let k = max(-1, min(1, -stroke.turn / 6)), t = abs(stroke.turn), power = Int((stroke.power * 100).rounded())
        HStack(spacing: st.s(22)) {
            Canvas { ctx, size in
                let s = size.width / 220
                ctx.fill(Path(roundedRect: CGRect(x: 8 * s, y: 18 * s, width: 204 * s, height: 8 * s), cornerRadius: 4 * s), with: .color(.white.opacity(0.24)))
                ctx.fill(Path(CGRect(x: 98 * s, y: 18 * s, width: 24 * s, height: 8 * s)), with: .color(Club.earned))
                ctx.stroke(Path { $0.move(to: CGPoint(x: 112 * s, y: 8 * s)); $0.addLine(to: CGPoint(x: 108 * s, y: 36 * s)) }, with: .color(.white), lineWidth: 2 * s)
                let c = Path(ellipseIn: CGRect(x: (110 + k * 92 - 10) * s, y: 12 * s, width: 20 * s, height: 20 * s))
                ctx.fill(c, with: .color(t < 0.75 ? Club.earned : .white)); ctx.stroke(c, with: .color(Club.ink), lineWidth: 3 * s)
            }
            .frame(width: st.s(width - 170), height: st.s((width - 170) / 5))
            Hair(length: 44)
            Fig(power, 55).foregroundStyle(.white)
        }
        .frame(width: st.s(width), height: st.s(84)).glass(st, live: true)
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
        let far = hypot(hole.cup.x - hole.tee.x, hole.cup.z - hole.tee.z), rise = Int(((hole.groundH(hole.cup.x, hole.cup.z) - hole.groundH(hole.tee.x, hole.tee.z)) * 100).rounded())
        Snug {
            HStack(spacing: st.s(28)) {
                HStack(alignment: .bottom, spacing: st.s(20)) { Fig(n, 120); ParMark(hole.par, 47).padding(.bottom, st.s(3)) }
                Hair(length: 66)
                HoleMap(hole, 104)
                if !brief {
                    Hair(length: 66)
                    HStack(spacing: st.s(22)) { Fig(String(format: "%.1f", far), 52); if abs(rise) >= 2 { Rise(cm: rise, size: 44) } }
                }
                Hair(length: 66)
                CourseMark(c: Catalog.course(of: hole.key), size: 52)
            }
        }
        .foregroundStyle(.white).padding(.horizontal, st.s(30)).frame(maxWidth: .infinity, maxHeight: .infinity).glass(st, live: true)
        .accessibilityElement(children: .ignore).tag("holeBanner", "hole \(n), par \(hole.par)")
    }
}
/// comes up 24 px in 260 ms, and only fades on the way out
extension AnyTransition { static func rise(_ st: StageMetrics) -> AnyTransition { .asymmetric(insertion: .offset(y: st.s(24)).combined(with: .opacity), removal: .opacity) } }
