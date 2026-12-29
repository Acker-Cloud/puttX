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
            .buttonStyle(ClubButtonStyle(kind: .clear, glow: false))
            .ringed(used && n == app.slot, st)
            .tag("pcard\(n)", used ? "profile \(n)" : "new profile \(n)").at(used ? card : card.union(box.plates[n - 1]), st).popIn(Double(n - 1) * 0.07)
        if let p, used {
            let next = p.nextHole(catalog: app.catalog), many = p.players > 1 && next != nil, plate = box.plates[n - 1], bin = box.bin(n - 1), play = box.play(n - 1, party: many)
            Color.clear.glass(st).at(next == nil ? bin : plate, st)
            Button { tapBin(n) } label: {
                Ic(.bin, 40).foregroundStyle(armed == n ? Club.onAccent : .white).frame(maxWidth: .infinity, maxHeight: .infinity)
                    .background { if armed == n { RoundedRectangle(cornerRadius: st.s(Club.rBar - 7), style: .continuous).fill(.white).padding(st.s(7)) } }
            }
            .buttonStyle(ClubButtonStyle(kind: .clear, glow: false)).tag("bin\(n)", armed == n ? "tap again to erase profile \(n)" : "erase profile \(n)")
            .modifier(Shake(n: armed == n ? shakes : 0)).at(bin, st)
            if let next {
                // says how many are playing, and opens that profile's options to change it
                if many {
                    BarButton(id: "who\(n)", label: "\(p.players) players, profile \(n)", gap: 9, action: { app.useSlot(n); app.showOptions() }) { Ic(.users, 32); Fig(p.players, 38) }.at(box.players(n - 1), st)
                    Hair(length: 44).position(st.pt(bin.maxX, bin.midY)).allowsHitTesting(false)
                }
                // a profile set to two or more carries on by teeing that course off as a party
                Button {
                    app.useSlot(n)
                    if app.isParty { app.startParty(app.progress.players, course: Catalog.course(of: next)) } else { app.go(.hole(next)) }
                } label: {
                    Snug { HStack(spacing: st.s(18)) { Fig(many ? 1 : Catalog.number(of: next), 60); PlayMark(38) } }
                        .padding(.horizontal, st.s(16)).frame(maxWidth: .infinity, maxHeight: .infinity).foregroundStyle(Club.onAccent).background(BarEnd(radius: st.s(Club.rBar)).fill(Club.accent))
                }
                .buttonStyle(ClubButtonStyle(kind: .clear, glow: false))
                .tag("cont\(n)", "carry on with profile \(n)" + (many ? ", \(p.players) players" : "")).at(play, st)
            }
        }
    }

    private func usedCard(_ n: Int, _ p: PlayerProgress) -> some View {
        // the picture is of the course it would carry on with, or the last it cleared
        let c = p.nextHole(catalog: app.catalog).map { Catalog.course(of: $0) } ?? p.worlds.filter { !app.catalog.isExtra($0) }.max() ?? 1
        return Still(course: c)
            .overlay(alignment: .topLeading) { HStack(spacing: st.s(12)) { Ic(.user, 40); Fig(n, 52) }.padding(st.s(20)).shadow(color: .black.opacity(0.4), radius: st.s(8)) }
            .overlay(alignment: .bottom) {
                Snug {
                    HStack(spacing: st.s(26)) { StarCount(n: p.holes.values.reduce(0) { $0 + $1.stars }, size: 47); Amount(.coin, p.coins, 44) }
                }
                .frame(maxWidth: .infinity, alignment: .leading).padding(.horizontal, st.s(20)).padding(.bottom, st.s(22))
            }
            .foregroundStyle(.white).pictureCard(st)
    }
    private func emptyCard(_ n: Int) -> some View {
        Color.clear.glass(st, radius: Club.rCard, cell: true).overlay { Ic(.plus, 88) }
            .overlay(alignment: .topLeading) { HStack(spacing: st.s(12)) { Ic(.user, 40); Fig(n, 52) }.opacity(0.62).padding(st.s(20)) }.foregroundStyle(.white)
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
            StarCount(n: stars, of: of).foregroundStyle(.white).pill(box.stars, st).accessibilityElement(children: .ignore).tag("worldsStars", "\(stars) of \(of) stars")
            if !extras.isEmpty {
                Plate(boxes: extras.map(\.3)) {
                    ForEach(extras, id: \.0) { c, id, label, r in
                        BarButton(id: id, label: "\(label), \(app.progress.stars(course: c, catalog: app.catalog)) stars", gap: 12, action: { app.go(.map(c)) }) { Ic(ClubGlyph.emblem(course: c), 37); Fig(app.catalog.holes(course: c).count, 41) }.at(r, st)
                    }
                }
            }
            ClubButton(glyph: .bag, id: "shopBtn", label: "pro shop") { app.go(.shop) }.at(box.shop, st)
            ForEach(Array(order.enumerated()), id: \.element) { i, w in card(w, box.cards[i], now: w == now).popIn(Double(i) * 0.03) }
        }
    }

    private func card(_ w: Int, _ r: CGRect, now: Bool) -> some View {
        let open = app.open(course: w), stars = app.catalog.courses(ofWorld: w).reduce(0) { $0 + app.progress.stars(course: $1, catalog: app.catalog) }, p: CGFloat = 18
        return Button { if open { app.go(.world(w)) } } label: {
            Still(course: w, locked: !open)
                .overlay(alignment: .bottomLeading) { Fig(w, 72).padding([.leading, .bottom], st.s(p)).opacity(open ? 1 : 0.62) }
                .overlay(alignment: .bottomTrailing) {
                    Group { if open { HStack(spacing: st.s(7)) { Star(24); Fig(stars, 33) } } else { Ic(.lock, 31).opacity(0.72) } }.padding([.trailing, .bottom], st.s(p))
                }
                .foregroundStyle(.white).pictureCard(st, on: now).environment(\.worldTint, app.tint(course: w))
        }
        .buttonStyle(ClubButtonStyle(kind: .clear, locked: !open, glow: false))
        .tag("wcard\(w)", "world \(w)" + (open ? ", \(stars) stars" : ", locked")).at(r, st)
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
            HStack(spacing: st.s(20)) {
                HStack(spacing: st.s(14)) { Ic(ClubGlyph.emblem(course: world), 40); Fig(world, 55) }.accessibilityElement(children: .ignore).tag("worldBadge", "world \(world)")
                Hair(length: 44)
                StarCount(n: stars, of: of).accessibilityElement(children: .ignore).tag("worldStars", "\(stars) of \(of) stars")
            }
            .foregroundStyle(.white).pill(box.badge, st)
            Plate(boxes: [box.night, box.trophy]) {
                PlateButton(glyph: .moon, id: "neonBtn", label: "neon night", on: app.progress.neon) { app.toggleNeon(); Haptics.select() }.at(box.night, st)
                PlateButton(glyph: .trophy, id: "trophyBtn", label: "tracker") { withAnimation(Club.ease(Club.state)) { tracking = true } }.at(box.trophy, st)
            }
            ForEach(Array(cs.enumerated()), id: \.element) { k, c in card(c, k, box.cards[k], now: k == now).popIn(Double(k) * 0.08) }
            if tracking { TrackerPanel(world: world) { withAnimation(Club.ease(Club.state)) { tracking = false } }.transition(.opacity) }
        }
    }

    private func card(_ c: Int, _ k: Int, _ r: CGRect, now: Bool) -> some View {
        let open = app.open(course: c), hs = app.catalog.holes(course: c), stars = app.progress.stars(course: c, catalog: app.catalog), p: CGFloat = now ? 28 : 24, corner = CGSize(width: 184, height: 116)
        return Button { if open { app.go(.map(c)) } } label: {
            Still(course: c, locked: !open)
                .overlay(alignment: .bottom) {
                    VStack(alignment: .leading, spacing: st.s(26)) {
                        HStack(alignment: .bottom, spacing: st.s(28)) {
                            Fig(k + 1, now ? 187 : 143).opacity(open ? 1 : 0.62)
                            if !now { Spacer(minLength: 0) }
                            if open { HStack(spacing: st.s(10)) { Star(now ? 32 : 29); Fig(stars, now ? 47 : 41) }.padding(.bottom, st.s(3)) } else { Ic(.lock, 36).opacity(0.72) }
                        }
                        Ticks(hs.map { app.progress.holes[$0.key] != nil })
                    }
                    .frame(maxWidth: .infinity, alignment: .leading).padding(.leading, st.s(p)).padding(.trailing, st.s(now ? corner.width + 14 : p)).padding(.bottom, st.s(30))
                }
                .overlay(alignment: .bottomTrailing) { if now { PlayMark(52).foregroundStyle(Club.onAccent).frame(width: st.s(corner.width), height: st.s(corner.height)).background(CornerCut().fill(Club.accent)) } }
                .foregroundStyle(.white).pictureCard(st, on: now)
        }
        .buttonStyle(ClubButtonStyle(kind: .clear, locked: !open, glow: false))
        .tag("cnode\(k + 1)", "course \(k + 1)" + (open ? ", \(stars) of \(hs.count * 3) stars" : ", locked")).at(r, st)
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
                Ic(.gear, 47).foregroundStyle(.white).position(st.pt(box.players.minX + 24, box.close.midY))
                Button(action: close) { CheckMark(44) }.buttonStyle(ClubButtonStyle(kind: .accent, radius: Club.rCard)).tag("setClose", "close").at(box.close, st)
                // who is playing comes first
                Segment(count: 4, on: p.players - 1) { i, on in
                    Button { app.setPlayers(i + 1); Haptics.select() } label: {
                        VStack(spacing: st.s(22)) {
                            Fig(i + 1, 72).foregroundStyle(on ? Club.onAccent : .white)
                            HStack(spacing: st.s(7)) { ForEach(0...i, id: \.self) { PartyBall(p: $0, size: 20, numeral: false).overlay(Circle().strokeBorder(Club.ink.opacity(on ? 0.35 : 0), lineWidth: 1)) } }
                        }
                        .frame(maxWidth: .infinity, maxHeight: .infinity)
                    }
                    .buttonStyle(SegmentPress()).tag("partyN\(i + 1)", i == 0 ? "1 player" : "\(i + 1) players").accessibilityAddTraits(on ? .isSelected : [])
                }
                .at(box.players, st)
                // one button each, both states drawn: the plate slides under the one that is on
                duo(.snd, .mute, second: !p.sound, id: "soundBtn", label: p.sound ? "sound on" : "sound off", box.sound) { app.toggleSound() }
                duo(.sun, .moon, second: p.neon, id: "neonSet", label: p.neon ? "neon night on" : "neon night off", box.night) { app.toggleNeon() }
                Segment(count: 2, on: p.hand == "L" ? 0 : 1) { i, on in
                    Button { app.setHand(i == 0 ? "L" : "R"); Haptics.select() } label: { Ic(i == 0 ? .padL : .padR, 44).frame(maxWidth: .infinity, maxHeight: .infinity) }
                        .buttonStyle(SegmentPress()).tag(i == 0 ? "handL" : "handR", i == 0 ? "left handed" : "right handed").accessibilityAddTraits(on ? .isSelected : [])
                }
                .at(box.hand, st)
            }
            .modifier(RiseIn(t: Club.sheet))
        }
        .accessibilityAddTraits(.isModal)
    }
    private func duo(_ a: ClubGlyph, _ b: ClubGlyph, second: Bool, id: String, label: String, _ r: CGRect, _ action: @escaping () -> Void) -> some View {
        Button { action(); Haptics.select() } label: { Segment(count: 2, on: second ? 1 : 0) { i, _ in Ic(i == 0 ? a : b, 44).frame(maxWidth: .infinity, maxHeight: .infinity) } }
            .buttonStyle(SegmentPress()).tag(id, label).at(r, st)
    }
}
