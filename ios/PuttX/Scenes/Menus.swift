// The menu scenes: the three profiles, and the options sheet that home and the map share (docs/design/glass/a-options).
// Boxes from ClubLayout.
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
            Backdrop(course: Catalog.course(of: app.carryOn))
            ClubButton(glyph: .back, id: "profilesBack", label: "title") { app.go(.title) }.at(box.back, st)
            ForEach(1...AppModel.slots, id: \.self) { n in profile(n, box) }
        }
    }

    @ViewBuilder private func profile(_ n: Int, _ box: ClubLayout.Profiles) -> some View {
        let p = app.load(n), used = p?.started ?? false, card = box.cards[n - 1]
        Button {
            app.useSlot(n)
            if used { app.go(.worlds) } else { app.go(.hole(app.catalog.allCourses[0].description + "-1")) }
        } label: { if let p, used { usedCard(n, p, card.size) } else { emptyCard(n) } }
            .buttonStyle(ClubButtonStyle(kind: .clear, feel: .card))
            .ringed(used && n == app.slot, st).environment(\.worldTint, app.tint(course: p.map(course) ?? 1))
            .tag("pcard\(n)", used ? "profile \(n)" : "new profile \(n)").at(used ? card : card.union(box.plates[n - 1]), st).popIn(Double(n - 1) * 0.07)
        if let p, used {
            let next = p.nextHole(catalog: app.catalog), many = p.players > 1 && next != nil, plate = box.plates[n - 1], bin = box.bin(n - 1), play = box.play(n - 1, party: many)
            Color.clear.glass(st).at(next == nil ? bin : plate, st)
            Button { tapBin(n) } label: {
                Titled(.erase) { Ic(.bin, 34) }.foregroundStyle(armed == n ? Club.onAccent : .white).frame(maxWidth: .infinity, maxHeight: .infinity).background { if armed == n { InnerPlate(color: .white) } }
            }
            .buttonStyle(ClubButtonStyle(kind: .clear, glow: armed != n)).tag("bin\(n)", armed == n ? "tap again to erase profile \(n)" : "erase profile \(n)")
            .modifier(Shake(n: armed == n ? shakes : 0)).at(bin, st)
            if let next {
                // says how many are playing, and opens that profile's options to change it
                if many {
                    BarButton(id: "who\(n)", label: "\(p.players) players, profile \(n)", action: { app.useSlot(n); app.showOptions() }) { Titled(.players) { Ic(.users, 34); Fig(p.players, 40) } }.at(box.players(n - 1), st)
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
    private func usedCard(_ n: Int, _ p: PlayerProgress, _ box: CGSize) -> some View {
        // the picture is of the course it would carry on with, or the last it cleared
        let c = course(p)
        return onGround(c, box: box)
            .overlay(alignment: .topLeading) { Labelled(.profile, n, Club.fig).overPicture(st).padding(16).shadow(color: .black.opacity(0.4), radius: st.s(8)) }
            .overlay(alignment: .bottom) { LinearGradient(colors: [Club.ink.opacity(0), Club.ink.opacity(0.75)], startPoint: .top, endPoint: .bottom).frame(height: st.s(120)) }
            .overlay(alignment: .bottom) {
                Snug {
                    HStack(spacing: 16) { StarCount(n: p.holes.values.reduce(0) { $0 + $1.stars }); Amount(.coin, p.coins) }
                }
                .frame(maxWidth: .infinity, alignment: .leading).padding(16)
            }
            .foregroundStyle(.white).pictureCard(st).environment(\.worldTint, app.tint(course: c))
    }
    /// how far this one has come: its course on its ground, under its sky
    private func onGround(_ c: Int, box: CGSize) -> some View {
        SkyView(course: c, night: false).overlay { SliceView(course: c, number: app.catalog.world(of: c), at: st.pt(box.width * 0.52, box.height * 0.58), width: st.s(box.width * 0.94), hops: true) }.clipped()
    }
    private func emptyCard(_ n: Int) -> some View {
        Color.clear.glass(st, radius: Club.rCard, live: true).overlay { VStack(spacing: st.s(22)) { Ic(.plus, 88); Fig(Lab.Word.new.rawValue, 30) } }
            .overlay(alignment: .topLeading) { Labelled(.profile, n, Club.fig).opacity(0.62).padding(16) }.foregroundStyle(.white)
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

// MARK: options
/// what stands behind a sheet: the sky of the course you are on, over whatever opened it
struct SheetShade: View {
    @Environment(AppModel.self) private var app
    let close: () -> Void
    var body: some View { Backdrop(course: app.here).contentShape(Rectangle()).onTapGesture(perform: close) }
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
                HStack(spacing: 12) { Ic(.gear, 44); Fig(Lab.Word.options.rawValue, 44) }.foregroundStyle(.white).padding(.leading, 8)
                    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading).at(CGRect(x: box.players.minX, y: box.close.minY, width: box.close.minX - box.players.minX, height: box.close.height), st)
                Button(action: close) { CheckMark(47) }.buttonStyle(ClubButtonStyle(kind: .accent, radius: Club.rCard)).tag("setClose", "close").at(box.close, st)
                // who is playing comes first
                Segment(count: 4, on: p.players - 1) { i, on in
                    Button { app.setPlayers(i + 1); Haptics.select() } label: {
                        VStack(spacing: 10) {
                            Fig(i + 1, 66).foregroundStyle(on ? Club.onAccent : .white)
                            Fig((i == 0 ? Lab.Word.player : .players).rawValue, 20).opacity(0.86)
                            HStack(spacing: 4) { ForEach(0...i, id: \.self) { PartyBall(p: $0, size: 20, numeral: false).overlay(Circle().strokeBorder(Club.ink.opacity(on ? 0.35 : 0), lineWidth: 1)) } }
                        }
                        .frame(maxWidth: .infinity, maxHeight: .infinity)
                    }
                    .buttonStyle(ClubButtonStyle(kind: .clear, feel: .toggle)).tag("partyN\(i + 1)", i == 0 ? "1 player" : "\(i + 1) players").accessibilityAddTraits(on ? .isSelected : [])
                }
                .at(box.players, st)
                // one button each, both states drawn and named: the plate slides under the one that is on
                ForEach(Array([Lab.Word.sound, .light, .hand].enumerated()), id: \.offset) { i, w in Lab(w, 22).foregroundStyle(.white).frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading).padding(.leading, 8).at(box.titles[i], st) }
                duo((.snd, .on), (.mute, .off), second: !p.sound, id: "soundBtn", label: p.sound ? "sound on" : "sound off", box.sound) { app.toggleSound() }
                duo((.sun, .day), (.moon, .night), second: p.neon, id: "neonSet", label: p.neon ? "neon night on" : "neon night off", box.night) { app.toggleNeon() }
                Segment(count: 2, on: p.hand == "L" ? 0 : 1) { i, on in
                    Button { app.setHand(i == 0 ? "L" : "R"); Haptics.select() } label: { Titled(i == 0 ? .left : .right) { Ic(i == 0 ? .padL : .padR, 34) }.frame(maxWidth: .infinity, maxHeight: .infinity) }
                        .buttonStyle(ClubButtonStyle(kind: .clear, feel: .toggle)).tag(i == 0 ? "handL" : "handR", i == 0 ? "left handed" : "right handed").accessibilityAddTraits(on ? .isSelected : [])
                }
                .at(box.hand, st)
            }
            .modifier(RiseIn(t: Club.sheet))
        }
        .accessibilityAddTraits(.isModal)
    }
    private func duo(_ a: (ClubGlyph, Lab.Word), _ b: (ClubGlyph, Lab.Word), second: Bool, id: String, label: String, _ r: CGRect, _ action: @escaping () -> Void) -> some View {
        Button { action(); Haptics.select() } label: { Segment(count: 2, on: second ? 1 : 0) { i, _ in let it = i == 0 ? a : b; Titled(it.1) { Ic(it.0, 34) }.frame(maxWidth: .infinity, maxHeight: .infinity) } }
            .buttonStyle(ClubButtonStyle(kind: .clear, feel: .toggle)).tag(id, label).at(r, st)
    }
}
