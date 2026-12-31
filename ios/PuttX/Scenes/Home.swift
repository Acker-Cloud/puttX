// Home: the hole you would carry on with, live (Render/HomeDirector.swift), its number on one side of the flag and the
// world's character on the other. Over it only the name, and one bar of glass: play, at the left and in gold, with the hole
// it plays; the climb through the ten worlds; the hole of the day, small and alive; and the thing in the shop you are nearest
// to. Boxes from ClubLayout.home.
import SwiftUI
import PuttXCore

struct TitleView: View {
    @Environment(AppModel.self) private var app
    @Environment(\.stage) private var st
    var body: some View {
        let box = ClubLayout(st).home, carry = app.carryOn, c = Catalog.course(of: carry), many = app.isParty
        let hole = many ? app.catalog.holes(course: c).first : app.catalog.hole(carry), n = hole.map { Catalog.number(of: $0.key) } ?? 1
        let stars = app.catalog.worldOrder.flatMap(app.catalog.courses(ofWorld:)).reduce(0) { $0 + app.progress.stars(course: $1, catalog: app.catalog) }
        let stage = Theatre.shared, at = box.stand, world = CastInfo.cast(of: c, app.catalog), prize = NearestPrize.of(app.progress, shop: .shared)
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
                BarButton(id: "homeProfile", label: "profiles", action: { app.go(.profiles) }) { Ic(.user); Fig(app.slot, Club.fig) }.at(box.profile, st)
                PlateButton(glyph: .gear, id: "homeSet", label: "settings") { app.showOptions() }.at(box.settings, st)
            }
            .slides(.top)
            GlassBar(bar: box.bar, id: "titleGo", label: many ? "play, \(app.progress.players) players" : "play hole \(n)", live: true, leading: true, action: { app.playOn() }) {
                BarButton(id: "homeCourses", label: "worlds, \(stars) stars", action: { app.go(.worlds) }) { ClimbSteps(climb: Ascent(app.progress, world: app.catalog.world(of: c), catalog: app.catalog)) }.at(box.bar.segs[0], st)
                DailyButton().at(box.bar.segs[1], st)
                BarButton(id: "homeShop", label: "pro shop, \(app.progress.coins) coins, \(app.goldBalls) gold balls" + (prize.map { $0.ready ? "" : ", \($0.price - $0.have) short of the next" } ?? ""), action: { app.go(.shop) }) { PrizeFace(prize: prize, coins: app.progress.coins) }.at(box.bar.segs[2], st)
            } end: {
                if many { PartyBalls(n: app.progress.players, size: 40, rim: true) } else if let hole { HoleMap(hole, 77, .accent, snug: true) }
                Stacked(.hole, n, 60)
                PlayMark()
            }
            .slides(.bottom)
        }
        .onAppear { show(hole); Theatre.shared.covered = app.optionsOpen }
        .onChange(of: app.optionsOpen) { Theatre.shared.covered = app.optionsOpen }
        .onChange(of: hole?.key) { show(hole) }
        .onChange(of: app.progress.neon) { show(hole) }
    }
    private func show(_ hole: Hole?) {
        guard app.staged, let hole else { return }
        Theatre.shared.open(HomeDirector(hole: hole, night: app.progress.neon, flag: GoldWorn(app.progress, shop: .shared, party: app.party != nil).flag, ball: app.progress.wornGear("ball", shop: .shared), look: "\(app.progress.hand) \(Int(st.size.width * st.scale))"))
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

/// ten worlds, ten steps, as high as they stand on the way up (Climb): gold as far as you have come, and a flag where you are
private struct ClimbSteps: View {
    @Environment(\.stage) private var st
    @Environment(\.figScale) private var k
    let climb: Ascent
    var body: some View {
        let w = st.s(17 * k), gap = st.s(5.5 * k), low = st.s(15 * k), high = st.s(63 * k), n = climb.done.count, flag = st.s(25 * k)
        HStack(alignment: .bottom, spacing: gap) {
            ForEach(climb.done.indices, id: \.self) { i in
                let h = low + (high - low) * CGFloat(Climb.height(i + 1) / Climb.height(n)), d = climb.done[i], here = i == climb.at
                Step().fill(.white.opacity(here ? 0.34 : 0.2)).frame(width: w, height: h)
                    .overlay(alignment: .bottom) { if d > 0 { Step().fill(Club.earned).mask(alignment: .bottom) { Rectangle().frame(height: h * max(0.12, d)) } } }
                    .overlay(alignment: .top) {
                        // the pole stands on the step's top
                        if here { Pennant().fill(.white).frame(width: flag * 0.8, height: flag).offset(x: flag * 0.28, y: -flag - 1) }
                    }
            }
        }
        .padding(.top, flag * 0.5).accessibilityHidden(true)
    }
    private struct Step: Shape { func path(in r: CGRect) -> Path { let c = min(r.height * Club.slant, r.width * 0.4); return Path { $0.addLines([CGPoint(x: r.minX + c, y: r.minY), CGPoint(x: r.maxX, y: r.minY), CGPoint(x: r.maxX - c * 0.4, y: r.maxY), CGPoint(x: r.minX, y: r.maxY)]); $0.closeSubpath() } } }
    private struct Pennant: Shape {
        func path(in r: CGRect) -> Path {
            Path { p in
                p.addRect(CGRect(x: r.minX, y: r.minY, width: max(1.5, r.width * 0.11), height: r.height))
                p.addLines([CGPoint(x: r.minX, y: r.minY), CGPoint(x: r.maxX, y: r.minY + r.height * 0.27), CGPoint(x: r.minX, y: r.minY + r.height * 0.54)]); p.closeSubpath()
            }
        }
    }
}

/// the hole of the day: the hole itself from above, small, its obstacles going about their way and a ball on its line; the
/// days in a row beside it, and a tick once today's is played
private struct DailyButton: View {
    @Environment(AppModel.self) private var app
    @Environment(\.stage) private var st
    @Environment(\.figScale) private var k
    var body: some View {
        let d = app.dailyToday, done = d.best != nil, live = d.streak ?? 0
        BarButton(id: "dailyBtn", label: "hole of the day" + (done ? ", done" : "") + (live > 0 ? ", \(live) days in a row" : ""), gap: 12, action: { app.playDaily() }) {
            if let h = app.catalog.hole(d.key) { LiveMap(hole: h, size: 88, running: !app.optionsOpen) }
            VStack(spacing: st.s(10 * k)) {
                ZStack { Ic(.cal, 33).opacity(done ? 0 : 1); if done { CheckMark(33).foregroundStyle(Club.earned) } }
                // today last: a tick for each day the streak covers
                Ticks((0..<7).reversed().map { live > 0 && (done ? $0 < live : $0 >= 1 && $0 <= live) }, height: 7).frame(width: st.s(62 * k))
            }
        }
    }
}
/// a hole's drawing with its life on it
private struct LiveMap: View {
    @Environment(\.stage) private var st
    @Environment(\.figScale) private var scale
    @Environment(\.accessibilityReduceMotion) private var still
    let hole: Hole, size: CGFloat, running: Bool
    @State private var line: DemoLine?
    @State private var since = Date.now
    var body: some View {
        let side = st.s(size * scale), map = HoleMap(hole, size)
        map.overlay {
            if !still {
                TimelineView(.animation(minimumInterval: 1 / 30, paused: !running || ProcessInfo.processInfo.isLowPowerModeEnabled)) { now in
                    Canvas { ctx, s in life(ctx, map.plan(s.width)?.to, s.width / 96, now.date.timeIntervalSince(since)) }.frame(width: side, height: side)
                }
            }
        }
        .task(id: hole.key) {
            guard !still else { return }
            since = .now; line = nil
            let h = hole
            while !Task.isCancelled {
                let from = Date.now.timeIntervalSince(since) + 1.6
                guard let d = await Task.detached(priority: .utility, operation: { DemoLine.plan(h, after: from) }).value, !Task.isCancelled else { return }
                line = d
                try? await Task.sleep(for: .seconds(max(1, d.end + 3 - Date.now.timeIntervalSince(since))))
            }
        }
    }
    private func life(_ ctx: GraphicsContext, _ to: ((Vec2) -> CGPoint)?, _ s: CGFloat, _ t: Double) {
        guard let to else { return }
        for m in hole.data.movers {
            let q = m.state(at: t)
            for b in q.bars { ctx.stroke(Path { $0.move(to: to(Vec2(b.ax, b.az))); $0.addLine(to: to(Vec2(b.bx, b.bz))) }, with: .color(Club.accent), style: StrokeStyle(lineWidth: 3.4 * s, lineCap: .round)) }
            if q.bars.isEmpty, let r = m.r { let c = to(Vec2(q.x, q.z)), e = to(Vec2(q.x + r, q.z)), d = max(2.4 * s, hypot(e.x - c.x, e.y - c.y)); ctx.fill(Path(ellipseIn: CGRect(x: c.x - d, y: c.y - d, width: 2 * d, height: 2 * d)), with: .color(Club.accent)) }
        }
        guard let line, t > line.start - 1.2 else { return }
        let b = line.ball(at: t), gone = t - line.end, p = to(Vec2(b.at.x, b.at.z)), r = 3.6 * s * max(0, 1 - max(0, gone) / 0.25)
        guard !b.hidden, r > 0 else { return }
        ctx.fill(Path(ellipseIn: CGRect(x: p.x - r, y: p.y - r, width: 2 * r, height: 2 * r)), with: .color(.white))
    }
}

/// what you are nearest to: its picture, the coins you have, and how far along they are to its price
private struct PrizeFace: View {
    @Environment(\.stage) private var st
    @Environment(\.figScale) private var k
    let prize: NearestPrize?, coins: Int
    var body: some View {
        if let p = prize {
            // a putter's picture is mostly head: that is what is shown
            ShopImage(id: p.id, width: st.s((p.putter ? 104 : 120) * k)).frame(width: st.s(82 * k), height: st.s(77 * k)).clipped()
            VStack(alignment: .leading, spacing: st.s(11 * k)) {
                HStack(alignment: .bottom, spacing: 6) { Money(.coin, 30); Fig(coins, 41); if !p.ready { Of(p.price, 27.5) } }
                Capsule().fill(.white.opacity(0.22)).frame(width: st.s(150 * k), height: st.s(8 * k))
                    .overlay(alignment: .leading) { Capsule().fill(Club.earned).frame(width: st.s(150 * k) * max(0.05, p.share)) }
            }
        } else { Amount(.coin, coins) }
    }
}
