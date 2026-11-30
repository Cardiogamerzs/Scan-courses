package fr.erwan.scancourses

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.util.Base64
import com.google.android.gms.common.moduleinstall.ModuleInstall
import com.google.android.gms.common.moduleinstall.ModuleInstallRequest
import com.google.android.gms.tasks.Tasks
import java.util.concurrent.TimeUnit
import com.google.mlkit.common.model.LocalModel
import com.google.mlkit.vision.common.InputImage
import com.google.mlkit.vision.label.ImageLabeler
import com.google.mlkit.vision.label.ImageLabeling
import com.google.mlkit.vision.label.custom.CustomImageLabelerOptions
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.net.HttpURLConnection
import java.net.URL

/**
 * Reconnaissance des plats sur la photo d'une assiette, sur le téléphone (sans connexion).
 * Modèle « AIY food V1 » de Google (2 023 plats, licence Apache 2.0), téléchargé une seule fois
 * depuis les Releases du dépôt (21 Mo, pour ne pas alourdir l'APK).
 * La photo est analysée en entier, puis par morceaux (grille 3 × 3 qui se chevauche) :
 * chaque aliment de l'assiette a ainsi sa chance d'être reconnu, et le nombre de morceaux
 * où il apparaît donne une idée de la portion.
 */
object FoodVision {
    const val MODEL_URL = "https://github.com/Cardiogamerzs/Scan-courses/releases/download/food-model-v1/food.tflite"
    private const val MODEL_BYTES_MIN = 15_000_000L

    fun modelFile(ctx: Context) = File(File(ctx.filesDir, "ml").apply { mkdirs() }, "food.tflite")
    fun ready(ctx: Context) = modelFile(ctx).let { it.exists() && it.length() > MODEL_BYTES_MIN }

    /** Télécharge le modèle ; progress(pourcentage) est appelé au fil de l'eau. Renvoie null si tout va bien, sinon l'erreur. */
    fun download(ctx: Context, progress: (Int) -> Unit): String? {
        val out = modelFile(ctx)
        val tmp = File(out.parentFile, "food.tflite.part")
        return try {
            var url = URL(MODEL_URL)
            var c: HttpURLConnection
            var hops = 0
            while (true) { // github.com → objects.githubusercontent.com
                c = url.openConnection() as HttpURLConnection
                c.instanceFollowRedirects = false
                c.connectTimeout = 15000; c.readTimeout = 30000
                c.setRequestProperty("User-Agent", "Sovee-Android")
                val code = c.responseCode
                if (code in 300..399 && hops < 5) { url = URL(url, c.getHeaderField("Location")); c.disconnect(); hops++; continue }
                if (code !in 200..299) { c.disconnect(); return "HTTP $code" }
                break
            }
            val total = c.contentLengthLong
            var done = 0L; var last = -1
            c.inputStream.use { input -> tmp.outputStream().use { o ->
                val buf = ByteArray(64 * 1024)
                while (true) {
                    val n = input.read(buf); if (n < 0) break
                    o.write(buf, 0, n); done += n
                    val pct = if (total > 0) (done * 100 / total).toInt() else -1
                    if (pct != last) { last = pct; progress(pct) }
                }
            } }
            c.disconnect()
            if (tmp.length() < MODEL_BYTES_MIN) { tmp.delete(); return "fichier incomplet" }
            if (out.exists()) out.delete()
            if (!tmp.renameTo(out)) { tmp.delete(); return "écriture impossible" }
            labeler = null
            null
        } catch (e: Exception) {
            tmp.delete(); e.message ?: "erreur réseau"
        }
    }

    @Volatile private var labeler: ImageLabeler? = null
    private fun labeler(ctx: Context): ImageLabeler = labeler ?: synchronized(this) {
        labeler ?: run {
            val model = LocalModel.Builder().setAbsoluteFilePath(modelFile(ctx).absolutePath).build()
            val opts = CustomImageLabelerOptions.Builder(model).setConfidenceThreshold(0.04f).setMaxResultCount(6).build()
            ImageLabeling.getClient(opts).also { labeler = it }
        }
    }

    /** Charge la photo : nom d'un fichier enregistré par l'appli, ou image « data:…;base64,… ». */
    fun loadBitmap(docsDir: File, ref: String): Bitmap? = try {
        val opts = BitmapFactory.Options().apply { inSampleSize = 1 }
        val bmp = if (ref.startsWith("data:")) {
            val b = Base64.decode(ref.substringAfter(","), Base64.DEFAULT)
            BitmapFactory.decodeByteArray(b, 0, b.size, opts)
        } else {
            val f = File(docsDir, File(ref).name)
            BitmapFactory.decodeFile(f.absolutePath, opts)
        }
        bmp?.let { val s = minOf(1f, 900f / maxOf(it.width, it.height)); if (s < 1f) Bitmap.createScaledBitmap(it, (it.width * s).toInt(), (it.height * s).toInt(), true) else it }
    } catch (e: Exception) { null }

    /**
     * Analyse : renvoie [{"crop":"full"|"center"|"r0c0"…, "labels":[["Lasagne",0.61],…]}, …].
     */
    fun recognize(ctx: Context, bmp: Bitmap): JSONArray {
        val lab = labeler(ctx)
        val w = bmp.width; val h = bmp.height
        val crops = ArrayList<Pair<String, Bitmap>>()
        crops.add("full" to bmp)
        crops.add("center" to Bitmap.createBitmap(bmp, (w * 0.15).toInt(), (h * 0.15).toInt(), (w * 0.7).toInt(), (h * 0.7).toInt()))
        // Grille 3 × 3 de morceaux de la moitié de la photo, qui se chevauchent
        val cw = w / 2; val ch = h / 2
        for (r in 0..2) for (c in 0..2) {
            val x = minOf(w - cw, c * w / 4); val y = minOf(h - ch, r * h / 4)
            crops.add("r${r}c$c" to Bitmap.createBitmap(bmp, x, y, cw, ch))
        }
        // Le moteur d'analyse est un module des services Google Play : au tout premier usage il peut
        // être encore en téléchargement. On demande son installation et on patiente (2 min max).
        val first = crops[0].second
        var ok = false
        for (attempt in 0 until 24) {
            try { Tasks.await(lab.process(InputImage.fromBitmap(first, 0)), 30, TimeUnit.SECONDS); ok = true; break }
            catch (e: Exception) {
                val msg = (e.cause?.message ?: e.message ?: "")
                if (!msg.contains("download", true) && !msg.contains("module", true)) throw e
                if (attempt == 0) try {
                    Tasks.await(ModuleInstall.getClient(ctx).installModules(ModuleInstallRequest.newBuilder().addApi(lab).build()), 90, TimeUnit.SECONDS)
                } catch (_: Exception) {}
                Thread.sleep(5000)
            }
        }
        if (!ok) throw Exception("module")
        val out = JSONArray()
        for ((name, b) in crops) {
            val labels = Tasks.await(lab.process(InputImage.fromBitmap(b, 0)), 30, TimeUnit.SECONDS)
            val arr = JSONArray()
            labels.filter { it.text != "__background__" }.forEach { arr.put(JSONArray().put(it.text).put(Math.round(it.confidence * 1000) / 1000.0)) }
            out.put(JSONObject().put("crop", name).put("labels", arr))
        }
        return out
    }
}
