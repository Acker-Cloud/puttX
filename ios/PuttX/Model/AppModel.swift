// The app's state: where the player is, which profile is in use, and its progress. Saves are three
// profile slots, as on the web. SaveKeeper keeps them on the device and joins them with iCloud's.
import SwiftUI
import PuttXCore

enum Route: Equatable {
    /// the main menu
    case title
    /// the hole you carry on with, and the way to the worlds
    case career
    /// the three players, and who one of them is
    case profiles, editor(Int)
    /// two to four on one phone: how many, and which course
    case multi
    /// quick play: any hole that is open
    case pick
    case worlds
    /// a world's map: its three courses on one road
    case world(Int)
    /// a course's map: its holes in a snake
    case map(Int)
    case hole(String)
    /// a finished course's scorecard
    case card(Int)
    /// the pro shop
    case shop
}

@MainActor @Observable
final class AppModel {
    let catalog = Catalog.shared
    let looks = Looks.shared
    static let slots = 3

    /// what is on screen, all of it changed at once: SwiftUI may look between one change and the next, and it must never see a
    /// new play on an old hole. `visit` tells a screen from the same one a moment ago, which may not have quite left yet, and
    /// `stand` does so for the 3D stage under home and the holes, which stays as long as one of them is up
    struct Place { var route = Route.title, visit = 0, stand = 0, play: HolePlay? }
    var place: Place { at.value }
    @ObservationIgnored private let at = Told(Place())
    var route: Route { place.route }
    /// the last change of screen (UI/Passing.swift)
    @ObservationIgnored private(set) var trip: (from: Route, to: Route) = (.title, .title)
    /// the world in the middle of the climb when it was left
    @ObservationIgnored var climbAt: Int?
    /// where the shop's way out leads: what opened it
    private(set) var shopFrom: Route = .worlds
    /// what opened a player's page: the players, or the main menu for somebody new
    private(set) var editorFrom: Route = .profiles
    private(set) var slot: Int
    var progress: PlayerProgress
    /// the hole being played
    var play: HolePlay? { place.play }
    /// how a hole is drawn: the exported course (the default), the hand-built 1-1, or the sim from above
    enum Renderer: String { case exported, hand, top }
    private(set) var renderer: Renderer = .exported

    @ObservationIgnored private let store = UserDefaults.standard
    @ObservationIgnored private var saves: SaveKeeper!
    @ObservationIgnored let controllers = Controllers()
    /// a made-up profile (`-demo`, `-mid`, `-neon`, `-gold`, `-players`, `-hand`): it lives for this run only, and neither the device's saves nor
    /// iCloud's ever see it
    @ObservationIgnored private var madeUp = false

    init() {
        let n = UserDefaults.standard.integer(forKey: "puttx.slot")
        slot = (1...AppModel.slots).contains(n) ? n : 1
        progress = PlayerProgress(catalog: Catalog.shared)
        // another device played: its progress and ours become one, nothing lost either way
        saves = CloudSave.keeper { [weak self] in self?.saves.heard(); self?.pull() }
        progress = load(slot) ?? progress
        applyLaunchArguments()
        pull()
        applySound()
        GameCenter.signIn()
    }

