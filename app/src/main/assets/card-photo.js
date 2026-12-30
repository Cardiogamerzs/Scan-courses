// Carte de fidélité depuis une photo ou une capture d'écran : lit le code, son type et, pour un QR code,
// son dessin exact (chaque carré), afin de réafficher le même. Tout se passe sur le téléphone.
(() => {
"use strict";
const HEX = "0123456789abcdef";
const FMT = { EAN_13: "EAN13", EAN_8: "EAN8", UPC_A: "UPCA", CODE_128: "CODE128", CODE_39: "CODE39", CODE_93: "CODE93", ITF: "ITF", CODABAR: "CODABAR", QR_CODE: "QR", AZTEC: "AZTEC", DATA_MATRIX: "DATAMATRIX", PDF_417: "PDF417" };
const pack = bits => { let s = ""; for (let i = 0; i < bits.length; i += 4) s += HEX[(bits[i] << 3) | ((bits[i + 1] || 0) << 2) | ((bits[i + 2] || 0) << 1) | (bits[i + 3] || 0)]; return s; };
const unpack = (hex, len) => { const out = []; for (const ch of hex) { const v = HEX.indexOf(ch); out.push(v >> 3 & 1, v >> 2 & 1, v >> 1 & 1, v & 1); } return out.slice(0, len); };

async function toCanvas(file, max) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image(); img.src = url; await img.decode();
    return scaled(img, img.naturalWidth, img.naturalHeight, max);
  } finally { URL.revokeObjectURL(url); }
}
function scaled(src, w, h, max, box) {
  const b = box || { x: 0, y: 0, w, h }, k = Math.min(box ? 4 : 1, max / Math.max(b.w, b.h));
  const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(b.w * k)); c.height = Math.max(1, Math.round(b.h * k));
  const g = c.getContext("2d", { willReadFrequently: true });
  g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height);
  g.drawImage(src, b.x, b.y, b.w, b.h, 0, 0, c.width, c.height);
  return c;
}
// Code clair sur fond foncé (mode sombre) : l'image est inversée avant la lecture
function inverted(c) {
  const o = document.createElement("canvas"); o.width = c.width; o.height = c.height;
  const g = o.getContext("2d", { willReadFrequently: true }); g.drawImage(c, 0, 0);
  const d = g.getImageData(0, 0, o.width, o.height); for (let i = 0; i < d.data.length; i += 4) { d.data[i] = 255 - d.data[i]; d.data[i + 1] = 255 - d.data[i + 1]; d.data[i + 2] = 255 - d.data[i + 2]; }
  g.putImageData(d, 0, 0); return o;
}
const bitmap = c => new ZXing.BinaryBitmap(new ZXing.HybridBinarizer(new ZXing.HTMLCanvasElementLuminanceSource(c)));

/* QR code : texte + grille lue sur la photo */
function readQr(c) {
  const reader = new ZXing.QRCodeReader(), dec = reader.decoder, orig = dec.decodeBitMatrix;
  let grid = null;
  dec.decodeBitMatrix = function (m, hints) { // la grille est copiée avant le décodage, qui la modifie
    const n = m.getWidth(), bits = []; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) bits.push(m.get(x, y) ? 1 : 0);
    grid = { n, bits }; return orig.call(this, m, hints);
  };
  try {
    const hints = new Map(); hints.set(ZXing.DecodeHintType.TRY_HARDER, true);
    const r = reader.decode(bitmap(c), hints);
    return r.getText() ? { text: r.getText(), format: "QR", grid, points: (r.getResultPoints() || []).map(p => [p.getX(), p.getY()]) } : null;
  } catch (e) { return null; }
}
/* Sur une photo floue, quelques carrés peuvent être mal lus : on cherche le QR « officiel » (même taille, mêmes
   réglages, même masque) qui colle à la grille. Trouvé : dessin parfait. Sinon : la grille lue, qui reste décodable. */
