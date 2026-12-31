// The ten worlds as one way up (docs/design/glass/spec.md, 5): each a slice of its own ground under its own sky, higher
// than the last, joined by a ball's flight from flag to tee. You swipe along it, and the lens climbs with you. The bar
// has the way up from the side, the world's stars, how hard it is, and the way in. Boxes from ClubLayout.worlds.
import SwiftUI
import PuttXCore

struct WorldsView: View {
    @Environment(AppModel.self) private var app
    @Environment(\.stage) private var st
    @Environment(\.accessibilityReduceMotion) private var still
    @Environment(\.displayScale) private var scale
    /// the world in the middle
    @State private var at: Int?

    /// the world you are on: where the next hole is, or the last one open
    private var yours: Int { app.catalog.world(of: app.progress.nextHole(catalog: app.catalog).map { Catalog.course(of: $0) } ?? app.catalog.worldOrder.last(where: app.open(course:)) ?? 1) }

    var body: some View {
        let box = ClubLayout(st).worlds, order = app.catalog.worldOrder, now = at ?? app.climbAt ?? yours, open = app.open(course: now)
        let all = order.flatMap(app.catalog.courses(ofWorld:)), stars = all.reduce(0) { $0 + app.progress.stars(course: $1, catalog: app.catalog) }, of = all.reduce(0) { $0 + app.catalog.holes(course: $1).count * 3 }
        let extras = [(Catalog.classic, "classicBtn", "par 2", box.classic), (Catalog.bonus, "bonusBtn", "cosmic", box.bonus)].filter { app.catalog.has(course: $0.0) }
        ZStack(alignment: .topLeading) {
            Ascent(box: box, worlds: order, yours: yours, at: $at)
            ClubButton(glyph: .home, id: "worldsHome", label: "title", word: .home, live: true) { app.go(.title) }.at(box.home, st)
            Headed(.stars) { StarCount(n: stars, of: of) }.foregroundStyle(.white).plate(box.stars, st, live: true).accessibilityElement(children: .ignore).tag("worldsStars", "\(stars) of \(of) stars")
            if !extras.isEmpty {
                Plate(boxes: extras.map(\.3), live: true) {
                    ForEach(extras, id: \.0) { c, id, label, r in
                        BarButton(id: id, label: "\(label), \(app.progress.stars(course: c, catalog: app.catalog)) stars", action: { app.go(.map(c)) }) { Titled(.extra(c), 26) { Ic(ClubGlyph.emblem(course: c), 34) } }.at(r, st)
                    }
                }
            }
            ClubButton(glyph: .bag, id: "shopBtn", label: "pro shop", word: .shop, live: true) { app.go(.shop) }.at(box.shop, st)
            bar(box, now, open: open)
        }
        .onAppear { if at == nil { at = app.climbAt ?? yours } }
        .onChange(of: at) { old, new in
            guard let new else { return }
            app.climbAt = new
            if old != nil { SFX.tick(); Haptics.select() }
        }
        .environment(\.worldTint, app.tint(course: now))
        // its page opens with its three courses there
        .task(id: now) { let l = ClubLayout(st); for (k, c) in app.catalog.courses(ofWorld: now).enumerated() { _ = await MapStore.shared.load("i\(c)", st.s(l.world(current: k).slabs[k].width) * scale, far: !app.open(course: c)) } }
    }

    private func bar(_ box: ClubLayout.Worlds, _ now: Int, open: Bool) -> some View {
        let cs = app.catalog.courses(ofWorld: now), stars = cs.reduce(0) { $0 + app.progress.stars(course: $1, catalog: app.catalog) }, of = cs.reduce(0) { $0 + app.catalog.holes(course: $1).count * 3 }
        return GlassBar(bar: box.bar, id: "worldGo", label: open ? "world \(now)" : "world \(now), locked, \(Climb.toGo(now, app.progress, app.catalog)) holes to go", live: true, locked: !open, action: { app.go(.world(now)) }) {
            WayUp(box: box, now: now, yours: yours) { w in withAnimation(still ? nil : .spring(duration: 0.34, bounce: 0.08)) { at = w } }
            Over(.stars) { Star(Club.icon); Rolling(ScoreText.number(stars), Club.fig); Of(of) }.foregroundStyle(.white).at(box.bar.segs[1], st)
                .accessibilityElement(children: .ignore).tag("worldStars", "\(stars) of \(of) stars")
            Over(.level) { Steep(level: Climb.steep(now)) }.foregroundStyle(.white).at(box.bar.segs[2], st)
        } end: {
            if open { Stacked(.world, now, 60); Ic(.fwd) } else { Titled(.locked, 22) { Ic(.lock) } }
        }
    }
}

