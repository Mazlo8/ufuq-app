package app.ufuq.azkar;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Receives the next prayers from the web part and hands them to the widget. */
@CapacitorPlugin(name = "UfuqWidget")
public class UfuqWidgetPlugin extends Plugin {

    @PluginMethod
    public void save(PluginCall call) {
        String times = call.getString("times");
        if (times == null) {
            call.reject("no data");
            return;
        }
        UfuqWidget.store(getContext()).edit().putString("times", times).apply();
        UfuqWidget.refresh(getContext());
        call.resolve();
    }
}
