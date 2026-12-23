import AirflowUI
import Sparkle

/// Finds, checks and installs a newer Airflow, and stops the core before the app is replaced.
@MainActor final class Updater: NSObject, AppUpdates, SPUUpdaterDelegate, @preconcurrency SPUStandardUserDriverDelegate {
    private let tell: (String?) -> Void
    private let stopCore: () async -> Void
    private var controller: SPUStandardUpdaterController?

    /// Nil in a copy that names no list of versions and no key to check them with, as every local build.
    init?(info: [String: Any]?, tell: @escaping (String?) -> Void, stopCore: @escaping () async -> Void) {
        guard Self.isConfigured(info) else { return nil }

        self.tell = tell
        self.stopCore = stopCore
        super.init()
        controller = SPUStandardUpdaterController(startingUpdater: true, updaterDelegate: self, userDriverDelegate: self)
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

    /// Airflow has no icon in the Dock, so a window found by the daily check can open behind other apps.
    var supportsGentleScheduledUpdateReminders: Bool { true }

    func standardUserDriverWillHandleShowingUpdate(_ handleShowingUpdate: Bool, forUpdate update: SUAppcastItem,
                                                   state: SPUUserUpdateState) {
        guard !state.userInitiated else { return }

        tell(update.displayVersionString)
    }

    func standardUserDriverDidReceiveUserAttention(forUpdate update: SUAppcastItem) {
        tell(nil)
    }

    func standardUserDriverWillFinishUpdateSession() {
        tell(nil)
    }
}
