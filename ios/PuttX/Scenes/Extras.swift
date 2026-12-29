// The extras on the hole (src/shell.html section 3): the mulligan button and its token count, the pop when
// the gold lost ball is picked up, and the replay's tag. No words: glyphs and numerals.
import SwiftUI
import PuttXCore

/// take the last putt back for a token, the ones left on its corner (practice: without end)
struct MulliganButton: View {
    @Environment(\.stage) private var st
    /// tokens left; nil in practice (free)
    let tokens: Int?
    let action: () -> Void
    var body: some View {
        ClubButton(glyph: .rew, id: "mulliganBtn", label: "take the last putt back" + (tokens.map { ", \($0) left" } ?? ""), live: true, action: action)
            .badge(tokens.map { "\($0)" } ?? "\u{221E}", st)
    }
}

/// the gold lost ball, just found: it and a "+1" token
struct LostPop: View {
    @Environment(\.stage) private var st
    var body: some View {
        HudPill { Money(.gold, 36); Text("+1") }.popIn()
            .accessibilityElement(children: .ignore).tag("lostPop", "lost ball found")
    }
}

/// the replay's tag
struct ReplayTag: View {
    var body: some View { HudPill { Ic(.rew).foregroundStyle(Club.brass300); Ic(.play).foregroundStyle(Club.brass300) }.accessibilityElement(children: .ignore).tag("replayTag", "replay") }
}
