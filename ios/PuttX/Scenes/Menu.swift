// The main menu: every way to play in one column, over the hole you would carry on with (Render/HomeDirector.swift), whose flag
// and character stand clear of it. Each has its name and, under it, what it is. Career is the large one, in gold, and says where
// you are. Under it the two that are one hole at a time: quick play, any hole you have reached (Scenes/Picker.swift), and the
// hole of the day, with today's page of the calendar. Then multiplayer, two to four on one phone, and Cosmic and Par 2, courses of
// their own. In the corner who is playing, which a tap changes, and the shop and the options. Then the screens behind two of
// those: who plays together and where, and who you are. Boxes from ClubLayout.
import SwiftUI
import PuttXCore

struct MenuView: View {
    @Environment(AppModel.self) private var app
    @Environment(\.stage) private var st
    var body: some View {
        let box = ClubLayout(st).menu, p = app.progress, key = app.carryOn, c = Catalog.course(of: key), who = app.name(app.slot, p)
        ZStack(alignment: .topLeading) {
            HomeScene(menu: true)
            Wordmark().overPicture(st).frame(maxWidth: .infinity, alignment: .leading).at(box.logo, st).slides(.top)
            Group {
                Button { app.go(.profiles) } label: {
                    // the picture and the words stand in the middle together, as far from either end
                    HStack(spacing: st.s(box.beside)) {
                        Portrait(world: app.face(p), size: box.face)
                        VStack(alignment: .leading, spacing: st.s(11)) {
                            Snug { Fig(who, 30) }
                            Fig(Lab.Word.switchPlayer.rawValue, 20).opacity(0.86)
                        }
                        .frame(width: st.s(20) * Ink.figure(Lab.Word.switchPlayer.rawValue, even: false).width, alignment: .leading)
                    }
                }
                .buttonStyle(ClubButtonStyle(live: true, leans: true)).tag("homeProfile", "\(who) is playing, switch player").at(box.player, st)
                Plate(boxes: [box.shop, box.options], live: true, raised: true) {
                    PlateButton(glyph: .bag, word: .shop, id: "homeShop", label: "pro shop, \(p.coins) coins, \(app.goldBalls) gold balls") { app.go(.shop) }.at(box.shop, st)
                    PlateButton(glyph: .gear, word: .options, id: "homeSet", label: "options") { app.showOptions() }.at(box.options, st)
                }
            }
            .slides(.top)
            Group {
                Button { app.career() } label: {
                    HStack(spacing: 0) {
                        VStack(alignment: .leading, spacing: st.s(20)) {
                            Fig(Lab.Word.career.rawValue, 68)
                            Snug { HStack(spacing: 14) { Labelled(.world, app.catalog.world(of: c), 30, label: 24); Labelled(.course, app.catalog.badge(c), 30, label: 24); Labelled(.hole, Catalog.number(of: key), 30, label: 24) } }
                        }
                        Spacer(minLength: 12)
                        PlayMark(56)
                    }
                    .padding(.horizontal, st.s(28)).frame(maxWidth: .infinity, maxHeight: .infinity)
                }
                .buttonStyle(ClubButtonStyle(kind: .accent, leans: true)).tag("career", "career, world \(app.catalog.world(of: c)), course \(app.catalog.badge(c)), hole \(Catalog.number(of: key))").at(box.career, st)
                tile(.quick, Lab.Word.anyHole.rawValue, "quickPlay", "quick play, pick any hole you have reached", box.quick, { app.go(.pick) }) { Ic(.flag, 38) }
                daily(box.daily)
                tile(.multi, Lab.Word.two.rawValue, "multi", "multiplayer, two to four players on this phone", box.multi, low: true, { app.go(.multi) }) { PartyBalls(n: 4, size: 30) }
                tile(.cosmic, extra(Catalog.bonus, .retro), "bonusBtn", "cosmic, \(p.stars(course: Catalog.bonus, catalog: app.catalog)) stars", box.cosmic, low: true, { app.go(.map(Catalog.bonus)) }) { Ic(.emblem(course: Catalog.bonus), 36) }
                tile(.par2, extra(Catalog.classic, .easy), "classicBtn", "par 2, \(p.stars(course: Catalog.classic, catalog: app.catalog)) stars", box.par2, low: true, { app.go(.map(Catalog.classic)) }) { Ic(.emblem(course: Catalog.classic), 36) }
            }
            .slides(.leading, by: 200)
        }
    }
    private func extra(_ c: Int, _ kind: Lab.Word) -> String { "\(app.catalog.holes(course: c).count) \(kind.rawValue)" }
    /// today's page of the calendar and what the first finish pays, or a tick once that is in; the days in a row when there are any
    private func daily(_ r: CGRect) -> some View {
        let d = app.dailyToday, done = d.best != nil, days = d.streak ?? 0
        return tile(.daily, (done ? Lab.Word.newTomorrow : .newDaily).rawValue, "dailyBtn", "hole of the day" + (done ? ", done" : ", pays \(Daily.pay) coins") + (days > 0 ? ", \(days) days in a row" : ""), r, { app.playDaily() }) {
            HStack(spacing: st.s(12)) {
                CalendarPage(day: Daily.calendar.component(.day, from: .now), size: 38)
                if done { CheckMark(34).foregroundStyle(Club.earned) } else { Amount(won: .coin, Daily.pay, 32) }
                if days > 0 { HStack(spacing: st.s(5)) { Ic(.flame, 30).foregroundStyle(Club.earned); Fig(days, 32) } }
            }
        }
    }
    private func tile<Mark: View>(_ word: Lab.Word, _ what: String, _ id: String, _ label: String, _ r: CGRect, low: Bool = false, _ action: @escaping () -> Void, @ViewBuilder _ mark: () -> Mark) -> some View {
        let m = mark()
        return Button(action: action) {
            VStack(spacing: st.s(low ? 9 : 12)) {
                Snug { m }.frame(height: st.s(low ? 32 : 38))
                Snug { Fig(word.rawValue, low ? 23 : 27.5) }
                Snug { Fig(what, 20).opacity(0.78) }.padding(.top, -st.s(low ? 1 : 2))
            }
            .padding(.horizontal, st.s(low ? 5 : 12)).frame(maxWidth: .infinity, maxHeight: .infinity)
        }
        .buttonStyle(ClubButtonStyle(live: true, leans: true)).tag(id, label).at(r, st)
    }
}

