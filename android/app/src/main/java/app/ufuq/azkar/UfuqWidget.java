package app.ufuq.azkar;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.SystemClock;
import android.view.View;
import android.widget.RemoteViews;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Home screen widget: the next prayer, its time and a countdown. */
public class UfuqWidget extends AppWidgetProvider {

    static SharedPreferences store(Context c) {
        return c.getSharedPreferences("ufuq", Context.MODE_PRIVATE);
    }

    static void refresh(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        int[] ids = m.getAppWidgetIds(new ComponentName(c, UfuqWidget.class));
        if (ids.length > 0) draw(c, m, ids);
    }

    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        draw(c, m, ids);
    }

    private static JSONObject next(Context c, long now) {
        try {
            JSONArray list = new JSONArray(store(c).getString("times", "[]"));
            for (int i = 0; i < list.length(); i++) {
                JSONObject p = list.getJSONObject(i);
                if (p.getLong("at") > now) return p;
            }
        } catch (JSONException ignored) {}
        return null;
    }

    private static void draw(Context c, AppWidgetManager m, int[] ids) {
        long now = System.currentTimeMillis();
        JSONObject p = next(c, now);
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.ufuq_widget);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
        v.setOnClickPendingIntent(R.id.widget, PendingIntent.getActivity(c, 0, new Intent(c, MainActivity.class), flags));
        v.setViewVisibility(R.id.left, p == null ? View.GONE : View.VISIBLE);
        v.setViewVisibility(R.id.clock, p == null ? View.GONE : View.VISIBLE);
        if (p == null) {
            v.setTextViewText(R.id.name, c.getString(R.string.widget_empty));
        } else {
            long at = p.optLong("at");
            v.setTextViewText(R.id.name, c.getString(R.string.widget_until, p.optString("name")));
            v.setTextViewText(R.id.clock, c.getString(R.string.widget_at, p.optString("clock")));
            v.setChronometer(R.id.left, SystemClock.elapsedRealtime() + at - now, null, true);
            v.setChronometerCountDown(R.id.left, true);
            // redraw just after the prayer begins, to show the following one
            Intent i = new Intent(c, UfuqWidget.class).setAction(AppWidgetManager.ACTION_APPWIDGET_UPDATE).putExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS, ids);
            c.getSystemService(AlarmManager.class).setAndAllowWhileIdle(AlarmManager.RTC, at + 1000, PendingIntent.getBroadcast(c, 0, i, flags));
        }
        m.updateAppWidget(ids, v);
    }
}
