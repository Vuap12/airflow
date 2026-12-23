import Foundation

/// The manifest of the release that is installed, kept so that Airflow also opens with no connection.
struct SavedManifest: Codable, Sendable {
    let folder: URL
    let manifest: Manifest

    private static let name = "manifest.json"

    static func load(from root: URL, for folder: URL) -> Manifest? {
        guard let bytes = try? Data(contentsOf: root.appending(path: name)),
              let saved = try? JSONDecoder().decode(SavedManifest.self, from: bytes),
              saved.folder == folder else { return nil }

        return saved.manifest
    }

    func write(to root: URL) throws {
        try JSONEncoder().encode(self).write(to: root.appending(path: Self.name), options: .atomic)
    }
}
