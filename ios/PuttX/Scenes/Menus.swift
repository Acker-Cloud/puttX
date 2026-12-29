// The menu scenes, after src/game.js section 7: the three profiles, the ten worlds, a world's courses, and
// the options sheet that home, the worlds and the map share. Boxes from ClubLayout.
import SwiftUI
import PuttXCore

// MARK: profiles
/// a paper card per save: its number on a green spine, its ball, stars, coins and furthest world. A new
/// profile tees straight off on the first hole
struct ProfilesView: View {
    @Environment(AppModel.self) private var app
    @Environment(\.stage) private var st
    @State private var armed = 0
    @State private var shakes = 0
    @State private var disarm: Task<Void, Never>?

    var body: some View {
        let box = ClubLayout(st).profiles
        ZStack(alignment: .topLeading) {
            RoomBackground()
            ClubButton(glyph: .back, id: "profilesBack", label: "title") { app.go(.title) }.at(box.back, st)
            ForEach(1...AppModel.slots, id: \.self) { n in profile(n, box) }
        }
    }

    @ViewBuilder private func profile(_ n: Int, _ box: ClubLayout.Profiles) -> some View {
        let p = app.load(n), used = p?.started ?? false, card = box.cards[n - 1]
        Button {
            app.useSlot(n)
            if used { app.go(.worlds) } else { app.go(.hole(app.catalog.allCourses[0].description + "-1")) }
        } label: {
            if let p, used { usedCard(n, p, card.size, spine: box.spine) } else { emptyCard(n, card.size, spine: box.spine) }
        }
        .buttonStyle(ClubButtonStyle(kind: .clear, size: card.size, radius: Club.rXl))
        .ringed(used && n == app.slot, st)
        .tag("pcard\(n)", used ? "profile \(n)" : "new profile \(n)").at(card, st).popIn(Double(n - 1) * 0.07)
        if let p, used {
            let next = p.nextHole(catalog: app.catalog), many = p.players > 1 && next != nil, row = box.party[n - 1]
            ClubButton(glyph: .bin, id: "bin\(n)", label: armed == n ? "tap again to erase profile \(n)" : "erase profile \(n)", kind: armed == n ? .claret : .paper) { tapBin(n) }
                .modifier(Shake(n: armed == n ? shakes : 0)).at(many ? row.bin : box.bins[n - 1], st)
            if let next {
                // a profile set to two or more carries on by teeing that course off as a party
                let r = many ? row.play : box.plays[n - 1]
                Button {
                    app.useSlot(n)
                    if app.isParty { app.startParty(app.progress.players, course: Catalog.course(of: next)) } else { app.go(.hole(next)) }
                } label: {
                    HStack(spacing: st.s(many ? 4 : 8)) {
                        Ic(.play, many ? 28 : 36)
                        Text("\(many ? 1 : Catalog.number(of: next))").font(Club.font(many ? 32 : 38, .bold, st))
                    }
                }
                .buttonStyle(ClubButtonStyle(kind: .green, size: r.size))
                .tag("cont\(n)", "carry on with profile \(n)" + (many ? ", \(p.players) players" : "")).at(r, st)
                // says how many are playing, and opens that profile's options to change it
                if many {
                    ClubButton(glyph: .users, id: "who\(n)", label: "\(p.players) players, profile \(n)") { app.useSlot(n); app.showOptions() }
                        .badge("\(p.players)", st).at(row.players, st)
                }
            }
        }
    }

