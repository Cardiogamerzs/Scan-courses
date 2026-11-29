// Module « Personnalise Sovée » : Sovée à gauche, la garde-robe à droite.
// Chaque objet (chapeau, lunettes, moustache, haut, pantalon, chaussures, badge, couleur) se gagne avec une récompense :
// jours d'utilisation, séries de jours d'affilée, journées équilibrées (Manger équilibré), scans, recettes, défis, badges, succès.
// Clés : sc-days (jours où l'appli a été ouverte), sc-eq-hist (points de chaque journée Manger équilibré),
// sc-dress-seen (objets déjà débloqués), sc-dress-new (objets pas encore vus), settings.sovee (la tenue).
(window.SC_EXT = window.SC_EXT || []).push(function (ctx) {
"use strict";
const D = window.SoveeDress;
if (!D) return;
const { h, t, settings, saveSettings, go, header, VIEWS, lsGet, lsSet, toast } = ctx;
const DAY = 86400e3;
const isoDay = (d = new Date()) => { const x = new Date(d); x.setMinutes(x.getMinutes() - x.getTimezoneOffset()); return x.toISOString().slice(0, 10); };
const en = () => settings.lang === "en";
const nameOf = it => en() ? it.en : it.fr;

// Tenue de base : la tenue de sport du dessin d'origine (bandeau, lunettes de soleil, gourde, baskets blanches)
settings.sovee = Object.assign({}, D.BASE, settings.sovee || {});
const O = settings.sovee;
if (!O.v2) { // passage à la tenue de sport de base pour ceux qui avaient déjà ouvert le module
  if (!O.glasses) O.glasses = "gl_sun";
  if (!O.hand) O.hand = "ha_bottle";
  O.v2 = 1; saveSettings();
}
if (!O.v3) { // Sovée redessiné comme le dessin d'origine : lunettes relevées sur le bandeau, nouvelles poses
  if (O.glasses === "gl_sun") O.glasses = "gl_sunup";
  if (!D.byId[O.pose]) O.pose = "po_thumb";
  O.v3 = 1; saveSettings();
}
window.__soveeOutfit = O;

/* ================= Jours d'utilisation ================= */
const DAYS_KEY = "sc-days", EQ_KEY = "sc-eq-hist";
function markToday() {
  const d = lsGet(DAYS_KEY, []), k = isoDay();
  if (!d.includes(k)) { d.push(k); d.sort(); while (d.length > 1200) d.shift(); lsSet(DAYS_KEY, d); return true; }
  return false;
}
function streaks() {
  const d = lsGet(DAYS_KEY, []);
  const set = new Set(d), today = isoDay();
  let best = 0, run = 0, prev = null;
  d.forEach(k => { const t0 = new Date(k + "T12:00:00").getTime(); run = prev != null && Math.round((t0 - prev) / DAY) === 1 ? run + 1 : 1; prev = t0; best = Math.max(best, run); });
  let cur = 0, x = new Date(today + "T12:00:00");
  if (!set.has(today)) x = new Date(x.getTime() - DAY);
  while (set.has(isoDay(x))) { cur++; x = new Date(x.getTime() - DAY); }
  return { cur, best: Math.max(best, cur), total: d.length, xmas: d.some(k => { const m = +k.slice(5, 7), dd = +k.slice(8, 10); return m === 12 || (m === 1 && dd <= 6); }) };
}

/* ================= Journées Manger équilibré ================= */
// Le suivi du jour (sc-balance-day) ne garde que 60 jours : on recopie les points de chaque journée ici, pour toujours.
const GOALS = [["fl", 5], ["water", 8], ["dairy", 2], ["whole", 1], ["move", 1]];
function syncEq() {
  const src = lsGet("sc-balance-day", {}), hist = lsGet(EQ_KEY, {});
  let changed = false;
  Object.keys(src).forEach(k => {
    const day = src[k] || {}, pts = GOALS.reduce((a, [g, n]) => a + Math.min(n, +day[g] || 0), 0);
    const v = { p: pts, w: +day.water || 0, f: +day.fl || 0, m: day.move ? 1 : 0 };
    const old = hist[k];
    if (!old || old.p !== v.p || old.w !== v.w || old.f !== v.f || old.m !== v.m) { hist[k] = v; changed = true; }
  });
  if (changed) lsSet(EQ_KEY, hist);
  return hist;
}

/* ================= Récompenses ================= */
function stats() {
  const log = ctx.extrasApi ? ctx.extrasApi.log() : [];
  const eq = Object.values(syncEq()), st = streaks();
  const inci = lsGet("sc-inci", {});
  return {
    st, log,
    eq: eq.filter(x => x.p >= 17).length, eqhalf: eq.filter(x => x.p >= 9).length,
    water: eq.filter(x => x.w >= 8).length, fl: eq.filter(x => x.f >= 5).length, move: eq.filter(x => x.m).length,
    scan: log.filter(x => x.e === "scan").length, recipe: log.filter(x => x.e === "recipe").length,
    veg: log.filter(x => x.e === "recipe" && x.veg).length, shop: log.filter(x => x.e === "shopcheck").length,
    contrib: log.filter(x => x.e === "addFood").length + (inci && typeof inci === "object" ? Object.keys(inci).length : 0),
    wins: (lsGet("sc-wins", []) || []).length,
    level: ctx.plusApi ? ctx.plusApi.xpInfo().lv : 0,
    badges: ctx.extrasApi ? ctx.extrasApi.earned() : [],
    ach: ctx.plusApi ? ctx.plusApi.achState().filter(a => a.done).map(a => a.k) : []
  };
}
// [valeur actuelle, objectif] pour une condition
function prog(need, S) {
  const [k, n] = need;
  switch (k) {
    case "free": return [1, 1];
    case "days": return [S.st.total, n];
    case "streak": return [S.st.best, n];
    case "xmas": return [S.st.xmas ? 1 : 0, 1];
    case "level": return [S.level, n];
    case "badge": return [S.badges.includes(n) ? 1 : 0, 1];
    case "ach": return [S.ach.includes(n) ? 1 : 0, 1];
    default: return [S[k] || 0, n];
  }
}
const unlocked = (it, S) => { const [a, b] = prog(it.need, S); return a >= b; };
function needText(need) {
  const [k, n] = need;
  if (k === "badge") return t("dr_nd_badge", t("bd_" + n));
  if (k === "ach") { const a = (window.SoveePlus && SoveePlus.ACHIEVEMENTS || []).find(x => x[0] === n); return t("dr_nd_ach", a ? a[1] + " " + a[2] : n); }
  if (k === "level") { const L = window.SoveePlus && SoveePlus.LEVELS; return t("dr_nd_level", n + 1, L ? L[n] : ""); }
  return t("dr_nd_" + k, n);
}

/* ================= Nouveaux objets ================= */
const SEEN_KEY = "sc-dress-seen", NEW_KEY = "sc-dress-new";
function check(silent) {
  markToday();
  const S = stats(), have = D.ITEMS.filter(it => unlocked(it, S)).map(it => it.id);
  let seen = lsGet(SEEN_KEY, null);
  if (seen == null) { lsSet(SEEN_KEY, have); return; } // premier lancement : pas de pluie de notifications
  const fresh = have.filter(id => !seen.includes(id));
  if (!fresh.length) return;
  lsSet(SEEN_KEY, seen.concat(fresh));
  lsSet(NEW_KEY, Array.from(new Set((lsGet(NEW_KEY, []) || []).concat(fresh))));
  if (!silent) setTimeout(() => toast("🎁 " + t("dr_won") + " " + nameOf(D.byId[fresh[0]]) + (fresh.length > 1 ? " (+" + (fresh.length - 1) + ")" : "")), 2600);
}
check(true);
// Un nouveau jour d'utilisation ou une journée bien remplie peut débloquer un objet à tout moment
const orig = ctx.track;
if (orig) ctx.track = (e, d) => { orig(e, d); check(); };
document.addEventListener("visibilitychange", () => { if (!document.hidden) check(); });
setInterval(() => { if (!document.hidden) check(); }, 6000);

/* ================= Écran ================= */
let cat = "top";
function stageEl() {
  const el = h("div", { className: "drstage" });
  const pic = h("div", { className: "drpic" });
  const name = h("b", { className: "drname" });
  const upd = () => { pic.innerHTML = D.draw(O, 220, { mood: "happy" }); name.textContent = O.sex === "f" ? "Sovée ♀" : "Sovée ♂"; };
  const rnd = h("button", { type: "button", className: "btn small", textContent: "🎲 " + t("dr_random") });
  const clr = h("button", { type: "button", className: "btn small", textContent: "🏃 " + t("dr_reset") });
  el.append(pic, name, h("div", { className: "drbtns" }, rnd, clr));
  return { el, upd, rnd, clr };
}
function tile(it, S, onPick) {
  const own = unlocked(it, S), on = O[it.cat] === it.id, isNew = (lsGet(NEW_KEY, []) || []).includes(it.id);
  const b = h("button", { type: "button", className: "drtile" + (own ? "" : " locked") + (on ? " on" : "") });
  const pv = { sex: O.sex, color: it.cat === "color" ? it.id : O.color };
  pv[it.cat] = it.id;
  if (it.cat === "badge") pv.top = O.top || "top_tee_white";
  const th = h("span", { className: "drthumb" });
  th.innerHTML = D.draw(pv, 74, { vb: D.THUMB[it.cat] });
  b.append(th, h("b", { textContent: nameOf(it) }));
  if (!own) {
    const [a, n] = prog(it.need, S);
    const bar = h("i", { className: "drbar" }, h("i")); bar.firstChild.style.width = Math.min(100, Math.round(a / n * 100)) + "%";
    b.append(h("small", { textContent: "🔒 " + needText(it.need) }));
    if (n > 1) b.append(h("small", { className: "drn", textContent: Math.min(a, n) + " / " + n }), bar);
  } else if (isNew) b.append(h("span", { className: "drnew", textContent: t("dr_new") }));
  b.onclick = () => {
    if (!own) { toast("🔒 " + needText(it.need)); return; }
    onPick(it);
  };
  return b;
}
VIEWS.dress = root => {
  const wrap = h("div", { className: "wrap" }); root.append(wrap);
  wrap.append(h("header", {}, header(t("dr_title"), { back: true })));
  const S = stats();
  const total = D.ITEMS.length, have = D.ITEMS.filter(it => unlocked(it, S)).length;
  const pill = (ic, v, l) => h("div", { className: "drstat" }, h("span", { textContent: ic }), h("b", { textContent: v }), h("small", { textContent: l }));
  wrap.append(h("div", { className: "drstats" },
    pill("🔥", S.st.cur, t("dr_st_streak")), pill("📅", S.st.total, t("dr_st_days")), pill("💚", S.eq, t("dr_st_eq")), pill("🎁", have + "/" + total, t("dr_st_items"))));

  const grid = h("div", { className: "drgrid" });
  const stage = stageEl();
  const right = h("div", { className: "drright" });
  grid.append(stage.el, right); wrap.append(grid);

  const save = () => { saveSettings(); stage.upd(); syncTint(); };
  const drawRight = () => {
    right.textContent = "";
    const tabs = h("div", { className: "drtabs" });
    D.CATS.forEach(([k, ic]) => {
      const n = (lsGet(NEW_KEY, []) || []).filter(id => D.byId[id] && D.byId[id].cat === k).length;
      const b = h("button", { type: "button", className: "drtab", title: t("dr_cat_" + k) }, h("span", { textContent: ic }), h("small", { textContent: t("dr_cat_" + k) }), n ? h("i", { className: "drdot", textContent: n }) : null);
      b.setAttribute("aria-pressed", String(cat === k));
      b.onclick = () => { cat = k; drawRight(); };
      tabs.append(b);
    });
    right.append(tabs);
    const list = h("div", { className: "drtiles" });
    if (cat === "sex") {
      [["m", "dr_male"], ["f", "dr_female"]].forEach(([k, l]) => {
        const b = h("button", { type: "button", className: "drtile" + (O.sex === k ? " on" : "") });
        const th = h("span", { className: "drthumb" }); th.innerHTML = D.draw({ sex: k, color: O.color }, 74, { vb: "0 20 200 200" });
        b.append(th, h("b", { textContent: t(l) }));
        b.onclick = () => { O.sex = k; save(); drawRight(); };
        list.append(b);
      });
      right.append(list, h("p", { className: "sub drhelp", textContent: t("dr_sexHelp") }));
    } else {
      const items = D.ITEMS.filter(it => it.cat === cat);
      const own = items.filter(it => unlocked(it, S));
      right.append(h("p", { className: "sub drhelp", textContent: t("dr_catCount", own.length, items.length) }));
      // Objets gagnés d'abord, puis les verrouillés du plus proche au plus lointain
      const score = it => { const [a, n] = prog(it.need, S); return a / n; };
      items.slice().sort((a, b) => (unlocked(b, S) - unlocked(a, S)) || (score(b) - score(a))).forEach(it => list.append(tile(it, S, x => {
        if (x.cat === "color" || x.cat === "pose") O[x.cat] = x.id; else O[x.cat] = O[x.cat] === x.id ? null : x.id;
        lsSet(NEW_KEY, (lsGet(NEW_KEY, []) || []).filter(id => id !== x.id));
        save(); drawRight();
      })));
      right.append(list);
    }
  };
  stage.rnd.onclick = () => {
    const own = D.ITEMS.filter(it => unlocked(it, S));
    ["pose", "hat", "glasses", "mous", "top", "pants", "shoes", "hand", "badge", "color"].forEach(k => {
      const pool = own.filter(it => it.cat === k);
      O[k] = pool.length && (k === "color" || k === "pose" || Math.random() < 0.75) ? pool[Math.floor(Math.random() * pool.length)].id : (k === "color" ? "co_red" : null);
    });
    save(); drawRight();
  };
  stage.clr.onclick = () => { Object.keys(D.BASE).forEach(k => { if (k !== "sex" && k !== "color") O[k] = D.BASE[k]; }); save(); drawRight(); };
  stage.upd(); drawRight();

  // Prochaines récompenses : les objets verrouillés les plus proches
  const next = D.ITEMS.filter(it => !unlocked(it, S) && it.need[0] !== "xmas").map(it => { const [a, n] = prog(it.need, S); return { it, a, n, r: a / n }; })
    .sort((x, y) => y.r - x.r || x.n - y.n).slice(0, 5);
  if (next.length) {
    wrap.append(h("h3", { className: "sect", textContent: "🎯 " + t("dr_next") }));
    const l = h("div", { className: "nlist" });
    next.forEach(({ it, a, n }) => {
      const th = h("span", { className: "drmini" }); th.innerHTML = D.draw(Object.assign({ sex: O.sex }, { [it.cat]: it.id }, it.cat === "badge" ? { top: "top_tee_white" } : {}), 40, { vb: D.THUMB[it.cat] || "0 20 200 200" });
      const bar = h("div", { className: "kbar" }), f = h("div"); f.style.width = Math.min(100, Math.round(a / n * 100)) + "%"; bar.append(f);
      l.append(h("div", { className: "nrow drnext" }, th, h("div", { className: "nmeta" }, h("b", { textContent: nameOf(it) }), h("small", { textContent: needText(it.need) + (n > 1 ? " · " + Math.min(a, n) + "/" + n : "") }), bar)));
    });
    wrap.append(l);
  }
  wrap.append(h("p", { className: "notice", textContent: "💡 " + t("dr_how") }));
};
// La couleur choisie s'applique aussi à la mascotte dessinée du reste de l'appli
function syncTint() {
  const map = { co_red: "none", co_pink: "pink", co_violet: "violet", co_blue: "blue", co_green: "green", co_gold: "gold" };
  settings.mascot = settings.mascot || {};
  settings.mascot.tint = map[O.color] || "none";
  saveSettings();
}
const DRESS_MOD = { key: "dress", color: "linear-gradient(135deg,#ff6b6b,#cc5de8)", title: () => t("dr_title"), sub: () => t("dr_sub"),
  badge: () => { const n = (lsGet(NEW_KEY, []) || []).length; if (n) return "🎁 " + n; const S = stats(); return D.ITEMS.filter(it => unlocked(it, S)).length + "/" + D.ITEMS.length; },
  icon: '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6a2 2 0 1 1 2 2c-1 0-2 .6-2 1.6V10"/><path d="M12 10l-9 6.5c-.8.6-.4 1.5.5 1.5h17c.9 0 1.3-.9.5-1.5z"/></svg>' };
// Rangé juste après « Défis & bilan » sur l'accueil
const pi = ctx.modules.findIndex(m => m.key === "progress");
ctx.modules.splice(pi >= 0 ? pi + 1 : ctx.modules.length, 0, DRESS_MOD);
ctx.dressApi = { stats, unlocked, outfit: () => O, check };
});
