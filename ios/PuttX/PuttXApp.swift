import SwiftUI
import PuttXCore

@main
struct PuttXApp: App {
    @State private var app = AppModel()
    @Environment(\.scenePhase) private var phase
    init() { Figures.check(); Theatre.shared.pace.watch(); Task { await CourseBuilder.warm() } }
    var body: some Scene {
        WindowGroup {
            RootView()
                .environment(app)
                .statusBarHidden()
                .persistentSystemOverlays(.hidden)
                .preferredColorScheme(.dark)
        }
        // a holed ball counts even if the app never comes back from the background
        .onChange(of: phase) {
            if phase == .background { app.play?.finishNow() }
            // and what another device did meanwhile is asked for on the way back
            if phase == .active { Haptics.warm(); CloudSave.refresh(); app.pull() }
        }
    }
}

/// one scene at a time, on one stage
struct RootView: View {
    @Environment(AppModel.self) private var app
    var body: some View {
        // read here and not in the stage's own closure, which can miss a change that comes while it is being laid out
        let place = app.place, route = place.route, here = app.here, staged = app.staged, lefty = app.progress.hand == "L", night = app.progress.neon, options = app.optionsOpen
        return Stage { st in
            let _ = app.wide = Int(st.size.width * st.scale)
            ZStack {
                // under two screens on the move, the sky they share
                if place.play == nil { SkyView(course: route == .worlds ? app.climbAt ?? here : here, night: night).ignoresSafeArea().transition(.identity).zIndex(-1) }
                // home and the holes are played on one stage, so going from one to the other moves only the camera. To and from
                // any other screen it goes with the glass on it
                if staged {
                    TheatreStage(theatre: .shared, course: here, lefty: lefty).id(place.stand)
                        .transition(ScreenChange(app: app, me: route, bleeds: true)).zIndex(route.depth - 0.5)
                }
                // each visit is a screen of its own: called back before it has quite left, the old one would come back as it
                // was and never appear, with nothing on the stage behind it
                screen(place).id(place.visit).transition(ScreenChange(app: app, me: route)).zIndex(route.depth)
                if options { SettingsPanel { withAnimation(Club.ease(Club.state)) { app.optionsOpen = false } }.transition(.opacity).zIndex(10) }
            }
            .environment(\.worldTint, app.tint(course: here))
        }
        .background(Club.ink.ignoresSafeArea()).background(Thumb.Watch())
        // a player's name is typed at the head of the screen: nothing makes way for the keyboard
        .ignoresSafeArea(.keyboard)
        // both engines run before the first touch, so its click and its knock are on time
        .onAppear { Synth.shared.wake(); Haptics.warm(); if app.place.visit == 0 { app.direct() } }
    }
    @ViewBuilder private func screen(_ place: AppModel.Place) -> some View {
        switch place.route {
        case .title: MenuView()
        case .career: CareerView()
        case .profiles: ProfilesView()
        case .editor(let n): EditorView(slot: n)
        case .multi: MultiView()
        case .pick: PickerView()
        case .worlds: WorldsView()
        case .world(let w): WorldView(world: w)
        case .map(let c): MapView(course: c)
        case .hole: if let p = place.play { HoleView(play: p) }
        case .card(let c): CardView(course: c)
        case .shop: ShopView(app)
        }
    }
}
