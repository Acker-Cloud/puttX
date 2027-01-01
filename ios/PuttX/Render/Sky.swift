// The sky over a course: the backdrop and the image-based light in one picture.
import Foundation
import CoreGraphics
import simd

/// the web's sky (initSky): a gradient from the horizon up to the top and down to the ground, with a
/// warm glow round the sun (after dark, the moon's faint one), drawn as an equirectangular image for RealityKit to light and backdrop with
enum Sky {
    static func image(top: SIMD3<Double>, horizon: SIMD3<Double>, ground: SIMD3<Double>, sun: SIMD3<Float>, dark: Bool = false) -> CGImage {
        let W = 512, H = 256
        var px = [UInt8](repeating: 255, count: W * H * 4)
        let sd = SIMD3<Double>(Double(sun.x), Double(sun.y), Double(sun.z)), glow = dark ? SIMD3<Double>(0.012, 0.019, 0.058) : SIMD3<Double>(1, 0.93, 0.8)
        func srgb(_ v: Double) -> UInt8 { let x = max(0, min(1, v)); return UInt8((x <= 0.0031308 ? 12.92 * x : 1.055 * pow(x, 1 / 2.4) - 0.055) * 255 + 0.5) }
        for j in 0..<H {
            let lat = Double.pi / 2 - (Double(j) + 0.5) / Double(H) * Double.pi
            for i in 0..<W {
                let lon = (Double(i) + 0.5) / Double(W) * 2 * Double.pi - Double.pi
                let d = SIMD3(cos(lat) * sin(lon), sin(lat), cos(lat) * cos(lon))
                var c = d.y > 0 ? horizon + (top - horizon) * pow(d.y, 0.5) : horizon + (ground - horizon) * pow(-d.y, 0.3)
                let s = max(0, simd_dot(d, sd))
                c += glow * (pow(s, 8) * 0.25 + pow(s, 64) * 0.6)
                let k = (j * W + i) * 4
                px[k] = srgb(c.x); px[k + 1] = srgb(c.y); px[k + 2] = srgb(c.z)
            }
        }
        let cs = CGColorSpace(name: CGColorSpace.sRGB)!
        // the pixels are copied into the image's own provider, so nothing points at the array afterwards
        let provider = CGDataProvider(data: Data(px) as CFData)!
        return CGImage(width: W, height: H, bitsPerComponent: 8, bitsPerPixel: 32, bytesPerRow: W * 4, space: cs,
                       bitmapInfo: CGBitmapInfo(rawValue: CGImageAlphaInfo.premultipliedLast.rawValue), provider: provider, decode: nil, shouldInterpolate: true, intent: .defaultIntent)!
    }
}
