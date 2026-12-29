// A glowing picture in its colour. three multiplies the emissive colour by its picture; RealityKit adds
// the two, so the app hands it the picture already multiplied (SceneStore.glow).
import Foundation

public enum Glow {
    /// 8-bit sRGB pixels (4 bytes each, the last left alone) times a linear colour
    public static func tint(_ px: inout [UInt8], by c: [Double]) {
        let tables = c.map { k in
            (0..<256).map { i -> UInt8 in
                let s = Double(i) / 255, v = min(1, max(0, k * (s <= 0.04045 ? s / 12.92 : pow((s + 0.055) / 1.055, 2.4))))
                return UInt8(((v <= 0.0031308 ? 12.92 * v : 1.055 * pow(v, 1 / 2.4) - 0.055) * 255).rounded())
            }
        }
        for i in stride(from: 0, to: px.count, by: 4) { for j in 0..<3 { px[i + j] = tables[j][Int(px[i + j])] } }
    }
}
