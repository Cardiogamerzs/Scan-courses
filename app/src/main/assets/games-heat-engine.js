// Pause WC : moteur de Chaud'mot. Calcule la « température » entre deux mots à partir de leurs idées communes.
(function () {
"use strict";
const norm = s => String(s || "").trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/œ/g, "oe").replace(/æ/g, "ae").replace(/[\s'’-]+/g, "_").replace(/[^a-z_]/g, "");
let DB = null;
function load() {
  if (DB) return DB;
  const words = new Map(), df = new Map();
  String(window.SoveeHeatWords || "").split("\n").forEach(line => {
    const [w, tags] = line.split("|"); if (!w || !tags) return;
    const set = new Set(tags.trim().split(/\s+/).map(norm).filter(Boolean)); set.add(w);
    words.set(w, set);
  });
  words.forEach(set => set.forEach(tg => df.set(tg, (df.get(tg) || 0) + 1)));
  const N = words.size, idf = tg => Math.log((N + 1) / ((df.get(tg) || 0) + 1)) + 0.4;
  DB = { words, df, idf, norm: new Map() };
  words.forEach((set, w) => { let s = 0; set.forEach(tg => s += idf(tg) ** 2); DB.norm.set(w, Math.sqrt(s)); });
  return DB;
}
// Trouve le mot (ou l'idée) correspondant à ce que le joueur a tapé
function find(raw) {
  const D = load(); let w = norm(raw); if (!w) return null;
  const tries = [w, w.replace(/(s|x)$/, ""), w.replace(/aux$/, "al"), w.replace(/eaux$/, "eau"), w.replace(/s_/g, "_")];
  for (const x of tries) { if (D.words.has(x)) return { w: x, set: D.words.get(x) }; if (D.df.has(x)) return { w: x, set: new Set([x]) }; }
  return null;
}
// Température de 0 à 100 entre le mot proposé et le mot mystère
// Vecteur d'idées d'un mot : ses idées, plus un peu des idées de ses idées (quand ce sont aussi des mots)
function vec(w, set) {
  const D = load();
  if (D.vec && D.vec.has(w)) return D.vec.get(w);
  const v = new Map(), add = (tg, k) => v.set(tg, (v.get(tg) || 0) + k * D.idf(tg));
  set.forEach(tg => { add(tg, 1); const sub = D.words.get(tg); if (sub && tg !== w) sub.forEach(t2 => add(t2, 0.3)); });
  let n = 0; v.forEach(x => n += x * x); v.n = Math.sqrt(n) || 1;
  (D.vec = D.vec || new Map()).set(w, v); return v;
}
const jitter = w => { let x = 0; for (const c of w) x = (x * 31 + c.charCodeAt(0)) % 997; return x % 9; };
function score(guess, mystery) {
  const D = load(), g = find(guess); if (!g) return null;
  if (g.w === mystery) return { w: g.w, s: 100 };
  const M = D.words.get(mystery), G = g.set, vm = vec(mystery, M), vg = vec(g.w, G);
  let dot = 0; vg.forEach((x, tg) => { const y = vm.get(tg); if (y) dot += x * y; });
  const cos = dot / (vg.n * vm.n);
  const link = (M.has(g.w) ? 0.22 : 0) + (G.has(mystery) ? 0.22 : 0);
  let s = Math.round(100 * Math.min(0.99, 1.35 * cos + link));
  if (s < 8) s = Math.min(9, s + jitter(g.w + mystery));
  return { w: g.w, s: Math.max(0, Math.min(97, s)) };
}
// Paliers : 🥶 Glacial, ❄ Froid, 🌡 Tiède, 🔥 Chaud, 🎯 Trouvé
const tier = s => s >= 100 ? 4 : s >= 50 ? 3 : s >= 25 ? 2 : s >= 10 ? 1 : 0;
// Une idée du mot mystère, pour les indices (les plus parlantes d'abord)
function clues(mystery) { const D = load(); return [...(D.words.get(mystery) || [])].filter(x => x !== mystery).sort((a, b) => (D.df.get(b) || 0) - (D.df.get(a) || 0)); }
window.SoveeHeat = { norm, find, score, tier, clues, load, pretty: w => String(w).replace(/_/g, " ") };
})();
