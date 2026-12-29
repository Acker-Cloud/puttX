// The extras on the hole: the mulligan button and its token count, the pop when the gold lost ball is picked up,
// and the replay's tag. No words: glyphs and numerals.
import SwiftUI
import PuttXCore

/// take the last putt back for a token, how many are left beside it (practice: without end, so no count)
struct MulliganButton: View {
    @Environment(\.stage) private var st
    /// tokens left; nil in practice (free)
    let tokens: Int?
    let action: () -> Void
    var body: some View {
        Button(action: action) { VStack(spacing: st.s(8)) { Ic(.rew, tokens == nil ? 40 : 34); if let tokens { Snug { Fig(tokens, 30) } } } }
            .buttonStyle(ClubButtonStyle(live: true)).tag("mulliganBtn", "take the last putt back" + (tokens.map { ", \($0) left" } ?? ""))
    }
}

/// a tag for a moment: the lost ball found, the replay
struct HudPill<Content: View>: View {
    @Environment(\.stage) private var st
    @ViewBuilder let content: Content
    var body: some View { HStack(spacing: st.s(14)) { content }.foregroundStyle(.white).padding(.horizontal, st.s(26)).frame(height: st.s(76)).glass(st, radius: 26, live: true).fixedSize() }
}
/// the gold lost ball, just found: it and what it pays
struct LostPop: View {
    var body: some View { HudPill { Money(.gold, 44); Fig("+1", 47) }.popIn().accessibilityElement(children: .ignore).tag("lostPop", "lost ball found") }
}
struct ReplayTag: View {
    var body: some View { HudPill { Ic(.rew, 40); PlayMark(38) }.accessibilityElement(children: .ignore).tag("replayTag", "replay") }
}
