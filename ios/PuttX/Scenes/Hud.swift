// The hole's controls and readouts, on smoked glass over the course (src/shell.html #hole): the bug (the
// hole, its par, the strokes and a pip for each stroke of par), the mode and party chips, the pin tag, the
// last shot, the aim capsules and the lower third that introduces a hole. Boxes from ClubLayout.hud.
import SwiftUI
import PuttXCore

/// the hole and par as one column, then the strokes over their pips
struct HudBug: View {
    @Environment(\.stage) private var st
    let play: HolePlay
    var body: some View {
        let n = Catalog.number(of: play.hole.key), par = play.hole.par, strokes = min(play.round.strokes, Scoring.cap(play.hole))
        HStack(spacing: 0) {
            HoleColumn(n: n, par: par, size: CGSize(width: 92, height: 88), radius: 0)
            VStack(spacing: st.s(9)) {
                HStack(spacing: st.s(12)) {
                    Ic(.putter, 32).foregroundStyle(Club.brass300)
                    Rolling("\(strokes)").font(Club.font(44, .bold, st)).foregroundStyle(Club.ivory50).frame(height: st.s(44))
                }
                HStack(spacing: st.s(6)) {
                    ForEach(0..<max(par, 1), id: \.self) { i in
                        let on = i < strokes, over = strokes > par
                        Circle().fill(on ? (over ? Club.claret300 : Club.brass300) : .clear)
                            .overlay(Circle().strokeBorder(over ? Club.claret300 : Club.brass300.opacity(0.7), lineWidth: st.s(1.5)))
                            .frame(width: st.s(10), height: st.s(10))
                    }
                }
            }
            .frame(maxWidth: .infinity)
            .accessibilityElement(children: .ignore).tag("hudStrokes", "\(play.round.strokes) strokes")
        }
        .clipShape(RoundedRectangle(cornerRadius: st.s(Club.rLg), style: .continuous))
        .smokePlate(st, live: true)
    }
}

/// practice (a target), or the hole of the day (a calendar and the days in a row)
struct ModeChip: View {
    @Environment(\.stage) private var st
    let practice: Bool, streak: Int?
    var body: some View {
        HStack(spacing: st.s(12)) {
            Ic(practice ? .target : .cal).foregroundStyle(Club.brass300)
            if let streak { Text("\(streak)") }
        }
        .font(Club.font(32, .semibold, st)).foregroundStyle(Club.ivory50)
        .padding(.horizontal, st.s(26)).frame(height: st.s(88)).smokePlate(st, live: true)
        .accessibilityElement(children: .ignore).tag("hudMode", practice ? "practice" : "hole of the day" + (streak.map { ", \($0) in a row" } ?? ""))
    }
}

/// whose turn it is, and the order they putt in with that ball ringed
struct PartyChip: View {
    @Environment(\.stage) private var st
    let party: Party
    var body: some View {
        HStack(spacing: st.s(14)) {
            PartyBall(p: party.player, size: st.s(52))
            Hair(length: 44)
            ForEach(party.order, id: \.self) { p in
                PartyBall(p: p, size: st.s(28)).background { if p == party.player { Circle().fill(Club.brass300).padding(-st.s(5)); Circle().fill(Color(hex: "#0B110E")).padding(-st.s(2.5)) } }
            }
        }
        .padding(.horizontal, st.s(20)).frame(height: st.s(88)).smokePlate(st, live: true)
        .accessibilityElement(children: .ignore).tag("partyChip", "player \(party.player + 1) of \(party.n)")
    }
}

