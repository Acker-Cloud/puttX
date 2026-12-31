// The menu scenes: the three profiles, the ten worlds, a world's courses, and the options sheet that home and the
// map share (docs/design/glass/5-worlds, 6-world, a-options). Pictures of the courses, with a number and a star
// count on each. Boxes from ClubLayout.
import SwiftUI
import PuttXCore

extension Catalog {
    /// the number beside a course's emblem: 1 to 3 in its world, or how many holes an extra has
    func badge(_ c: Int) -> Int { isExtra(c) ? holes(course: c).count : (courses(ofWorld: world(of: c)).firstIndex(of: c) ?? 0) + 1 }
}

// MARK: profiles
/// a card per save: a picture of the course it is on, its number, its stars and coins; under it the bin, how many
/// play, and the way on. A new profile tees straight off on the first hole
struct ProfilesView: View {
    @Environment(AppModel.self) private var app
    @Environment(\.stage) private var st
    @State private var armed = 0
    @State private var shakes = 0
    @State private var disarm: Task<Void, Never>?

    var body: some View {
        let box = ClubLayout(st).profiles
        ZStack(alignment: .topLeading) {
            RoomBackground(course: Catalog.course(of: app.carryOn))
            ClubButton(glyph: .back, id: "profilesBack", label: "title") { app.go(.title) }.at(box.back, st)
            ForEach(1...AppModel.slots, id: \.self) { n in profile(n, box) }
        }
    }

    @ViewBuilder private func profile(_ n: Int, _ box: ClubLayout.Profiles) -> some View {
        let p = app.load(n), used = p?.started ?? false, card = box.cards[n - 1]
        Button {
            app.useSlot(n)
            if used { app.go(.worlds) } else { app.go(.hole(app.catalog.allCourses[0].description + "-1")) }
        } label: { if let p, used { usedCard(n, p) } else { emptyCard(n) } }
            .buttonStyle(ClubButtonStyle(kind: .clear, feel: .card))
            .ringed(used && n == app.slot, st).environment(\.worldTint, app.tint(course: p.map(course) ?? 1))
            .tag("pcard\(n)", used ? "profile \(n)" : "new profile \(n)").at(used ? card : card.union(box.plates[n - 1]), st).popIn(Double(n - 1) * 0.07)
        if let p, used {
            let next = p.nextHole(catalog: app.catalog), many = p.players > 1 && next != nil, plate = box.plates[n - 1], bin = box.bin(n - 1), play = box.play(n - 1, party: many)
            Color.clear.glass(st).at(next == nil ? bin : plate, st)
            Button { tapBin(n) } label: {
                Ic(.bin).foregroundStyle(armed == n ? Club.onAccent : .white).frame(maxWidth: .infinity, maxHeight: .infinity).background { if armed == n { InnerPlate(color: .white) } }
            }
            .buttonStyle(ClubButtonStyle(kind: .clear, glow: armed != n)).tag("bin\(n)", armed == n ? "tap again to erase profile \(n)" : "erase profile \(n)")
            .modifier(Shake(n: armed == n ? shakes : 0)).at(bin, st)
            if let next {
                // says how many are playing, and opens that profile's options to change it
                if many {
                    BarButton(id: "who\(n)", label: "\(p.players) players, profile \(n)", action: { app.useSlot(n); app.showOptions() }) { Ic(.users); Fig(p.players, Club.fig) }.at(box.players(n - 1), st)
                    Hair(length: 44).position(st.pt(bin.maxX, bin.midY)).allowsHitTesting(false)
                }
                // a profile set to two or more carries on by teeing that course off as a party
                Button {
                    app.useSlot(n)
                    if app.isParty { app.startParty(app.progress.players, course: Catalog.course(of: next)) } else { app.go(.hole(next)) }
                } label: {
                    Snug { HStack(spacing: many ? 8 : 16) { Stacked(.hole, many ? 1 : Catalog.number(of: next), 46, label: 20); PlayMark() } }
                        .padding(.horizontal, 8).frame(maxWidth: .infinity, maxHeight: .infinity).foregroundStyle(Club.onAccent).keyed().background(GoldKey(shape: BarEnd(radius: st.s(Club.rBar))).padding(.leading, -st.s(play.height) * Club.slant / 2))
                }
                .buttonStyle(ClubButtonStyle(kind: .clear, feel: .key))
                .tag("cont\(n)", "carry on with profile \(n), hole \(many ? 1 : Catalog.number(of: next))" + (many ? ", \(p.players) players" : "")).at(play, st)
            }
        }
    }

