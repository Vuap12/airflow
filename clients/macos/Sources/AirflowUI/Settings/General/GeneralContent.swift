import AirflowProtocol
import SwiftUI

/// How the person speaks to Airflow and what the app may touch on this Mac.
struct GeneralContent: View {
    let guide: Guide

    var body: some View {
        VStack(alignment: .leading, spacing: SettingsDesign.pageGap) {
            if let settings = guide.status.settings {
                speaking(settings)
            }
            SettingsCard {
                LoginRow(guide: guide, last: guide.updates == nil)
                if guide.updates != nil {
                    UpdatesRow(guide: guide)
                }
            }
            macPermissions
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }

    private func speaking(_ settings: AirflowProtocol.Settings) -> some View {
        let holdsKey = settings.activation == .hold

        return SettingsSection(guide.strings(Words.speak)) {
            SettingsCard {
                LanguageRow(guide: guide, settings: settings, last: !holdsKey)
                ActivationRow(guide: guide, last: !holdsKey)
                if holdsKey {
                    HoldKeyRow(guide: guide, settings: settings)
                }
            }
            if let warning = guide.strings.activationWarning(for: settings.activation) {
                SettingsNotice(warning)
            }
        }
    }

    private var macPermissions: some View {
        SettingsSection(guide.strings(Words.macPermissions)) {
            SettingsCard {
                PermissionRows(guide: guide)
            }
            ReopenNote(guide: guide)
        }
    }
}

private enum Words {
    static let speak = Phrase("Speak", "Hablar")
    static let macPermissions = Phrase("macOS permissions", "Permisos de macOS")
    static let updatesItself = Phrase("Look for updates by itself", "Buscar actualizaciones por su cuenta")
    static let updatesHint = Phrase("Asks GitHub once a day, and tells you before it installs one.",
                                    "Le pregunta a GitHub una vez por día, y te avisa antes de instalar.")
}

/// The switch that opens Airflow with the session.
private struct LoginRow: View {
    let guide: Guide
    let last: Bool

    var body: some View {
        GeneralRow(guide.strings.copy(.launchAtLogin), last: last) {
            Flip(on: guide.launchAtLogin, label: guide.strings.copy(.launchAtLogin)) {
                guide.setLaunchAtLogin(!guide.launchAtLogin)
            }
        }
    }
}

/// The switch that lets Airflow find newer versions of itself.
private struct UpdatesRow: View {
    let guide: Guide

    var body: some View {
        GeneralRow(guide.strings(Words.updatesItself), hint: guide.strings(Words.updatesHint), last: true) {
            Flip(on: guide.isUpdatingItself, label: guide.strings(Words.updatesItself)) {
                guide.setUpdatesItself(!guide.isUpdatingItself)
            }
        }
    }
}
