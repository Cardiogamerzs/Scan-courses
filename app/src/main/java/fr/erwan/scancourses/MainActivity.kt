package fr.erwan.scancourses

import android.Manifest
import android.annotation.SuppressLint
import android.app.Activity
import android.content.ClipData
import android.content.ClipboardManager
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Color
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.app.AlarmManager
import android.app.PendingIntent
import android.content.pm.ApplicationInfo
import android.speech.RecognizerIntent
import android.util.Log
import android.webkit.ConsoleMessage
import android.view.View
import android.view.WindowManager
import android.webkit.GeolocationPermissions
import android.webkit.JavascriptInterface
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.OnBackPressedCallback
import androidx.activity.result.IntentSenderRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.core.content.ContextCompat
import androidx.core.content.FileProvider
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import android.widget.FrameLayout
import androidx.webkit.WebViewAssetLoader
import com.google.mlkit.vision.barcode.BarcodeScanning
import com.google.mlkit.vision.barcode.common.Barcode
import com.google.mlkit.vision.codescanner.GmsBarcodeScanning
import com.google.mlkit.vision.documentscanner.GmsDocumentScannerOptions
import com.google.mlkit.vision.documentscanner.GmsDocumentScanning
import com.google.mlkit.vision.documentscanner.GmsDocumentScanningResult
import com.google.mlkit.vision.common.InputImage
import com.google.mlkit.vision.text.TextRecognition
import com.google.mlkit.vision.segmentation.subject.SubjectSegmentation
import com.google.mlkit.vision.segmentation.subject.SubjectSegmenterOptions
import com.google.android.gms.tasks.Tasks
import java.util.concurrent.Executors
import com.google.mlkit.vision.text.latin.TextRecognizerOptions
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.io.FileOutputStream
import java.net.HttpURLConnection
import java.net.URL
import kotlin.concurrent.thread
import java.util.UUID

class MainActivity : AppCompatActivity() {
    companion object {
        /** Base étendue (publiée chaque semaine par la fabrication de l'appli). */
        const val EXT_URL = "https://github.com/Cardiogamerzs/Scan-courses/releases/download/base-produits/sovee-base.zip"
    }

    private lateinit var web: WebView
    private lateinit var root: FrameLayout
    private val foodPool = Executors.newSingleThreadExecutor()
    private val docsDir by lazy { File(filesDir, "docs").apply { mkdirs() } }

    // Résultat du scanner de documents de Google (recto, verso)
    private val docScanLauncher = registerForActivityResult(
        ActivityResultContracts.StartIntentSenderForResult()
    ) { res ->
        if (res.resultCode != Activity.RESULT_OK) {
            sendDocs(emptyList(), "Scan annulé.")
            return@registerForActivityResult
        }
        val result = GmsDocumentScanningResult.fromActivityResultIntent(res.data)
        val names = result?.pages?.mapNotNull { saveImage(it.imageUri) } ?: emptyList()
        if (names.isEmpty()) sendDocs(emptyList(), "Aucune page récupérée, réessaie.")
        else sendDocs(names, null)
    }

    // Photo d'assiette (module Calories)
    private var shotUri: Uri? = null
    private val takePicture = registerForActivityResult(ActivityResultContracts.TakePicture()) { ok ->
        val uri = shotUri
        val name = if (ok && uri != null) saveImage(uri) else null
        js("window.onPhoto && window.onPhoto(" + (if (name == null) "null" else JSONObject.quote(name)) + ")")
    }