/// today's page of the calendar
struct CalendarPage: View {
    @Environment(\.stage) private var st
    @Environment(\.figScale) private var k
    /// stage px: how tall it is
    let day: Int, size: CGFloat
    var body: some View {
        let h = st.s(size * k), w = h * 0.95
        VStack(spacing: 0) {
            Club.under.frame(height: h * 0.26)
            Fig(day, size * 0.66).foregroundStyle(Club.ink).frame(maxWidth: .infinity, maxHeight: .infinity)
        }
        .frame(width: w, height: h).background(.white).clipShape(RoundedRectangle(cornerRadius: h * 0.16, style: .continuous)).accessibilityHidden(true)
    }
}

/// the name: golf's own labels apart, the one place with letters on screen
struct Wordmark: View {
    @Environment(\.worldTint) private var tint
    var body: some View {
        // the pair's own gap between the T and the X, by ink
        HStack(spacing: 1) { Fig("PUTT", 63.25).foregroundStyle(.white); Fig("X", 63.25).foregroundStyle(tint) }
            .accessibilityElement(children: .ignore).tag("metalLogo", "PuttX")
    }
}

/// who somebody is: their character in a round window on its own sky
struct Portrait: View {
    @Environment(\.stage) private var st
    let world: Int, size: CGFloat
    var body: some View {
        let d = st.s(size)
        SkyView(course: world, night: false).frame(width: d, height: d)
            .overlay { FaceIcon(world: world, size: size * 0.98).offset(y: d * 0.06) }
            .clipShape(Circle())
            .overlay { Circle().strokeBorder(LinearGradient(colors: [.white.opacity(0.55), .white.opacity(0.18)], startPoint: .top, endPoint: .bottom), lineWidth: 1.5) }
            .accessibilityHidden(true)
    }
}
/// a world's character, small: whose page or button it is. `size` is the height of the whole figure, stage px
struct FaceIcon: View {
    @Environment(\.stage) private var st
    @Environment(\.figScale) private var k
    @Environment(\.displayScale) private var scale
    let world: Int, size: CGFloat
    @State private var image: UIImage?
    var body: some View {
        let h = st.s(size * k), share = CastStore.shared.share(h * scale), name = CastInfo.buddy(world, .idle)
        Color.clear.frame(width: h, height: h * 0.7).overlay {
            if let i = image ?? CastStore.shared.now(name, share) { Image(uiImage: i).resizable().scaledToFit().frame(height: h * 1.33).fixedSize().offset(y: -h * 0.1) }
        }
        .task(id: world) { image = await CastStore.shared.load(name, share) }
        .accessibilityHidden(true)
    }
}

