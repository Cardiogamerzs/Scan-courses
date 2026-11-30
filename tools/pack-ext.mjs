// Base étendue (téléchargée par l'appli après l'installation, hors APK) :
// les produits suivants d'Open Food Facts / Open Beauty Facts, au même format que la base de l'APK,
// répartis en 1000 fichiers selon les 3 derniers chiffres du code-barres, puis réunis dans un zip.
// Usage : node tools/pack-ext.mjs offdata/ext-food.jsonl offdata/ext-beauty.jsonl <dossier de sortie>
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import zlib from "node:zlib";
import readline from "node:readline";

const here = path.dirname(new URL(import.meta.url).pathname);
const assets = path.join(here, "..", "app", "src", "main", "assets");
for (const f of ["cosmetic-db.js", "food-rules.js", "food-data.js"]) vm.runInThisContext(fs.readFileSync(path.join(assets, f), "utf8"), { filename: f });
const { normFood, normBeauty, looksNonFood, looksFood, asBeauty, extShard, packImg } = globalThis.FoodData;

const [foodFile, beautyFile, outDir] = process.argv.slice(2);
if (!outDir) { console.error("usage : pack-ext.mjs ext-food.jsonl ext-beauty.jsonl sortie"); process.exit(1); }
fs.rmSync(outDir, { recursive: true, force: true });
const SHARD_TAGS = ["cats", "add", "all", "tr", "ana", "lab", "ori", "pack", "st"];
const store = { food: {}, beauty: {} }, count = { food: 0, beauty: 0 };

function put(type, p) {
  const q = { ...p }; const code = q.code;
  delete q.code; delete q.type; delete q.imgIng; delete q.ingSrc;
  if (q.img) q.img = packImg(code, q.img, type); else delete q.img;
  if (q.n) for (const k of Object.keys(q.n)) if (q.n[k] == null) delete q.n[k];
  for (const k of Object.keys(q)) if (q[k] == null || q[k] === "" || (Array.isArray(q[k]) && !q[k].length)) delete q[k];
  const s = extShard(code);
  if ((store[type][s] ||= {})[code]) return;
  store[type][s][code] = q; count[type]++;
}
async function read(file, fn) {
  if (!file || !fs.existsSync(file)) { console.log("absent :", file); return; }
  const rl = readline.createInterface({ input: fs.createReadStream(file), crlfDelay: Infinity });
  for await (const line of rl) {
    if (!line.trim()) continue;
    let raw; try { raw = JSON.parse(line); } catch { continue; }
    if (raw.code) fn(raw);
  }
}
await read(foodFile, raw => {
  const p = normFood(raw); if (!p.name) return;
  if (looksNonFood(p)) put("beauty", asBeauty(p)); else put("food", p);
});
await read(beautyFile, raw => {
  const p = normBeauty(raw); if (!p.name) return;
  if (looksFood(p)) return;
  put("beauty", p);
});

let bytes = 0;
for (const type of ["food", "beauty"]) {
  const dir = path.join(outDir, type); fs.mkdirSync(dir, { recursive: true });
  const dict = [], ids = new Map();
  const id = v => { if (!ids.has(v)) { ids.set(v, dict.length); dict.push(v); } return ids.get(v); };
  for (const [s, shard] of Object.entries(store[type])) {
    for (const q of Object.values(shard)) for (const k of SHARD_TAGS) if (Array.isArray(q[k])) q[k] = q[k].map(id);
    const buf = zlib.gzipSync(JSON.stringify(shard), { level: 9 });
    fs.writeFileSync(path.join(dir, s + ".jgz"), buf); bytes += buf.length;
  }
  const t = zlib.gzipSync(JSON.stringify(dict), { level: 9 });
  fs.writeFileSync(path.join(dir, "tags.jgz"), t); bytes += t.length;
}
const info = { v: 1, date: new Date().toISOString().slice(0, 10), food: count.food, beauty: count.beauty, bytes };
fs.writeFileSync(path.join(outDir, "info.json"), JSON.stringify(info));
console.log("base étendue :", count.food, "aliments,", count.beauty, "cosmétiques,", Math.round(bytes / 1e5) / 10, "Mo");
