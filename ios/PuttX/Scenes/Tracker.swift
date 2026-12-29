// The tracker, behind the trophy on a world: the feats for life, and every crazy hole of the world with the best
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
                Ic(.trophy, 50).foregroundStyle(.white).position(st.pt(box.grid.minX + 28, box.close.midY))
                ForEach(Array(TrackerPanel.kinds.enumerated()), id: \.element) { i, k in Snug { FeatCount(kind: k, n: t[k] ?? 0, size: 55) }.foregroundStyle(.white).at(box.totals[i], st) }
                Button(action: close) { CheckMark(44) }.buttonStyle(ClubButtonStyle(kind: .accent, radius: Club.rCard)).tag("trackClose", "close").at(box.close, st)
                // a phone shows three rows, so a world with few crazy holes gets wider cells
                let list = cells, most = max(6, Int(box.grid.width / 112)), across = min(most, max(6, (list.count + 2) / 3))
                ScrollView {
                    LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: st.s(12)), count: across), spacing: st.s(12)) { ForEach(list, id: \.hole.key) { cell($0) } }.padding(1)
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
        let n = Catalog.number(of: c.hole.key)
        return HStack(spacing: 0) {
            VStack(alignment: .leading, spacing: st.s(12)) {
                Fig(n, 36)
                Ticks(c.course, of: 3, height: 7).frame(width: st.s(38))
            }
            Spacer(minLength: 0)
            if let b = c.best { ScoreCell(score: b, par: c.hole.par, size: 48, numeral: 40) } else { ParMark(c.hole.par, 27).opacity(0.62) }
        }
        .foregroundStyle(.white).padding(.leading, st.s(18)).padding(.trailing, st.s(14)).frame(height: st.s(98)).glass(st, radius: Club.rCell, cell: true)
        .accessibilityElement(children: .ignore).accessibilityLabel("course \(c.course) hole \(n), " + (c.best.map { "best \($0)" } ?? "par \(c.hole.par)"))
    }
}
