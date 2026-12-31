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
        .onChange(of: phase) { if phase == .background { app.play?.finishNow() } }
    }
}

/// one scene at a time, on one stage
struct RootView: View {
    @Environment(AppModel.self) private var app
    var body: some View {
        Stage { _ in
            ZStack {
                // home and the holes are played on one stage, so going from one to the other moves only the camera
                if app.staged { TheatreStage(theatre: .shared, course: app.here, lefty: app.progress.hand == "L").transition(.opacity) }
                switch app.route {
                case .title: TitleView().transition(GlassSlide())
                case .profiles: ProfilesView()
                case .worlds: WorldsView()
                case .world(let w): WorldView(world: w)
                case .map(let c): MapView(course: c)
                case .hole: if let p = app.play { HoleView(play: p).id(p.hole.key + "\(ObjectIdentifier(p).hashValue)") }
                case .card(let c): CardView(course: c)
                case .shop: ShopView(app)
                }
                if app.optionsOpen { SettingsPanel { withAnimation(Club.ease(Club.state)) { app.optionsOpen = false } }.transition(.opacity).zIndex(1) }
            }
            .transition(.opacity)
            .environment(\.worldTint, app.tint(course: app.here))
        }
        .background(Club.ink.ignoresSafeArea())
    }
}