    private func usedCard(_ n: Int, _ p: PlayerProgress, _ size: CGSize, spine: CGFloat) -> some View {
        // what is left under the spine: the ball, one line of totals, the furthest world
        let left = size.height - spine, ball = min(132, left - (left < 330 ? 170 : 200)), world = p.worlds.filter { !app.catalog.isExtra($0) }.map(app.catalog.world(of:)).max() ?? 1
        return VStack(spacing: 0) {
            Text("\(n)").font(Club.font(spine < 70 ? 36 : 44, .bold, st)).foregroundStyle(Club.ivory50)
                .frame(maxWidth: .infinity).frame(height: st.s(spine)).background(Club.greenFace).overlay(alignment: .bottom) { Rectangle().fill(Club.brass400).frame(height: st.s(2)) }
            Spacer(minLength: 0)
            BallIcon().frame(width: st.s(ball), height: st.s(ball))
            Spacer(minLength: 0)
            HStack(spacing: st.s(10)) {
                Star(34); Text(ScoreText.number(p.holes.values.reduce(0) { $0 + $1.stars })).font(Club.font(36, .bold, st))
                Money(.coin, 30).padding(.leading, st.s(12)); Text(ScoreText.number(p.coins)).font(Club.font(28, .bold, st))
            }
            .lineLimit(1).minimumScaleFactor(0.7).padding(.horizontal, st.s(12))
            Spacer(minLength: 0)
            HStack(spacing: st.s(14)) { Medal(course: world, 56); Text("\(world)").font(Club.font(40, .bold, st)) }
            Spacer(minLength: 0)
        }
        .foregroundStyle(Club.ink900)
        .frame(width: st.s(size.width), height: st.s(size.height)).paperSheet(st)
    }
    private func emptyCard(_ n: Int, _ size: CGSize, spine: CGFloat) -> some View {
        let shape = RoundedRectangle(cornerRadius: st.s(Club.rXl), style: .continuous)
        return ZStack {
            shape.fill(Club.ivory100.opacity(0.6)).e2(st)
            RoundedRectangle(cornerRadius: st.s(Club.rMd), style: .continuous).strokeBorder(Club.brass700.opacity(0.6), style: StrokeStyle(lineWidth: st.s(2), dash: [st.s(8), st.s(7)])).padding(st.s(14))
            Ic(.plus, 72).foregroundStyle(Club.green900)
            Text("\(n)").font(Club.font(spine < 70 ? 36 : 44, .bold, st)).foregroundStyle(Club.green900).frame(height: st.s(spine)).frame(maxHeight: .infinity, alignment: .top).padding(.top, st.s(10))
        }
        .frame(width: st.s(size.width), height: st.s(size.height))
    }

    /// erasing takes two taps: the first arms the bin for three seconds
    private func tapBin(_ n: Int) {
        disarm?.cancel()
        if armed != n {
            armed = n
            withAnimation(.linear(duration: 0.8)) { shakes += 1 }
            disarm = Task { try? await Task.sleep(for: .seconds(3)); if !Task.isCancelled { armed = 0 } }
        } else { armed = 0; app.erase(n) }
    }
}

// MARK: worlds
/// the ten worlds, each a window on one of its holes, with the extras, the coins and the shop along the top
struct WorldsView: View {
    @Environment(AppModel.self) private var app
    @Environment(\.stage) private var st
    /// the course whose picture stands for a world (world 2 looks best from its second course)
    static func window(_ w: Int) -> Int { w == 2 ? 12 : w }

    var body: some View {
        let box = ClubLayout(st).worlds, order = app.catalog.worldOrder, now = app.progress.nextHole(catalog: app.catalog).map { app.catalog.world(of: Catalog.course(of: $0)) }
        let all = order.flatMap(app.catalog.courses(ofWorld:)), stars = all.reduce(0) { $0 + app.progress.stars(course: $1, catalog: app.catalog) }
        ZStack(alignment: .topLeading) {
            RoomBackground()
            ClubButton(glyph: .home, id: "worldsHome", label: "title") { app.go(.title) }.at(box.home, st)
            extra(Catalog.classic, id: "classicBtn", label: "the classic course", box.classic)
            extra(Catalog.bonus, id: "bonusBtn", label: "bonus nine", box.bonus)
            HStack(spacing: st.s(10)) { Star(32); Text(ScoreText.number(stars)); if box.ofAll { Den(all.reduce(0) { $0 + app.catalog.holes(course: $1).count * 3 }) } }
                .chip(st, pad: 14).at(box.stars, st).accessibilityElement(children: .ignore).tag("worldsStars", "\(stars) stars")
            Wallet().at(box.wallet, st)
            ClubButton(glyph: .bag, id: "shopBtn", label: "pro shop") { app.go(.shop) }.at(box.shop, st)
            Group {
                let gear = ClubButton(glyph: .gear, id: "setBtn", label: app.isParty ? "settings, \(app.progress.players) players" : "settings") { app.showOptions() }
                if app.isParty { gear.badge("\(app.progress.players)", st) } else { gear }
            }
            .at(box.settings, st)
            ForEach(Array(order.enumerated()), id: \.element) { i, w in card(w, box.cards[i], foot: box.foot, now: w == now).popIn(Double(i) * 0.03) }
        }
    }

