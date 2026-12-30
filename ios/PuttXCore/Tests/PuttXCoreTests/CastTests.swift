// The cast: the pictures it needs are all there, and its motion starts from nothing, lands on the ground and rests.
import Testing
import Foundation
@testable import PuttXCore

@Suite struct CastSuite {
    private static let folder = URL(fileURLWithPath: #filePath).deletingLastPathComponent().appendingPathComponent("../../../PuttX/Resources/Cast").standardized
    private static let info = try! CastInfo(Data(contentsOf: folder.appendingPathComponent("cast.json")))

    @Test func everyPictureIsThere() {
        let there = Set(try! FileManager.default.contentsOfDirectory(atPath: CastSuite.folder.path))
        for w in Array(1...10) + [98, 99] {
            for n in 1...18 { #expect(there.contains(CastInfo.number(w, n) + ".webp") && CastSuite.info.number(w, n) != nil, "\(w) \(n)") }
            for m in CastMood.allCases { #expect(there.contains(CastInfo.buddy(w, m) + ".webp") && there.contains(CastInfo.shadow(w, m) + ".webp"), "\(w) \(m)") }
        }
        #expect(CastSuite.info.number(1, 19) == nil && CastSuite.info.number(1, 0) == nil)
    }
    /// the layout's widest number is as wide as any of them, and an only slightly narrower room would not do
    @Test func theWidestNumber() {
        let most = (1...18).flatMap { n in (Array(1...10) + [98, 99]).map { CastSuite.info.number($0, n)!.wide } }.max()!
        #expect(most <= ClubStand.widest && most > ClubStand.widest - 0.02)
    }
    @Test func aSpringSettles() {
        #expect(CastMotion.spring(-1) == 0 && CastMotion.spring(0) == 0 && abs(CastMotion.spring(1) - 1) < 0.001)
        #expect(CastMotion.ease(-1) == 0 && CastMotion.ease(2) == 1)
    }
    /// up from the ground and back to it, as high as asked, crouched before and squashed after
    @Test func aHopLands() {
        let all = stride(from: 0.0, through: 1, by: 0.002).map { CastMotion.hop($0, 30) }
        #expect(all.allSatisfy { $0.up >= 0 && $0.up <= 30 } && abs(all.map(\.up).max()! - 30) < 0.01)
        #expect(all.first!.up == 0 && all.last!.up == 0 && abs(all.last!.sy - 1) < 0.001 && abs(all.last!.sx - 1) < 0.001 && abs(all.first!.sy - 1) < 0.001)
        #expect(all.map(\.sy).min()! >= 0.869 && all.contains { $0.mood == .yay } && all.contains { $0.mood == .hop })
        // no jump: one step of a frame at 60 Hz never moves it more than a sixth of the way
        for (a, b) in zip(all, all.dropFirst(12)) { #expect(abs(a.up - b.up) < 5, "\(a) \(b)") }
    }
    @Test func standingItBreathesBlinksAndWaves() {
        let t = stride(from: 0.0, to: 53.04, by: 0.01).map { CastMotion.idle($0, seed: 1) }
        #expect(t.allSatisfy { abs($0.sy - 1) <= 0.0141 && abs($0.sx - 1) <= 0.0081 && $0.up == 0 && $0.s == 1 })
        let blinks = Double(t.filter { $0.mood == .blink }.count) / Double(t.count)
        #expect(blinks > 0.02 && blinks < 0.05 && t.contains { $0.mood == .wave })
    }
    @Test func everyActArrivesAndStays() {
        let acts: [CastAct] = [.rise(delay: 0.15), .leap(delay: 0.45, seed: 1), .cheer(delay: 0.35, height: 40, beat: 0.68), .slump(delay: 0.35), .stand(delay: 0.2, seed: 3, hops: 0), .stand(delay: 0.2, seed: 3, hops: 12), .statue(delay: 0.3)]
        for a in acts {
            #expect(a.pose(0).s == 0, "\(a) shows before it arrives")
            for t in stride(from: 2.5, to: 12, by: 0.05) { let p = a.pose(t); #expect(abs(p.s - 1) < 0.01 && p.up >= 0 && p.up <= 40 && abs(p.rot) <= 4, "\(a) \(t) \(p)") }
            // Reduce Motion: there at once, on the ground, at its own size
            let r = a.rest; #expect(r.s == 1 && r.up == 0 && r.sx == 1 && r.sy == 1 && r.rot == 0)
        }
        #expect(CastAct.slump(delay: 0.35).pose(1).mood == .aww && CastAct.slump(delay: 0.35).pose(9).mood == .aww && CastAct.slump(delay: 0.35).pose(0.8).mood == .idle)
        #expect(CastAct.slump(delay: 0).rest.mood == .aww && CastAct.cheer(delay: 0, height: 1, beat: 1).rest.mood == .yay && CastAct.leap(delay: 0, seed: 0).rest.mood == .idle)
        // after three seconds a cheer is a little over half as high
        let c = CastAct.cheer(delay: 0, height: 40, beat: 0.68), high = { (r: Range<Double>) in stride(from: r.lowerBound, to: r.upperBound, by: 0.005).map { c.pose($0).up }.max()! }
        #expect(abs(high(0.5..<2.5) - 40) < 0.1 && abs(high(4..<8) - 22) < 0.1)
        for t in stride(from: 0.5, to: 8, by: 1.0 / 60) { #expect(abs(c.pose(t).up - c.pose(t + 1.0 / 60).up) < 8, "a jump at \(t)") }
        // nothing left to draw once these have arrived
        #expect(CastAct.rise(delay: 0.15).still(3) && CastAct.statue(delay: 0.15).still(3) && !CastAct.rise(delay: 0.15).still(0.5) && !CastAct.leap(delay: 0, seed: 0).still(9))
    }
    /// the shadow stays on the ground, smaller and fainter as the character rises
    @Test func theShadowStaysDown() {
        #expect(CastMotion.shadow(0).wide == 1 && CastMotion.shadow(0).dark == 1)
        #expect(CastMotion.shadow(40).wide < 0.7 && CastMotion.shadow(40).dark < 0.5 && CastMotion.shadow(400).wide >= 0.55)
    }
    /// confetti leaves both sides of the flag, and is all gone in the end
    @Test func confettiFallsAndIsGone() {
        let all = (0..<Confetti.count).map(Confetti.init)
        #expect(all.allSatisfy { $0.at(0.3) == nil && $0.at(Confetti.length) == nil })
        let mid = all.compactMap { $0.at(1.1) }
        #expect(mid.count > 80 && mid.contains { $0.x < -100 } && mid.contains { $0.x > 100 } && mid.allSatisfy { $0.y <= 0 })
    }
    /// a world's own cast, and the two extra courses' own
    @Test func whoseCast() {
        let c = Catalog.shared
        for w in c.worldOrder { for k in c.courses(ofWorld: w) { #expect(CastInfo.cast(of: k, c) == w) } }
        for x in [98, 99] { #expect(CastInfo.cast(of: x, c) == x) }
    }
}
