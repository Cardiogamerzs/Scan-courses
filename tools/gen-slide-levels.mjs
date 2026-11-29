// Pause WC : fabrique les 3 × 100 niveaux des bâtons coulissants (difficulté croissante).
// Chaque niveau est vérifié par un solveur : on connaît son nombre minimal de coups.
// Usage : node tools/gen-slide-levels.mjs > app/src/main/assets/games-slide-levels.js
const N = 6, ROW = 2, GOAL = N - 2;
let seed = 20261129;
const r = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
function occ(bl, pos) { const g = new Int8Array(36).fill(-1); bl.forEach((b, i) => { for (let k = 0; k < b.l; k++) { const x = b.v ? b.x : pos[i] + k, y = b.v ? pos[i] + k : b.y; g[y * N + x] = i; } }); return g; }
function succ(bl, pos) {
  const g = occ(bl, pos), out = [];
  bl.forEach((b, i) => { const p = pos[i]; for (const d of [-1, 1]) for (let s = 1; s < N; s++) { const np = p + d * s; if (np < 0 || np + b.l > N) break; const e = d < 0 ? np : np + b.l - 1; if (g[b.v ? e * N + b.x : b.y * N + e] !== -1) break; const n = pos.slice(); n[i] = np; out.push(n); } });
  return out;
}
function distances(bl, pos, cap) {
  const all = new Map([[pos.join(","), pos]]), q = [pos];
  for (let i = 0; i < q.length; i++) for (const n of succ(bl, q[i])) { const k = n.join(","); if (!all.has(k)) { all.set(k, n); q.push(n); if (all.size > cap) return null; } }
  const dist = new Map(); let fr = [];
  all.forEach((p, k) => { if (p[0] === GOAL) { dist.set(k, 0); fr.push(p); } });
  if (!fr.length) return null;
  let d = 0;
  while (fr.length) { d++; const nf = []; for (const p of fr) for (const n of succ(bl, p)) { const k = n.join(","); if (!dist.has(k)) { dist.set(k, d); nf.push(n); } } fr = nf; }
  return { all, dist, max: d - 1 };
}
function randomSet(nb) {
  const bl = [{ x: 0, y: ROW, l: 2, v: false }], pos = [Math.floor(r() * 3)];
  let tries = 0;
  while (bl.length < nb + 1 && tries++ < 300) {
    const v = r() < 0.55, l = r() < 0.7 ? 2 : 3, fixed = Math.floor(r() * N), p = Math.floor(r() * (N - l + 1));
    if (!v && fixed === ROW) continue;
    const g = occ(bl, pos); let ok = true;
    for (let k = 0; k < l; k++) { const x = v ? fixed : p + k, y = v ? p + k : fixed; if (g[y * N + x] !== -1) { ok = false; break; } }
    if (!ok) continue;
    bl.push(v ? { x: fixed, y: 0, l, v } : { x: 0, y: fixed, l, v }); pos.push(p);
  }
  return { bl, pos };
}
const enc = (bl, pos) => bl.map((b, i) => (b.v ? "v" + b.x : "h" + b.y) + b.l + pos[i]).join("");
// Réserve de puzzles classés par nombre minimal de coups
const pool = new Map(); // d -> [code]
const add = (d, code) => { if (!pool.has(d)) pool.set(d, []); const l = pool.get(d); if (l.length < 40 && !l.includes(code)) l.push(code); };
const t0 = Date.now();
let sets = 0;
while (Date.now() - t0 < 300000) {
  const nb = 6 + Math.floor(r() * 9);
  const { bl, pos } = randomSet(nb); sets++;
  const res = distances(bl, pos, 60000); if (!res) continue;
  // quelques états de chaque distance
  const byD = new Map();
  res.dist.forEach((d, k) => { if (d < 2) return; const p = res.all.get(k); if (!byD.has(d)) byD.set(d, []); if (byD.get(d).length < 3) byD.get(d).push(p); });
  byD.forEach((list, d) => list.forEach(p => add(d, enc(bl, p))));
}
const ds = [...pool.keys()].sort((a, b) => a - b);
console.error(sets + " ensembles, distances : " + ds.map(d => d + ":" + pool.get(d).length).join(" "));
const maxD = ds[ds.length - 1];
// 100 niveaux pris à intervalles réguliers dans les puzzles de la plage, triés du plus court au plus long
const used = new Set();
function series(lo, hi) {
  const cand = [];
  ds.filter(d => d >= lo && d <= hi).forEach(d => pool.get(d).forEach(c => { if (!used.has(c)) cand.push([c, d]); }));
  const out = [];
  for (let i = 0; i < 100; i++) { const [c, d] = cand[Math.round(i * (cand.length - 1) / 99)]; used.add(c); out.push(c + ":" + d); }
  return out;
}
const L = { easy: series(3, 12), medium: series(10, 19), hard: series(18, maxD) };
process.stdout.write("// Pause WC : 3 × 100 niveaux des bâtons coulissants, du plus simple au plus dur (fabriqués par tools/gen-slide-levels.mjs).\n// Bloc = h|v, ligne|colonne fixe, longueur, position ; le 1er bloc est Sovée. Après « : », le nombre minimal de coups.\nwindow.SoveeSlideLevels = " + JSON.stringify(L) + ";\n");
