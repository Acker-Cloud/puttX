// The tracker, behind the trophy on a world: the feats for life, and every hard hole of the world with the best
// score it has given up. Boxes from ClubLayout.tracker.
import SwiftUI
import PuttXCore

struct TrackerPanel: View {
    @Environment(AppModel.self) private var app
    @Environment(\.stage) private var st
    let world: Int
    let close: () -> Void
    private static let kinds = ["birdie", "eagle", "alb", "ace"]

    var body: some View {
        let box = ClubLayout(st).tracker, t = app.progress.tally
        ZStack(alignment: .topLeading) {
            SheetShade(close: close)
            ZStack(alignment: .topLeading) {
                Color.clear.glass(st, radius: Club.rSheet).at(box.sheet, st)
                Titled(.trophies) { Ic(.trophy, 38) }.foregroundStyle(.white).at(box.cup, st)
                ForEach(Array(TrackerPanel.kinds.enumerated()), id: \.element) { i, k in Over(Feat.word(k)) { FeatCount(kind: k, n: t[k] ?? 0, size: Club.fig) }.foregroundStyle(.white).at(box.totals[i], st) }
                Button(action: close) { CheckMark(47) }.buttonStyle(ClubButtonStyle(kind: .accent, radius: Club.rCard)).tag("trackClose", "close").at(box.close, st)
                // a phone shows three rows, so a world with few of them gets wider cells
                let list = cells, most = max(6, Int(box.grid.width / 112)), across = min(most, max(6, (list.count + 2) / 3))
                ScrollView {
                    LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 8), count: across), spacing: 8) { ForEach(list, id: \.hole.key) { cell($0) } }.padding(1)
                }
                .scrollIndicators(.hidden).at(box.grid, st)
            }
            .modifier(RiseIn(t: Club.sheet))
        }
        .accessibilityAddTraits(.isModal)
    }

    private struct Cell { let hole: Hole, course: Int, best: Int? }
    private var cells: [Cell] {
        app.catalog.courses(ofWorld: world).enumerated().flatMap { ci, c in
            app.catalog.holes(course: c).filter(\.data.crazy).map { Cell(hole: $0, course: ci + 1, best: app.progress.holes[$0.key]?.best) }
        }
    }
    /// a tick for each course in, the hole, and the score it has given up (or its par, not played yet)
    private func cell(_ c: Cell) -> some View {
        let n = Catalog.number(of: c.hole.key), shape = RoundedRectangle(cornerRadius: st.s(Club.rCell), style: .continuous)
        return HStack(spacing: 0) {
            VStack(alignment: .leading, spacing: 8) {
                HStack(alignment: .bottom, spacing: 3) { Fig(n, 36); Ic(.flame, 26) }
                Ticks(c.course, of: 3, height: 7).frame(width: st.s(38))
            }
            Spacer(minLength: 0)
            if let b = c.best { ScoreCell(score: b, par: c.hole.par, size: 52) } else { Labelled(.par, c.hole.par, 30) }
        }
        .foregroundStyle(.white).shadow(color: .black.opacity(0.5), radius: 3, y: 1).padding(.horizontal, 12).frame(height: st.s(112))
        .background {
            HolePicture(hole: c.hole, far: c.best == nil && !app.unlocked(c.hole.key))
                .overlay(LinearGradient(stops: [.init(color: Club.ink.opacity(0.74), location: 0), .init(color: Club.ink.opacity(0.1), location: 0.46), .init(color: Club.ink.opacity(0.62), location: 1)], startPoint: .leading, endPoint: .trailing))
        }
        .clipShape(shape).overlay(shape.strokeBorder(.white.opacity(0.18), lineWidth: 1))
        .accessibilityElement(children: .ignore).accessibilityLabel("course \(c.course) hole \(n), par \(c.hole.par)" + (c.best.map { ", best \($0), \(ScoreText.spoken($0 - c.hole.par))" } ?? ""))
    }
}