    // MARK: saves
    /// joins every slot with what iCloud holds of it
    func pull() {
        if madeUp { return }
        for n in 1...AppModel.slots where n != slot { saves.pull(n) }
        play(on: saves.pull(slot, playing: progress)); applySound()
    }
    func load(_ n: Int) -> PlayerProgress? { madeUp && n == slot ? progress : saves.load(n) }
    func save() {
        noteGold()
        if madeUp { return }
        play(on: saves.save(slot, progress))
    }
    /// what each slot last wore, for the gold market's switch. This device's alone: what is worn syncs, this need not
    @ObservationIgnored private lazy var rack = loadRack()
    private var rackKey: String { "puttx.rack.\(slot)" }
    private func loadRack() -> GoldRack { (madeUp ? nil : store.data(forKey: rackKey)).flatMap { try? JSONDecoder().decode(GoldRack.self, from: $0) } ?? GoldRack() }
    func noteGold() {
        let was = rack
        rack.note(progress, shop: .shared)
        if !madeUp, rack != was, let d = try? JSONEncoder().encode(rack) { store.set(d, forKey: rackKey) }
    }
    func toggleGold(_ id: String) { progress.toggleGold(id, &rack, shop: .shared); save() }
    func switchGold() { progress.switchGold(&rack, shop: .shared); save() }
    private func play(on p: PlayerProgress) { if p != progress { progress = p } }
    /// the player has just shown that they know it (Coach.swift): it is not taught again
    func learned(_ l: Lesson) { if progress.learn(l) { save() } }
    func slotUsed(_ n: Int) -> Bool { load(n)?.started ?? false }
    func useSlot(_ n: Int) {
        slot = n; picked = nil
        if madeUp { progress = load(n) ?? PlayerProgress(catalog: catalog) } else {
            store.set(n, forKey: "puttx.slot")
            progress = saves.pull(n) ?? PlayerProgress(catalog: catalog)
        }
        rack = loadRack()
        applySound()
    }
    func erase(_ n: Int) {
        if madeUp { return }
        saves.erase(n)
        store.removeObject(forKey: "puttx.rack.\(n)")
        if n == slot { progress = saves.load(n) ?? PlayerProgress(catalog: catalog); rack = GoldRack() }
    }

    // MARK: navigation
    func go(_ r: Route) {
        // a ball already dropping (or rolling itself in) keeps its result when the player leaves,
        // banked as the round it was (so before a party or practice ends)
        play?.finishNow()
        var next: HolePlay?
        // leaving the holes and the card ends a party
        switch r { case .hole, .card: break; default: party = nil }
        switch r { case .hole, .map, .card: break; default: practice = false }
        if r == .shop { shopFrom = route == .title || route == .career ? route : .worlds }
        if case .editor = r { editorFrom = route == .title ? .title : .profiles }
        // quick play goes from hole to hole, and ends where they do
        if case .hole(let key) = r { if key == quick { lately.append(key); quick = anyHole() } } else { quick = nil; picking = false }
        let c: Int? = switch r { case .map(let c), .card(let c): c; case .hole(let k): Catalog.course(of: k); default: nil }
        // career never goes on in Cosmic or Par 2
        if let c, !catalog.isExtra(c) { lastCourse = c }
        if case .hole(let key) = r, let h = catalog.hole(key) {
            let c = Catalog.course(of: key), lk = look(c), p = HolePlay(hole: h, look: lk)
            // the hole's sound: its borders, its world's birds and crickets, water or wind, the bell at the end
            let w = catalog.world(of: c), night = neon(c)
            p.wallKind = night ? "paint" : (try? SceneStore.shared.hole(key).env.wallKind) ?? AppModel.wallKind[w] ?? "wood"
            p.then = quick ?? catalog.nextKey(key)
            p.out = picking ? .pick : party != nil ? .title : .map(c)
            p.lastOfCourse = p.then == nil
            p.birds = night || w == 8 ? 0 : w == 3 ? 1.6 : 0.6
            p.crickets = night || w == 7 ? 1 : 0
            p.reduceMotion = UIAccessibility.isReduceMotionEnabled
            // from home the camera is on the hole already
            p.fromHome = (route == .title || route == .career) && key == carryOn
            // the extras: its lost ball, if not found yet, pays a token and 15 coins when rolled over
            p.lostGot = progress.lost[key] != nil
            p.setGhost(progress.ghost(key))
            p.gear = (progress.coinGear("putter", shop: .shared), progress.coinGear("ball", shop: .shared))
            p.worn = GoldWorn(progress, shop: .shared, party: party != nil)
            p.night = neon(c); p.beatOn = progress.sound
            p.practice = practice && party == nil
            if p.practice { p.lostGot = true }
            if let party {
                // a plain ball in the player's colour, no ghost, no lost ball, no mulligans
                p.party = true; p.lostGot = true; p.setGhost(nil)
                p.gear.ball = "b1"; p.ballTint = party.player == 0 ? nil : Party.balls[party.player]
            }
            p.onFinish = { [weak self, weak p] score in guard let self, let p else { return }; p.record = finished(p, score: score) }
            p.onLost = { [weak self] in guard let self else { return }; _ = self.progress.findLost(key); self.save() }
            Synth.shared.bed(water: h.data.zones.contains { $0.surf == .water }, wind: [2, 4, 10].contains(w))
            SFX.jingle(lk.jingle)
            next = p; teedOpen = progress.unlocked(key, catalog: catalog)
            if soak { p.autoSol = true; soakWatch(key) }
        } else if case .hole = route { Synth.shared.bed(water: false, wind: false); Synth.shared.roll(speed: 0, surface: "felt") }
        play?.stop()
        trip = (route, r)
        withAnimation(Passing.animation(UIAccessibility.isReduceMotionEnabled)) {
            at.value = Place(route: r, visit: r == route && next == nil ? place.visit : place.visit + 1, stand: staged(r) && !staged ? place.stand + 1 : place.stand, play: next)
        }
        // once whoever called has said how the play begins
        DispatchQueue.main.async { self.direct() }
    }
    /// how wide the screen is, points: home's last picture is good for one of that width
    @ObservationIgnored var wide = 0
    /// who runs what is on the 3D stage: home's hole, or the one in play. It is said here and not as a screen appears, which
    /// SwiftUI may put off until something else changes: with nobody to start the course, nothing did
    func direct() {
        if let play {
            if staged { Theatre.shared.open(HoleDirector(play: play)) }
            play.start()
            controllers.attach(play) { [weak self] in self?.go(play.out) }
            return
        }
        controllers.detach()
        guard staged, let hole = catalog.hole(carryOn) else {
            // it leaves the stage with the screen it was on
            DispatchQueue.main.asyncAfter(deadline: .now() + Passing.time * 2) { if !self.staged { Theatre.shared.leave() } }
            return
        }
        let home = HomeDirector(hole: hole, night: neon(Catalog.course(of: hole.key)), flag: GoldWorn(progress, shop: .shared, party: false).flag, ball: progress.coinGear("ball", shop: .shared), look: "\(progress.hand) \(wide)", menu: route == .title)
        // from the main menu to the career and back it is the same hole: only what stands on it changes
        if let on = Theatre.shared.director as? HomeDirector, on.same(home) { on.show(menu: home.menu) } else { Theatre.shared.open(home) }
    }
    /// how the equipped putter turns a gesture into a putt
    var feel: Feel { Shop.shared.feel(progress.equipped["putter"] ?? "p1") }
    func look(_ course: Int) -> CourseLook { neon(course) ? looks[course].night() : looks[course] }
    /// Cosmic (the bonus nine) is always cosmic bowling; any other course when it is switched on
    func neon(_ course: Int) -> Bool { progress.neon || course == Catalog.bonus }

