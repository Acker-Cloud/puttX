// Home (src/shell.html #title): the hole you would carry on with fills the screen behind the drawn logo, the
// brass row that plays it, and the rows into the worlds, the players and the shop. Boxes from ClubLayout.home.
import SwiftUI
import PuttXCore

struct TitleView: View {
    @Environment(AppModel.self) private var app
    @Environment(\.stage) private var st
    var body: some View {
        let box = ClubLayout(st).home, carry = app.carryOn, c = Catalog.course(of: carry)
        ZStack(alignment: .topLeading) {
            HomePicture(course: c)
            Logo().at(box.logo, st).shadow(color: .black.opacity(0.45), radius: st.s(7), y: st.s(4))
            Button { app.playOn() } label: { goRow(carry, box) }
                .buttonStyle(ClubButtonStyle(kind: .brass, size: box.go.size, radius: Club.rXl)).tag("titleGo", app.isParty ? "play, \(app.progress.players) players" : "play hole \(Catalog.number(of: carry))").at(box.go, st)
            let all = app.catalog.worldOrder.flatMap(app.catalog.courses(ofWorld:)), stars = all.reduce(0) { $0 + app.progress.stars(course: $1, catalog: app.catalog) }
            row(.map, id: "homeCourses", label: "worlds, \(stars) stars", box.courses) { app.go(.worlds) } content: {
                Star(30); Text(ScoreText.number(stars)); Den(all.reduce(0) { $0 + app.catalog.holes(course: $1).count * 3 })
            }
            row(.users, id: "homePlayers", label: app.isParty ? "\(app.progress.players) players" : "1 player", count: app.progress.players, box.players) { app.showOptions() } content: {
                ForEach(0..<4, id: \.self) { p in
                    if p < app.progress.players { PartyBall(p: p, size: st.s(30), numeral: false) } else { Circle().strokeBorder(Club.ivory50.opacity(0.42), lineWidth: st.s(2)).frame(width: st.s(30), height: st.s(30)) }
                }
            }
            row(.bag, id: "homeShop", label: "pro shop, \(app.progress.coins) coins", box.shop) { app.go(.shop) } content: {
                Money(.coin, 34); Text(ScoreText.number(app.progress.coins)); Money(.gold, 34).padding(.leading, st.s(10)); Text("\(app.goldBalls)")
            }
            Button { app.go(.profiles) } label: { Medal(room: Club.room(0), size: 52) { Text("\(app.slot)") } }
                .buttonStyle(ClubButtonStyle(live: true)).tag("homeProfile", "profiles").at(box.profile, st)
            ClubButton(glyph: .gear, id: "homeSet", label: "settings", live: true) { app.showOptions() }.at(box.settings, st)
            DailyButton(width: box.daily.width, height: box.daily.height).at(box.daily, st)
        }
    }

    /// carry on: the course, the hole's layout, its number and par; with two or more, their balls and hole 1
    private func goRow(_ key: String, _ box: ClubLayout.Home) -> some View {
        let c = Catalog.course(of: key), k = box.go.height < 130 ? 0.84 : 1, many = app.isParty, holes = app.catalog.holes(course: c)
        let hole = many ? holes.first : app.catalog.hole(key)
        return HStack(spacing: st.s(18 * k)) {
            PlayDisc(size: 92 * k)
            HStack(spacing: st.s(12)) { Medal(course: c, 48); Text("\(app.catalog.badge(c))").font(Club.font(42, .bold, st)) }.fixedSize()
            Spacer(minLength: 0)
            if let hole {
                if many { PartyBalls(n: app.progress.players, size: 50 * k, overlap: app.progress.players > 3 ? 22 : 12) } else { HoleMap(hole, 100 * k, .brass) }
                HoleColumn(n: Catalog.number(of: hole.key), par: hole.par, size: CGSize(width: 78 * k, height: 100 * k), numeral: 40 * k, inverse: true)
            }
        }
        .padding(.horizontal, st.s(18))
    }

    private func row(_ g: ClubGlyph, id: String, label: String, count: Int? = nil, _ box: CGRect, _ action: @escaping () -> Void, @ViewBuilder content: () -> some View) -> some View {
        Button(action: action) {
            HStack(spacing: st.s(12)) {
                Medal(g, 52, glyph: 28).padding(.trailing, st.s(10))
                content()
                Spacer(minLength: 0)
                if let count { CountBadge(text: "\(count)", quiet: count < 2) }
                Ic(.fwd, 26).opacity(0.6)
            }
            .font(Club.font(32, .bold, st)).lineLimit(1).padding(.horizontal, st.s(18))
        }
        .buttonStyle(ClubButtonStyle(size: box.size, live: true)).tag(id, label).at(box, st)
    }
}

