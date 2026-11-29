// Pause WC : moteur de Chaud'mot. Chaque mot du dictionnaire a un vecteur de sens (fastText français, réduit) :
// plus deux mots apparaissent dans des contextes semblables, plus leurs vecteurs se ressemblent.
// La température dépend du rang du mot proposé parmi les voisins du mot mystère (comme les jeux du genre).
(function () {
"use strict";
const strip = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "");
const clean = s => String(s || "").trim().toLowerCase().replace(/[’`]/g, "'").replace(/\s+/g, " ");
let M = null, loading = null;
function load() {
  if (M) return Promise.resolve(M);
  if (loading) return loading;
  const src = window.SoveeHeatModel;
  if (!src) return Promise.reject(new Error("no model"));
  loading = fetch("games-heat-model.bin").then(r => { if (!r.ok) throw new Error("bin " + r.status); return r.arrayBuffer(); }).then(buf => {
    const words = src.words.split("|"), dim = src.dim, vec = new Int8Array(buf), idx = new Map();
    words.forEach((w, i) => idx.set(w, i));
    const forms = new Map();
    src.forms.split("|").forEach(x => { const k = x.lastIndexOf(":"); if (k > 0) forms.set(x.slice(0, k), +x.slice(k + 1)); });
    const norm = new Float32Array(words.length);
    for (let i = 0; i < words.length; i++) { let s = 0; for (let d = 0; d < dim; d++) { const v = vec[i * dim + d]; s += v * v; } norm[i] = Math.sqrt(s) || 1; }
    const myst = (src.mystery || []).filter(w => idx.has(w));
    M = { words, dim, vec, idx, forms, norm, myst, ranks: new Map() };
    return M;
  });
  return loading;
}
// Ce que le joueur a tapé -> numéro du mot (forme fléchie ramenée au lemme, accents facultatifs)
function find(raw) {
  if (!M) return null;
  const w = clean(raw); if (!w) return null;
  const tries = [w, w.replace(/oe/g, "œ"), strip(w), w.replace(/œ/g, "oe")];
  if (/s$/.test(w)) tries.push(w.slice(0, -1), strip(w.slice(0, -1)));
  for (const x of tries) { if (M.idx.has(x)) return M.idx.get(x); if (M.forms.has(x)) return M.forms.get(x); }
  return null;
}
// Rangs des voisins du mot mystère (calculés une fois par mot)
function ranks(mi) {
  if (M.ranks.has(mi)) return M.ranks.get(mi);
  const n = M.words.length, dim = M.dim, sim = new Float32Array(n), o = mi * dim;
  for (let i = 0; i < n; i++) { let s = 0; const p = i * dim; for (let d = 0; d < dim; d++) s += M.vec[p + d] * M.vec[o + d]; sim[i] = s / (M.norm[i] * M.norm[mi]); }
  const order = Array.from({ length: n }, (_, i) => i).sort((a, b) => sim[b] - sim[a]);
  const rank = new Int32Array(n); order.forEach((i, r) => rank[i] = r);
  const R = { rank, order, sim }; M.ranks.set(mi, R); return R;
}
// Température de 0 à 100
function score(guess, mystery) {
  if (!M) return null;
  const gi = find(guess), mi = M.idx.get(mystery); if (gi == null || mi == null) return null;
  if (gi === mi) return { w: M.words[gi], s: 100 };
  const r = ranks(mi).rank[gi];
  const s = Math.max(0, Math.min(99, Math.round(100 - 27 * Math.log10(r + 1))));
  return { w: M.words[gi], s, rank: r };
}
// Paliers : 🥶 Glacial, ❄ Froid, 🌡 Tiède, 🔥 Chaud, 🎯 Trouvé
const tier = s => s >= 100 ? 4 : s >= 50 ? 3 : s >= 25 ? 2 : s >= 10 ? 1 : 0;
// Indices : des voisins de plus en plus proches du mot mystère (sans donner sa famille directe)
function clues(mystery) {
  if (!M) return [];
  const mi = M.idx.get(mystery), R = ranks(mi), stem = strip(mystery).slice(0, 4);
  const pick = from => { for (let r = from; r < from + 60 && r < R.order.length; r++) { const w = M.words[R.order[r]]; if (!strip(w).startsWith(stem) && w.length > 2) return w; } return M.words[R.order[from]]; };
  return [pick(60), pick(20), pick(6)];
}
window.SoveeHeat = { load, find, score, tier, clues, ready: () => !!M, mystery: () => (M ? M.myst.slice(0, 200) : []), pretty: w => String(w) };
})();
