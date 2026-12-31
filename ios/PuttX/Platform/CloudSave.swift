// Saves on the device and in iCloud: the two stores SaveKeeper (PuttXCore) decides over, and nothing else. What to keep,
// what to write and when not to is all there, tested against a fake iCloud.
import UIKit
import PuttXCore

/// the device's own saves
final class DeviceStore: SaveStore {
    private let store = UserDefaults.standard
    var keys: [String] { Array(store.dictionaryRepresentation().keys) }
    func data(_ key: String) -> Data? { store.data(forKey: key) }
    func put(_ d: Data?, _ key: String) { if let d { store.set(d, forKey: key) } else { store.removeObject(forKey: key) } }
}

/// iCloud's key-value store. Signed out it is only empty, and what is written waits
final class CloudStore: SaveStore {
    private let kv = NSUbiquitousKeyValueStore.default
    var keys: [String] { Array(kv.dictionaryRepresentation.keys) }
    func data(_ key: String) -> Data? { kv.data(forKey: key) }
    func put(_ d: Data?, _ key: String) { if let d { kv.set(d, forKey: key) } else { kv.removeObject(forKey: key) } }
}

@MainActor
enum CloudSave {
    /// `changed`: iCloud has told this device what it holds, the first time and whenever another device writes
    static func keeper(changed: @escaping @MainActor () -> Void) -> SaveKeeper {
        let now = { Int(Date.now.timeIntervalSinceReferenceDate) }
        let backups = SaveBackups(URL.applicationSupportDirectory.appendingPathComponent("SaveBackups"))
        let k = SaveKeeper(device: device, local: DeviceStore(), cloud: CloudStore(), now: now) { slot, d in backups.keep(slot, d, at: now()) }
        NotificationCenter.default.addObserver(forName: NSUbiquitousKeyValueStore.didChangeExternallyNotification, object: NSUbiquitousKeyValueStore.default, queue: .main) { note in
            // over the 1 MB: nothing has come down
            let why = note.userInfo?[NSUbiquitousKeyValueStoreChangeReasonKey] as? Int
            guard why != NSUbiquitousKeyValueStoreQuotaViolationChange else { return }
            MainActor.assumeIsolated { changed() }
            // another account, or none: what it holds may still be on its way
            if why == NSUbiquitousKeyValueStoreAccountChange { SaveKeeper.moved(DeviceStore()) }
        }
        refresh()
        return k
    }
    /// asks for what other devices have written: at launch, and back in front
    static func refresh() { NSUbiquitousKeyValueStore.default.synchronize() }

    /// this device's number in the saves. It counts its own changes under it, so no two devices may share one, and nor may this
    /// one and an older self: the number is in a file that no backup takes along, and is good on this device only. After
    /// a restore, or on a new phone set up from this one, there is a new number
    private static var device: Int {
        let vendor = UIDevice.current.identifierForVendor?.uuidString ?? ""
        var file = URL.applicationSupportDirectory.appendingPathComponent("device")
        let had = (try? String(contentsOf: file, encoding: .utf8))?.split(separator: " ", omittingEmptySubsequences: false) ?? []
        if had.count == 2, let n = Int(had[0]), n > 0, vendor.isEmpty || had[1] == vendor { return n }
        let n = Int.random(in: 1..<1 << 31)
        try? FileManager.default.createDirectory(at: .applicationSupportDirectory, withIntermediateDirectories: true)
        try? "\(n) \(vendor)".write(to: file, atomically: true, encoding: .utf8)
        var stay = URLResourceValues(); stay.isExcludedFromBackup = true
        try? file.setResourceValues(stay)
        SaveKeeper.moved(DeviceStore())
        return n
    }
}
