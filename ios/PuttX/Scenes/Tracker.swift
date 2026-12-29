// The tracker (src/game.js openTracker), behind the trophy on a world: the feats for life, and every crazy
// hole of the world with the best score it has given up. Boxes from ClubLayout.tracker.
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
            Club.scrim.ignoresSafeArea().onTapGesture(perform: close)
            ZStack(alignment: .topLeading) {
                VStack(spacing: 0) {
                    HeaderBand(room: Club.room(world), height: box.header, pad: 28) { Ic(.trophy, 42).foregroundStyle(Club.brass300); FadeLine().padding(.trailing, st.s(88)) }
                    Spacer(minLength: 0)
                }
                .paperSheet(st).at(box.sheet, st)
                ClubButton(glyph: .check, id: "trackClose", label: "close", kind: .brass, action: close).at(box.close, st)
                ForEach(Array(TrackerPanel.kinds.enumerated()), id: \.element) { i, k in
                    let shape = RoundedRectangle(cornerRadius: st.s(Club.rLg), style: .continuous)
                    HStack(spacing: st.s(20)) { Feat(kind: k, size: 56).foregroundStyle(Club.claret500); Text("\(t[k] ?? 0)").font(Club.font(44, .bold, st)).foregroundStyle(Club.ink900) }
                        .frame(maxWidth: .infinity, maxHeight: .infinity).background(shape.fill(Club.paperCell)).overlay(shape.strokeBorder(Club.ruleStrong, lineWidth: max(0.5, st.s(1))))
                        .at(box.totals[i], st)
                        .accessibilityElement(children: .ignore).accessibilityLabel("\(Feat.name(k)), \(t[k] ?? 0)")
                }
                ScrollView {
                    LazyVGrid(columns: [GridItem(.adaptive(minimum: st.s(92), maximum: st.s(110)), spacing: st.s(12))], spacing: st.s(12)) { ForEach(cells, id: \.hole.key) { cell($0) } }
                        .padding(st.s(2))
                }
                .scrollIndicators(.hidden).at(box.grid, st)
            }
            .modifier(RiseIn(t: Club.sheet))
        }
    }

    private struct Cell { let hole: Hole, course: Int, best: Int? }
    private var cells: [Cell] {
        app.catalog.courses(ofWorld: world).enumerated().flatMap { ci, c in
            app.catalog.holes(course: c).filter(\.data.crazy).map { Cell(hole: $0, course: ci + 1, best: app.progress.holes[$0.key]?.best) }
        }
    }
    /// a dot for each course in, the hole, and the mark it has given up (or its par, not played yet)
    private func cell(_ c: Cell) -> some View {
        let shape = RoundedRectangle(cornerRadius: st.s(Club.rMd), style: .continuous), n = Catalog.number(of: c.hole.key)
        return HStack(alignment: .bottom, spacing: 0) {
            Text("\(n)").font(Club.font(22, .bold, st)).foregroundStyle(Club.ink900).padding(.bottom, st.s(6))
            Spacer(minLength: 0)
            if let b = c.best { MarkView(score: b, par: c.hole.par, size: 40) }
            else { HStack(spacing: st.s(2)) { Ic(.flag, 16); Text("\(c.hole.par)").font(Club.font(20, .medium, st)) }.foregroundStyle(Club.ink500).padding(.bottom, st.s(6)) }
        }
        .padding(.leading, st.s(10)).padding([.trailing, .bottom], st.s(6))
        .frame(height: st.s(76), alignment: .bottom)
        .background(shape.fill(Club.paperCell)).overlay(shape.strokeBorder(Club.ruleStrong, lineWidth: max(0.5, st.s(1))))
        .overlay(alignment: .topLeading) { HStack(spacing: st.s(4)) { ForEach(0..<c.course, id: \.self) { _ in Circle().fill(Club.brass600).frame(width: st.s(8), height: st.s(8)) } }.padding(st.s(10)) }
        .accessibilityElement(children: .ignore).accessibilityLabel("course \(c.course) hole \(n), " + (c.best.map { "best \($0)" } ?? "par \(c.hole.par)"))
    }
}
