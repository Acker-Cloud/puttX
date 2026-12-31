// Home: the hole you would carry on with, live (Render/HomeDirector.swift), its number on one side of the flag and the
// world's character on the other. Over it only the name, and one bar of glass whose buttons all read the same way, a name over
// what it has: HOLE and its number, in gold, which plays it; WORLD, its number and how much of it is done; TODAY, a page of the
// calendar and what the day's hole pays; SHOP and your coins. Boxes from ClubLayout.home.
import SwiftUI
import PuttXCore

struct TitleView: View {
    @Environment(AppModel.self) private var app
    @Environment(\.stage) private var st
    var body: some View {
        let box = ClubLayout(st).home, carry = app.carryOn, c = Catalog.course(of: carry), many = app.isParty
        let hole = many ? app.catalog.holes(course: c).first : app.catalog.hole(carry), n = hole.map { Catalog.number(of: $0.key) } ?? 1
        let stage = Theatre.shared, at = box.stand, world = CastInfo.cast(of: c, app.catalog), prize = NearestPrize.of(app.progress, shop: .shared)
        let climb = Ascent(app.progress, world: app.catalog.world(of: c), catalog: app.catalog), here = climb.at + 1, done = climb.done[climb.at]
        ZStack(alignment: .topLeading) {
            if !app.staged { HeroPicture(course: c, bare: true) }
            // the picture and its flat cast stand in until the course itself is up behind (TheatreStage)
            if !stage.live, stage.cover == nil { CastStage(actors: [
                CastActor(id: "number", world: world, kind: .number(n), x: st.s(at.number(CastStore.shared.info?.number(world, n)?.wide ?? 1)), ground: st.s(at.ground), unit: st.s(at.unit), act: .rise(delay: 0.15)),
                CastActor(id: "buddy", world: world, kind: .buddy, x: st.s(at.buddy), ground: st.s(at.ground), unit: st.s(at.unit * ClubStand.small), act: .leap(delay: 0.45, seed: 1)),
            ], running: !app.optionsOpen).transition(.opacity) }
            PictureShade(dark: 0.26, corner: true).slides(.top, by: 0)
            Wordmark().overPicture(st).frame(maxWidth: .infinity, alignment: .leading).at(box.logo, st).slides(.top)
            // touch the character, or the number: it hops, with a sound, and that is all it does
            Color.clear.contentShape(Rectangle()).onTapGesture(coordinateSpace: .global) { p in if Theatre.shared.poke(at: p) { SFX.boing(2); Haptics.tap() } }
                .accessibilityElement().tag("buddy", "say hello").accessibilityAction { Theatre.shared.troupe.hop("buddy"); SFX.boing(2) }
            Plate(boxes: [box.profile, box.settings], live: true) {
                BarButton(id: "homeProfile", label: "profiles", action: { app.go(.profiles) }) { Titled(.profile) { Ic(.user, 34); Fig(app.slot, 40) } }.at(box.profile, st)
                PlateButton(glyph: .gear, word: .options, id: "homeSet", label: "settings") { app.showOptions() }.at(box.settings, st)
            }
            .slides(.top)
            GlassBar(bar: box.bar, id: "titleGo", label: many ? "play, \(app.progress.players) players" : "play hole \(n)", live: true, leading: true, action: { app.playOn() }) {
                BarButton(id: "homeCourses", label: "worlds, on world \(here), \(Int(done * 100)) percent done", gap: 12, action: { app.go(.worlds) }) {
                    Ic(.emblem(course: here), 50)
                    Named(.world) { Fig(here, 44); Gauge(share: done) }
                }.at(box.bar.segs[0], st)
                TodayButton().at(box.bar.segs[1], st)
                BarButton(id: "homeShop", label: "pro shop, \(app.progress.coins) coins, \(app.goldBalls) gold balls", gap: 10, action: { app.go(.shop) }) {
                    // a putter's picture is mostly head: that is what is shown
                    if let p = prize { ShopImage(id: p.id, width: st.s((p.putter ? 104 : 120) * box.bar.k)).frame(width: st.s(80 * box.bar.k), height: st.s(77 * box.bar.k)).clipped() } else { Ic(.bag, 50) }
                    Named(.shop) { Amount(.coin, app.progress.coins, 41) }
                }.at(box.bar.segs[2], st)
            } end: {
                if many { PartyBalls(n: app.progress.players, size: 40, rim: true) }
                Stacked(.hole, n, 66, label: 25)
                PlayMark(54)
            }
            .slides(.bottom)
        }
        // (on its way out it has no say in what is on the stage)
        .onChange(of: "\(app.homeHole) \(app.progress.neon)") { if app.route == .title { app.direct() } }
    }
}

