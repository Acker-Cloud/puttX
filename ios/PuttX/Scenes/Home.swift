// The career: the hole you would carry on with, live (Render/HomeDirector.swift), its number on one side of the flag and the
// world's character on the other. Over it one bar of glass whose buttons all read the same way, a name over what it has: HOLE
// and its number, in gold, which plays it; WORLD, its number and how much of it is done; SHOP and your coins. The hole of the day
// is on the main menu and not here. Boxes from ClubLayout.home. The main menu (Menu.swift) has the same hole behind it.
import SwiftUI
import PuttXCore

/// the hole itself, and who stands on it. On the main menu there is no number: the buttons are there
struct HomeScene: View {
    @Environment(AppModel.self) private var app
    @Environment(\.stage) private var st
    let menu: Bool
    var body: some View {
        let at = ClubLayout(st).home.stand, key = app.carryOn, c = Catalog.course(of: key), n = Catalog.number(of: key), stage = Theatre.shared, world = CastInfo.cast(of: c, app.catalog)
        let number = CastActor(id: "number", world: world, kind: .number(n), x: st.s(at.number(CastStore.shared.info?.number(world, n)?.wide ?? 1)), ground: st.s(at.ground), unit: st.s(at.unit), act: .rise(delay: 0.15))
        let buddy = CastActor(id: "buddy", world: world, kind: .buddy, x: st.s(at.buddy + (menu ? st.w / 2 * HomeDirector.over.right : 0)), ground: st.s(at.ground + (menu ? st.h / 2 * HomeDirector.over.down : 0)), unit: st.s(at.unit * ClubStand.small), act: .leap(delay: 0.45, seed: 1))
        ZStack(alignment: .topLeading) {
            if !app.staged { HeroPicture(course: c, bare: true) }
            // the picture and its flat cast stand in until the course itself is up behind (TheatreStage)
            if !stage.live, stage.cover == nil { CastStage(actors: menu ? [buddy] : [number, buddy], running: !app.optionsOpen).transition(.opacity) }
            PictureShade(dark: 0.26, corner: true).slides(.top, by: 0)
            // touch the character, or the number: it hops, with a sound, and that is all it does
            Color.clear.contentShape(Rectangle()).onTapGesture(coordinateSpace: .global) { p in if Theatre.shared.poke(at: p) { SFX.boing(2); Haptics.tap() } }
                .accessibilityElement().tag("buddy", "say hello").accessibilityAction { Theatre.shared.troupe.hop("buddy"); SFX.boing(2) }
        }
        // (on its way out it has no say in what is on the stage)
        .onChange(of: "\(app.carryOn) \(app.progress.neon)") { if app.route == (menu ? .title : .career) { app.direct() } }
    }
}

struct CareerView: View {
    @Environment(AppModel.self) private var app
    @Environment(\.stage) private var st
    var body: some View {
        let box = ClubLayout(st).home, key = app.carryOn, n = Catalog.number(of: key), prize = NearestPrize.of(app.progress, shop: .shared)
        let climb = Ascent(app.progress, world: app.catalog.world(of: Catalog.course(of: key)), catalog: app.catalog), here = climb.at + 1, done = climb.done[climb.at]
        ZStack(alignment: .topLeading) {
            HomeScene(menu: false)
            ClubButton(glyph: .home, id: "careerHome", label: "main menu", word: .home, live: true) { app.go(.title) }.at(box.back, st).slides(.top)
            // what this is, and whose
            VStack(alignment: .leading, spacing: st.s(10)) { Fig(app.name(app.slot, app.progress), 25).opacity(0.94); Fig(Lab.Word.career.rawValue, 44) }.foregroundStyle(.white).overPicture(st)
                .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading).at(box.name, st).slides(.top)
            ClubButton(glyph: .gear, id: "homeSet", label: "options", word: .options, live: true) { app.showOptions() }.at(box.settings, st).slides(.top)
            GlassBar(bar: box.bar, id: "titleGo", label: "play hole \(n)", live: true, leading: true, action: { app.go(.hole(key)) }) {
                BarButton(id: "homeCourses", label: "worlds, on world \(here), \(Int(done * 100)) percent done", gap: 12, action: { app.go(.worlds) }) {
                    Ic(.emblem(course: here), 50)
                    Named(.world) { Fig(here, 44); Gauge(share: done) }
                }.at(box.bar.segs[0], st)
                BarButton(id: "homeShop", label: "pro shop, \(app.progress.coins) coins, \(app.goldBalls) gold balls", gap: 10, action: { app.go(.shop) }) {
                    // a putter's picture is mostly head: that is what is shown
                    if let p = prize { ShopImage(id: p.id, width: st.s((p.putter ? 104 : 120) * box.bar.k)).frame(width: st.s(80 * box.bar.k), height: st.s(77 * box.bar.k)).clipped() } else { Ic(.bag, 50) }
                    Named(.shop) { Amount(.coin, app.progress.coins, 41) }
                }.at(box.bar.segs[1], st)
            } end: {
                Stacked(.hole, n, 66, label: 25)
                PlayMark(54)
            }
            .slides(.bottom)
        }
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