function exactGrid(text, grid) {
  const n = grid.n, version = (n - 17) / 4, max = grid.bits.length * 0.06, E = ZXing.QRCodeEncoder;
  // Un même texte peut être rangé de plusieurs façons dans un QR code : les trois plus courantes sont essayées
  const zx = byte => (ec, mask) => {
    const pickMask = E.chooseMaskPattern, pickMode = E.chooseMode;
    try {
      E.chooseMaskPattern = () => mask; if (byte) E.chooseMode = () => ZXing.QRCodeMode.BYTE;
      const m = E.encode(text, ZXing.QRCodeDecoderErrorCorrectionLevel.fromString(ec), new Map([[ZXing.EncodeHintType.QR_VERSION, version]])).getMatrix();
      return grid.bits.map((_, i) => m.get(i % n, Math.floor(i / n)));
    } finally { E.chooseMaskPattern = pickMask; E.chooseMode = pickMode; }
  };
  const bw = (eclevel, mask) => bwipjs.raw({ bcid: "qrcode", text, eclevel, version: String(version), mask: mask + 1 })[0].pixs;
  let best = null, bestD = Infinity;
  for (const make of [zx(false), zx(true), bw]) for (const ec of ["L", "M", "Q", "H"]) for (let mask = 0; mask < 8; mask++) {
    let px; try { px = make(ec, mask); } catch (e) { break; } // texte trop long pour cette taille
    if (px.length !== grid.bits.length) break;
    let d = 0; for (let i = 0; i < px.length && d < bestD; i++) if ((px[i] ? 1 : 0) !== grid.bits[i]) d++;
    if (!d) return grid.bits;
    if (d < bestD) { bestD = d; best = px; }
  }
  return bestD <= max ? Array.from(best, v => v ? 1 : 0) : grid.bits;
}
/* Couleur du code : gardée si elle est foncée et bien lisible en caisse (un lecteur à lumière rouge ne voit pas le rouge) */
function inkColor(c, points) {
  if (points.length < 3) return "#000000";
  const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
  const x = Math.max(0, Math.floor(Math.min(...xs))), y = Math.max(0, Math.floor(Math.min(...ys)));
  const w = Math.min(c.width - x, Math.ceil(Math.max(...xs)) - x), hh = Math.min(c.height - y, Math.ceil(Math.max(...ys)) - y);
  if (w < 4 || hh < 4) return "#000000";
  const d = c.getContext("2d").getImageData(x, y, w, hh).data, px = [];
  for (let i = 0; i < d.length; i += 4) px.push([d[i], d[i + 1], d[i + 2], d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11]);
  px.sort((a, b) => a[3] - b[3]);
  const [r, g, b, l] = px[Math.floor(px.length * 0.2)];
  if (l > 80 || r > 90 || Math.max(r, g, b) - Math.min(r, g, b) < 60) return "#000000";
  return "#" + [r, g, b].map(v => v.toString(16).padStart(2, "0")).join("");
}
function readOther(c) {
  const hints = new Map(); hints.set(ZXing.DecodeHintType.TRY_HARDER, true);
  hints.set(ZXing.DecodeHintType.POSSIBLE_FORMATS, Object.keys(FMT).filter(k => k !== "QR_CODE").map(k => ZXing.BarcodeFormat[k]));
  try { const r = new ZXing.MultiFormatReader().decode(bitmap(c), hints); return r.getText() ? { text: r.getText(), format: FMT[ZXing.BarcodeFormat[r.getBarcodeFormat()]] || "AUTO" } : null; } catch (e) { return null; }
}

/* Lecteur de Google sur Android (plus fort sur les photos de travers) + textes écrits sur l'image */
let seq = 0; const waiting = {};
window.onCardPhoto = (id, res) => { if (waiting[id]) { waiting[id](res); delete waiting[id]; } };
function native(c) {
  const N = window.Android;
  if (!N || !N.readCard) return Promise.resolve(null);
  return new Promise(ok => {
    const id = "cp" + (++seq); waiting[id] = ok;
    setTimeout(() => window.onCardPhoto(id, null), 9000);
    try { N.readCard(id, c.toDataURL("image/jpeg", 0.92)); } catch (e) { window.onCardPhoto(id, null); }
  });
}