    // Lecture du texte d'une photo (liste d'ingrédients d'un cosmétique), sur le téléphone
    private var ocrUri: Uri? = null
    private val ocrCamera = registerForActivityResult(ActivityResultContracts.TakePicture()) { ok ->
        val uri = ocrUri
        if (ok && uri != null) runOcr(uri) else sendOcr(null, "cancel")
    }
    private val ocrGallery = registerForActivityResult(ActivityResultContracts.GetContent()) { uri ->
        if (uri != null) runOcr(uri) else sendOcr(null, "cancel")
    }
    // Photo d'un produit absent des bases (face avant) : gardée sur le téléphone, et ses plus gros textes lus (nom, marque)
    private var prodUri: Uri? = null
    private val prodCamera = registerForActivityResult(ActivityResultContracts.TakePicture()) { ok ->
        val uri = prodUri
        if (ok && uri != null) productShot(uri) else sendProduct(null, null)
    }
    private val prodGallery = registerForActivityResult(ActivityResultContracts.GetContent()) { uri ->
        if (uri != null) productShot(uri) else sendProduct(null, null)
    }
    private fun sendProduct(name: String?, lines: String?) {
        js("window.onProductPhoto && window.onProductPhoto(" + (if (name == null) "null" else JSONObject.quote(name)) + "," + (lines ?: "[]") + ")")
    }
    private fun productShot(uri: Uri) {
        val name = saveImage(uri, 900f)
        if (name == null) { sendProduct(null, null); return }
        try {
            TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS).process(InputImage.fromFilePath(this, Uri.fromFile(File(docsDir, name))))
                .addOnSuccessListener { res ->
                    // Les lignes écrites le plus gros d'abord : souvent la marque et le nom du produit
                    val lines = res.textBlocks.flatMap { it.lines }.filter { it.boundingBox != null && it.text.trim().length >= 2 }
                        .sortedByDescending { it.boundingBox!!.height() }.take(6).map { it.text.trim() }
                    sendProduct(name, JSONArray(lines).toString())
                }
                .addOnFailureListener { sendProduct(name, null) }
        } catch (e: Exception) { sendProduct(name, null) }
    }

    // Base étendue des produits (téléchargée après l'installation, hors APK) : servie sous /ext/
    private val extDir by lazy { File(filesDir, "ext").apply { mkdirs() } }
    private val extPool = Executors.newSingleThreadExecutor()
    @Volatile private var extBusy = false
    // Sauvegarde et restauration (fichier JSON choisi par l'utilisateur)
    private var saveText: String? = null
    private val saveDoc = registerForActivityResult(ActivityResultContracts.CreateDocument("application/json")) { uri ->
        val txt = saveText; saveText = null
        var ok = false
        if (uri != null && txt != null) ok = try { contentResolver.openOutputStream(uri)?.use { it.write(txt.toByteArray()) }; true } catch (e: Exception) { false }
        js("window.onFileSaved && window.onFileSaved(" + ok + ")")
    }
    private val openDoc = registerForActivityResult(ActivityResultContracts.OpenDocument()) { uri ->
        val txt = if (uri == null) null else try { contentResolver.openInputStream(uri)?.bufferedReader()?.use { it.readText() } } catch (e: Exception) { null }
        js("window.onFileText && window.onFileText(" + (if (txt == null) "null" else JSONObject.quote(txt)) + ")")
    }
    // Recherche vocale (reconnaissance vocale du téléphone)
    private val voiceLauncher = registerForActivityResult(ActivityResultContracts.StartActivityForResult()) { res ->
        val txt = if (res.resultCode == Activity.RESULT_OK) res.data?.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS)?.firstOrNull() else null
        js("window.onVoice && window.onVoice(" + (if (txt == null) "null" else JSONObject.quote(txt)) + ")")
    }
    private val askNotif = registerForActivityResult(ActivityResultContracts.RequestPermission()) { }
    // Action demandée par le widget (scanner)
    private var pendingAction: String? = null
    private var pageReady = false
    private fun takeAction(intent: Intent?) {
        if (intent?.action == ScanWidget.ACTION_SCAN) pendingAction = "scan"
        if (intent?.getStringExtra("open") != null) pendingAction = intent.getStringExtra("open")
        val a = pendingAction
        if (pageReady && a != null) { pendingAction = null; js("window.onWidget && window.onWidget(" + JSONObject.quote(a) + ")") }
    }
    override fun onNewIntent(intent: Intent) { super.onNewIntent(intent); setIntent(intent); takeAction(intent) }

    private fun sendOcr(text: String?, err: String?, rows: String? = null) {
        js("window.onOcr && window.onOcr(" + (if (text == null) "null" else JSONObject.quote(text)) + "," + (if (err == null) "null" else JSONObject.quote(err)) + "," + (if (rows == null) "null" else JSONObject.quote(rows)) + ")")
    }
    /** Texte remis en lignes de tableau : les morceaux à la même hauteur sont réunis de gauche à droite
     *  (le tableau nutritionnel est souvent lu colonne par colonne). */
    private fun ocrRows(res: com.google.mlkit.vision.text.Text): String {
        val lines = res.textBlocks.flatMap { it.lines }.filter { it.boundingBox != null }
        if (lines.isEmpty()) return ""
        val sorted = lines.sortedBy { it.boundingBox!!.exactCenterY() }
        val rows = mutableListOf<MutableList<com.google.mlkit.vision.text.Text.Line>>()
        for (l in sorted) {
            val b = l.boundingBox!!
            val row = rows.lastOrNull()
            if (row != null) {
                val rb = row.first().boundingBox!!
                val tol = minOf(b.height(), rb.height()) * 0.6f
                if (Math.abs(b.exactCenterY() - row.map { it.boundingBox!!.exactCenterY() }.average().toFloat()) <= tol) { row.add(l); continue }
            }
            rows.add(mutableListOf(l))
        }
        return rows.joinToString("\n") { r -> r.sortedBy { it.boundingBox!!.left }.joinToString("  ") { it.text } }
    }
    private fun runOcr(uri: Uri) {
        try {
            val image = InputImage.fromFilePath(this, uri)
            TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS).process(image)
                .addOnSuccessListener { res -> sendOcr(res.text, if (res.text.isBlank()) "empty" else null, try { ocrRows(res) } catch (e: Exception) { null }) }
                .addOnFailureListener { e -> sendOcr(null, e.message ?: "error") }
        } catch (e: Exception) {
            sendOcr(null, e.message ?: "error")
        }
    }

    // Sélecteur d'image pour les <input type=file> (QR code depuis une photo, etc.)
    private var fileCallback: ValueCallback<Array<Uri>>? = null
    private val pickImage = registerForActivityResult(ActivityResultContracts.GetContent()) { uri ->
        fileCallback?.onReceiveValue(if (uri != null) arrayOf(uri) else null)
        fileCallback = null
    }

    // Position pour le module Promos
    private var geoCallback: GeolocationPermissions.Callback? = null
    private var geoOrigin: String? = null
    private val askLocation = registerForActivityResult(ActivityResultContracts.RequestMultiplePermissions()) { res ->
        geoCallback?.invoke(geoOrigin, res.values.any { it }, false)
        geoCallback = null
    }

    private fun hasLocation() =
        ContextCompat.checkSelfPermission(this, Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED

    private fun openExternal(url: String): Boolean = try {
        startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
        true
    } catch (e: Exception) {
        false
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        // Les fichiers de l'appli (assets/) et les photos des papiers (/docs/)
        // sont servis depuis une adresse https locale.
        val loader = WebViewAssetLoader.Builder()
            .addPathHandler("/docs/", WebViewAssetLoader.InternalStoragePathHandler(this, docsDir))
            .addPathHandler("/ext/", WebViewAssetLoader.InternalStoragePathHandler(this, extDir))
            .addPathHandler("/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()

        if (applicationInfo.flags and ApplicationInfo.FLAG_DEBUGGABLE != 0) WebView.setWebContentsDebuggingEnabled(true)
        takeAction(intent)
        web = WebView(this).apply {
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            settings.allowFileAccess = false
            setBackgroundColor(getColor(R.color.bg))
            settings.setGeolocationEnabled(true)
            webViewClient = object : WebViewClient() {
                override fun shouldInterceptRequest(
                    view: WebView,
                    request: WebResourceRequest
                ): WebResourceResponse? = loader.shouldInterceptRequest(request.url)

                override fun onPageFinished(view: WebView, url: String) {
                    pageReady = true
                    takeAction(null)
                }

                // Les liens vers l'extérieur s'ouvrent dans le navigateur (ou l'appli concernée)
                override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                    val url = request.url
                    if (url.host == "appassets.androidplatform.net") return false
                    openExternal(url.toString())
                    return true
                }
            }
            webChromeClient = object : WebChromeClient() {
                override fun onConsoleMessage(m: ConsoleMessage): Boolean {
                    Log.d("SoveeJS", m.messageLevel().name + " " + m.message() + " @" + m.sourceId().substringAfterLast('/') + ":" + m.lineNumber())
                    return true
                }
                override fun onShowFileChooser(
                    view: WebView,
                    callback: ValueCallback<Array<Uri>>,
                    params: WebChromeClient.FileChooserParams
                ): Boolean {
                    fileCallback?.onReceiveValue(null)
                    fileCallback = callback
                    return try {
                        pickImage.launch("image/*"); true
                    } catch (e: Exception) {
                        fileCallback = null; false
                    }
                }

                override fun onGeolocationPermissionsShowPrompt(origin: String, callback: GeolocationPermissions.Callback) {
                    if (hasLocation()) {
                        callback.invoke(origin, true, false)
                    } else {
                        geoOrigin = origin
                        geoCallback = callback
                        askLocation.launch(arrayOf(Manifest.permission.ACCESS_COARSE_LOCATION, Manifest.permission.ACCESS_FINE_LOCATION))
                    }
                }
            }
            addJavascriptInterface(Bridge(), "Android")
        }
        // Plein écran bord à bord (obligatoire depuis Android 15/16) : la page est décalée
        // sous la barre d'état et au-dessus de la barre de navigation et du clavier.
        WindowCompat.setDecorFitsSystemWindows(window, false)
        @Suppress("DEPRECATION")
        window.statusBarColor = Color.TRANSPARENT
        @Suppress("DEPRECATION")
        window.navigationBarColor = Color.TRANSPARENT
        root = FrameLayout(this).apply { setBackgroundColor(getColor(R.color.bg)) }
        root.addView(web, FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT))
        ViewCompat.setOnApplyWindowInsetsListener(root) { v, insets ->
            val b = insets.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout() or WindowInsetsCompat.Type.ime())
            v.setPadding(b.left, b.top, b.right, b.bottom)
            WindowInsetsCompat.CONSUMED
        }
        setContentView(root)

        if (savedInstanceState == null) {
            web.loadUrl("https://appassets.androidplatform.net/index.html")
        } else {
            web.restoreState(savedInstanceState)
        }

        // Retour : ferme d'abord la fenêtre ouverte, puis revient à l'accueil, sinon quitte.
        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                web.evaluateJavascript("(window.onBack && window.onBack()) || false") { handled ->
                    if (handled != "true") {
                        isEnabled = false
                        onBackPressedDispatcher.onBackPressed()
                        isEnabled = true
                    }
                }
            }
        })
    }

    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        web.saveState(outState)
    }

    // Détourage des photos de produits (fond blanc), une à la fois, sur le téléphone
    private val cutPool = Executors.newSingleThreadExecutor()
    private val cutDir by lazy { File(docsDir, "cut").apply { mkdirs() } }
    private val segmenter by lazy {
        SubjectSegmentation.getClient(SubjectSegmenterOptions.Builder().enableForegroundBitmap().build())
    }
    private fun sendCut(code: String, path: String?) {
        js("window.onCutout && window.onCutout(" + JSONObject.quote(code) + "," + (if (path == null) "null" else JSONObject.quote(path)) + ")")
    }
    private fun makeCutout(code: String, url: String) {
        val safe = code.filter { it.isLetterOrDigit() }.take(32)
        val out = File(cutDir, "$safe.jpg")
        if (out.exists()) { sendCut(code, "cut/$safe.jpg"); return }
        val c = URL(url).openConnection() as HttpURLConnection
        c.connectTimeout = 12000; c.readTimeout = 15000
        c.setRequestProperty("User-Agent", "Sovee-Android/4.7")
        val src = c.inputStream.use { BitmapFactory.decodeStream(it) } ?: throw Exception("image")
        c.disconnect()
        val res = Tasks.await(segmenter.process(InputImage.fromBitmap(src, 0)))
        val fg = res.foregroundBitmap ?: throw Exception("segmentation")
        // Cadre serré autour du produit
        val w = fg.width; val h = fg.height
        val px = IntArray(w * h); fg.getPixels(px, 0, w, 0, 0, w, h)
        var minX = w; var minY = h; var maxX = -1; var maxY = -1
        for (y in 0 until h) for (x in 0 until w) if ((px[y * w + x] ushr 24) > 40) {
            if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y
        }
        if (maxX < 0 || (maxX - minX) * (maxY - minY) < w * h / 25) throw Exception("vide")
        val bw = maxX - minX + 1; val bh = maxY - minY + 1
        val side = (maxOf(bw, bh) * 1.12f).toInt()
        val sq = Bitmap.createBitmap(side, side, Bitmap.Config.ARGB_8888)
        val cv = android.graphics.Canvas(sq)
        cv.drawColor(Color.WHITE)
        cv.drawBitmap(fg, android.graphics.Rect(minX, minY, maxX + 1, maxY + 1),
            android.graphics.Rect((side - bw) / 2, (side - bh) / 2, (side - bw) / 2 + bw, (side - bh) / 2 + bh), android.graphics.Paint(android.graphics.Paint.FILTER_BITMAP_FLAG))
        val fin = if (side > 480) Bitmap.createScaledBitmap(sq, 480, 480, true) else sq
        FileOutputStream(out).use { fin.compress(Bitmap.CompressFormat.JPEG, 88, it) }
        sendCut(code, "cut/$safe.jpg")
    }

    private fun js(code: String) = runOnUiThread { web.evaluateJavascript(code, null) }

    private fun downloadExt() {
        val tmp = File(filesDir, "ext-dl.zip")
        val c = URL(EXT_URL).openConnection() as HttpURLConnection
        c.connectTimeout = 20000; c.readTimeout = 60000
        c.setRequestProperty("User-Agent", "Sovee-Android/1.0")
        if (c.responseCode !in 200..299) throw Exception("HTTP " + c.responseCode)
        val total = c.contentLengthLong
        var got = 0L; var last = -1
        c.inputStream.use { input ->
            FileOutputStream(tmp).use { out ->
                val buf = ByteArray(64 * 1024)
                while (true) {
                    val n = input.read(buf); if (n < 0) break
                    out.write(buf, 0, n); got += n
                    val pct = if (total > 0) (got * 90 / total).toInt() else -2
                    if (pct != last && pct >= 0) { last = pct; js("window.onExt && window.onExt($pct,null)") }
                }
            }
        }
        c.disconnect()
        // Décompression dans un dossier neuf, puis remplacement de l'ancienne base d'un coup
        val fresh = File(filesDir, "ext-new"); fresh.deleteRecursively(); fresh.mkdirs()
        val root = fresh.canonicalPath + File.separator
        java.util.zip.ZipInputStream(tmp.inputStream().buffered()).use { zin ->
            while (true) {
                val e = zin.nextEntry ?: break
                val f = File(fresh, e.name)
                if (!f.canonicalPath.startsWith(root)) continue
                if (e.isDirectory) { f.mkdirs(); continue }
                f.parentFile?.mkdirs()
                FileOutputStream(f).use { zin.copyTo(it) }
            }
        }
        tmp.delete()
        if (!File(fresh, "info.json").exists()) { fresh.deleteRecursively(); throw Exception("archive incomplète") }
        js("window.onExt && window.onExt(95,null)")
        val old = File(filesDir, "ext-old"); old.deleteRecursively()
        extDir.renameTo(old)
        if (!fresh.renameTo(extDir)) throw Exception("installation")
        old.deleteRecursively()
    }

    private fun sendScan(text: String?, formatOrError: String) {
        js("window.onNativeScan && window.onNativeScan(" + JSONObject.quote(text ?: "") + "," + JSONObject.quote(formatOrError) + ")")
    }

    private fun sendDocs(names: List<String>, error: String?) {
        val arr = JSONArray(names).toString()
        js("window.onDocScan && window.onDocScan($arr," + (if (error == null) "null" else JSONObject.quote(error)) + ")")
    }

    /** Copie une page scannée dans le stockage privé de l'appli, réduite à 1800 px max. */
    private fun saveImage(uri: Uri, maxSide: Float = 1800f): String? = try {
        val src = contentResolver.openInputStream(uri)?.use { BitmapFactory.decodeStream(it) } ?: return null
        val scale = minOf(1f, maxSide / maxOf(src.width, src.height))
        val bmp = if (scale < 1f) Bitmap.createScaledBitmap(src, (src.width * scale).toInt(), (src.height * scale).toInt(), true) else src
        val name = UUID.randomUUID().toString() + ".jpg"
        FileOutputStream(File(docsDir, name)).use { bmp.compress(Bitmap.CompressFormat.JPEG, 88, it) }
        name
    } catch (e: Exception) {
        null
    }

    private fun formatName(format: Int): String = when (format) {
        Barcode.FORMAT_EAN_13 -> "EAN13"
        Barcode.FORMAT_EAN_8 -> "EAN8"
        Barcode.FORMAT_UPC_A -> "UPCA"
        Barcode.FORMAT_UPC_E -> "UPCE"
        Barcode.FORMAT_CODE_128 -> "CODE128"
        Barcode.FORMAT_CODE_39 -> "CODE39"
        Barcode.FORMAT_CODE_93 -> "CODE93"
        Barcode.FORMAT_ITF -> "ITF"
        Barcode.FORMAT_CODABAR -> "CODABAR"
        Barcode.FORMAT_QR_CODE -> "QR"
        Barcode.FORMAT_AZTEC -> "AZTEC"
        Barcode.FORMAT_DATA_MATRIX -> "DATAMATRIX"
        Barcode.FORMAT_PDF417 -> "PDF417"
        else -> "AUTO"
    }

    inner class Bridge {
        /** Cartes de fidélité gardées hors de la page web, écrites sur le téléphone avant de répondre. */
        @JavascriptInterface
        fun keepCards(json: String): Boolean = getSharedPreferences("cards", MODE_PRIVATE).edit().putString("json", json).commit()

        @JavascriptInterface
        fun loadCards(): String = getSharedPreferences("cards", MODE_PRIVATE).getString("json", null) ?: ""

        /** Photo d'une carte de fidélité (data:) : codes lus avec leur place dans l'image, et textes écrits dessus.
         *  Réponse par window.onCardPhoto(id, {codes:[{text,format,x,y,w,h}], words}). */
        @JavascriptInterface
        fun readCard(id: String, data: String) {
            thread {
                val codes = JSONArray(); var words = ""
                try {
                    val b = android.util.Base64.decode(data.substringAfter(","), android.util.Base64.DEFAULT)
                    val img = InputImage.fromBitmap(BitmapFactory.decodeByteArray(b, 0, b.size), 0)
                    val scan = BarcodeScanning.getClient().process(img)
                    val text = TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS).process(img)
                    try {
                        for (c in Tasks.await(scan, 5, java.util.concurrent.TimeUnit.SECONDS)) {
                            val v = c.rawValue ?: continue
                            val r = c.boundingBox ?: continue
                            codes.put(JSONObject().put("text", v).put("format", formatName(c.format)).put("x", r.left).put("y", r.top).put("w", r.width()).put("h", r.height()))
                        }
                    } catch (e: Exception) { Log.d("SoveeJS", "readCard codes : " + e.message) }
                    try { words = Tasks.await(text, 3, java.util.concurrent.TimeUnit.SECONDS).textBlocks.flatMap { it.lines }.joinToString("\n") { it.text } }
                    catch (e: Exception) { Log.d("SoveeJS", "readCard textes : " + e.message) }
                } catch (e: Throwable) { Log.d("SoveeJS", "readCard : " + e.message) }
                val res = JSONObject().put("codes", codes).put("words", words)
                js("window.onCardPhoto && window.onCardPhoto(" + JSONObject.quote(id) + "," + res + ")")
            }
        }

        /** Scanner caméra de Google (tous formats, aucune permission caméra à donner). */
        @JavascriptInterface
        fun scan() {
            runOnUiThread {
                GmsBarcodeScanning.getClient(this@MainActivity)
                    .startScan()
                    .addOnSuccessListener { code ->
                        val value = code.rawValue
                        if (value.isNullOrEmpty()) sendScan(null, "Code illisible, réessaie.")
                        else sendScan(value, formatName(code.format))
                    }
                    .addOnCanceledListener { sendScan(null, "Scan annulé.") }
                    .addOnFailureListener {
                        sendScan(null, "Le scanner se prépare (il se télécharge la première fois). Réessaie dans quelques secondes.")
                    }
            }
        }

        /** Scanner de documents de Google : détecte les bords et recadre (recto puis verso). */
        @JavascriptInterface
        fun scanDocument() {
            runOnUiThread {
                val options = GmsDocumentScannerOptions.Builder()
                    .setGalleryImportAllowed(true)
                    .setPageLimit(2)
                    .setResultFormats(GmsDocumentScannerOptions.RESULT_FORMAT_JPEG)
                    .setScannerMode(GmsDocumentScannerOptions.SCANNER_MODE_FULL)
                    .build()
                GmsDocumentScanning.getClient(options)
                    .getStartScanIntent(this@MainActivity)
                    .addOnSuccessListener { sender ->
                        docScanLauncher.launch(IntentSenderRequest.Builder(sender).build())
                    }
                    .addOnFailureListener {
                        sendDocs(emptyList(), "Le scanner de documents se prépare (il se télécharge la première fois). Réessaie dans quelques secondes.")
                    }
            }
        }

        /** Supprime une photo de papier devenue inutile. */
        @JavascriptInterface
        fun deleteImage(name: String) {
            if (name.matches(Regex("^[A-Za-z0-9-]+\\.jpg$"))) File(docsDir, name).delete()
        }

        /** Ouvre un lien, un numéro, une adresse e-mail ou un lieu dans l'appli adaptée. */
        @JavascriptInterface
        fun openUrl(url: String): Boolean {
            val ok = Regex("^(https?|tel|mailto|sms|smsto|geo):.+", RegexOption.IGNORE_CASE).matches(url)
            if (!ok) return false
            runOnUiThread { openExternal(url) }
            return true
        }

        /** Lecture d'une API publique sans souci de CORS (bases ouvertes Open Food Facts / Open Prices uniquement).
         *  La réponse revient par window.onHttp(id, statut, texte). */
        @JavascriptInterface
        fun httpGet(id: String, url: String) {
            val allowed = setOf("prices.openfoodfacts.org", "world.openfoodfacts.org", "world.openbeautyfacts.org", "world.openpetfoodfacts.org", "data.economie.gouv.fr")
            val host = try { URL(url).host } catch (e: Exception) { "" }
            if (!url.startsWith("https://") || host !in allowed) {
                js("window.onHttp && window.onHttp(" + JSONObject.quote(id) + ",0,\"\")"); return
            }
            thread {
                var code = 0
                var body = ""
                try {
                    val c = URL(url).openConnection() as HttpURLConnection
                    c.connectTimeout = 12000; c.readTimeout = 15000
                    c.setRequestProperty("User-Agent", "Sovee-Android/4.7")
                    code = c.responseCode
                    body = (if (code in 200..299) c.inputStream else c.errorStream)?.bufferedReader()?.use { it.readText() } ?: ""
                    c.disconnect()
                } catch (e: Exception) {
                    code = 0
                }
                js("window.onHttp && window.onHttp(" + JSONObject.quote(id) + "," + code + "," + JSONObject.quote(body) + ")")
            }
        }

        /** Détoure la photo d'un produit (Open Food/Beauty Facts) sur fond blanc ; résultat par window.onCutout(code, chemin). */
        @JavascriptInterface
        fun cutout(code: String, url: String) {
            val host = try { URL(url).host } catch (e: Exception) { "" }
            if (!url.startsWith("https://") || host !in setOf("images.openfoodfacts.org", "images.openbeautyfacts.org", "static.openfoodfacts.org", "static.openbeautyfacts.org")) { sendCut(code, null); return }
            cutPool.execute { try { makeCutout(code, url) } catch (e: Exception) { sendCut(code, null) } }
        }

        /** Partage un texte (SMS, WhatsApp, e-mail…) par le menu de partage d'Android. */
        @JavascriptInterface
        fun share(text: String, subject: String) {
            runOnUiThread {
                val i = Intent(Intent.ACTION_SEND).apply { type = "text/plain"; putExtra(Intent.EXTRA_TEXT, text); putExtra(Intent.EXTRA_SUBJECT, subject) }
                try { startActivity(Intent.createChooser(i, subject)) } catch (e: Exception) { }
            }
        }

        /** Enregistre un fichier (sauvegarde) là où l'utilisateur le choisit ; résultat par window.onFileSaved(ok). */
        @JavascriptInterface
        fun saveFile(name: String, text: String) {
            runOnUiThread { saveText = text; try { saveDoc.launch(name) } catch (e: Exception) { saveText = null; js("window.onFileSaved && window.onFileSaved(false)") } }
        }

        /** Ouvre un fichier choisi par l'utilisateur (restauration) ; texte par window.onFileText(texte). */
        @JavascriptInterface
        fun openFile() {
            runOnUiThread { try { openDoc.launch(arrayOf("application/json", "text/plain", "application/octet-stream", "*/*")) } catch (e: Exception) { js("window.onFileText && window.onFileText(null)") } }
        }

        /** Reconnaissance vocale ; résultat par window.onVoice(texte). */
        @JavascriptInterface
        fun voice(lang: String) {
            runOnUiThread {
                val i = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
                    putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                    putExtra(RecognizerIntent.EXTRA_LANGUAGE, lang)
                    putExtra(RecognizerIntent.EXTRA_PROMPT, "Sovée t'écoute…")
                }
                try { voiceLauncher.launch(i) } catch (e: Exception) { js("window.onVoice && window.onVoice(null, 'none')") }
            }
        }

        /** Programme une notification (dates de péremption) à l'heure donnée (ms). */
        @JavascriptInterface
        fun remind(id: Int, at: Long, title: String, text: String) {
            if (Build.VERSION.SDK_INT >= 33 && ContextCompat.checkSelfPermission(this@MainActivity, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
                runOnUiThread { try { askNotif.launch(Manifest.permission.POST_NOTIFICATIONS) } catch (e: Exception) { } }
            }
            val am = getSystemService(ALARM_SERVICE) as AlarmManager
            am.set(AlarmManager.RTC_WAKEUP, at, ReminderReceiver.pending(this@MainActivity, id, title, text))
        }

        @JavascriptInterface
        fun unremind(id: Int) {
            val am = getSystemService(ALARM_SERVICE) as AlarmManager
            am.cancel(ReminderReceiver.pending(this@MainActivity, id, "", ""))
        }

        /** Copie un texte dans le presse-papiers. */
        @JavascriptInterface
        fun copy(text: String) {
            runOnUiThread {
                val cm = getSystemService(CLIPBOARD_SERVICE) as ClipboardManager
                cm.setPrimaryClip(ClipData.newPlainText("Sovée", text))
            }
        }

        /** Lit le presse-papiers ; résultat par window.onPaste(texte). */
        @JavascriptInterface
        fun paste() {
            runOnUiThread {
                val txt = try {
                    val cm = getSystemService(CLIPBOARD_SERVICE) as ClipboardManager
                    cm.primaryClip?.takeIf { it.itemCount > 0 }?.getItemAt(0)?.coerceToText(this@MainActivity)?.toString() ?: ""
                } catch (e: Exception) { "" }
                web.evaluateJavascript("window.onPaste && window.onPaste(" + JSONObject.quote(txt) + ")", null)
            }
        }

        /** Prend une photo avec l'appareil photo ; le nom du fichier revient par window.onPhoto(nom). */
        @JavascriptInterface
        fun takePhoto() {
            runOnUiThread {
                try {
                    val dir = File(cacheDir, "shots").apply { mkdirs() }
                    val f = File(dir, "shot.jpg")
                    val uri = FileProvider.getUriForFile(this@MainActivity, "$packageName.files", f)
                    shotUri = uri
                    takePicture.launch(uri)
                } catch (e: Exception) {
                    js("window.onPhoto && window.onPhoto(null)")
                }
            }
        }

        /** Lit le texte de la photo « ingrédients » d'un produit sur Open Food Facts (sur le téléphone) ;
         *  résultat par window.onOcrUrl(code, texte, erreur). */
        @JavascriptInterface
        fun ocrUrl(code: String, url: String) {
            val host = try { URL(url).host } catch (e: Exception) { "" }
            val done = { text: String?, err: String? ->
                js("window.onOcrUrl && window.onOcrUrl(" + JSONObject.quote(code) + "," + (if (text == null) "null" else JSONObject.quote(text)) + "," + (if (err == null) "null" else JSONObject.quote(err)) + ")")
            }
            if (!url.startsWith("https://") || host !in setOf("images.openfoodfacts.org", "static.openfoodfacts.org")) { done(null, "host"); return }
            cutPool.execute {
                try {
                    val c = URL(url).openConnection() as HttpURLConnection
                    c.connectTimeout = 12000; c.readTimeout = 20000
                    c.setRequestProperty("User-Agent", "Sovee-Android/4.7")
                    val bmp = c.inputStream.use { BitmapFactory.decodeStream(it) } ?: throw Exception("image")
                    c.disconnect()
                    val res = Tasks.await(TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS).process(InputImage.fromBitmap(bmp, 0)))
                    done(res.text, if (res.text.isBlank()) "empty" else null)
                } catch (e: Exception) {
                    done(null, e.message ?: "error")
                }
            }
        }

        /** Photographie (ou choisit dans la galerie) un texte et le lit ; résultat par window.onOcr(texte, erreur). */
        @JavascriptInterface
        fun ocrPhoto(fromGallery: Boolean) {
            runOnUiThread {
                try {
                    if (fromGallery) ocrGallery.launch("image/*")
                    else {
                        val dir = File(cacheDir, "shots").apply { mkdirs() }
                        val uri = FileProvider.getUriForFile(this@MainActivity, "$packageName.files", File(dir, "ocr.jpg"))
                        ocrUri = uri
                        ocrCamera.launch(uri)
                    }
                } catch (e: Exception) {
                    sendOcr(null, e.message ?: "error")
                }
            }
        }

        /** Photo de la face avant d'un produit (ou depuis la galerie) ; résultat par window.onProductPhoto(nom du fichier, [gros textes]). */
        @JavascriptInterface
        fun productPhoto(fromGallery: Boolean) {
            runOnUiThread {
                try {
                    if (fromGallery) prodGallery.launch("image/*")
                    else {
                        val dir = File(cacheDir, "shots").apply { mkdirs() }
                        val uri = FileProvider.getUriForFile(this@MainActivity, "$packageName.files", File(dir, "prod.jpg"))
                        prodUri = uri
                        prodCamera.launch(uri)
                    }
                } catch (e: Exception) { sendProduct(null, null) }
            }
        }

        /** Base étendue déjà sur le téléphone ? Renvoie son info.json (date, nombre de produits) ou "". */
        @JavascriptInterface
        fun extInfo(): String = try { File(extDir, "info.json").takeIf { it.exists() }?.readText() ?: "" } catch (e: Exception) { "" }

        /** Télécharge la base étendue (Releases GitHub du projet) ; avancement par window.onExt(pourcentage, erreur). */
        @JavascriptInterface
        fun extDownload() {
            if (extBusy) return
            extBusy = true
            extPool.execute {
                val err = try { downloadExt(); null } catch (e: Exception) { e.message ?: "erreur" }
                extBusy = false
                js("window.onExt && window.onExt(" + (if (err == null) "100,null" else "-1," + JSONObject.quote(err)) + ")")
            }
        }

        /** Supprime la base étendue (place libérée). */
        @JavascriptInterface
        fun extDelete() { if (!extBusy) { extDir.deleteRecursively(); extDir.mkdirs() } }

        /** Couleur des barres système assortie au fond choisi. */
        /** Scan d'assiette : le modèle de reconnaissance des plats est-il déjà sur le téléphone ? */
        @JavascriptInterface
        fun foodModelReady(): Boolean = FoodVision.ready(this@MainActivity)

        /** Télécharge le modèle (une seule fois) ; avancement par window.onFoodModel(pourcentage, erreur). */
        @JavascriptInterface
        fun downloadFoodModel() {
            foodPool.execute {
                val err = FoodVision.download(this@MainActivity) { pct -> js("window.onFoodModel && window.onFoodModel($pct,null)") }
                js("window.onFoodModel && window.onFoodModel(" + (if (err == null) "100,null" else "-1," + JSONObject.quote(err)) + ")")
            }
        }

        /** Reconnaît les plats de la photo (nom de fichier ou data:) ; résultat par window.onFoodSeen(id, json, erreur). */
        @JavascriptInterface
        fun recognizeFood(id: String, ref: String) {
            foodPool.execute {
                var res: String? = null; var err: String? = null
                try {
                    if (!FoodVision.ready(this@MainActivity)) err = "nomodel"
                    else {
                        val bmp = FoodVision.loadBitmap(docsDir, ref)
                        if (bmp == null) err = "photo" else res = FoodVision.recognize(this@MainActivity, bmp).toString()
                    }
                } catch (e: Throwable) { err = e.message ?: "erreur" }
                js("window.onFoodSeen && window.onFoodSeen(" + JSONObject.quote(id) + "," + (res ?: "null") + "," + (if (err == null) "null" else JSONObject.quote(err)) + ")")
            }
        }

        /** Analyse précise d'une assiette par l'IA Gemini de Google (clé personnelle de l'utilisateur).
         *  La photo (nom de fichier ou data:) est réduite et jointe à la requête ; réponse par window.onPlateAi(id, statut, texte). */
        @JavascriptInterface
        fun plateAi(id: String, ref: String, model: String, key: String, prompt: String) {
            foodPool.execute {
                var code = 0; var body = ""
                try {
                    val bmp = FoodVision.loadBitmap(docsDir, ref) ?: throw Exception("photo")
                    val s = minOf(1f, 768f / maxOf(bmp.width, bmp.height))
                    val small = if (s < 1f) Bitmap.createScaledBitmap(bmp, (bmp.width * s).toInt(), (bmp.height * s).toInt(), true) else bmp
                    val bos = java.io.ByteArrayOutputStream(); small.compress(Bitmap.CompressFormat.JPEG, 85, bos)
                    val b64 = android.util.Base64.encodeToString(bos.toByteArray(), android.util.Base64.NO_WRAP)
                    val req = JSONObject()
                        .put("contents", JSONArray().put(JSONObject().put("parts", JSONArray()
                            .put(JSONObject().put("inline_data", JSONObject().put("mime_type", "image/jpeg").put("data", b64)))
                            .put(JSONObject().put("text", prompt)))))
                        .put("generationConfig", JSONObject().put("responseMimeType", "application/json").put("temperature", 0.2))
                    val m = model.filter { it.isLetterOrDigit() || it == '-' || it == '.' }
                    val c = URL("https://generativelanguage.googleapis.com/v1beta/models/$m:generateContent").openConnection() as HttpURLConnection
                    c.requestMethod = "POST"; c.doOutput = true
                    c.connectTimeout = 15000; c.readTimeout = 60000
                    c.setRequestProperty("Content-Type", "application/json")
                    c.setRequestProperty("x-goog-api-key", key.trim())
                    c.outputStream.use { it.write(req.toString().toByteArray()) }
                    code = c.responseCode
                    body = (if (code in 200..299) c.inputStream else c.errorStream)?.bufferedReader()?.use { it.readText() } ?: ""
                    c.disconnect()
                } catch (e: Exception) { code = 0; body = e.message ?: "" }
                js("window.onPlateAi && window.onPlateAi(" + JSONObject.quote(id) + "," + code + "," + JSONObject.quote(body) + ")")
            }
        }

        @JavascriptInterface
        fun setBars(hex: String, lightBars: Boolean) {
            runOnUiThread {
                try {
                    val c = Color.parseColor(hex)
                    root.setBackgroundColor(c)
                    web.setBackgroundColor(c)
                    val ctl = WindowCompat.getInsetsController(window, root)
                    ctl.isAppearanceLightStatusBars = lightBars
                    ctl.isAppearanceLightNavigationBars = lightBars
                } catch (_: Exception) {
                }
            }
        }

        /** Contenu d'un widget de l'écran d'accueil du téléphone (voir SoveeWidgets.kt). */
        @JavascriptInterface
        fun setWidget(kind: String, json: String, png: String?) {
            try { SoveeWidget.save(applicationContext, kind, json, png) } catch (e: Exception) { Log.w("Sovee", "widget $kind", e) }
        }

        /** Luminosité au max + écran toujours allumé pendant l'affichage d'un code. */
        @JavascriptInterface
        fun setBright(on: Boolean) {
            runOnUiThread {
                val lp = window.attributes
                lp.screenBrightness = if (on) 1f else WindowManager.LayoutParams.BRIGHTNESS_OVERRIDE_NONE
                window.attributes = lp
                if (on) window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
                else window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
            }
        }
    }
}