    private func extra(_ c: Int, id: String, label: String, _ r: CGRect) -> some View {
        let has = app.catalog.has(course: c)
        return Button { app.go(.map(c)) } label: {
            HStack(spacing: st.s(r.width < 145 ? 8 : 12)) {
                Medal(course: c, r.width < 145 ? 44 : 52)
                VStack(alignment: .leading, spacing: st.s(2)) {
                    Text("\(app.catalog.holes(course: c).count)").font(Club.font(32, .bold, st))
                    HStack(spacing: st.s(4)) { Star(18); Text("\(app.progress.stars(course: c, catalog: app.catalog))").font(Club.font(20, .medium, st)) }.foregroundStyle(Club.ivory200)
                }
                .fixedSize()   // two digits of stars never shorten to dots on a phone
            }
            .padding(.horizontal, st.s(r.width < 145 ? 10 : 16)).frame(maxWidth: .infinity, alignment: .leading)
        }
        .buttonStyle(ClubButtonStyle(size: r.size)).tag(id, label).at(r, st).opacity(has ? 1 : 0).allowsHitTesting(has).accessibilityHidden(!has)
    }

    private func card(_ w: Int, _ r: CGRect, foot: CGFloat, now: Bool) -> some View {
        let open = app.open(course: w), room = Club.room(w), courses = app.catalog.courses(ofWorld: w), shape = RoundedRectangle(cornerRadius: st.s(Club.rXl), style: .continuous)
        let stars = courses.reduce(0) { $0 + app.progress.stars(course: $1, catalog: app.catalog) }, medal: CGFloat = foot < 70 ? 52 : 64
        return Button { if open { app.go(.world(w)) } } label: {
            VStack(spacing: 0) {
                Still(course: WorldsView.window(w)).grayscale(open ? 0 : 1).brightness(open ? 0 : -0.12)
                    .overlay { if !open { room.mid.opacity(0.62) } }
                    .overlay(alignment: .bottom) { LinearGradient(colors: [.clear, room.lo.opacity(0.78)], startPoint: .top, endPoint: .bottom).frame(height: st.s(90)) }
                HStack(spacing: st.s(6)) {
                    Text("\(w)").font(Club.font(26, .bold, st)).frame(width: st.s(medal + 2))
                    Spacer(minLength: 0)
                    if open { Star(26); Text("\(stars)").font(Club.font(28, .bold, st)) } else { Ic(.lock, 28).opacity(0.8) }
                }
                .padding(.leading, st.s(14)).padding(.trailing, st.s(16)).padding(.bottom, st.s(foot < 70 ? 7 : 12))
                .frame(height: st.s(foot), alignment: .bottom).background(room.head)
                .overlay(alignment: .top) { Rectangle().fill(Club.brass400).frame(height: st.s(2)) }
            }
            .overlay(alignment: .bottomLeading) { Medal(course: w, medal).opacity(1).saturation(open ? 1 : 0.8).padding(.leading, st.s(14)).padding(.bottom, st.s(foot - medal * 0.46)) }
            .overlay(alignment: .bottomTrailing) {
                if open {
                    HStack(spacing: st.s(5)) { ForEach(courses, id: \.self) { c in Capsule().fill(app.finished(course: c) ? Club.brass300 : Club.ivory50.opacity(0.28)).frame(width: st.s(22), height: st.s(6)) } }
                        .padding(.trailing, st.s(16)).padding(.bottom, st.s(foot - (foot < 70 ? 20 : 26)))
                }
            }
            .foregroundStyle(Club.ivory50)
            .frame(width: st.s(r.width), height: st.s(r.height)).clipShape(shape)
            .overlay(shape.strokeBorder(Club.brass300.opacity(0.5), lineWidth: max(0.5, st.s(1))))
            .background(shape.fill(room.mid).e2(st))
        }
        .buttonStyle(ClubButtonStyle(kind: .clear, size: r.size, radius: Club.rXl, locked: !open))
        .ringed(now, st).tag("wcard\(w)", "world \(w)" + (open ? ", \(stars) stars" : ", locked")).at(r, st)
    }
}

