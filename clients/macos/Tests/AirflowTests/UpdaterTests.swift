@testable import Airflow
import Foundation
import Testing

private let key = Data(repeating: 7, count: 32).base64EncodedString()

@Test(arguments: [
    nil,
    [:],
    ["SUFeedURL": "https://example.org/appcast.xml"],
    ["SUPublicEDKey": key],
    ["SUFeedURL": "http://example.org/appcast.xml", "SUPublicEDKey": key],
    ["SUFeedURL": "https://example.org/appcast.xml", "SUPublicEDKey": "c2hvcnQ="],
] as [[String: String]?])
@MainActor func aCopyThatCannotCheckAnUpdateNeverLooksForOne(_ info: [String: String]?) {
    #expect(!Updater.isConfigured(info))
    #expect(Updater(info: info, tell: { _ in }, stopCore: {}) == nil)
}

@Test @MainActor func aPublishedCopyCanLookForUpdates() {
    #expect(Updater.isConfigured(["SUFeedURL": "https://example.org/appcast.xml", "SUPublicEDKey": key]))
}
