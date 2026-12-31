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
            guard note.userInfo?[NSUbiquitousKeyValueStoreChangeReasonKey] as? Int != NSUbiquitousKeyValueStoreQuotaViolationChange else { return }
            MainActor.assumeIsolated { changed() }
        }
        refresh()
        return k
    }
    /// asks for what other devices have written: at launch, and back in front
    static func refresh() { NSUbiquitousKeyValueStore.default.synchronize() }

    /// this device's number in the saves. A new one when the app is put on another device from this one's backup, so that
    /// no two devices ever count as one
    private static var device: Int {
        let store = UserDefaults.standard, vendor = UIDevice.current.identifierForVendor?.uuidString
        let had = store.dictionary(forKey: "puttx.device")
        if let n = had?["n"] as? Int, vendor == nil || had?["vendor"] as? String == vendor { return n }
        let n = Int.random(in: 1..<1 << 31)
        store.set(["n": n, "vendor": vendor ?? ""], forKey: "puttx.device")
        SaveKeeper.moved(DeviceStore())
        return n
    }
}