// MARK: multiplayer
/// two, three or four, each with a ball of their own, taking turns on one phone; and the course they play, from its first tee
struct MultiView: View {
    @Environment(AppModel.self) private var app
    @Environment(\.stage) private var st
    @State private var chosen: Int?

    /// the course you are on, the two that are always open, then the others you have reached
    private var courses: [Int] {
        let yours = Catalog.course(of: app.carryOn)
        return [yours, Catalog.classic, Catalog.bonus].filter(app.open(course:)) + app.catalog.worldOrder.flatMap(app.catalog.courses(ofWorld:)).filter { $0 != yours && app.open(course: $0) }
    }
    var body: some View {
        let box = ClubLayout(st).multi, list = courses, c = chosen ?? list[0], n = max(2, app.progress.players), holes = app.catalog.holes(course: c)
        ZStack(alignment: .topLeading) {
            Backdrop(course: c, dim: 0.3)
            ClubButton(glyph: .back, id: "multiBack", label: "main menu") { app.go(.title) }.at(box.back, st)
            Fig(Lab.Word.multi.rawValue, 36).foregroundStyle(.white).overPicture(st).frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading).at(box.name, st)
            Segment(count: 3, on: n - 2) { i, on in
                Button { app.setPlayers(i + 2); Haptics.select() } label: { VStack(spacing: st.s(9)) { Fig(i + 2, 44).foregroundStyle(on ? Club.onAccent : .white); Fig(Lab.Word.players.rawValue, 20).opacity(0.86) }.frame(maxWidth: .infinity, maxHeight: .infinity) }
                    .buttonStyle(ClubButtonStyle(kind: .clear, feel: .toggle)).tag("partyN\(i + 2)", "\(i + 2) players").accessibilityAddTraits(on ? .isSelected : [])
            }
            .at(box.count, st)
            ScrollView(.horizontal) {
                LazyHStack(spacing: 8) { ForEach(list, id: \.self) { card($0, on: $0 == c, box.card) } }.padding(.horizontal, st.s(box.strip.minX))
            }
            .scrollIndicators(.hidden).scrollClipDisabled().frame(width: st.s(st.w), height: st.s(box.strip.height)).offset(y: st.s(box.strip.minY))
            GlassBar(bar: box.bar, id: "multiGo", label: "play, \(n) players", live: true, action: { app.startParty(n, course: c) }) {
                Snug {
                    HStack(spacing: 24) {
                        if app.catalog.isExtra(c) { CourseMark(c: c) } else { Labelled(.world, app.catalog.world(of: c), Club.fig); Labelled(.course, app.catalog.badge(c), Club.fig) }
                        Hair(length: 44)
                        Labelled(.holes, holes.count, Club.fig); Labelled(.par, holes.reduce(0) { $0 + $1.par }, Club.fig)
                    }
                }
                .foregroundStyle(.white).padding(.horizontal, 12).at(box.bar.segs[0], st)
            } end: { PartyBalls(n: n, size: 44, rim: true); PlayMark(54) }
        }
        .environment(\.worldTint, app.tint(course: c))
    }
    private func card(_ c: Int, on: Bool, _ size: CGSize) -> some View {
        Button { withAnimation(Club.ease(Club.state)) { chosen = c }; SFX.tick(); Haptics.select() } label: {
            SkyView(course: c, night: false).overlay { SliceView(course: c, number: app.catalog.badge(c), at: st.pt(size.width * 0.5, size.height * 0.56), width: st.s(min(size.width * 0.88, size.height * 1.5)), lead: on, hops: on) }.clipped()
                .overlay(alignment: .bottom) { LinearGradient(colors: [Club.ink.opacity(0), Club.ink.opacity(0.72)], startPoint: .top, endPoint: .bottom).frame(height: st.s(96)) }
                .overlay(alignment: .bottom) {
                    Snug { HStack(spacing: 12) { if app.catalog.isExtra(c) { Fig(Lab.Word.extra(c).rawValue, 34) } else { Labelled(.world, app.catalog.world(of: c), 34, label: 22); Labelled(.course, app.catalog.badge(c), 34, label: 22) } } }.padding(14)
                }
                .foregroundStyle(.white).frame(width: st.s(size.width), height: st.s(size.height)).pictureCard(st, on: on)
        }
        .buttonStyle(ClubButtonStyle(kind: .clear, feel: .card)).environment(\.worldTint, app.tint(course: c)).zIndex(on ? 1 : 0)
        .tag("multi\(c)", app.catalog.isExtra(c) ? Lab.Word.extra(c).rawValue.lowercased() : "world \(app.catalog.world(of: c)), course \(app.catalog.badge(c))").accessibilityAddTraits(on ? .isSelected : [])
    }
}