// MARK: a world
/// its three courses side by side, the one that holds the next hole standing taller with the ball on it
struct WorldView: View {
    @Environment(AppModel.self) private var app
    @Environment(\.stage) private var st
    let world: Int
    @State private var tracking = false

    var body: some View {
        let cs = app.catalog.courses(ofWorld: world), now = cs.firstIndex { app.open(course: $0) && !app.finished(course: $0) }, box = ClubLayout(st).world(current: now)
        let stars = cs.reduce(0) { $0 + app.progress.stars(course: $1, catalog: app.catalog) }, of = cs.reduce(0) { $0 + app.catalog.holes(course: $1).count * 3 }
        ZStack(alignment: .topLeading) {
            RoomBackground(world: world, course: WorldsView.window(world))
            ClubButton(glyph: .back, id: "worldBack", label: "worlds") { app.go(.worlds) }.at(box.back, st)
            HStack(spacing: st.s(16)) { Medal(course: world, 56); Text("\(world)").font(Club.font(38, .bold, st)) }.chip(st, pad: 14).at(box.badge, st).accessibilityElement(children: .ignore).tag("worldBadge", "world \(world)")
            HStack(spacing: st.s(10)) { Star(32); Text("\(stars)"); Den(of) }.chip(st, pad: 14).at(box.stars, st).accessibilityElement(children: .ignore).tag("worldStars", "\(stars) of \(of) stars")
            ClubButton(glyph: .moon, id: "neonBtn", label: "neon night", kind: app.progress.neon ? .brass : .smoke) { app.toggleNeon(); Haptics.select() }.at(box.night, st)
                .accessibilityAddTraits(app.progress.neon ? .isSelected : [])
            ClubButton(glyph: .trophy, id: "trophyBtn", label: "tracker") { withAnimation(Club.ease(Club.state)) { tracking = true } }.at(box.trophy, st)
            ForEach(Array(cs.enumerated()), id: \.element) { k, c in plaque(c, k, box.plaques[k], foot: box.foot, now: k == now).popIn(Double(k) * 0.08) }
            if tracking { TrackerPanel(world: world) { withAnimation(Club.ease(Club.state)) { tracking = false } }.transition(.opacity) }
        }
    }