    // MARK: pass and play
    /// practice mode, chosen on a course's map: nothing counts, every open course's holes are open
    var practice = false
    /// the party on this device, if one is playing
    var party: Party?
    /// the options sheet, over the main menu or the career
    var optionsOpen = false { didSet { Theatre.shared.covered = optionsOpen } }
    func showOptions() { withAnimation(Club.ease(Club.state)) { optionsOpen = true } }
    func setPlayers(_ n: Int) { progress.players = min(4, max(1, n)); save() }
    func startParty(_ n: Int, course c: Int) {
        party = Party(n: n, course: c)
        go(.hole("\(c)-1"))
    }
    /// the next player takes the same hole
    func partyGo() {
        guard party?.passing != nil, case .hole(let key) = route else { return }
        party?.passing = nil
        go(.hole(key))
        play?.skipIntroFlight = true
    }
    /// play the hole again, as the same kind of round (the hole of the day stays the hole of the day)
    func retry(_ p: HolePlay) {
        go(.hole(p.hole.key))
        play?.daily = p.daily; play?.out = p.out; play?.fromHome = true
    }
    /// the way on from a finished hole: the next one, the card, or back to where the hole of the day, or quick play, was begun
    func onward(_ p: HolePlay) { go(ends(p) ? p.out : p.then.map { .hole($0) } ?? next(after: p.hole.key)) }
    /// whether the way on is the way out
    func ends(_ p: HolePlay) -> Bool { p.daily != nil || picking && p.then == nil }
    func partyNext(after key: String) {
        party?.board = nil
        if let n = catalog.nextKey(key) { go(.hole(n)) } else if let p = party { go(.card(p.course)) }
    }

