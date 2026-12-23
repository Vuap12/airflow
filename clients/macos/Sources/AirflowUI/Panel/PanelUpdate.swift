import SwiftUI

/// The row that tells of a newer version, for an update window that opened behind other apps.
struct PanelUpdate: View {
    let guide: Guide

    private enum Words {
        static let ready = Phrase("Airflow %@ is ready", "Airflow %@ está lista")
        static let see = Phrase("See the update", "Ver la actualización")
    }

    var body: some View {
        if let version = guide.newerVersion {
            PanelSettingsRow(title: String(format: guide.strings(Words.ready), version),
                             value: guide.strings(Words.see)) {
                guide.updates?.check()
            }
        }
    }
}