    private func course(_ p: PlayerProgress) -> Int { p.nextHole(catalog: app.catalog).map { Catalog.course(of: $0) } ?? p.worlds.filter { !app.catalog.isExtra($0) }.max() ?? 1 }
    private func usedCard(_ n: Int, _ p: PlayerProgress) -> some View {
        // the picture is of the course it would carry on with, or the last it cleared
        let c = course(p)
        return Still(course: c)
            .overlay(alignment: .topLeading) { HStack(spacing: 8) { Ic(.user); Fig(n, Club.fig) }.padding(16).shadow(color: .black.opacity(0.4), radius: st.s(8)) }
            .overlay(alignment: .bottom) {
                Snug {
                    HStack(spacing: 16) { StarCount(n: p.holes.values.reduce(0) { $0 + $1.stars }); Amount(.coin, p.coins) }
                }
                .frame(maxWidth: .infinity, alignment: .leading).padding(16)
            }
            .foregroundStyle(.white).pictureCard(st).environment(\.worldTint, app.tint(course: c))
    }
    private func emptyCard(_ n: Int) -> some View {
        Color.clear.glass(st, radius: Club.rCard, cell: true).overlay { Ic(.plus, 88) }
            .overlay(alignment: .topLeading) { HStack(spacing: 8) { Ic(.user); Fig(n, Club.fig) }.opacity(0.62).padding(16) }.foregroundStyle(.white)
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
/// the ten worlds, a picture each, with all the stars and the two extra courses along the top
struct WorldsView: View {
    @Environment(AppModel.self) private var app
    @Environment(\.stage) private var st

    var body: some View {
        let box = ClubLayout(st).worlds, order = app.catalog.worldOrder, next = app.progress.nextHole(catalog: app.catalog).map { Catalog.course(of: $0) }, now = next.map(app.catalog.world(of:))
        let all = order.flatMap(app.catalog.courses(ofWorld:)), stars = all.reduce(0) { $0 + app.progress.stars(course: $1, catalog: app.catalog) }, of = all.reduce(0) { $0 + app.catalog.holes(course: $1).count * 3 }
        let extras = [(Catalog.classic, "classicBtn", "the classic course", box.classic), (Catalog.bonus, "bonusBtn", "bonus nine", box.bonus)].filter { app.catalog.has(course: $0.0) }
        ZStack(alignment: .topLeading) {
            RoomBackground(course: Catalog.course(of: app.carryOn))
            ClubButton(glyph: .home, id: "worldsHome", label: "title") { app.go(.title) }.at(box.home, st)
            StarCount(n: stars, of: of).foregroundStyle(.white).plate(box.stars, st).accessibilityElement(children: .ignore).tag("worldsStars", "\(stars) of \(of) stars")
            if !extras.isEmpty {
                Plate(boxes: extras.map(\.3)) {
                    ForEach(extras, id: \.0) { c, id, label, r in
                        BarButton(id: id, label: "\(label), \(app.progress.stars(course: c, catalog: app.catalog)) stars", action: { app.go(.map(c)) }) { Ic(ClubGlyph.emblem(course: c)); Fig(app.catalog.holes(course: c).count, Club.fig) }.at(r, st)
                    }
                }
            }
            ClubButton(glyph: .bag, id: "shopBtn", label: "pro shop") { app.go(.shop) }.at(box.shop, st)
            ForEach(Array(order.enumerated()), id: \.element) { i, w in tile(w, i, box, now: w == now).popIn(Double(i) * 0.03) }
        }
    }
    private func stars(_ w: Int) -> Int { app.catalog.courses(ofWorld: w).reduce(0) { $0 + app.progress.stars(course: $1, catalog: app.catalog) } }

    private func tile(_ w: Int, _ i: Int, _ box: ClubLayout.Worlds, now: Bool) -> some View {
        let open = app.open(course: w), r = box.cards[i]
        return Button { if open { app.go(.world(w)) } } label: {
            Still(course: w, locked: !open).overlay { CastStage(actors: cast(w, i, box, now: now), running: !app.optionsOpen) }.overlay { count(w, open: open) }
                .pictureCard(st, on: now).environment(\.worldTint, app.tint(course: w))
        }
        .buttonStyle(ClubButtonStyle(kind: .clear, locked: !open, feel: .card))
        .tag("wcard\(w)", "world \(w)" + (open ? ", \(stars(w)) stars" : ", locked")).at(r, st)
    }
    /// the world's number and its character, in the tile's own points
    private func cast(_ w: Int, _ i: Int, _ box: ClubLayout.Worlds, now: Bool) -> [CastActor] {
        let q = box.stand(box.cards[i], wide: CastStore.shared.info?.number(w, w)?.wide ?? 1), open = app.open(course: w), d = Double(i) * 0.04, foot = st.s(q.ground)
        return [CastActor(id: "number", world: w, kind: .number(w), x: st.s(q.number), ground: foot, unit: st.s(q.unit), act: .statue(delay: d), grey: !open),
                CastActor(id: "buddy", world: w, kind: .buddy, x: st.s(q.buddy), ground: foot + 2, unit: st.s(q.unit * 0.85), act: open ? .stand(delay: d + 0.12, seed: Double(i) * 1.3, hops: now ? 26 : 0) : .statue(delay: d + 0.12), grey: !open)]
    }
    /// its stars, or a lock
    private func count(_ w: Int, open: Bool) -> some View {
        Group {
            if open { HStack(spacing: 4) { Star(22); Fig(stars(w), Club.of) }.frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .bottomTrailing) }
            else { Ic(.lock, 27.5).opacity(0.8).frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topTrailing) }
        }
        .foregroundStyle(.white).padding(12)
    }
}