    /// quick play: the hole you pick and then the rest of its course, or one after another by the dice. `quick` is the dice's next,
    /// chosen ahead so that it can be shown
    @ObservationIgnored private var quick: String?
    @ObservationIgnored private var lately: [String] = []
    private func anyHole() -> String { var dice = SystemRandomNumberGenerator(); return QuickPlay.pick(QuickPlay.pool(progress, catalog), after: lately, using: &dice) }
    private(set) var picking = false
    func quickPlay() { let first = anyHole(); quick = first; picking = true; go(.hole(first)) }
    func pick(_ key: String) { quick = nil; picking = true; picked = Catalog.course(of: key); go(.hole(key)) }
    /// the course on quick play's screen
    private var picked: Int?
    var pickCourse: Int { QuickPlay.opens(progress, catalog, last: picked) }
    func pick(course c: Int) { picked = c }

    /// the hole of the day: the same hole for everyone on a date, from any course
    func playDaily() {
        let day = Daily.day(), from = route
        go(.hole(Daily.key(day, catalog: catalog)))
        play?.daily = day; play?.out = from
    }
    /// how the daily hole stands today: its key, today's best (nil before a finish) and the live streak
    var dailyToday: (key: String, best: Int?, streak: Int?) {
        let day = Daily.day(), yesterday = Daily.yesterday(), d = progress.daily
        return (Daily.key(day, catalog: catalog), d?.d == day ? d?.best : nil, progress.liveStreak(day: day, yesterday: yesterday))
    }

    /// a hole finished: bank it with its goals (and the daily hole), and say where the player goes next
    func finished(_ play: HolePlay, score: Int) -> HoleRecord {
        let h = play.hole, prevBest = progress.holes[h.key]?.best
        if soak {
            NSLog("SOAK \(h.key) \(score) par \(h.par)")
            DispatchQueue.main.asyncAfter(deadline: .now() + 1) { [weak self] in self?.soakOn(from: h.key) }
        }
        if party != nil || play.practice {
            if play.practice { return HoleRecord(best: score, stars: Scoring.stars(score, h.par)) }
            // nothing is saved in a party
            // changed whole and plainly: inside withAnimation, in the same turn as the hole's phase, the overlay
            // was left drawn from the old party. PartyOverlay does its own fading
            var p = party!; p.finish(h.key, score: score); party = p
            return HoleRecord(best: score, stars: 0)
        }
        // a daily hole on a course not reached yet counts only for itself: no record, ghost or first clear
        // (open when it was teed off counts too: another device may have erased the profile since)
        let counts = teedOpen || progress.unlocked(h.key, catalog: catalog)
        var rec = HoleRecord(best: score, stars: Scoring.stars(score, h.par)), won = 0
        if counts {
            progress.keepGhost(h.key, log: play.log, score: score, previousBest: prevBest, auto: play.round.auto)
            rec = progress.record(h.key, score: score, par: h.par, catalog: catalog)
            won = progress.payFinish(h.key, score: score, par: h.par, shop: Shop.shared)
        }
        let bits = Goals.bits(score: score, par: h.par, touched: play.touched, auto: play.round.auto, lostFound: progress.lost[h.key] != nil || play.lostDone())
        let tokens = progress.mulligans, g = progress.finishGoals(h.key, bits: bits)
        play.tokenWon = progress.mulligans > tokens
        play.goals = (g.all, g.fresh)
        won += g.coins
        // the daily is credited to the day it was started on, even past midnight
        if let day = play.daily {
            won += progress.finishDaily(day: day, yesterday: Daily.dayBefore(day), score: score)
        }
        play.coinsWon = won
        play.bird = progress.tallyHole(score: score, par: h.par)
        save()
        if counts { GameCenter.holeBanked(h.key, score: score, progress: progress, catalog: catalog) }
        return rec
    }
    /// the hole the player would carry on with; all done, the first tee of the course they were last on
    var carryOn: String { progress.nextHole(catalog: catalog) ?? "\(lastCourse)-1" }
    /// the main menu's career: somebody new says who they are first
    func career() { go(progress.holes.isEmpty && progress.name.isEmpty && progress.face == 0 ? .editor(slot) : .career) }

