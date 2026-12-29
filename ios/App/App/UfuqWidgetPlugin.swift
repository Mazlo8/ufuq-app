import Capacitor
import WidgetKit

// Receives the next prayers from the web part and hands them to the widget.
@objc(UfuqWidgetPlugin)
public class UfuqWidgetPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "UfuqWidgetPlugin"
    public let jsName = "UfuqWidget"
    public let pluginMethods: [CAPPluginMethod] = [CAPPluginMethod(name: "save", returnType: CAPPluginReturnPromise)]

    @objc func save(_ call: CAPPluginCall) {
        guard let times = call.getString("times"), let store = UserDefaults(suiteName: "group.app.ufuq.azkar") else {
            call.reject("no data or no app group")
            return
        }
        store.set(times, forKey: "times")
        WidgetCenter.shared.reloadAllTimelines()
        call.resolve()
    }
}

class UfuqViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(UfuqWidgetPlugin())
    }
}
