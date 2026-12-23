/// What finds and installs a newer Airflow, kept out of this module.
@MainActor public protocol AppUpdates: AnyObject {
    var isAutomatic: Bool { get set }

    func check()
}
