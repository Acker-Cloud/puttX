// What each gold item sounds like (src/shop.js GOLD_SOUNDS), on the same synth as the rest.
import Foundation

@MainActor
enum GoldSounds {
    static func play(_ style: String) {
        let s = Synth.shared
        func ping(_ f: Double, _ dur: Double, _ vol: Double, _ delay: Double = 0) { SFX.ping(f, dur, vol: vol, delay: delay) }
        func each(_ f: [Double], _ go: (Double, Double) -> Void) { for (i, x) in f.enumerated() { go(x, Double(i)) } }
        switch style {
        case "glitter": each([1568, 2093, 2637]) { ping($0, 0.3, 0.05, $1 * 0.06) }
        case "petals": each([1047, 1319, 1568, 2093]) { s.tone($0, 0.5, wave: .triangle, vol: 0.05, slide: -40, delay: $1 * 0.09) }
        case "bubbles": for i in 0..<7 { s.tone(520 + Double(i * 337 % 700), 0.09, vol: 0.08, slide: 420, delay: Double(i) * 0.075) }
        case "race":
            for i in 0..<3 { s.tone(440, 0.12, wave: .square, vol: 0.05, delay: Double(i) * 0.24) }
            s.tone(880, 0.5, wave: .square, vol: 0.06, delay: 0.72)
        case "lantern": ping(659, 1.1, 0.08); ping(880, 1.2, 0.07, 0.2); ping(988, 1.4, 0.06, 0.4)
        case "lamp": each([659, 698, 831, 880, 988, 1319]) { ping($0, 0.5, 0.06, $1 * 0.07) }; s.noise(0.9, vol: 0.06, freq: 3200, q: 1.2, delay: 0.2)
        case "clockwork":
            for i in 0..<8 { s.noise(0.03, vol: i % 2 == 1 ? 0.12 : 0.2, freq: i % 2 == 1 ? 2600 : 3600, q: 4, delay: Double(i) * 0.11) }
            ping(1760, 0.8, 0.06, 0.9)
        case "comet": s.noise(0.6, vol: 0.1, freq: 4200, q: 1.2); s.tone(1900, 0.6, vol: 0.06, slide: -1300); ping(2637, 0.5, 0.05, 0.05)
        case "aurora": each([330, 415, 494, 622, 740]) { s.tone($0, 1, wave: .triangle, vol: 0.045, slide: 6, delay: $1 * 0.1) }
        case "club": ping(988, 0.7, 0.08); ping(1319, 0.9, 0.08, 0.14)
        case "kintsugi":
            s.noise(0.08, vol: 0.2, freq: 2600, q: 2.5); s.noise(0.06, vol: 0.14, freq: 3400, q: 3, delay: 0.09)
            each([440, 554, 659, 880, 1319]) { ping($0, 0.9, 0.07, 0.2 + $1 * 0.11) }
        case "fire": s.noise(0.5, vol: 0.2, freq: 500, q: 0.6, type: .lowpass); s.noise(0.3, vol: 0.09, freq: 1700, q: 0.8, delay: 0.05)
        case "splash": s.tone(260, 0.16, vol: 0.2, slide: 380); s.noise(0.5, vol: 0.3, freq: 1100, q: 0.6); s.noise(0.35, vol: 0.16, freq: 3000, q: 0.9, delay: 0.12)
        case "frost": each([2093, 2794, 3520, 4186]) { ping($0, 0.4, 0.05, $1 * 0.05) }; s.noise(0.25, vol: 0.12, freq: 6000, q: 1.4)
        case "ghost": s.tone(300, 0.55, vol: 0.16, slide: 280); s.tone(560, 0.7, vol: 0.16, slide: -330, delay: 0.45); s.tone(303, 1.1, wave: .triangle, vol: 0.05, slide: 140)
        case "treasure":
            for i in 0..<12 { ping(1400 + Double(i * 379 % 1100), 0.18, 0.055, Double(i) * 0.06) }
            each([784, 988, 1175, 1568]) { ping($0, 0.4, 0.07, 0.1 + $1 * 0.09) }
        case "skull": s.tone(98, 0.5, wave: .sawtooth, vol: 0.09); s.tone(147, 0.5, wave: .sawtooth, vol: 0.07, delay: 0.16); s.tone(117, 0.6, wave: .sawtooth, vol: 0.08, delay: 0.32)
        case "torch": s.noise(0.7, vol: 0.22, freq: 420, q: 0.6, type: .lowpass); s.noise(0.05, vol: 0.2, freq: 2400, q: 2)
        case "royal":
            for (f, d) in [(523.0, 0.0), (523, 0.13), (523, 0.22), (784, 0.32)] {
                s.tone(f, d > 0.3 ? 0.5 : 0.1, wave: .sawtooth, vol: 0.07, delay: d); s.tone(f * 1.5, d > 0.3 ? 0.5 : 0.1, wave: .triangle, vol: 0.07, delay: d)
            }
        case "fireworks":
            for i in 0..<6 { let t = Double(i) * 0.3
                s.tone(700 + Double(i) * 60, 0.32, vol: 0.035, slide: 900, delay: t); s.noise(0.35, vol: i == 5 ? 0.38 : 0.22, freq: 380, q: 0.6, type: .lowpass, delay: 0.42 + t); s.noise(0.4, vol: 0.05, freq: 5200, q: 1, delay: 0.5 + t) }
        case "ufo":
            for i in 0..<14 { s.tone(i % 2 == 1 ? 520 : 720, 0.13, vol: 0.07, slide: i % 2 == 1 ? 180 : -180, delay: Double(i) * 0.12) }
            s.tone(240, 1.3, vol: 0.08, slide: 800, delay: 0.7); s.tone(900, 0.5, vol: 0.09, slide: 2200, delay: 2.3)
        case "volcano":
            s.noise(1, vol: 0.4, freq: 120, q: 0.6, type: .lowpass); s.tone(55, 1, wave: .sawtooth, vol: 0.12, slide: 20); s.noise(1, vol: 0.42, freq: 520, q: 0.5, type: .lowpass, delay: 0.6)
            s.tone(70, 0.9, vol: 0.4, slide: -30, delay: 0.6); s.noise(0.9, vol: 0.2, freq: 900, q: 0.5, type: .lowpass, delay: 1.4)
        case "dragon":
            s.tone(110, 1.4, wave: .sawtooth, vol: 0.07, slide: 330); each([392, 523, 659, 784, 1047]) { ping($0, 0.6, 0.08, $1 * 0.13) }
            s.tone(150, 0.9, wave: .sawtooth, vol: 0.16, slide: -80, delay: 1.35); s.noise(1, vol: 0.34, freq: 700, q: 0.5, type: .lowpass, delay: 1.4)
        default: break
        }
    }
}
