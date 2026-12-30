// The stage in the environment: StageMetrics (PuttXCore/ClubLayout.swift) measured from the safe area, and
// the one way to put a view in a box of it.
import SwiftUI
import PuttXCore

private struct StageKey: EnvironmentKey { static let defaultValue = StageMetrics(size: StageMetrics.design, scale: 1) }
extension EnvironmentValues {
    var stage: StageMetrics {
        get { self[StageKey.self] }
        set { self[StageKey.self] = newValue }
    }
}

/// Measures the safe area and hands the stage to everything inside.
struct Stage<Content: View>: View {
    @ViewBuilder var content: (StageMetrics) -> Content
    var body: some View {
        GeometryReader { geo in
            let st = StageMetrics.fit(geo.size, below: geo.safeAreaInsets.bottom, beside: max(geo.safeAreaInsets.leading, geo.safeAreaInsets.trailing))
            content(st).environment(\.stage, st).frame(width: geo.size.width, height: geo.size.height)
        }
    }
}

extension View {
    /// this view, filling a box of the stage (stage px, from the stage's top left)
    func at(_ r: CGRect, _ st: StageMetrics) -> some View {
        frame(width: st.s(r.width), height: st.s(r.height)).position(st.pt(r.midX, r.midY))
    }
}
