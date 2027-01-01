// Quick play: any hole you have reached. The ten worlds are one strip, the closed ones locked; over it, on the top row, the
// world's three courses and the dice; under it the course's eighteen holes as on its map, and touching one plays it. What is
// scored counts as it always does. From a finished hole you go on to the next of the course, or the dice's next, and the way out
// is back here. Boxes from ClubLayout.picker, rules from QuickPlay.
import SwiftUI
import PuttXCore

struct PickerView: View {
    @Environment(AppModel.self) private var app
    @Environment(\.stage) private var st
    var body: some View {
        let box = ClubLayout(st).picker, c = app.pickCourse, w = app.catalog.world(of: c), courses = app.catalog.courses(ofWorld: w)
        ZStack(alignment: .topLeading) {
            Backdrop(course: c, dim: 0.34)
            ClubButton(glyph: .back, id: "pickBack", label: "main menu") { app.go(.title) }.at(box.back, st)
            VStack(alignment: .leading, spacing: st.s(12)) { Fig(Lab.Word.quick.rawValue, 36); Fig(Lab.Word.pickHole.rawValue, 22).opacity(0.94) }.foregroundStyle(.white).overPicture(st)
                .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading).at(box.name, st)
            Segment(count: 3, on: courses.firstIndex(of: c) ?? 0) { i, on in
                let open = app.open(course: courses[i])
                Button { if open { show(courses[i]) } } label: {
                    VStack(spacing: st.s(9)) { ZStack { if open { Fig(i + 1, 44) } else { Ic(.lock, 30) } }.frame(height: st.s(31)); Fig(Lab.Word.course.rawValue, 20).opacity(0.86) }
                        .foregroundStyle(on ? Club.onAccent : .white).opacity(open ? 1 : 0.5).frame(maxWidth: .infinity, maxHeight: .infinity)
                }
                .buttonStyle(ClubButtonStyle(kind: .clear, locked: !open, feel: .toggle)).tag("pickCourse\(i + 1)", "course \(i + 1)" + (open ? "" : ", locked")).accessibilityAddTraits(on ? .isSelected : [])
            }
            .at(box.courses, st)
            Button { app.quickPlay() } label: { Titled(.random) { DiceMark(34) } }.buttonStyle(ClubButtonStyle()).tag("pickRandom", "a random hole from anywhere you have reached").at(box.random, st)
            Color.clear.glass(st).at(box.worlds[0].union(box.worlds[9]), st)
            ForEach(1...10, id: \.self) { n in world(n, on: n == w, from: c).at(box.worlds[n - 1], st) }
            ForEach(Array(app.catalog.holes(course: c).enumerated()), id: \.element.key) { i, h in
                HoleCell(hole: h, rec: app.progress.holes[h.key], open: app.unlocked(h.key), width: box.cells[i].width) { app.pick(h.key) }.at(box.cells[i], st).popIn(Double(i / 9) * 0.06)
            }
        }
        .environment(\.worldTint, app.tint(course: c))
    }
    private func world(_ n: Int, on: Bool, from c: Int) -> some View {
        let to = QuickPlay.course(inWorld: n, app.progress, app.catalog, on: c)
        return Button { if let to { show(to) } } label: {
            Titled("\(Lab.Word.world.rawValue) \(n)") { Ic(to == nil ? .lock : .emblem(course: n), to == nil ? 28 : 36) }.foregroundStyle(on ? Club.onAccent : .white).opacity(to == nil ? 0.5 : 1)
                .frame(maxWidth: .infinity, maxHeight: .infinity).background { if on { InnerPlate() } }
        }
        .buttonStyle(ClubButtonStyle(kind: .clear, locked: to == nil, glow: !on, feel: .toggle)).tag("pickWorld\(n)", "world \(n)" + (to == nil ? ", locked" : "")).accessibilityAddTraits(on ? .isSelected : [])
    }
    private func show(_ c: Int) { withAnimation(Club.ease(Club.state)) { app.pick(course: c) }; Haptics.select() }
}