// MARK: who you are
/// a name, which can stay as it is, and one of the ten worlds' characters
struct EditorView: View {
    @Environment(AppModel.self) private var app
    @Environment(\.stage) private var st
    let slot: Int
    @State private var name = ""
    @State private var face = 1
    @FocusState private var typing: Bool
    var body: some View {
        let box = ClubLayout(st).editor
        ZStack(alignment: .topLeading) {
            Backdrop(course: face, dim: 0.34)
            Color.clear.contentShape(Rectangle()).ignoresSafeArea().onTapGesture { typing = false }.accessibilityHidden(true)
            ClubButton(glyph: .back, id: "editorBack", label: "back, changing nothing") { app.go(app.editorFrom) }.at(box.back, st)
            TextField("", text: $name, prompt: Text("\(Lab.Word.player.rawValue) \(slot)").foregroundStyle(.white.opacity(0.5)))
                .font(.custom(Figures.name, fixedSize: st.s(50))).foregroundStyle(.white).tint(Club.accent)
                .textInputAutocapitalization(.characters).autocorrectionDisabled().submitLabel(.done).focused($typing).onSubmit { typing = false }
                .onChange(of: name) { let n = PlayerName.typed(name); if n != name { name = n } }
                .padding(.leading, st.s(22)).padding(.trailing, st.s(64)).frame(maxWidth: .infinity, maxHeight: .infinity).glass(st, live: true)
                .overlay(alignment: .trailing) { PencilMark(34).foregroundStyle(.white.opacity(0.62)).padding(.trailing, st.s(22)).allowsHitTesting(false) }
                .contentShape(Rectangle()).onTapGesture { typing = true }.tag("playerName", "name").at(box.name, st)
            Button { app.named(slot, name, face) } label: { CheckMark(47) }.buttonStyle(ClubButtonStyle(kind: .accent)).tag("editorDone", "done").at(box.done, st)
            ForEach(1...10, id: \.self) { w in cell(w, box.faces[w - 1]) }
        }
        .environment(\.worldTint, app.tint(course: face))
        .onAppear { let p = app.load(slot); name = p?.name ?? ""; face = app.face(p); typing = ProcessInfo.processInfo.arguments.contains("-typing") }
    }
    private func cell(_ w: Int, _ r: CGRect) -> some View {
        let on = w == face, unit = min(r.height * 0.78, r.width * 0.72), box = CGSize(width: st.s(r.width), height: st.s(r.height))
        return Button { withAnimation(Club.ease(Club.state)) { face = w }; typing = false; SFX.boing(2); Haptics.select() } label: {
            SkyView(course: w, night: false)
                .overlay { CastStage(actors: [CastActor(id: "buddy", world: w, kind: .buddy, x: box.width / 2, ground: box.height * 0.9, unit: st.s(unit), act: .stand(delay: 0.05 * Double(w % 5), seed: Double(w) * 1.3, hops: on ? 14 : 0))]) }
                .frame(width: box.width, height: box.height).pictureCard(st, on: on)
        }
        .buttonStyle(ClubButtonStyle(kind: .clear, feel: .card)).environment(\.worldTint, Club.accent).tag("face\(w)", "character \(w)").accessibilityAddTraits(on ? .isSelected : []).zIndex(on ? 1 : 0).at(r, st)
    }
}

