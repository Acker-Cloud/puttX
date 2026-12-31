// How often the course is drawn. RealityKit draws at the screen's full rate for as long as its view is up and has no
// setting for less, which is right for a putt and wrong for home, where a phone may sit for minutes. Its engine runs on
// an ordinary display link: that one is noted as it is made, so home can ask for thirty frames a second, and for none at
// all when no one can see them. Should a later iOS run its engine some other way nothing is caught, and the course is
// simply drawn at the full rate.
import QuartzCore
import ObjectiveC

@MainActor
final class Pace {
    /// all the screen can do; a moving camera with no one's finger on it; a scene that barely moves; not at all
    enum Rate: Equatable { case full, smooth, idle, none }
    private weak var link: CADisplayLink?
    private var own = CAFrameRateRange.default
    var rate = Rate.full { didSet { if rate != oldValue { apply() } } }

    /// from here until RealityKit's engine has made its display link
    func watch() {
        let sel = NSSelectorFromString("displayLinkWithTarget:selector:")
        guard let m = class_getClassMethod(CADisplayLink.self, sel) else { return }
        typealias Make = @convention(c) (AnyObject, Selector, AnyObject, Selector) -> Unmanaged<CADisplayLink>
        let was = method_getImplementation(m), old = unsafeBitCast(was, to: Make.self)
        let new: @convention(block) (AnyObject, AnyObject, Selector) -> Unmanaged<CADisplayLink> = { [weak self] me, target, s in
            let l = old(me, sel, target, s), maker = class_getImageName(type(of: target)).map { String(cString: $0) } ?? ""
            if maker.contains("/CoreRE.framework") || maker.contains("/Reality") {
                method_setImplementation(m, was)
                let made = l.takeUnretainedValue()
                DispatchQueue.main.async { self?.own = made.preferredFrameRateRange; self?.link = made; self?.apply() }
            }
            return l
        }
        method_setImplementation(m, imp_implementationWithBlock(new))
    }
    private func apply() {
        guard let link else { return }
        switch rate {
        case .full, .none: link.preferredFrameRateRange = own
        case .smooth: link.preferredFrameRateRange = CAFrameRateRange(minimum: 60, maximum: 60, preferred: 60)
        case .idle: link.preferredFrameRateRange = CAFrameRateRange(minimum: 24, maximum: 30, preferred: 30)
        }
        link.isPaused = rate == .none
    }
}