    private func plaque(_ c: Int, _ k: Int, _ r: CGRect, foot: CGFloat, now: Bool) -> some View {
        let open = app.open(course: c), hs = app.catalog.holes(course: c), done = app.finished(course: c), crazy = hs.filter(\.data.crazy).count, stars = app.progress.stars(course: c, catalog: app.catalog)
        let shape = RoundedRectangle(cornerRadius: st.s(Club.rXl), style: .continuous), tile: CGFloat = foot < 120 ? 80 : 92
        return Button { if open { app.go(.map(c)) } } label: {
            VStack(spacing: 0) {
                Still(course: c).grayscale(open ? 0 : 1).brightness(open ? 0 : -0.15)
                VStack(alignment: .leading, spacing: st.s(foot < 120 ? 12 : 18)) {
                    HStack(spacing: st.s(10)) {
                        if open { Star(32); Text("\(stars)").font(Club.font(36, .bold, st)) } else { Ic(.lock, 34) }
                        Den(hs.count * 3, ink: Club.ink500)
                        Spacer(minLength: 0)
                        if crazy > 0 { Ic(.w99, 26).foregroundStyle(Club.ink500); Text("\(crazy)").font(Club.font(26, .medium, st)).foregroundStyle(Club.ink500) }
                    }
                    HStack(spacing: st.s(3)) { ForEach(hs, id: \.key) { h in RoundedRectangle(cornerRadius: st.s(2)).fill(app.progress.holes[h.key] != nil ? Club.green600 : Club.brass700.opacity(0.2)).frame(height: st.s(10)) } }
                }
                .foregroundStyle(Club.ink900).opacity(open ? 1 : 0.55)
                .padding(.horizontal, st.s(24)).frame(height: st.s(foot), alignment: .center).padding(.top, st.s(foot < 120 ? 6 : 0))
                .frame(maxWidth: .infinity).background(Paper())
            }
            // the course's number, half on the picture; the next one carries the ball
            .overlay(alignment: .bottomLeading) {
                Text("\(k + 1)").font(Club.font(56, .bold, st)).foregroundStyle(open ? Club.green900 : Club.ink500).frame(width: st.s(tile), height: st.s(tile))
                    .modifier(Tile(open: open))
                    .overlay(alignment: .top) { if now { BallOnTile().frame(width: st.s(36), height: st.s(36)).offset(y: -st.s(32)) } }
                    .padding(.leading, st.s(20)).padding(.bottom, st.s(foot + 14))
            }
            .overlay(alignment: .bottomTrailing) { if now { PlayDisc(size: tile).padding(.trailing, st.s(20)).padding(.bottom, st.s(foot + 14)) } }
            .overlay(alignment: .topTrailing) { if open && done { Tick(size: 36).padding(st.s(16)) } }
            .frame(width: st.s(r.width), height: st.s(r.height)).clipShape(shape).background(shape.fill(Club.paperCell).e3(st))
        }
        .buttonStyle(ClubButtonStyle(kind: .clear, size: r.size, radius: Club.rXl, locked: !open))
        .ringed(now, st).tag("cnode\(k + 1)", "course \(k + 1)" + (open ? ", \(stars) of \(hs.count * 3) stars" : ", locked")).at(r, st)
    }
    private struct Tile: ViewModifier {
        @Environment(\.stage) private var st
        let open: Bool
        func body(content: Content) -> some View { if open { content.brassPlate(st) } else { content.background(RoundedRectangle(cornerRadius: st.s(Club.rLg), style: .continuous).fill(Color(hex: "#CFC7B1"))) } }
    }
    private struct BallOnTile: View {
        var body: some View {
            GeometryReader { g in
                Circle().fill(RadialGradient(stops: [.init(color: .white, location: 0), .init(color: Color(hex: "#F3EEE0"), location: 0.6), .init(color: Color(hex: "#B9AD8B"), location: 1)], center: UnitPoint(x: 0.36, y: 0.3), startRadius: 0, endRadius: g.size.width * 0.75))
                    .shadow(color: .black.opacity(0.4), radius: g.size.width * 0.08, y: g.size.width * 0.08)
            }
        }
    }
}