    // MARK: players
    /// what a player is called, and which world's character is theirs: until they say, the one of the world they are in
    func name(_ n: Int, _ p: PlayerProgress?) -> String { p.flatMap { $0.name.isEmpty ? nil : $0.name } ?? "\(Lab.Word.player.rawValue) \(n)" }
    func face(_ p: PlayerProgress?) -> Int {
        guard let p else { return 1 }
        return p.face > 0 ? p.face : catalog.world(of: course(p))
    }
    /// the course a player would carry on with, or the last they cleared
    func course(_ p: PlayerProgress) -> Int { p.nextHole(catalog: catalog).map { Catalog.course(of: $0) } ?? p.worlds.filter { !catalog.isExtra($0) }.max() ?? 1 }
    /// a player's page is done. Somebody new is who plays from now on
    func named(_ n: Int, _ name: String, _ face: Int) {
        let fresh = !slotUsed(n)
        if fresh, n != slot { useSlot(n) }
        if n == slot { progress.name = PlayerName.clean(name); progress.face = face; save() }
        else if !madeUp, var p = load(n) { p.name = PlayerName.clean(name); p.face = face; _ = saves.save(n, p) }
        go(editorFrom == .title ? .career : fresh ? .title : .profiles)
    }
    @ObservationIgnored private var lastCourse = 1
    /// the hole being played was open when it was teed off
    @ObservationIgnored private var teedOpen = false
    /// the course whose picture stands behind a sheet: the one on screen, else the one you would carry on with
    var here: Int { switch route { case .map(let c), .card(let c): c; case .hole(let k): Catalog.course(of: k); case .world(let w): w; case .pick: pickCourse; default: Catalog.course(of: carryOn) } }
    /// the screen plays on the 3D stage (Render/Theatre.swift)
    var staged: Bool { staged(route) }
    func staged(_ r: Route) -> Bool {
        switch r { case .title, .career: renderer != .top && SceneStore.shared.has(carryOn); case .hole(let k): renderer != .top && SceneStore.shared.has(k); default: false }
    }
    /// the colour of the world a course is in
    func tint(course c: Int) -> Color { Club.tints[CastInfo.cast(of: c, catalog)] ?? Club.accent }
    /// gold balls found
    var goldBalls: Int { progress.goldLeft(.shared, catalog: catalog) }
    func finished(course c: Int) -> Bool { catalog.holes(course: c).allSatisfy { progress.holes[$0.key] != nil } }
    func next(after key: String) -> Route {
        if let n = catalog.nextKey(key) { return .hole(n) }
        let c = Catalog.course(of: key)
        return catalog.holes(course: c).allSatisfy { progress.holes[$0.key] != nil } ? .card(c) : .map(c)
    }
    func unlocked(_ key: String) -> Bool { progress.unlocked(key, catalog: catalog) }
    func open(course c: Int) -> Bool { catalog.isExtra(c) ? catalog.has(course: c) : progress.worlds.contains(c) && catalog.has(course: c) }
    func toggleSound() { progress.sound.toggle(); save(); applySound() }
    /// quiet mode silences the synth and the haptics alike
    func applySound() { Synth.shared.enabled = progress.sound; Haptics.enabled = progress.sound }
    /// each world's border material, as the web's WALL_KIND_OF
    static let wallKind: [Int: String] = [1: "steel", 2: "stone", 3: "stone", 4: "wood", 5: "wood", 6: "stone", 7: "brick", 8: "steel", 9: "paint", 10: "marble"]
    func toggleNeon() { progress.neon.toggle(); save() }
    /// which hand putts: the swing pad and the aim buttons swap sides
    func setHand(_ h: String) { progress.hand = h == "L" ? "L" : "R"; save() }

    /// `-route soak:1-1`: the solver plays every hole from there on, in course order, logging
    /// "SOAK <hole> <score> par <par>" each finish and "SOAK STUCK <hole>" for one that never finishes
    @ObservationIgnored private var soak = false
    private func soakOn(from key: String) {
        guard soak, case .hole(let at) = route, at == key else { return }
        let courses = catalog.allCourses, c = Catalog.course(of: key)
        let next = catalog.nextKey(key) ?? courses.drop { $0 != c }.dropFirst().lazy.compactMap { self.catalog.holes(course: $0).first?.key }.first
        if let next { go(.hole(next)) } else { NSLog("SOAK END"); soak = false }
    }
    private func soakWatch(_ key: String) {
        DispatchQueue.main.asyncAfter(deadline: .now() + 120) { [weak self] in
            guard let self, self.soak, case .hole(let at) = self.route, at == key, self.play?.phase != .done else { return }
            NSLog("SOAK STUCK \(key)")
            self.soakOn(from: key)
        }
    }