// MARK: marks the sprite does not have
/// a die: any hole at all
struct DiceMark: View {
    @Environment(\.stage) private var st
    @Environment(\.figScale) private var k
    let size: CGFloat
    init(_ size: CGFloat) { self.size = size }
    var body: some View {
        let s = st.s(size * k), pip = s * 0.17
        RoundedRectangle(cornerRadius: s * 0.24, style: .continuous).fill(.foreground)
            .overlay { ForEach(0..<5) { i in let p = [(0.27, 0.27), (0.73, 0.27), (0.5, 0.5), (0.27, 0.73), (0.73, 0.73)][i]; Circle().frame(width: pip, height: pip).position(x: s * p.0, y: s * p.1).blendMode(.destinationOut) } }
            .compositingGroup().frame(width: s, height: s).rotationEffect(.degrees(-9)).accessibilityHidden(true)
    }
}
/// two arrows, there and back: somebody else
struct SwapMark: View {
    @Environment(\.stage) private var st
    @Environment(\.figScale) private var k
    let size: CGFloat
    init(_ size: CGFloat) { self.size = size }
    var body: some View {
        let s = st.s(size * k), u = s / 24
        Path {
            $0.move(to: CGPoint(x: 3 * u, y: 8 * u)); $0.addLine(to: CGPoint(x: 20 * u, y: 8 * u)); $0.addLines([CGPoint(x: 15 * u, y: 3 * u), CGPoint(x: 20.5 * u, y: 8 * u), CGPoint(x: 15 * u, y: 13 * u)])
            $0.move(to: CGPoint(x: 21 * u, y: 17 * u)); $0.addLine(to: CGPoint(x: 4 * u, y: 17 * u)); $0.addLines([CGPoint(x: 9 * u, y: 12 * u), CGPoint(x: 3.5 * u, y: 17 * u), CGPoint(x: 9 * u, y: 22 * u)])
        }
        .stroke(.foreground, style: StrokeStyle(lineWidth: 2.6 * u, lineCap: .round, lineJoin: .round)).frame(width: s, height: s).accessibilityHidden(true)
    }
}
/// a pencil: change this
struct PencilMark: View {
    @Environment(\.stage) private var st
    @Environment(\.figScale) private var k
    let size: CGFloat
    init(_ size: CGFloat) { self.size = size }
    var body: some View {
        let s = st.s(size * k), u = s / 24
        ZStack {
            Path { $0.addLines([CGPoint(x: 4 * u, y: 20 * u), CGPoint(x: 5 * u, y: 15.5 * u), CGPoint(x: 16.5 * u, y: 4 * u), CGPoint(x: 20 * u, y: 7.5 * u), CGPoint(x: 8.5 * u, y: 19 * u)]); $0.closeSubpath() }.stroke(.foreground, style: StrokeStyle(lineWidth: 2.3 * u, lineJoin: .round))
            Path { $0.move(to: CGPoint(x: 13.5 * u, y: 7 * u)); $0.addLine(to: CGPoint(x: 17 * u, y: 10.5 * u)) }.stroke(.foreground, lineWidth: 2.3 * u)
        }
        .frame(width: s, height: s).accessibilityHidden(true)
    }
}
