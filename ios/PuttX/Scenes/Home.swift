// Home (docs/design/glass/1-home.jpg): the hole you would carry on with fills the screen. Its number, cut from the
// world's own stuff, stands left of the flag and the world's character right of it; over one bar of glass, whose accent
// end plays the hole. Boxes from ClubLayout.home.
import SwiftUI
import PuttXCore

struct TitleView: View {
    @Environment(AppModel.self) private var app
    @Environment(\.stage) private var st
    @State private var pokes = 0
    var body: some View {
        let box = ClubLayout(st).home, carry = app.carryOn, c = Catalog.course(of: carry), many = app.isParty
        let hole = many ? app.catalog.holes(course: c).first : app.catalog.hole(carry), n = hole.map { Catalog.number(of: $0.key) } ?? 1
        let stars = app.catalog.worldOrder.flatMap(app.catalog.courses(ofWorld:)).reduce(0) { $0 + app.progress.stars(course: $1, catalog: app.catalog) }
        let at = box.stand, world = CastInfo.cast(of: c, app.catalog)
        ZStack(alignment: .topLeading) {
            HeroPicture(course: c)
            CastStage(actors: [
                CastActor(id: "number", world: world, kind: .number(n), x: st.s(at.number(CastStore.shared.info?.number(world, n)?.wide ?? 1)), ground: st.s(at.ground), unit: st.s(at.unit), act: .rise(delay: 0.15)),
                CastActor(id: "buddy", world: world, kind: .buddy, x: st.s(at.buddy), ground: st.s(at.ground), unit: st.s(at.unit * ClubStand.small), act: .leap(delay: 0.45, seed: 1)),
            ], poke: ("buddy", pokes), running: !app.optionsOpen)
            HStack(spacing: 16) {
                Wordmark()
                Hair(length: Club.icon)
                CourseMark(c: c, size: Club.line)
                if let hole { ParMark(hole.par, Club.line) }
            }
            .foregroundStyle(.white).frame(maxWidth: .infinity, alignment: .leading).at(box.logo, st)
            .accessibilityElement(children: .contain)
            Color.clear.at(CGRect(x: box.logo.minX, y: at.ground - at.unit, width: at.flag - at.unit * 0.2 - box.logo.minX, height: at.unit), st).allowsHitTesting(false)
                .accessibilityElement(children: .ignore).accessibilityLabel("hole \(n), par \(hole?.par ?? 0)")
            BuddyButton(stand: at, label: "say hello", pokes: $pokes)
            Plate(boxes: [box.profile, box.settings], live: true) {
                BarButton(id: "homeProfile", label: "profiles", action: { app.go(.profiles) }) { Ic(.user); Fig(app.slot, Club.fig) }.at(box.profile, st)
                PlateButton(glyph: .gear, id: "homeSet", label: "settings") { app.showOptions() }.at(box.settings, st)
            }
            GlassBar(bar: box.bar, id: "titleGo", label: many ? "play, \(app.progress.players) players" : "play hole \(n)", live: true, leading: true, action: { app.playOn() }) {
                DailyButton().at(box.bar.segs[0], st)
                BarButton(id: "homeCourses", label: "worlds, \(stars) stars", action: { app.go(.worlds) }) { Star(Club.icon); Fig(stars, Club.fig) }.at(box.bar.segs[1], st)
                BarButton(id: "homePlayers", label: many ? "\(app.progress.players) players" : "1 player", action: { app.showOptions() }) { Ic(.users); Fig(app.progress.players, Club.fig) }.at(box.bar.segs[2], st)
                BarButton(id: "homeShop", label: "pro shop, \(app.progress.coins) coins, \(app.goldBalls) gold balls", gap: 16, action: { app.go(.shop) }) { Amount(.coin, app.progress.coins); Amount(.gold, app.goldBalls) }.at(box.bar.segs[3], st)
            } end: {
                PlayMark(55, alone: !many)
                if many { PartyBalls(n: app.progress.players, size: 40, rim: true) }
            }
        }
    }
}

/// the one place with letters on screen
private struct Wordmark: View {
    @Environment(\.worldTint) private var tint
    var body: some View {
        // the pair's own gap between the T and the X, by ink
        HStack(spacing: 1) { Fig("PUTT", 63.25).foregroundStyle(.white); Fig("X", 63.25).foregroundStyle(tint) }
            .accessibilityElement(children: .ignore).tag("metalLogo", "PuttX")
    }
}

/// the hole of the day: the date, and under it the last seven days while a streak lives. Coloured once today's is played
private struct DailyButton: View {
    @Environment(AppModel.self) private var app
    @Environment(\.stage) private var st
    var body: some View {
        let d = app.dailyToday, done = d.best != nil, live = d.streak ?? 0
        BarButton(id: "dailyBtn", label: "hole of the day" + (done ? ", done" : "") + (live > 0 ? ", \(live) days in a row" : ""), action: { app.playDaily() }) {
            Ic(.cal).foregroundStyle(done ? Club.earned : .white)
            Fig(Calendar.current.component(.day, from: .now), Club.fig)
        }
        .overlay(alignment: .bottom) {
            // today last: a tick for each day the streak covers
            if live > 0 { Ticks((0..<7).reversed().map { done ? $0 < live : $0 >= 1 && $0 <= live }, height: 5.5).frame(width: 64).padding(.bottom, st.s(16.5)).allowsHitTesting(false) }
        }
    }
}
