// The three players, and the options sheet of the main menu and the career, with the page about the app behind it.
// Boxes from ClubLayout.
import SwiftUI
import PuttXCore

extension Catalog {
    /// the number beside a course's emblem: 1 to 3 in its world, or how many holes an extra has
    func badge(_ c: Int) -> Int { isExtra(c) ? holes(course: c).count : (courses(ofWorld: world(of: c)).firstIndex(of: c) ?? 0) + 1 }
}

// MARK: players
/// a card per player: their character, name, stars and coins. Touch a card and the game is theirs, back on the main menu. Under it
/// the bin, the pencil, and the same again in a word: PLAYING under whose turn it is, SWITCH in gold under the others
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
            ClubButton(glyph: .back, id: "profilesBack", label: "main menu") { app.go(.title) }.at(box.back, st)
            Fig(Lab.Word.pickPlayer.rawValue, 36).foregroundStyle(.white).overPicture(st).frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading).at(ClubLayout(st).multi.name, st)
            ForEach(1...AppModel.slots, id: \.self) { n in profile(n, box) }
        }
    }

    @ViewBuilder private func profile(_ n: Int, _ box: ClubLayout.Profiles) -> some View {
        let p = app.load(n), used = p?.started ?? false, card = box.cards[n - 1]
        Button {
            if used { app.useSlot(n); app.go(.title) } else { app.go(.editor(n)) }
        } label: { if let p, used { usedCard(n, p, card.size) } else { emptyCard(n) } }
            .buttonStyle(ClubButtonStyle(kind: .clear, feel: .card))
            .ringed(used && n == app.slot, st).environment(\.worldTint, app.tint(course: app.face(p)))
            .tag("pcard\(n)", used ? "play as \(app.name(n, p))" : "new player \(n)").at(used ? card : card.union(box.plates[n - 1]), st).popIn(Double(n - 1) * 0.07)
        if let p, used {
            let who = app.name(n, p), plate = box.plates[n - 1], bin = box.bin(n - 1), edit = box.edit(n - 1), play = box.play(n - 1)
            Color.clear.glass(st).at(plate, st)
            Button { tapBin(n) } label: {
                Titled(.erase) { Ic(.bin, 34) }.foregroundStyle(armed == n ? Club.onAccent : .white).frame(maxWidth: .infinity, maxHeight: .infinity).background { if armed == n { InnerPlate(color: .white) } }
            }
            .buttonStyle(ClubButtonStyle(kind: .clear, glow: armed != n)).tag("bin\(n)", armed == n ? "tap again to erase \(app.name(n, p))" : "erase \(app.name(n, p))")
            .modifier(Shake(n: armed == n ? shakes : 0)).at(bin, st)
            BarButton(id: "edit\(n)", label: "change \(app.name(n, p))'s name or character", action: { app.go(.editor(n)) }) { Titled(.edit) { PencilMark(34) } }.at(edit, st)
            Hair(length: 44).position(st.pt(bin.maxX, bin.midY)).allowsHitTesting(false)
            if n == app.slot {
                Hair(length: 44).position(st.pt(edit.maxX, edit.midY)).allowsHitTesting(false)
                BarButton(id: "cont\(n)", label: "\(who) is playing, main menu", action: { app.go(.title) }) { Titled(.playing) { CheckMark(34) } .foregroundStyle(Club.earned) }.at(play, st)
            } else {
                Button { app.useSlot(n); app.go(.title) } label: {
                    Titled(.switchTo) { SwapMark(34) }
                        .frame(maxWidth: .infinity, maxHeight: .infinity).foregroundStyle(Club.onAccent).keyed().background(GoldKey(shape: BarEnd(radius: st.s(Club.rBar))).padding(.leading, -st.s(play.height) * Club.slant / 2))
                }
                .buttonStyle(ClubButtonStyle(kind: .clear, feel: .key)).tag("cont\(n)", "switch to \(who)").at(play, st)
            }
        }
    }

    /// their character at home, on the first ground of its world; their name over it, and under it what they have
    private func usedCard(_ n: Int, _ p: PlayerProgress, _ box: CGSize) -> some View {
        let w = app.face(p)
        return SkyView(course: w, night: false)
            .overlay { CastStage(actors: [CastActor(id: "buddy", world: w, kind: .buddy, x: st.s(box.width * 0.5), ground: st.s(box.height * 0.77), unit: st.s(min(box.height * 0.56, box.width * 0.7)), act: .stand(delay: 0.1 + 0.07 * Double(n), seed: Double(n) * 1.3, hops: n == app.slot ? 22 : 0))]) }.clipped()
            .overlay(alignment: .top) { LinearGradient(colors: [Club.ink.opacity(0.5), Club.ink.opacity(0)], startPoint: .top, endPoint: .bottom).frame(height: st.s(110)) }
            .overlay(alignment: .topLeading) { Snug { Fig(app.name(n, p), 50) }.overPicture(st).padding(16) }
            .overlay(alignment: .bottom) { LinearGradient(colors: [Club.ink.opacity(0), Club.ink.opacity(0.75)], startPoint: .top, endPoint: .bottom).frame(height: st.s(120)) }
            .overlay(alignment: .bottom) {
                Snug {
                    HStack(spacing: 16) { StarCount(n: p.holes.values.reduce(0) { $0 + $1.stars }); Amount(.coin, p.coins) }
                }
                .frame(maxWidth: .infinity, alignment: .leading).padding(16)
            }
            .foregroundStyle(.white).pictureCard(st)
    }
    private func emptyCard(_ n: Int) -> some View {
        Color.clear.glass(st, radius: Club.rCard, live: true).overlay { VStack(spacing: st.s(22)) { Ic(.plus, 88); Fig(Lab.Word.new.rawValue, 30) } }
            .overlay(alignment: .topLeading) { Fig(app.name(n, nil), 36).opacity(0.62).padding(16) }.foregroundStyle(.white)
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
/// sound, neon night, and which hand putts
struct SettingsPanel: View {
    @Environment(AppModel.self) private var app
    @Environment(\.stage) private var st
    let close: () -> Void
    @State private var about = ProcessInfo.processInfo.arguments.contains("-about")
    var body: some View {
        let box = ClubLayout(st).options, p = app.progress
        ZStack(alignment: .topLeading) {
            SheetShade(close: close)
            ZStack(alignment: .topLeading) {
                Color.clear.glass(st, radius: Club.rSheet).at(box.panel, st)
                HStack(spacing: 12) { Ic(.gear, 44); Fig(Lab.Word.options.rawValue, 44) }.foregroundStyle(.white).padding(.leading, 8)
                    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading).at(CGRect(x: box.sound.minX, y: box.close.minY, width: box.about.minX - box.sound.minX, height: box.close.height), st)
                Button { withAnimation(Club.ease(Club.state)) { about = true } } label: { Titled(.about) { Ic(.card, 34) }.foregroundStyle(.white).frame(maxWidth: .infinity, maxHeight: .infinity).background(RoundedRectangle(cornerRadius: st.s(Club.rCard), style: .continuous).fill(.white.opacity(0.1))) }
                    .buttonStyle(ClubButtonStyle(kind: .clear)).tag("aboutBtn", "about PuttX, and privacy").at(box.about, st)
                Button(action: close) { CheckMark(47) }.buttonStyle(ClubButtonStyle(kind: .accent, radius: Club.rCard)).tag("setClose", "close").at(box.close, st)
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
            if about { AboutPage { withAnimation(Club.ease(Club.state)) { about = false } }.transition(.opacity) }
        }
        .accessibilityAddTraits(.isModal)
    }
    private func duo(_ a: (ClubGlyph, Lab.Word), _ b: (ClubGlyph, Lab.Word), second: Bool, id: String, label: String, _ r: CGRect, _ action: @escaping () -> Void) -> some View {
        Button { action(); Haptics.select() } label: { Segment(count: 2, on: second ? 1 : 0) { i, _ in let it = i == 0 ? a : b; Titled(it.1) { Ic(it.0, 34) }.frame(maxWidth: .infinity, maxHeight: .infinity) } }
            .buttonStyle(ClubButtonStyle(kind: .clear, feel: .toggle)).tag(id, label).at(r, st)
    }
}

// MARK: about
/// what the App Store asks an app to say for itself: its version, what it does with what it knows (nothing), and the licence of
/// its one typeface. No links out, so there is nothing for a grown-up to unlock
struct AboutPage: View {
    @Environment(\.stage) private var st
    let close: () -> Void
    private static let licence = Bundle.main.url(forResource: "OFL", withExtension: "txt").flatMap { try? String(contentsOf: $0, encoding: .utf8) } ?? ""
    static let privacy = [
        "PuttX collects nothing about you. There are no ads, no tracking, and nothing to buy with real money.",
        "Your names, scores and settings are kept on this device. If you use iCloud they are also kept in your own iCloud account, so that your devices agree. We cannot see them.",
        "If you are signed in to Game Center, your course totals and achievements go to Apple, under Apple's privacy policy.",
        "To delete a player, tap the player's name on the main menu, then tap ERASE twice. Your other devices do the same when they next open PuttX. If you use iCloud, a note of the erased scores stays in your own iCloud account, so that they do not come back.",
        "Deleting the app deletes all it keeps on that device.",
    ]
    var body: some View {
        let box = ClubLayout(st).tracker, version = Bundle.main.object(forInfoDictionaryKey: "CFBundleShortVersionString") as? String ?? ""
        ZStack(alignment: .topLeading) {
            Color.black.opacity(0.35).ignoresSafeArea().onTapGesture(perform: close)
            Color.clear.background(Club.ink, in: RoundedRectangle(cornerRadius: st.s(Club.rSheet), style: .continuous)).at(box.sheet, st)
            HStack(alignment: .bottom, spacing: 12) { Fig("PUTTX", 50); Fig(version, 30).opacity(0.62) }.foregroundStyle(.white).padding(.leading, 8)
                .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading).at(CGRect(x: box.grid.minX, y: box.close.minY, width: box.close.minX - box.grid.minX, height: box.close.height), st)
            Button(action: close) { CheckMark(47) }.buttonStyle(ClubButtonStyle(kind: .accent, radius: Club.rCard)).tag("aboutClose", "close").at(box.close, st)
            ScrollView {
                VStack(alignment: .leading, spacing: 12) {
                    Text("Privacy").font(.headline).accessibilityAddTraits(.isHeader)
                    ForEach(AboutPage.privacy, id: \.self) { Text($0) }
                    Text("Lettering").font(.headline).accessibilityAddTraits(.isHeader).padding(.top, 12)
                    Text("Barlow Condensed, used under the licence below.")
                    Text(AboutPage.licence).font(.caption2.monospaced()).foregroundStyle(.white.opacity(0.7))
                }
                .font(.body).foregroundStyle(.white.opacity(0.92)).frame(maxWidth: 640, alignment: .leading).padding(.horizontal, 8).padding(.bottom, 24).frame(maxWidth: .infinity, alignment: .leading)
            }
            .at(box.grid, st)
        }
        .accessibilityAddTraits(.isModal)
    }
}
