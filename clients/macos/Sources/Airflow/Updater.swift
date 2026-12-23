import AirflowUI
import Sparkle

/// Finds, checks and installs a newer Airflow, and stops the core before the app is replaced.
@MainActor final class Updater: NSObject, AppUpdates, SPUUpdaterDelegate {
    private let stopCore: () async -> Void
    private var controller: SPUStandardUpdaterController?

    /// Nil in a copy that names no list of versions and no key to check them with, as every local build.
    init?(info: [String: Any]?, stopCore: @escaping () async -> Void) {
        guard Self.isConfigured(info) else { return nil }

        self.stopCore = stopCore
        super.init()
        controller = SPUStandardUpdaterController(startingUpdater: true, updaterDelegate: self, userDriverDelegate: nil)
    }

    static func isConfigured(_ info: [String: Any]?) -> Bool {
        guard let feed = info?["SUFeedURL"] as? String, URL(string: feed)?.scheme == "https",
              let key = info?["SUPublicEDKey"] as? String else { return false }

        return Data(base64Encoded: key)?.count == 32
    }

    var isAutomatic: Bool {
        get { controller?.updater.automaticallyChecksForUpdates ?? false }
        set { controller?.updater.automaticallyChecksForUpdates = newValue }
    }

    func check() {
        controller?.checkForUpdates(nil)
    }

    func updater(_ updater: SPUUpdater, shouldPostponeRelaunchForUpdate item: SUAppcastItem,
                 untilInvokingBlock installHandler: @escaping () -> Void) -> Bool {
        Task {
            await stopCore()
            installHandler()
        }

        return true
    }
}
