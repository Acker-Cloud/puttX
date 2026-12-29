// Home (docs/design/glass/1-home.jpg): the hole you would carry on with fills the screen, its number stands large
// over one bar of glass, and the bar's accent end plays it. Boxes from ClubLayout.home.
import SwiftUI
import PuttXCore

struct TitleView: View {
    @Environment(AppModel.self) private var app
    @Environment(\.stage) private var st
    var body: some View {
        let box = ClubLayout(st).home, carry = app.carryOn, c = Catalog.course(of: carry), many = app.isParty
        let hole = many ? app.catalog.holes(course: c).first : app.catalog.hole(carry), n = hole.map { Catalog.number(of: $0.key) } ?? 1
        let stars = app.catalog.worldOrder.flatMap(app.catalog.courses(ofWorld:)).reduce(0) { $0 + app.progress.stars(course: $1, catalog: app.catalog) }
        ZStack(alignment: .topLeading) {
            HomePicture(course: c)
            Wordmark().at(box.logo, st)
            Plate(boxes: [box.profile, box.settings], live: true) {
                Button { app.go(.profiles) } label: { HStack(spacing: st.s(9)) { Ic(.user, 34); Fig(app.slot, 41) } }
                    .foregroundStyle(.white).buttonStyle(ClubButtonStyle(kind: .clear, glow: false)).tag("homeProfile", "profiles").at(box.profile, st)
                PlateButton(glyph: .gear, id: "homeSet", label: "settings") { app.showOptions() }.at(box.settings, st)
            }
            HStack(alignment: .bottom, spacing: st.s(24)) {
                Fig(n, box.size)
                VStack(alignment: .leading, spacing: st.s(24)) {
                    if let hole { ParMark(hole.par, 52) }
                    CourseMark(c: c, size: 52)
                }
                .padding(.bottom, st.s(6))
            }
            .foregroundStyle(.white).frame(maxWidth: .infinity, alignment: .leading).at(box.num, st)
            .accessibilityElement(children: .ignore).accessibilityLabel("hole \(n), par \(hole?.par ?? 0)")
            GlassBar(bar: box.bar, id: "titleGo", label: many ? "play, \(app.progress.players) players" : "play hole \(n)", live: true, leading: true, action: { app.playOn() }) {
                DailyButton().at(box.bar.segs[0], st)
                BarButton(id: "homeCourses", label: "worlds, \(stars) stars", action: { app.go(.worlds) }) { Star(35); Fig(stars, 44) }.at(box.bar.segs[1], st)
                BarButton(id: "homePlayers", label: many ? "\(app.progress.players) players" : "1 player", action: { app.showOptions() }) { Ic(.users, 39); Fig(app.progress.players, 44) }.at(box.bar.segs[2], st)
                BarButton(id: "homeShop", label: "pro shop, \(app.progress.coins) coins, \(app.goldBalls) gold balls", gap: 20, action: { app.go(.shop) }) { Amount(.coin, app.progress.coins); Amount(.gold, app.goldBalls) }.at(box.bar.segs[3], st)
            } end: {
                PlayMark(58)
                if many { PartyBalls(n: app.progress.players, size: 40, rim: true) }
            }
        }
    }
}

/// the picture behind home, taken through a real lens by scripts/export-stills.cjs with the flag in the middle; it
/// comes slowly nearer (3% over 12 s) and stands still under reduced motion. The scrims keep the figures readable
private struct HomePicture: View {
    let course: Int
    var body: some View {
        ZStack {
            Club.ink
            if let img = UIImage(named: "home-\(course)") { Color.clear.overlay { Image(uiImage: img).resizable().scaledToFill().breathing(1.03, 12) }.clipped() }
            let ink = Color(hex: "#090A0C")
            LinearGradient(stops: [.init(color: ink.opacity(0.62), location: 0), .init(color: ink.opacity(0.52), location: 0.2), .init(color: ink.opacity(0), location: 0.5)], startPoint: .leading, endPoint: .trailing)
            LinearGradient(stops: [.init(color: ink.opacity(0), location: 0.6), .init(color: ink.opacity(0.35), location: 1)], startPoint: .top, endPoint: .bottom)
        }
        .ignoresSafeArea().accessibilityHidden(true)
    }
}

/// the one place with letters on screen
private struct Wordmark: View {
    @Environment(\.worldTint) private var tint
    @Environment(\.stage) private var st
    var body: some View {
        HStack(spacing: 0) { Fig("PUTT", 63).foregroundStyle(.white); Fig("X", 63).foregroundStyle(tint) }
            .frame(maxWidth: .infinity, alignment: .leading).accessibilityElement(children: .ignore).tag("metalLogo", "PuttX")
    }
}

/// the hole of the day: the date, and under it the last seven days while a streak lives. Coloured once today's is played
private struct DailyButton: View {
    @Environment(AppModel.self) private var app
    @Environment(\.stage) private var st
    var body: some View {
        let d = app.dailyToday, done = d.best != nil, live = d.streak ?? 0
        BarButton(id: "dailyBtn", label: "hole of the day" + (done ? ", done" : "") + (live > 0 ? ", \(live) days in a row" : ""), action: { app.playDaily() }) {
            Ic(.cal, 39).foregroundStyle(done ? Club.earned : .white)
            Fig(Calendar.current.component(.day, from: .now), 44)
        }
        .overlay(alignment: .bottom) {
            // today last: a tick for each day the streak covers
            if live > 0 { Ticks((0..<7).reversed().map { done ? $0 < live : $0 >= 1 && $0 <= live }, height: 6).frame(width: st.s(88)).padding(.bottom, st.s(15)).allowsHitTesting(false) }
        }
    }
}