// MARK: the way up, from the side
/// ten steps as high as the worlds stand: gold as far as you have played, a ball on the one in the middle. A finger on it goes there
private struct WayUp: View {
    @Environment(AppModel.self) private var app
    @Environment(\.stage) private var st
    let box: ClubLayout.Worlds, now: Int, yours: Int, go: (Int) -> Void
    @State private var touched: Int?
    var body: some View {
        let seg = box.bar.segs[0]
        ZStack(alignment: .topLeading) {
            ForEach(1...10, id: \.self) { w in
                let r = box.step(w), done = share(w), on = w == now, face = CGRect(x: r.minX + 3, y: r.minY, width: r.width - 6, height: r.height)
                ZStack(alignment: .bottom) {
                    Slant(round: 1.5).fill(.white.opacity(app.open(course: w) ? 0.36 : 0.16))
                    Rectangle().fill(Club.earned).frame(height: st.s(face.height) * done).frame(maxHeight: .infinity, alignment: .bottom).clipShape(Slant(round: 1.5))
                    if on { Slant(round: 1.5).stroke(.white, lineWidth: 2) }
                }
                .at(face, st)
            }
            let r = box.step(now)
            Circle().fill(.white).frame(width: 7, height: 7).shadow(color: .black.opacity(0.5), radius: 2, y: 1).position(st.pt(r.midX + r.height * Club.slant / 2, r.minY)).offset(y: -8)
                .animation(Club.ease(Club.state), value: now)
        }
        .overlay {
            Color.clear.contentShape(Rectangle()).at(seg, st)
                .gesture(DragGesture(minimumDistance: 0, coordinateSpace: .named("wayUp")).onChanged { g in let w = box.world(at: g.location.x / st.scale); if w != touched { touched = w; go(w) } }.onEnded { _ in touched = nil })
                .accessibilityElement().tag("wayUp", "world \(now) of 10")
                .accessibilityAdjustableAction { d in go(min(10, max(1, now + (d == .increment ? 1 : -1)))) }
        }
        .coordinateSpace(.named("wayUp"))
    }
    /// how much of a world is played
    private func share(_ w: Int) -> CGFloat { let hs = app.catalog.courses(ofWorld: w).flatMap { app.catalog.holes(course: $0) }; return CGFloat(hs.filter { app.progress.holes[$0.key] != nil }.count) / CGFloat(max(1, hs.count)) }
}

// MARK: the ascent
/// what you swipe: the skies, the clouds, the worlds and the flights between them, each moved by where the middle of the
/// screen is on the way
private struct Ascent: View {
    @Environment(AppModel.self) private var app
    @Environment(\.stage) private var st
    @Environment(\.accessibilityReduceMotion) private var still
    let box: ClubLayout.Worlds, worlds: [Int], yours: Int
    @Binding var at: Int?

    var body: some View {
        let W = st.s(st.w) + 2 * st.beside, H = st.s(st.h) + st.below, pitch = st.s(box.pitch), S = st.s(box.slab.width), mid = CGPoint(x: pitch / 2, y: st.s(box.slab.mid.y)), night = app.progress.neon, half = pitch / 2 + st.beside
        // everything is placed from the scroll view (whose own space starts at its margin, less the safe area), not
        // from the glass: the whole screen moves when it comes and goes
        ScrollView(.horizontal) {
            ZStack(alignment: .topLeading) {
                row(pitch, H) { w in
                    // every sky stands still behind the glass, and lets the next one through
                    SkyView(course: w, night: night).frame(width: W, height: H).visualEffect { [pitch] c, g in
                        let d = (g.frame(in: .scrollView(axis: .horizontal)).midX - half) / pitch
                        return c.offset(x: -d * pitch).opacity(w == 1 && d > 0 || w == 10 && d < 0 ? 1 : abs(d) < 1 ? 1 : 0).opacity(d > 0 && w > 1 ? max(0, 1 - d) : 1)
                    }
                }
                row(pitch, H) { w in clouds(w, S, mid, back: true).visualEffect { c, g in let d = (g.frame(in: .scrollView(axis: .horizontal)).midX - half) / pitch; return c.offset(x: -d * pitch * 0.4, y: CGFloat(Climb.lens(Double(w) - d) - Climb.height(w)) * S * 0.55) } }
                HStack(spacing: 0) { ForEach(worlds, id: \.self) { w in page(w, S, mid, pitch).frame(width: pitch, height: H).visualEffect { c, g in let d = (g.frame(in: .scrollView(axis: .horizontal)).midX - half) / pitch; return c.offset(y: CGFloat(Climb.lens(Double(w) - d) - Climb.height(w)) * S) }.zIndex(Double(20 - w)) } }
                    .scrollTargetLayout()
                row(pitch, H) { w in
                    Group { if w < 10 { flight(w, S, mid, pitch) } }.frame(width: pitch, height: H, alignment: .topLeading).visualEffect { c, g in let d = (g.frame(in: .scrollView(axis: .horizontal)).midX - half) / pitch; return c.offset(y: CGFloat(Climb.lens(Double(w) - d) - Climb.height(w)) * S) }
                }
                row(pitch, H) { w in clouds(w, S, mid, back: false).visualEffect { c, g in let d = (g.frame(in: .scrollView(axis: .horizontal)).midX - half) / pitch; return c.offset(x: d * pitch * 0.3, y: CGFloat(Climb.lens(Double(w) - d) - Climb.height(w)) * S * 1.2) } }
            }
        }
        .scrollIndicators(.hidden).scrollClipDisabled()
        .contentMargins(.horizontal, (W - pitch) / 2, for: .scrollContent)
        .scrollTargetBehavior(.viewAligned(limitBehavior: .never)).scrollPosition(id: $at, anchor: .center)
        .frame(width: W, height: H).offset(x: -st.beside).frame(width: st.s(st.w), height: st.s(st.h), alignment: .topLeading)
        .ignoresSafeArea()
        .background(Color(hex: Looks.shared[at ?? 1].sky[1]).ignoresSafeArea())
    }
    /// ten things a pitch apart, none of them touchable
    private func row<V: View>(_ pitch: CGFloat, _ H: CGFloat, @ViewBuilder _ one: @escaping (Int) -> V) -> some View {
        HStack(spacing: 0) { ForEach(worlds, id: \.self) { w in one(w).frame(width: pitch, height: H) } }.allowsHitTesting(false)
    }

