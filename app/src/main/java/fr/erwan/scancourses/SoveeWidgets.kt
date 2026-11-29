package fr.erwan.scancourses

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.graphics.BitmapFactory
import android.view.View
import android.widget.RemoteViews
import org.json.JSONObject
import java.io.File
import java.time.LocalDate

/**
 * Widgets de l'écran d'accueil du téléphone, un par module.
 * L'appli (JavaScript) envoie leur contenu avec Android.setWidget(kind, json, png) : il est gardé
 * dans les préférences, et chaque widget l'affiche. Toucher un widget ouvre le module dans l'appli.
 * json = { title, big, sub, lines, progress (0-100, -1 = sans barre), open, day, staleBig, staleSub }
 */
abstract class SoveeWidget(private val kind: String) : AppWidgetProvider() {
    override fun onUpdate(ctx: Context, mgr: AppWidgetManager, ids: IntArray) {
        for (id in ids) mgr.updateAppWidget(id, build(ctx, kind))
    }

    companion object {
        private const val PREFS = "sovee_widgets"
        val KINDS: Map<String, Class<out SoveeWidget>> = mapOf(
            "sovee" to WidgetSovee::class.java,
            "balance" to WidgetBalance::class.java,
            "shop" to WidgetShop::class.java,
            "fridge" to WidgetFridge::class.java,
            "progress" to WidgetProgress::class.java,
            "family" to WidgetFamily::class.java
        )
        private val DEFAULT_OPEN = mapOf("sovee" to "dress", "balance" to "balance", "shop" to "shop", "fridge" to "fridge", "progress" to "progress", "family" to "family")
        private val CODES = mapOf("sovee" to 21, "balance" to 22, "shop" to 23, "fridge" to 24, "progress" to 25, "family" to 26)

        /** Appelé par l'appli : enregistre le contenu et redessine les widgets de ce type. */
        fun save(ctx: Context, kind: String, json: String, png: String?) {
            val cls = KINDS[kind] ?: return
            ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putString(kind, json).apply()
            if (!png.isNullOrEmpty()) {
                try { File(ctx.filesDir, "widget_$kind.png").writeBytes(android.util.Base64.decode(png, android.util.Base64.DEFAULT)) } catch (_: Exception) {}
            }
            val mgr = AppWidgetManager.getInstance(ctx)
            val ids = mgr.getAppWidgetIds(ComponentName(ctx, cls))
            for (id in ids) mgr.updateAppWidget(id, build(ctx, kind))
        }

        fun build(ctx: Context, kind: String): RemoteViews {
            val v = RemoteViews(ctx.packageName, R.layout.widget_card)
            val raw = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString(kind, null)
            val o = try { if (raw != null) JSONObject(raw) else JSONObject() } catch (_: Exception) { JSONObject() }
            val stale = o.optString("day", "").let { it.isNotEmpty() && it != LocalDate.now().toString() }
            v.setTextViewText(R.id.w_title, o.optString("title", "Sovée"))
            val big = if (stale && o.has("staleBig")) o.optString("staleBig") else o.optString("big", "")
            val sub = if (stale && o.has("staleSub")) o.optString("staleSub") else o.optString("sub", if (raw == null) "Ouvre Sovée pour remplir ce widget" else "")
            v.setTextViewText(R.id.w_big, big)
            v.setViewVisibility(R.id.w_big, if (big.isEmpty()) View.GONE else View.VISIBLE)
            v.setTextViewText(R.id.w_sub, sub)
            v.setViewVisibility(R.id.w_sub, if (sub.isEmpty()) View.GONE else View.VISIBLE)
            val lines = o.optJSONArray("lines")
            val txt = if (lines == null || stale) "" else (0 until lines.length()).joinToString("\n") { lines.optString(it) }
            v.setTextViewText(R.id.w_lines, txt)
            v.setViewVisibility(R.id.w_lines, if (txt.isEmpty()) View.GONE else View.VISIBLE)
            val p = if (stale) (if (o.has("staleBig")) 0 else -1) else o.optInt("progress", -1)
            if (p >= 0) { v.setProgressBar(R.id.w_bar, 100, p, false); v.setViewVisibility(R.id.w_bar, View.VISIBLE) }
            else v.setViewVisibility(R.id.w_bar, View.GONE)
            val img = File(ctx.filesDir, "widget_$kind.png")
            val bmp = if (img.exists()) try { BitmapFactory.decodeFile(img.absolutePath) } catch (_: Exception) { null } else null
            if (bmp != null) { v.setImageViewBitmap(R.id.w_img, bmp); v.setViewVisibility(R.id.w_img, View.VISIBLE) }
            else v.setViewVisibility(R.id.w_img, View.GONE)
            val open = o.optString("open", DEFAULT_OPEN[kind] ?: "home")
            val i = Intent(ctx, MainActivity::class.java).putExtra("open", open)
                .setAction("fr.erwan.scancourses.WIDGET_$kind")
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP)
            val pi = PendingIntent.getActivity(ctx, CODES[kind] ?: 20, i, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
            v.setOnClickPendingIntent(R.id.w_root, pi)
            return v
        }
    }
}

class WidgetSovee : SoveeWidget("sovee")
class WidgetBalance : SoveeWidget("balance")
class WidgetShop : SoveeWidget("shop")
class WidgetFridge : SoveeWidget("fridge")
class WidgetProgress : SoveeWidget("progress")
class WidgetFamily : SoveeWidget("family")