/// the name: golf's own labels apart, the one place with letters on screen
private struct Wordmark: View {
    @Environment(\.worldTint) private var tint
    var body: some View {
        // the pair's own gap between the T and the X, by ink
        HStack(spacing: 1) { Fig("PUTT", 63.25).foregroundStyle(.white); Fig("X", 63.25).foregroundStyle(tint) }
            .accessibilityElement(children: .ignore).tag("metalLogo", "PuttX")
    }
}

/// what a button is, over what it has
private struct Named<Content: View>: View {
    @Environment(\.stage) private var st
    @Environment(\.figScale) private var k
    let word: Lab.Word
    @ViewBuilder let content: Content
    init(_ word: Lab.Word, @ViewBuilder content: () -> Content) { self.word = word; self.content = content() }
    var body: some View {
        VStack(alignment: .leading, spacing: st.s(10 * k)) { Fig(word.rawValue, 25).opacity(0.82); HStack(spacing: st.s(10 * k)) { content }.frame(height: st.s(32 * k)) }
    }
}
/// how much is done, as a bar that fills
private struct Gauge: View {
    @Environment(\.stage) private var st
    @Environment(\.figScale) private var k
    let share: Double
    var body: some View {
        let w = st.s(64 * k), h = st.s(10 * k)
        Capsule().fill(.white.opacity(0.22)).frame(width: w, height: h)
            .overlay(alignment: .leading) { if share > 0 { Capsule().fill(Club.earned).frame(width: max(h, w * share)) } }.accessibilityHidden(true)
    }
}

/// the hole of the day: today's page of the calendar, what its first finish pays, and a tick once that is in; the days in a row
/// when there are any
private struct TodayButton: View {
    @Environment(AppModel.self) private var app
    @Environment(\.stage) private var st
    @Environment(\.figScale) private var k
    var body: some View {
        let d = app.dailyToday, done = d.best != nil, days = d.streak ?? 0
        BarButton(id: "dailyBtn", label: "hole of the day" + (done ? ", done" : ", pays \(Daily.pay) coins") + (days > 0 ? ", \(days) days in a row" : ""), gap: 12, action: { app.playDaily() }) {
            Page(day: Daily.calendar.component(.day, from: .now))
            Named(.today) {
                if done { CheckMark(34).foregroundStyle(Club.earned) } else { Amount(won: .coin, Daily.pay, 36) }
                if days > 0 { HStack(spacing: 4) { Ic(.flame, 34).foregroundStyle(Club.earned); Fig(days, 36) } }
            }
        }
    }
    /// a page of the calendar
    private struct Page: View {
        @Environment(\.stage) private var st
        @Environment(\.figScale) private var k
        let day: Int
        var body: some View {
            let w = st.s(54 * k), r = st.s(9 * k), top = st.s(15 * k)
            VStack(spacing: 0) {
                Club.under.frame(height: top)
                Fig(day, 38).foregroundStyle(Club.ink).frame(maxWidth: .infinity, maxHeight: .infinity)
            }
            .frame(width: w, height: w * 1.06).background(.white).clipShape(RoundedRectangle(cornerRadius: r, style: .continuous)).accessibilityHidden(true)
        }
    }
}