/// two or three glyph buttons joined on one plate, a hairline between them
struct Capsuled<Content: View>: View {
    @Environment(\.stage) private var st
    @ViewBuilder let content: Content
    var body: some View { content.clipShape(RoundedRectangle(cornerRadius: st.s(Club.rLg), style: .continuous)).smokePlate(st, live: true) }
}
/// a capsule's button: `on` lights it in brass
struct CapsuleButton: View {
    @Environment(\.stage) private var st
    let glyph: ClubGlyph, id: String, label: String
    var on = false
    let action: () -> Void
    var body: some View {
        Button(action: action) { Ic(glyph).foregroundStyle(on ? Club.green900 : Club.ivory50) }
            .buttonStyle(ClubButtonStyle(kind: .clear, radius: 0))
            .background { if on { Club.brassFace } }
            .tag(id, label).accessibilityAddTraits(on ? .isSelected : [])
    }
}

/// the distance to the cup and how far it rises or falls, a pill with a caret at the cup
struct PinTag: View {
    @Environment(\.stage) private var st
    let metres: Double, riseCm: Int
    /// the tag hangs under the cup, so its caret points up
    var under = false
    /// how far the caret leans to a cup the tag cannot stand over, stage px
    var caret: CGFloat = 0
    var body: some View {
        HStack(spacing: st.s(10)) {
            Ic(.ruler, 26).foregroundStyle(Club.brass300)
            Text(String(format: "%.1f", metres)).font(Club.font(26, .semibold, st)).foregroundStyle(Club.ivory50)
            if abs(riseCm) >= 2 {
                Hair(length: 26).padding(.horizontal, st.s(3))
                Rise(cm: riseCm, size: 24)
            }
        }
        .fixedSize()
        .padding(.horizontal, st.s(20)).frame(height: st.s(52))
        .background(SmokeGlass(shape: Capsule()))
        .overlay(alignment: under ? .top : .bottom) {
            Path { $0.addLines([.zero, CGPoint(x: st.s(20), y: 0), CGPoint(x: st.s(10), y: st.s(10))]); $0.closeSubpath() }
                .fill(Color(hex: "#0B110E").opacity(0.86)).frame(width: st.s(20), height: st.s(10))
                .rotationEffect(.degrees(under ? 180 : 0)).offset(x: st.s(caret), y: st.s(under ? -10 : 10))
        }
        .accessibilityElement(children: .ignore)
        .tag("pinTag", String(format: "%.1f metres to the cup", metres) + (abs(riseCm) >= 2 ? ", \(abs(riseCm)) centimetres \(riseCm > 0 ? "up" : "down")" : ""))
    }
}
/// centimetres up (green) or down (red), the arrow saying which without the colour
struct Rise: View {
    @Environment(\.stage) private var st
    let cm: Int, size: CGFloat
    var body: some View {
        HStack(spacing: st.s(6)) {
            Ic(.up, (size * 0.9).rounded()).rotationEffect(.degrees(cm < 0 ? 180 : 0))
            Text("\(abs(cm))").font(Club.font(size, .semibold, st))
        }
        .foregroundStyle(cm < 0 ? Club.fall : Club.rise).fixedSize()
    }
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
/// the ball did; the green stretch is dead on), and the power
struct ShotPanel: View {
    @Environment(\.stage) private var st
    let stroke: Stroke, width: CGFloat
    var body: some View {
        let k = max(-1, min(1, -stroke.turn / 6)), t = abs(stroke.turn), power = Int((stroke.power * 100).rounded())
        HStack(spacing: st.s(24)) {
            Canvas { ctx, size in
                let s = size.width / 220
                let lane = Path(roundedRect: CGRect(x: 8 * s, y: 16 * s, width: 204 * s, height: 12 * s), cornerRadius: 6 * s)
                ctx.fill(lane, with: .color(Club.ivory50.opacity(0.14))); ctx.stroke(lane, with: .color(Club.brass300.opacity(0.5)), lineWidth: s)
                ctx.fill(Path(CGRect(x: 98 * s, y: 16 * s, width: 24 * s, height: 12 * s)), with: .color(Club.rise.opacity(0.65)))
                ctx.stroke(Path { $0.move(to: CGPoint(x: 110 * s, y: 6 * s)); $0.addLine(to: CGPoint(x: 110 * s, y: 38 * s)) }, with: .color(Club.ivory50), lineWidth: 2 * s)
                let c = Path(ellipseIn: CGRect(x: (110 + k * 92 - 10) * s, y: 12 * s, width: 20 * s, height: 20 * s))
                ctx.fill(c, with: .color(t < 0.75 ? Club.rise : t < 2.5 ? Club.brass300 : Club.claret300)); ctx.stroke(c, with: .color(Club.green900), lineWidth: 3 * s)
            }
            .frame(width: st.s(width - 176), height: st.s((width - 176) / 5))
            Hair(length: 44)
            Text("\(power)").font(Club.font(44, .bold, st)).foregroundStyle(Club.ivory50).fixedSize()
        }
        .frame(width: st.s(width), height: st.s(84)).smokePlate(st)
        .accessibilityElement(children: .ignore).tag("shotPanel", "power \(power)")
    }
}

/// the hole introduces itself in a lower third: its number and par, its layout, how far and how steep,
/// and the course it is on
struct HoleIntro: View {
    @Environment(AppModel.self) private var app
    @Environment(\.stage) private var st
    let hole: Hole
    /// between live controls on a phone: the pin's own tag already says how far and how steep
    var brief = false
    var body: some View {
        let c = Catalog.course(of: hole.key), n = Catalog.number(of: hole.key), k = st.h < 620 ? 0.88 : 1
        let far = hypot(hole.cup.x - hole.tee.x, hole.cup.z - hole.tee.z), rise = Int(((hole.groundH(hole.cup.x, hole.cup.z) - hole.groundH(hole.tee.x, hole.tee.z)) * 100).rounded())
        let shape = UnevenRoundedRectangle(bottomLeadingRadius: st.s(Club.rXl), bottomTrailingRadius: st.s(Club.rXl), style: .continuous)
        HStack(spacing: st.s(28)) {
            HoleColumn(n: n, par: hole.par, size: CGSize(width: 104 * k, height: 112 * k), numeral: 54 * k)
            HoleMap(hole, 118 * k, .dark)
            if !brief {
                Hair(length: 84)
                HStack(spacing: st.s(12)) { Ic(.ruler).foregroundStyle(Club.brass300); Text(String(format: "%.1f", far)).font(Club.font(40, .semibold, st)).foregroundStyle(Club.ivory50) }.fixedSize()
                if abs(rise) >= 2 { Rise(cm: rise, size: 34) }
            }
            Spacer(minLength: 0)
            HStack(spacing: st.s(16)) {
                Medal(course: c, 64)
                if !app.catalog.isExtra(c) { Text("\(app.catalog.badge(c))").font(Club.font(44, .bold, st)).foregroundStyle(Club.ivory50) }
            }
        }
        .padding(.leading, st.s(18)).padding(.trailing, st.s(26))
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(SmokeGlass(shape: shape))
        .overlay(alignment: .top) { Rectangle().fill(Club.brass400).frame(height: st.s(3)) }
        .accessibilityElement(children: .ignore).tag("holeBanner", "hole \(n), par \(hole.par)")
    }
}
/// comes up 24 px in 260 ms, and only fades on the way out
extension AnyTransition { static func rise(_ st: StageMetrics) -> AnyTransition { .asymmetric(insertion: .offset(y: st.s(24)).combined(with: .opacity), removal: .opacity) } }

/// a pill for a moment: the lost ball found, the replay
struct HudPill<Content: View>: View {
    @Environment(\.stage) private var st
    @ViewBuilder let content: Content
    var body: some View {
        HStack(spacing: st.s(12)) { content }.font(Club.font(36, .bold, st)).foregroundStyle(Club.ivory50)
            .padding(.horizontal, st.s(24)).frame(height: st.s(76)).background(SmokeGlass(shape: Capsule())).fixedSize()
    }
}