    /// a world: tap it to go in, or to bring it to the middle
    private func page(_ w: Int, _ S: CGFloat, _ mid: CGPoint, _ pitch: CGFloat) -> some View {
        let half = pitch / 2 + st.beside, open = app.open(course: w), here = w == (at ?? yours), near = abs(w - (at ?? yours)) <= 2
        return ZStack(alignment: .topLeading) {
            Button {
                if !here { withAnimation(still ? nil : .spring(duration: 0.34, bounce: 0.08)) { at = w } } else { app.go(.world(w)) }
            } label: {
                Color.clear.overlay { if near { SliceView(course: w, number: w, at: mid, width: S, open: open, hops: w == yours, running: abs(w - (at ?? yours)) <= 1 && !app.optionsOpen, grows: (pitch, half)) } }
            }
            .buttonStyle(ClubButtonStyle(kind: .clear, locked: here && !open, feel: .card))
            .contentShape(Rectangle().inset(by: 8))
            .tag("wcard\(w)", "world \(w), difficulty \(Climb.steep(w)) of \(Climb.marks)" + (open ? "" : ", locked"))
            if near, let i = MapStore.shared.slice(w) {
                let top = mid.y - i.mid * S, left = mid.x - S / 2
                if !open {
                    // on the narrowest phone the next world's middle is by the screen's edge: its tag stands in from it, all in sight
                    let toGo = w == yours + 1 ? Climb.toGo(w, app.progress, app.catalog) : nil, over = here || toGo == nil ? 0 : max(0, pitch + st.s(108) + 8 - st.s(st.w) / 2)
                    Shut(toGo: toGo).position(x: mid.x - over, y: mid.y - S * 0.02).allowsHitTesting(false)
                }
                else if w == yours { Here().position(x: left + i.cup[0] * S, y: top + i.cup[1] * S).allowsHitTesting(false) }
            }
        }
    }
    /// the ball's flight to the next tee: solid once this world is played, as far as it is played while it is yours, a guess beyond
    private func flight(_ w: Int, _ S: CGFloat, _ mid: CGPoint, _ pitch: CGFloat) -> some View {
        let a = MapStore.shared.slice(w), b = MapStore.shared.slice(w + 1), rise = CGFloat(Climb.height(w + 1) - Climb.height(w)) * S, up = S * 0.7
        let from = CGPoint(x: mid.x - S / 2 + (a?.cup[0] ?? 0.7) * S, y: mid.y + ((a?.cup[1] ?? 0.2) - (a?.mid ?? 0.2)) * S + up), to = CGPoint(x: mid.x + pitch - S / 2 + (b?.tee[0] ?? 0.2) * S, y: mid.y - rise + ((b?.tee[1] ?? 0.2) - (b?.mid ?? 0.2)) * S + up)
        let dots = Climb.path(from: from, to: to, gap: 11), left = Climb.toGo(w + 1, app.progress, app.catalog), all = app.catalog.courses(ofWorld: w).reduce(0) { $0 + app.catalog.holes(course: $1).count }
        let share = app.open(course: w + 1) ? 1 : app.open(course: w) ? 1 - Double(left) / Double(max(1, all)) : 0
        return Flight(dots: dots, share: share)
        .frame(width: pitch * 2, height: mid.y + S * 0.4 + up).offset(y: -up)
    }
    /// clouds round a world: high and far, or low and near. None in space
    @ViewBuilder private func clouds(_ w: Int, _ S: CGFloat, _ mid: CGPoint, back: Bool) -> some View {
        let tint = SkyView.cloud(w, night: app.progress.neon)
        let far: [(x: CGFloat, y: CGFloat, k: CGFloat, n: Int)] = [(-0.42, -0.42, 0.46, 1), (0.5, -0.26, 0.6, 2), (0.08, 0.02, 0.74, 3)]
        let close: [(x: CGFloat, y: CGFloat, k: CGFloat, n: Int)] = [(-0.52, 0.42, 0.9, 2), (0.42, 0.5, 1.05, 1)]
        if w != 8 {
            ZStack {
                ForEach(Array((back ? far : close).enumerated()), id: \.offset) { j, c in
                    MapPicture(name: "cloud\((c.n + w) % 3 + 1)", width: S * c.k).colorMultiply(tint).opacity(back ? 0.55 : 0.8).position(x: mid.x + (c.x + CGFloat((w * 7 + j * 3) % 5) * 0.05) * S, y: mid.y + (c.y - CGFloat((w * 5 + j) % 4) * 0.03) * S)
                }
            }
        }
    }
}
/// a ball's flight as dots, gold for as much of it as is behind you
struct Flight: View {
    let dots: [CGPoint], share: Double
    var body: some View {
        Canvas { ctx, _ in
            let lit = Int((Double(dots.count) * share).rounded())
            for (i, p) in dots.enumerated() {
                let r: CGFloat = 2.6, c = Path(ellipseIn: CGRect(x: p.x - r, y: p.y - r, width: 2 * r, height: 2 * r))
                ctx.fill(c.offsetBy(dx: 0, dy: 1.2), with: .color(.black.opacity(0.28)))
                ctx.fill(c, with: .color(i < lit ? Club.earned : .white.opacity(0.62)))
            }
        }
        .allowsHitTesting(false).accessibilityHidden(true)
    }
}
/// you are here, and this is the way on: a gold pin over the flag, its tip on the cup
struct Here: View {
    @Environment(\.stage) private var st
    @Environment(\.accessibilityReduceMotion) private var still
    var body: some View {
        let d = st.s(56)
        VStack(spacing: -d * 0.12) {
            Circle().fill(LinearGradient(colors: Key.face, startPoint: .top, endPoint: .bottom)).overlay(Circle().strokeBorder(.white.opacity(0.7), lineWidth: 2)).overlay { PlayMark(28, alone: true).foregroundStyle(Club.onAccent) }.frame(width: d, height: d)
            Tip().fill(Key.face[2]).frame(width: d * 0.42, height: d * 0.32)
        }
        .shadow(color: .black.opacity(0.4), radius: 5, y: 3).compositingGroup()
        .modifier(Bob(on: !still, by: st.s(9)))
        .frame(height: 0, alignment: .bottom).offset(y: -st.s(10))
        .accessibilityHidden(true)
    }
    private struct Tip: Shape { func path(in r: CGRect) -> Path { Path { $0.addLines([CGPoint(x: r.minX, y: r.minY), CGPoint(x: r.maxX, y: r.minY), CGPoint(x: r.midX, y: r.maxY)]); $0.closeSubpath() } } }
    private struct Bob: ViewModifier {
        let on: Bool, by: CGFloat
        func body(content: Content) -> some View { if on { content.phaseAnimator([0, -by]) { v, y in v.offset(y: y) } animation: { _ in .easeInOut(duration: 0.62) } } else { content } }
    }
}
/// a closed world: a lock, and on the next one how many holes until it opens
struct Shut: View {
    @Environment(\.stage) private var st
    let toGo: Int?
    var body: some View {
        HStack(spacing: 8) { Ic(.lock, 33); if let toGo { Fig(toGo, 44); VStack(alignment: .leading, spacing: st.s(6)) { Fig(Lab.Word.holes.rawValue, 20); Fig(Lab.Word.toGo.rawValue, 20) }.opacity(0.86) } }.foregroundStyle(.white).padding(.horizontal, 16).frame(height: st.s(66))
            .background(GlassPane(shape: RoundedRectangle(cornerRadius: st.s(Club.rCell), style: .continuous), live: true)).fixedSize().accessibilityHidden(true)
    }
}