// MARK: a world
/// its three courses side by side; the one that holds the next hole stands wider, and plays from its accent corner
struct WorldView: View {
    @Environment(AppModel.self) private var app
    @Environment(\.stage) private var st
    let world: Int
    @State private var tracking = false

    var body: some View {
        let cs = app.catalog.courses(ofWorld: world), now = cs.firstIndex { app.open(course: $0) && !app.finished(course: $0) }, box = ClubLayout(st).world(current: now)
        let stars = cs.reduce(0) { $0 + app.progress.stars(course: $1, catalog: app.catalog) }, of = cs.reduce(0) { $0 + app.catalog.holes(course: $1).count * 3 }
        ZStack(alignment: .topLeading) {
            RoomBackground(course: world)
            ClubButton(glyph: .back, id: "worldBack", label: "worlds") { app.go(.worlds) }.at(box.back, st)
            Plate(boxes: [box.mark, box.stars]) {
                HStack(spacing: 8) { Ic(ClubGlyph.emblem(course: world)); Fig(world, Club.fig) }.at(box.mark, st).accessibilityElement(children: .ignore).tag("worldBadge", "world \(world)")
                StarCount(n: stars, of: of).at(box.stars, st).accessibilityElement(children: .ignore).tag("worldStars", "\(stars) of \(of) stars")
            }
            .foregroundStyle(.white)
            Plate(boxes: [box.night, box.trophy]) {
                PlateButton(glyph: .moon, id: "neonBtn", label: "neon night", on: app.progress.neon) { app.toggleNeon(); Haptics.select() }.at(box.night, st)
                PlateButton(glyph: .trophy, id: "trophyBtn", label: "tracker") { withAnimation(Club.ease(Club.state)) { tracking = true } }.at(box.trophy, st)
            }
            ForEach(Array(cs.enumerated()), id: \.element) { k, c in card(c, k, box, now: k == now).popIn(Double(k) * 0.08) }
            if tracking { TrackerPanel(world: world) { withAnimation(Club.ease(Club.state)) { tracking = false } }.transition(.opacity) }
        }
    }

    private func card(_ c: Int, _ k: Int, _ box: ClubLayout.World, now: Bool) -> some View {
        let open = app.open(course: c), stars = app.progress.stars(course: c, catalog: app.catalog), of = app.catalog.holes(course: c).count * 3
        return Button { if open { app.go(.map(c)) } } label: {
            Still(course: c, locked: !open).overlay { CastStage(actors: cast(c, k, box, now: now), running: !app.optionsOpen && !tracking) }.overlay { foot(stars, open: open, corner: now ? box.corner : nil) }
                .pictureCard(st, on: now)
        }
        .buttonStyle(ClubButtonStyle(kind: .clear, locked: !open, feel: .card))
        .tag("cnode\(k + 1)", "course \(k + 1)" + (open ? ", \(stars) of \(of) stars" : ", locked")).at(box.cards[k], st)
    }
    /// the course's number, and in the chosen card the world's character beside it
    private func cast(_ c: Int, _ k: Int, _ box: ClubLayout.World, now: Bool) -> [CastActor] {
        let q = box.stand(box.cards[k], now: now), foot = st.s(q.ground)
        let number = CastActor(id: "number", world: world, kind: .number(k + 1), x: st.s(q.number), ground: foot, unit: st.s(q.unit), act: .statue(delay: Double(k) * 0.08), grey: !app.open(course: c))
        return now ? [number, CastActor(id: "buddy", world: world, kind: .buddy, x: st.s(q.buddy), ground: foot + 2, unit: st.s(q.unit * 0.82), act: .leap(delay: 0.45, seed: 1))] : [number]
    }
    /// its stars or a lock, and the play plate in the chosen one's corner
    private func foot(_ stars: Int, open: Bool, corner: CGSize?) -> some View {
        ZStack {
            if open {
                HStack(spacing: 8) { Star(33); Fig(stars, 44) }
                    .frame(height: st.s(corner?.height ?? 99)).padding(.leading, 16).frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .bottomLeading)
            } else { Ic(.lock, 33).opacity(0.8).padding(16).frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topTrailing) }
            if let corner {
                PlayMark(55, alone: true).foregroundStyle(Club.onAccent).offset(x: st.s(corner.height) * Club.slant / 4).keyed().frame(width: st.s(corner.width), height: st.s(corner.height)).background(GoldKey(shape: CornerCut()))
                    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .bottomTrailing)
            }
        }
        .foregroundStyle(.white)
    }
    /// the card's own corner rounds the rest
    private struct CornerCut: Shape { func path(in r: CGRect) -> Path { Path { $0.addLines([CGPoint(x: r.minX + r.height * Club.slant, y: r.minY), CGPoint(x: r.maxX, y: r.minY), CGPoint(x: r.maxX, y: r.maxY), CGPoint(x: r.minX, y: r.maxY)]); $0.closeSubpath() } } }
}