    /// a party of the chosen size on a hole, with the first `n` players already in
    private func partyShot(_ key: String, upTo n: Int) {
        let c = Catalog.course(of: key), size = max(2, progress.players)
        var p = Party(n: size, course: c)
        for h in catalog.holes(course: c).prefix(Catalog.number(of: key) - 1) { for k in 0..<size { p.scores[h.key, default: [:]][k] = h.par + (k + Catalog.number(of: h.key)) % 3 - 1 } }
        party = p; go(.hole(key)); play?.skipIntro()
        for k in 0..<min(n, size) where party?.board == nil { party?.passing = nil; party?.finish(key, score: max(1, (play?.hole.par ?? 3) + [-1, 1, 0, 2][k])) }
    }

    /// `-route market:g7`: the shop open on that gold item, unbought; `market:g7@2.8` holds its preview 2.8 s in
    @ObservationIgnored private(set) var marketShot: String?
    @ObservationIgnored private(set) var shopBalls = false
    @ObservationIgnored private(set) var marketHeld: Double?
    /// `-gold g1,g7`: found enough gold balls, done the feats, and wears these; `-gold all` owns everything
    /// and wears nothing. Like `-demo`, for this run only
    private func wearGold(_ list: String) {
        for c in catalog.allCourses { for h in catalog.holes(course: c) { progress.lost[h.key] = 1 } }
        for g in Shop.shared.gold where list == "all" || list.split(separator: ",").contains(Substring(g.id)) {
            progress.gold[g.id] = g.price
            if list != "all" { progress.equip(g.id, shop: .shared) }
        }
        // a putter or ball from the coin tabs as well
        for id in list.split(separator: ",").map(String.init) where Shop.shared.price(id) != nil { progress.owned.append(id); progress.equip(id, shop: .shared) }
    }