/** Renvoie { text, format, drawing?, words } ou null si aucun code n'est lisible. */
async function read(file) {
  const full = await toCanvas(file, 2000);
  const nat = await native(full), words = (nat && nat.words) || "";
  const codes = ((nat && nat.codes) || []).filter(k => k.text).sort((a, b) => b.w * b.h - a.w * a.h), main = codes[0];
  if (main && main.format !== "QR") return { text: main.text, format: main.format, words };
  const views = [];
  if (main) { const m = Math.max(main.w, main.h) * 0.2; const x = Math.max(0, main.x - m), y = Math.max(0, main.y - m);
    const box = { x, y, w: Math.min(full.width - x, main.w + 2 * m), h: Math.min(full.height - y, main.h + 2 * m) };
    views.push(() => scaled(full, 0, 0, 1000, box), () => scaled(full, 0, 0, 500, box)); }
  views.push(() => full, ...[1200, 700, 400].filter(s => s < Math.max(full.width, full.height)).map(s => () => scaled(full, full.width, full.height, s)));
  for (const inv of [false, true]) for (const v of views) {
    const c = inv ? inverted(v()) : v(), qr = readQr(c);
    if (qr && (!main || qr.text === main.text)) {
      const bits = exactGrid(qr.text, qr.grid);
      return { text: qr.text, format: "QR", words, drawing: { text: qr.text, n: qr.grid.n, bits: pack(bits), color: inv ? "#000000" : inkColor(c, qr.points) } };
    }
    if (!main) { const o = readOther(c); if (o) return { ...o, words }; }
    await new Promise(r => setTimeout(r)); // laisse l'écran respirer entre deux essais
  }
  return main ? { text: main.text, format: main.format, words } : null;
}

/** Le QR code redessiné carré par carré. */
function svg(d) {
  const bits = unpack(d.bits, d.n * d.n), q = 4, s = d.n + 2 * q; let p = "";
  for (let y = 0; y < d.n; y++) for (let x = 0; x < d.n; x++) { if (!bits[y * d.n + x]) continue; let w = 1; while (x + w < d.n && bits[y * d.n + x + w]) w++; p += "M" + (x + q) + " " + (y + q) + "h" + w + "v1h-" + w + "z"; x += w; }
  const col = /^#[0-9a-f]{6}$/.test(d.color) ? d.color : "#000000";
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + s + " " + s + '" shape-rendering="crispEdges"><rect width="' + s + '" height="' + s + '" fill="#fff"/><path d="' + p + '" fill="' + col + '"/></svg>';
}

/* Enseigne : d'après la forme du numéro, sinon d'après le nom écrit sur l'image. Rien de sûr : null (l'appli demande). */
const NAMES = { intermarche: /\bintermarche\b/, auchan: /\bauchan\b/, carrefour: /\bcarrefour\b/, picard: /\bpicard\b/, orchestra: /\borchestra\b/, leclerc: /\bleclerc\b/, lidl: /\blidl\b/, superu: /\b(super|hyper|carte) u\b/, monoprix: /\bmonoprix\b/, decathlon: /\bdecathlon\b/, sephora: /\bsephora\b/, fnac: /\bfnac\b/, ikea: /\bikea\b/, action: /^action$/m, leroy: /\bleroy merlin\b/, pharmacie: /\bpharmacie\b/ };
function brandOf(r) {
  if (r.format === "QR" && /^L\d{13}$/.test(r.text)) return "action"; // QR de l'appli Action (exemple d'Erwan du 30/12)
  const w = (r.words || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().split("\n").map(x => x.trim()).join("\n");
  const hits = Object.keys(NAMES).filter(k => NAMES[k].test(w));
  return hits.length === 1 ? hits[0] : null;
}
window.CardPhoto = { read, svg, brandOf, unpack };
})();