// MARK: options
/// what stands behind a sheet: the room of the course you are on, over whatever opened it
struct SheetShade: View {
    @Environment(AppModel.self) private var app
    let close: () -> Void
    var body: some View { RoomBackground(course: app.here).contentShape(Rectangle()).onTapGesture(perform: close) }
}
/// how many play, sound, neon night, and which hand putts
struct SettingsPanel: View {
    @Environment(AppModel.self) private var app
    @Environment(\.stage) private var st
    let close: () -> Void
    var body: some View {
        let box = ClubLayout(st).options, p = app.progress
        ZStack(alignment: .topLeading) {
            SheetShade(close: close)
            ZStack(alignment: .topLeading) {
                Color.clear.glass(st, radius: Club.rSheet).at(box.panel, st)
                Ic(.gear, 44).foregroundStyle(.white).frame(height: st.s(box.close.height)).position(x: st.s(box.players.minX) + 8 + st.s(22), y: st.s(box.close.midY))
                Button(action: close) { CheckMark(47) }.buttonStyle(ClubButtonStyle(kind: .accent, radius: Club.rCard)).tag("setClose", "close").at(box.close, st)
                // who is playing comes first
                Segment(count: 4, on: p.players - 1) { i, on in
                    Button { app.setPlayers(i + 1); Haptics.select() } label: {
                        VStack(spacing: 16) {
                            Fig(i + 1, 72).foregroundStyle(on ? Club.onAccent : .white)
                            HStack(spacing: 4) { ForEach(0...i, id: \.self) { PartyBall(p: $0, size: 20, numeral: false).overlay(Circle().strokeBorder(Club.ink.opacity(on ? 0.35 : 0), lineWidth: 1)) } }
                        }
                        .frame(maxWidth: .infinity, maxHeight: .infinity)
                    }
                    .buttonStyle(ClubButtonStyle(kind: .clear, feel: .toggle)).tag("partyN\(i + 1)", i == 0 ? "1 player" : "\(i + 1) players").accessibilityAddTraits(on ? .isSelected : [])
                }
                .at(box.players, st)
                // one button each, both states drawn: the plate slides under the one that is on
                duo(.snd, .mute, second: !p.sound, id: "soundBtn", label: p.sound ? "sound on" : "sound off", box.sound) { app.toggleSound() }
                duo(.sun, .moon, second: p.neon, id: "neonSet", label: p.neon ? "neon night on" : "neon night off", box.night) { app.toggleNeon() }
                Segment(count: 2, on: p.hand == "L" ? 0 : 1) { i, on in
                    Button { app.setHand(i == 0 ? "L" : "R"); Haptics.select() } label: { Ic(i == 0 ? .padL : .padR).frame(maxWidth: .infinity, maxHeight: .infinity) }
                        .buttonStyle(ClubButtonStyle(kind: .clear, feel: .toggle)).tag(i == 0 ? "handL" : "handR", i == 0 ? "left handed" : "right handed").accessibilityAddTraits(on ? .isSelected : [])
                }
                .at(box.hand, st)
            }
            .modifier(RiseIn(t: Club.sheet))
        }
        .accessibilityAddTraits(.isModal)
    }
    private func duo(_ a: ClubGlyph, _ b: ClubGlyph, second: Bool, id: String, label: String, _ r: CGRect, _ action: @escaping () -> Void) -> some View {
        Button { action(); Haptics.select() } label: { Segment(count: 2, on: second ? 1 : 0) { i, _ in Ic(i == 0 ? a : b).frame(maxWidth: .infinity, maxHeight: .infinity) } }
            .buttonStyle(ClubButtonStyle(kind: .clear, feel: .toggle)).tag(id, label).at(r, st)
    }
}
