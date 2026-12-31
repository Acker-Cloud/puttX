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
            if phase == .active { CloudSave.refresh(); app.pull() }
        }
    }
}

/// one scene at a time, on one stage
struct RootView: View {
    @Environment(AppModel.self) private var app
    var body: some View {
        Stage { _ in
            ZStack {
                // under two screens on the move, the sky they share
                if app.play == nil { SkyView(course: app.route == .worlds ? app.climbAt ?? app.here : app.here, night: app.progress.neon).ignoresSafeArea().zIndex(-1) }
                // home and the holes are played on one stage, so going from one to the other moves only the camera. To and from
                // any other screen it goes with the glass on it
                if app.staged {
                    TheatreStage(theatre: .shared, course: app.here, lefty: app.progress.hand == "L")
                        .transition(ScreenChange(app: app, me: app.route)).zIndex(app.route.depth - 0.5)
                }
                screen.id(name).transition(ScreenChange(app: app, me: app.route)).zIndex(app.route.depth)
                if app.optionsOpen { SettingsPanel { withAnimation(Club.ease(Club.state)) { app.optionsOpen = false } }.transition(.opacity).zIndex(10) }
            }
            .environment(\.worldTint, app.tint(course: app.here))
        }
        .background(Club.ink.ignoresSafeArea())
        // both engines run before the first touch, so its click and its knock are on time
        .onAppear { Synth.shared.wake(); Haptics.warm() }
    }
    /// what makes a screen another one: where it is, or on a hole which play of it. (A play is made just before its route is
    /// set, so nothing else may look at it, or the screen that is leaving is made anew; and from hole to hole is one change)
    private var name: String { if case .hole = app.route, let p = app.play { "play \(ObjectIdentifier(p).hashValue)" } else { "\(app.route)" } }
    @ViewBuilder private var screen: some View {
        switch app.route {
        case .title: TitleView()
        case .profiles: ProfilesView()
        case .worlds: WorldsView()
        case .world(let w): WorldView(world: w)
        case .map(let c): MapView(course: c)
        case .hole: if let p = app.play { HoleView(play: p) }
        case .card(let c): CardView(course: c)
        case .shop: ShopView(app)
        }
    }
}