// MARK: options
/// how many play, sound, neon night, and which hand putts, on a paper sheet over whatever opened it
struct SettingsPanel: View {
    @Environment(AppModel.self) private var app
    @Environment(\.stage) private var st
    let close: () -> Void
    var body: some View {
        let box = ClubLayout(st).options, p = app.progress
        ZStack(alignment: .topLeading) {
            Club.scrim.ignoresSafeArea().onTapGesture(perform: close)
            ZStack(alignment: .topLeading) {
                VStack(spacing: 0) {
                    HeaderBand(room: Club.Room("#1B4532", "#0E2A1F", "#081D15"), height: box.header, pad: 32) { Ic(.gear, 42).foregroundStyle(Club.brass300); FadeLine().padding(.trailing, st.s(88)) }
                    Spacer(minLength: 0)
                }
                .paperSheet(st).at(box.panel, st)
                ClubButton(glyph: .check, id: "setClose", label: "close", kind: .brass, action: close).at(box.close, st)
                // who is playing comes first
                Ic(.users, 46).foregroundStyle(Club.brass600).position(st.pt(box.players.minX - 49, box.players.midY))
                Segment(count: 4, on: p.players - 1) { i, on in
                    Button { app.setPlayers(i + 1); Haptics.select() } label: {
                        VStack(spacing: st.s(12)) {
                            Text("\(i + 1)").font(Club.font(58, .bold, st)).frame(height: st.s(58))
                            HStack(spacing: st.s(7)) { ForEach(0...i, id: \.self) { PartyBall(p: $0, size: st.s(26), numeral: false) } }
                        }
                        .frame(maxWidth: .infinity, maxHeight: .infinity)
                    }
                    .buttonStyle(SegmentPress()).tag("partyN\(i + 1)", i == 0 ? "1 player" : "\(i + 1) players").accessibilityAddTraits(on ? .isSelected : [])
                }
                .at(box.players, st)
                Hair(color: Club.ruleStrong, across: true).frame(width: st.s(box.panel.width - 64)).position(st.pt(box.panel.midX, box.rule))
                // one button each, both states drawn: the plate slides under the one that is on
                duo(.snd, .mute, second: !p.sound, id: "soundBtn", label: p.sound ? "sound on" : "sound off", box.sound) { app.toggleSound() }
                duo(.sun, .moon, second: p.neon, id: "neonSet", label: p.neon ? "neon night on" : "neon night off", box.night) { app.toggleNeon() }
                Segment(count: 2, on: p.hand == "L" ? 0 : 1) { i, on in
                    Button { app.setHand(i == 0 ? "L" : "R"); Haptics.select() } label: { Ic(i == 0 ? .padL : .padR, 48).frame(maxWidth: .infinity, maxHeight: .infinity) }
                        .buttonStyle(SegmentPress()).tag(i == 0 ? "handL" : "handR", i == 0 ? "left handed" : "right handed").accessibilityAddTraits(on ? .isSelected : [])
                }
                .at(box.hand, st)
            }
            .modifier(RiseIn(t: Club.sheet))
        }
        .accessibilityAddTraits(.isModal)
    }
    private func duo(_ a: ClubGlyph, _ b: ClubGlyph, second: Bool, id: String, label: String, _ r: CGRect, _ action: @escaping () -> Void) -> some View {
        Button { action(); Haptics.select() } label: { Segment(count: 2, on: second ? 1 : 0) { i, _ in Ic(i == 0 ? a : b, 48).frame(maxWidth: .infinity, maxHeight: .infinity) } }
            .buttonStyle(SegmentPress()).tag(id, label).at(r, st)
    }
}
/// a segment's cell: the click on press; the plate does the rest
struct SegmentPress: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View { configuration.label.contentShape(Rectangle()).onChange(of: configuration.isPressed) { _, down in if down { SFX.tap() } } }
}

/// a card that presses down a little when touched
struct PressDown: ButtonStyle {
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    /// a locked thing boinks and stays put, as on the web
    var locked = false
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .scaleEffect(x: configuration.isPressed && !reduceMotion && !locked ? 0.97 : 1, y: configuration.isPressed && !reduceMotion && !locked ? 0.93 : 1, anchor: .bottom)
            .offset(y: configuration.isPressed && !locked ? 4 : 0)
            .animation(.spring(response: 0.18, dampingFraction: 0.6), value: configuration.isPressed)
            .onChange(of: configuration.isPressed) { _, down in
                guard down else { return }
                if locked { SFX.boink() } else { SFX.tap(); Haptics.tap() }
            }
    }
}