/// the picture behind home, baked by scripts/export-stills.cjs with its subject right of the rows; it comes
/// slowly nearer (3% over 12 s) and stands still under reduced motion. A shade keeps the rows readable
private struct HomePicture: View {
    @Environment(\.accessibilityReduceMotion) private var still
    let course: Int
    @State private var near = false
    var body: some View {
        ZStack {
            RoomDye(room: Club.room(course: course))
            if let img = UIImage(named: "home-\(course)") {
                Color.clear.overlay { Image(uiImage: img).resizable().scaledToFill().scaleEffect(near ? 1.03 : 1) }.clipped()
                    .onAppear { if !still { withAnimation(.easeInOut(duration: 12).repeatForever(autoreverses: true)) { near = true } } }
            }
            let ink = Color(hex: "#08140E")
            LinearGradient(stops: [.init(color: ink.opacity(0.93), location: 0), .init(color: ink.opacity(0.80), location: 0.34), .init(color: ink.opacity(0.18), location: 0.58), .init(color: .clear, location: 0.74)], startPoint: .leading, endPoint: .trailing)
            LinearGradient(stops: [.init(color: .clear, location: 0.62), .init(color: Club.shade.opacity(0.55), location: 1)], startPoint: .top, endPoint: .bottom)
        }
        .ignoresSafeArea().accessibilityHidden(true)
    }
}

/// the one place with letters on screen: the wordmark as an outline, its X two crossed putters
struct Logo: View {
    var body: some View {
        GeometryReader { g in
            let k = min(g.size.height / 112, g.size.width / 420)
            HStack(spacing: 0) {
                Image("wordmark").resizable().scaledToFit().frame(width: 302 * k, height: 105 * k)
                Canvas { ctx, _ in putters(ctx, k) }.frame(width: 118 * k, height: 112 * k)
            }
        }
        .accessibilityElement(children: .ignore).tag("metalLogo", "PuttX")
    }
    private func putters(_ ctx: GraphicsContext, _ k: CGFloat) {
        func line(_ a: (CGFloat, CGFloat), _ b: (CGFloat, CGFloat), _ ink: GraphicsContext.Shading, _ w: CGFloat) {
            ctx.stroke(Path { $0.move(to: CGPoint(x: a.0 * k, y: a.1 * k)); $0.addLine(to: CGPoint(x: b.0 * k, y: b.1 * k)) }, with: ink, style: StrokeStyle(lineWidth: w * k, lineCap: .round))
        }
        let brass = GraphicsContext.Shading.linearGradient(Gradient(colors: [Color(hex: "#F2E2B4"), Color(hex: "#B8934B")]), startPoint: .zero, endPoint: CGPoint(x: 118 * k, y: 112 * k)), grip = GraphicsContext.Shading.color(Color(hex: "#8A2A35"))
        line((92, 8), (30, 92), brass, 11); line((92, 8), (74, 32), grip, 16)
        line((26, 8), (88, 92), .color(Color(hex: "#0A2219")), 17); line((26, 8), (88, 92), brass, 11); line((26, 8), (44, 32), grip, 16)
        for r in [CGRect(x: 79, y: 87, width: 35, height: 16), CGRect(x: 4, y: 87, width: 35, height: 16)] {
            let head = Path(roundedRect: CGRect(x: r.minX * k, y: r.minY * k, width: r.width * k, height: r.height * k), cornerRadius: 6 * k)
            ctx.fill(head, with: .color(Color(hex: "#DDBE7C"))); ctx.stroke(head, with: .color(Club.brass700), lineWidth: 1.5 * k)
        }
    }
}

/// the hole of the day: the date on a brass tab, the hole, the streak and the last seven days
struct DailyButton: View {
    @Environment(AppModel.self) private var app
    @Environment(\.stage) private var st
    let width: CGFloat, height: CGFloat
    var body: some View {
        let d = app.dailyToday, c = Catalog.course(of: d.key), done = d.best != nil, live = d.streak ?? 0, k = height / 108
        Button { app.playDaily() } label: {
            HStack(spacing: st.s(width < 450 ? 11 : 16)) {
                Ic(.cal, 54).overlay { Text("\(Calendar.current.component(.day, from: .now))").font(Club.font(23, .bold, st)).offset(y: st.s(8)) }
                    .foregroundStyle(Club.green900).frame(width: st.s(96 * k), height: st.s(height)).background(Club.brassFace)
                Medal(course: c, 56 * k)
                HoleColumn(n: Catalog.number(of: d.key), par: app.catalog.hole(d.key)?.par ?? 0, size: CGSize(width: 68 * k, height: 84 * k), numeral: 30)
                VStack(alignment: .leading, spacing: st.s(10)) {
                    HStack(spacing: st.s(6)) { Ic(.flame, 30).foregroundStyle(Club.brass300); Text("\(live)").font(Club.font(32, .bold, st)) }
                    HStack(spacing: st.s(5)) {
                        // the last seven days, today last: one fills for each the streak covers
                        ForEach((0..<7).reversed(), id: \.self) { ago in
                            if done ? ago < live : ago >= 1 && ago <= live { Circle().fill(Club.brass300).frame(width: st.s(9), height: st.s(9)) }
                            else { Circle().strokeBorder(Club.brass300.opacity(0.7), lineWidth: st.s(1.5)).frame(width: st.s(9), height: st.s(9)) }
                        }
                    }
                }
                Spacer(minLength: 0)
                PlayDisc(size: 60, brass: !done, glyph: done ? .check : .play)
            }
            .padding(.trailing, st.s(18)).frame(width: st.s(width), height: st.s(height))
            .clipShape(RoundedRectangle(cornerRadius: st.s(Club.rLg), style: .continuous))
        }
        .buttonStyle(ClubButtonStyle(size: CGSize(width: width, height: height), live: true))
        .tag("dailyBtn", "hole of the day" + (done ? ", done" : "") + (live > 0 ? ", \(live) days in a row" : ""))
    }
}