    /// `-route map:5` / `-route hole:5-3` / `-route done:5-3` (the solver plays it in) / `-route card:1`, and `-demo` for a profile with every course
    /// played: how CI takes a screenshot of every scene (the web's ?hole= and ?map)
    private func applyLaunchArguments() {
        let args = ProcessInfo.processInfo.arguments
        if let i = args.firstIndex(of: "-render"), i + 1 < args.count, let r = Renderer(rawValue: args[i + 1]) { renderer = r; Theatre.shared.byHand = r == .hand }
        // `-neon`: the night remix, for its screenshot
        let neonShot = args.contains("-neon")
        madeUp = neonShot || !Set(args).isDisjoint(with: ["-demo", "-mid", "-gold", "-players", "-hand", "-name"])
        if args.contains("-demo") {
            var p = PlayerProgress(catalog: catalog)
            for c in catalog.allCourses where c != 30 {
                for h in catalog.holes(course: c) { p.record(h.key, score: max(1, h.par - [1, 0, 0, 1, -1][Catalog.number(of: h.key) % 5]), par: h.par, catalog: catalog) }
            }
            p.coins = 240
            p.neon = neonShot
            progress = p
        } else if args.contains("-mid") {
            // part of the way: world 1 and course 2 done, seven holes of course 12, some lost balls, coins and a streak
            var p = PlayerProgress(catalog: catalog)
            for (c, n) in [(1, 18), (11, 18), (21, 18), (2, 18), (12, 7)] {
                for h in catalog.holes(course: c).prefix(n) {
                    let i = Catalog.number(of: h.key)
                    p.record(h.key, score: h.key == "12-6" ? 1 : max(2, h.par + [0, -1, 0, 1, 0, 0, 2, -1][i % 8]), par: h.par, catalog: catalog)
                    if i % 2 == 1 { p.lost[h.key] = 1 }
                }
            }
            p.coins = 1240
            p.tally = ["birdie": 14, "eagle": 2, "ace": 1]
            // `-today`: the day's hole is played as well
            p.daily = args.contains("-today") ? DailyRecord(d: Daily.day(), best: 3, streak: 12) : DailyRecord(d: Daily.yesterday(), best: 3, streak: 11)
            p.neon = neonShot
            progress = p
        } else if neonShot { progress.neon = true }
        if let i = args.firstIndex(of: "-gold"), i + 1 < args.count { wearGold(args[i + 1]) }
        // `-players 3`: how many play; `-hand L`: which hand putts
        if let i = args.firstIndex(of: "-players"), i + 1 < args.count { setPlayers(Int(args[i + 1]) ?? 1) }
        if let i = args.firstIndex(of: "-hand"), i + 1 < args.count { setHand(args[i + 1]) }
        // `-name ZAC -face 8`: who it is
        if let i = args.firstIndex(of: "-name"), i + 1 < args.count { progress.name = PlayerName.clean(args[i + 1]) }
        if let i = args.firstIndex(of: "-face"), i + 1 < args.count, madeUp { progress.face = Int(args[i + 1]) ?? 0 }
        // `-options`: the options sheet, open over the scene
        optionsOpen = args.contains("-options")
        if let i = args.firstIndex(of: "-route"), i + 1 < args.count { show(args[i + 1]) }
        // `-then career,title`: and on to these, each four seconds after the last, as touches would
        if let i = args.firstIndex(of: "-then"), i + 1 < args.count {
            for (k, r) in args[i + 1].split(separator: ",").enumerated() { DispatchQueue.main.asyncAfter(deadline: .now() + 4 * Double(k + 1)) { self.show(String(r)) } }
        }
    }
    private func show(_ to: String) {
        let args = ProcessInfo.processInfo.arguments, parts = to.split(separator: ":", maxSplits: 1).map(String.init)
        let arg = parts.count > 1 ? parts[1] : ""
        switch parts[0] {
        case "career": career()
        case "title": go(.title)
        // quick play, on a course: `pick:12`; a hole picked there: `picked:12-3`; the dice: `quick`, and `quick:done` has the
        // solver play it in; `onward`, `out`: the two ways on from a finished hole
        case "pick": picked = Int(arg); go(.pick)
        case "picked": pick(arg); play?.autoSol = true
        case "quick": quickPlay(); play?.autoSol = arg == "done"
        case "onward": if let play { onward(play) }
        case "out": if let play { go(play.out) }
        case "multi": go(.multi)
        case "editor": go(.editor(Int(arg) ?? slot))
        case "profiles": go(.profiles)
        case "worlds": climbAt = Int(arg); go(.worlds)
        case "world": go(.world(Int(arg) ?? 1))
        case "map": go(.map(Int(arg) ?? 1))
        case "hole": go(.hole(arg.isEmpty ? "1-1" : arg))
        case "card": go(.card(Int(arg) ?? 1))
        case "done": go(.hole(arg.isEmpty ? "1-1" : arg)); play?.autoSol = true
            // `-held 1.2`: stopped that long into its celebration
            if let h = args.firstIndex(of: "-held"), h + 1 < args.count { play?.heldAt = Double(args[h + 1]) }
        case "soak": soak = true; go(.hole(arg.isEmpty ? "1-1" : arg))
        // `shop:ball`: on the balls
        case "shop": shopBalls = arg == "ball"; go(.shop)
        // pass and play, mid-round: `pass:12-7` (the third player is up), `board:12-7` (all in), `partycard:12`, `tiecard:12`
        case "pass", "board": partyShot(arg.isEmpty ? "1-1" : arg, upTo: parts[0] == "pass" ? 2 : 4)
        case "partycard", "tiecard":
            let c = Int(arg) ?? 1, holes = catalog.holes(course: c)
            var p = Party(n: max(2, progress.players), course: c)
            for (i, h) in holes.enumerated() {
                for k in 0..<p.n { p.scores[h.key, default: [:]][k] = max(1, h.par + (parts[0] == "tiecard" ? [0, 0, 1, 1][k] : [[0, 1, -1, 1][(i + k) % 4], [0, 0, 1, -1][(i + 1) % 4], [1, 0, 1, 0, -1][i % 5], [1, 1, 0, 1, 2][i % 5]][k])) }
            }
            party = p; go(.card(c))
        case "market":
            let at = arg.split(separator: "@").map(String.init)
            marketShot = at.first ?? "g1"; marketHeld = at.count > 1 ? Double(at[1]) : nil
            go(.shop)
        default: break
        }
    }
}
