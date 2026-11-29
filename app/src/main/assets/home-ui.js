// Accueil personnalisable, comme l'écran d'un téléphone Android :
// - appui long sur une case (ou « Modifier ») → mode édition : on glisse les cases pour les déplacer,
//   on les rend plus petites ou plus grandes, on ajoute ou retire des widgets ;
// - widgets : un aperçu vivant d'un module (Sovée habillée, Manger équilibré, défis, courses, frigo…).
// Disposition dans settings.home = { items: [{ id: "m:cards" | "w:balance", s: "s" | "m" | "l" }] }.
(window.SC_EXT = window.SC_EXT || []).push(function (ctx) {
"use strict";
const { h, t, settings, saveSettings, go, lsGet, lsSet, toast, openSheet, closeSheet } = ctx;
const DAY = 86400e3;
const todayKey = (d = new Date()) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
let editing = false;

/* ================= Widgets ================= */
// Chaque widget : clé, emoji, titre, module ouvert au toucher, tailles possibles, dessin
const W = [];
const wHead = (ic, title) => h("div", { className: "wgh" }, h("span", { textContent: ic }), h("b", { textContent: title }));
const bar = (pct, cls) => { const b = h("div", { className: "wgbar" + (cls ? " " + cls : "") }), f = h("i"); f.style.width = Math.max(0, Math.min(100, pct)) + "%"; b.append(f); return b; };
const small = txt => h("small", { textContent: txt });

W.push({ key: "sovee", ic: "👕", title: () => t("dr_title"), go: "dress", sizes: ["m", "l"], render(el, s) {
  const D = window.SoveeDress, api = ctx.dressApi; if (!D || !api) return;
  const st = api.stats(), have = D.ITEMS.filter(it => api.unlocked(it, st)).length;
  const pic = h("div", { className: "wgpet" }); pic.innerHTML = D.current(s === "l" ? 96 : 66);
  const meta = h("div", { className: "wgmeta" }, h("b", { className: "wgbig", textContent: "🔥 " + st.st.cur }), small(t("dr_st_streak")), small("🎁 " + have + "/" + D.ITEMS.length + " " + t("dr_st_items")));
  if (s === "l") meta.append(small("💚 " + st.eq + " " + t("dr_st_eq")));
  el.append(h("div", { className: "wgrow" }, pic, meta));
} });

W.push({ key: "balance", ic: "🥗", title: () => t("modBalance"), go: "balance", sizes: ["m", "l"], render(el, s) {
  const day = (lsGet("sc-balance-day", {}) || {})[todayKey()] || {};
  const G = [["fl", 5, "🥕"], ["water", 8, "💧"], ["dairy", 2, "🥛"], ["whole", 1, "🌾"], ["move", 1, "🏃"]];
  const pts = G.reduce((a, [k, n]) => a + Math.min(n, +day[k] || 0), 0);
  const pic = h("div", { className: "wgpet" }); pic.innerHTML = window.SoveeMascot && SoveeMascot.energy ? SoveeMascot.energy(pts / 17, s === "l" ? 84 : 62) : "";
  const meta = h("div", { className: "wgmeta" }, h("b", { className: "wgbig", textContent: pts + "/17" }), small(t("hw_points")), bar(pts / 17 * 100));
  if (s === "l") meta.append(h("div", { className: "wgchips" }, ...G.map(([k, n, ic]) => h("span", { className: (+day[k] || 0) >= n ? "on" : "", textContent: ic + " " + Math.min(n, +day[k] || 0) + "/" + n }))));
  el.append(h("div", { className: "wgrow" }, pic, meta));
} });

W.push({ key: "progress", ic: "🏆", title: () => t("modProgress"), go: "progress", sizes: ["m", "l"], render(el, s) {
  const api = ctx.extrasApi; if (!api) return;
  const pr = api.progress();
  const l = h("div", { className: "wglist" });
  pr.forEach(x => l.append(h("div", { className: "wgli" + (x.done ? " done" : "") }, h("span", { textContent: x.done ? "✅" : x.ic }), h("div", {}, s === "l" ? h("b", { textContent: t("ch_" + x.k) }) : null, bar(x.n / x.goal * 100)), h("small", { textContent: x.n + "/" + x.goal }))));
  el.append(l);
} });

W.push({ key: "shop", ic: "🛒", title: () => t("hw_shop"), go: "recipes", tab: () => ctx.setRecipeTab && ctx.setRecipeTab("shop"), sizes: ["m", "l"], render(el, s) {
  const list = (ctx.shopApi ? ctx.shopApi.get() : lsGet("sc-shop", [])).filter(x => !x.done);
  if (!list.length) { el.append(h("p", { className: "wgempty", textContent: t("hw_shopEmpty") })); return; }
  el.append(h("b", { className: "wgbig", textContent: t("nItems", list.length) }));
  const ul = h("ul", { className: "wgul" });
  list.slice(0, s === "l" ? 6 : 3).forEach(x => ul.append(h("li", { textContent: x.name })));
  el.append(ul);
} });

W.push({ key: "fridge", ic: "🧊", title: () => t("modFridge"), go: "fridge", sizes: ["m", "l"], render(el, s) {
  const list = (lsGet("sc-expiry", []) || []).slice().sort((a, b) => a.date < b.date ? -1 : 1);
  if (!list.length) { el.append(h("p", { className: "wgempty", textContent: t("hw_fridgeEmpty") })); return; }
  const today = new Date(todayKey() + "T12:00").getTime();
  const ul = h("div", { className: "wglist" });
  list.slice(0, s === "l" ? 4 : 3).forEach(x => {
    const d = Math.round((new Date(x.date + "T12:00").getTime() - today) / DAY);
    ul.append(h("div", { className: "wgli" + (d <= 1 ? " warn" : "") }, h("span", { textContent: d < 0 ? "⚠️" : d <= 1 ? "⏰" : "📅" }), h("div", {}, h("b", { textContent: x.name })), h("small", { textContent: d < 0 ? t("hw_late") : d === 0 ? t("hw_today") : d === 1 ? t("hw_tomorrow") : t("hw_inDays", d) })));
  });
  el.append(ul);
} });

W.push({ key: "cards", ic: "💳", title: () => t("modCards"), go: "cards", sizes: ["m", "l"], render(el, s) {
  const list = ctx.cardsAll ? ctx.cardsAll() : [];
  if (!list.length) { el.append(h("p", { className: "wgempty", textContent: t("hw_cardsEmpty") })); return; }
  const row = h("div", { className: "wgcards" });
  list.slice(0, s === "l" ? 4 : 2).forEach(c => {
    const l = ctx.cardLook ? ctx.cardLook(c) : { c1: "#ff5a36", c2: "#e8336b", ink: "#fff" };
    const b = h("button", { type: "button", className: "wgcard", textContent: c.name || c.brand || "?" });
    b.style.background = "linear-gradient(135deg," + l.c1 + "," + l.c2 + ")"; b.style.color = l.ink;
    b.onclick = e => { if (editing) return; e.stopPropagation(); ctx.showCard(c.id); };
    row.append(b);
  });
  el.append(row);
} });

W.push({ key: "scan", ic: "📷", title: () => t("modFood"), go: "food", sizes: ["m", "l"], render(el) {
  const b = h("button", { type: "button", className: "wgscan", textContent: "📷 " + t("hw_scan") });
  b.onclick = e => { if (editing) return; e.stopPropagation(); if (ctx.scanBarcode) ctx.scanBarcode(c => ctx.openProduct(c), m => toast(m)); else go("food"); };
  el.append(b);
} });

W.push({ key: "recipe", ic: "✨", title: () => t("k_ofDay"), go: "recipes", sizes: ["m", "l"], render(el, s) {
  const K = window.KitchenData; if (!K) return;
  const pool = K.RECIPES.filter(r => r.c === "plat" && r.tg.includes("eq")); if (!pool.length) return;
  const r = pool[(Math.floor(Date.now() / DAY) * 7) % pool.length];
  el.append(h("b", { className: "wgtitle", textContent: r.n }));
  if (s === "l" && r.i) el.append(small(r.i.length + " " + t("hw_ingredients")));
  el.onclick = e => { if (editing) return; e.stopPropagation(); ctx.openRecipe ? ctx.openRecipe(r.id, "recipes") : go("recipes"); };
} });

W.push({ key: "health", ic: "❤️", title: () => t("modMeds"), go: "meds", sizes: ["m", "l"], render(el) {
  const all = lsGet("sc-health", []) || [];
  const last = k => all.filter(x => x.k === k).sort((a, b) => b.t - a.t)[0];
  const w = last("w"), bp = last("bp");
  if (!w && !bp) { el.append(h("p", { className: "wgempty", textContent: t("hw_healthEmpty") })); return; }
  const l = h("div", { className: "wglist" });
  if (w) l.append(h("div", { className: "wgli" }, h("span", { textContent: "⚖️" }), h("div", {}, h("b", { textContent: String(w.v).replace(".", ",") + " kg" }))));
  if (bp) l.append(h("div", { className: "wgli" }, h("span", { textContent: "🩺" }), h("div", {}, h("b", { textContent: bp.v + "/" + bp.v2 }))));
  el.append(l);
} });

W.push({ key: "family", ic: "🤰", title: () => t("modFamily"), go: "family", sizes: ["m", "l"], render(el, s) {
  const p = ctx.extrasApi && ctx.extrasApi.pregInfo();
  if (!p) { el.append(h("p", { className: "wgempty", textContent: t("hw_pregEmpty") })); return; }
  if (p.days <= 0) { el.append(h("b", { className: "wgbig", textContent: "👶 " + t("hw_born") })); return; }
  el.append(h("b", { className: "wgbig", textContent: p.sa + " " + t("hw_sa") }), small(t("hw_daysLeft", p.days)), bar(p.sa / 41 * 100, "pink"));
  if (s === "l") el.append(small(t("hw_tri", p.tri)));
} });

W.push({ key: "games", ic: "🎮", title: () => t("modGames") || "Pause WC", go: "games", sizes: ["m", "l"], render(el, s) {
  const D = window.SoveeDress;
  const pic = h("div", { className: "wgpet duo" }); if (D) pic.innerHTML = D.king(s === "l" ? 60 : 44) + D.queen(s === "l" ? 60 : 44);
  el.append(h("div", { className: "wgrow" }, pic, h("div", { className: "wgmeta" }, h("b", { textContent: t("hw_play") }))));
} });

const WBY = {}; W.forEach(w => { WBY[w.key] = w; });
ctx.widgets = W;

/* ================= Disposition ================= */
function defaults(tiles) { const m = tiles.map((x, i) => ({ id: "m:" + x.key, s: i === 0 ? "l" : "m" })); return m.slice(0, 1).concat([{ id: "w:sovee", s: "m" }, { id: "w:balance", s: "m" }], m.slice(1)); }
function layout(tiles) {
  const H = settings.home = settings.home || {};
  if (!Array.isArray(H.items)) { H.items = defaults(tiles); saveSettings(); }
  const keys = new Set(tiles.map(x => "m:" + x.key));
  let items = H.items.filter(x => x.id.startsWith("w:") ? WBY[x.id.slice(2)] : keys.has(x.id));
  tiles.forEach(x => { if (!items.some(y => y.id === "m:" + x.key)) items.push({ id: "m:" + x.key, s: "m" }); });
  if (items.length !== H.items.length) { H.items = items; saveSettings(); }
  return items;
}
const save = items => { settings.home.items = items.map(x => ({ id: x.id, s: x.s })); saveSettings(); };
const SIZES = { m: ["s", "m", "l"], w: ["m", "l"] };

function widgetEl(w, size) {
  const el = h("div", { className: "widget wg-" + w.key });
  el.append(wHead(w.ic, w.title()));
  const body = h("div", { className: "wgbody" }); el.append(body);
  try { w.render(body, size); } catch (e) { console.error(e); }
  el.addEventListener("click", () => { if (editing) return; if (w.tab) w.tab(); go(w.go); });
  return el;
}

ctx.layoutHome = tiles => {
  const byKey = {}; tiles.forEach(x => { byKey[x.key] = x; });
  const items = layout(tiles);
  const block = h("section", { className: "homeblock" + (editing ? " editing" : "") });
  const editBtn = h("button", { type: "button", className: "hedit", textContent: editing ? "✓ " + t("hw_done") : "✏️ " + t("hw_edit") });
  editBtn.onclick = () => { editing = !editing; ctx.render(); };
  block.append(h("div", { className: "homehead" }, h("h2", { className: "homeh", textContent: t("hello") }), editBtn));
  if (editing) block.append(h("p", { className: "hhelp", textContent: "👆 " + t("hw_help") }));
  const grid = h("div", { className: "hgrid" });
  items.forEach((it, idx) => {
    const isW = it.id.startsWith("w:"), key = it.id.slice(2);
    const cell = h("div", { className: "hcell sz-" + it.s + (isW ? " wcell" : "") });
    cell.dataset.id = it.id;
    cell.append(isW ? widgetEl(WBY[key], it.s) : byKey[key].el);
    if (editing) {
      const sizes = SIZES[isW ? "w" : "m"];
      const rs = h("button", { type: "button", className: "hctl hsize", ariaLabel: t("hw_size"), textContent: { s: "▫", m: "◻", l: "⬜" }[it.s] + " " + t("hw_sz_" + it.s) });
      rs.onclick = e => { e.stopPropagation(); it.s = sizes[(sizes.indexOf(it.s) + 1) % sizes.length]; save(items); ctx.render(); };
      cell.append(rs);
      if (isW) {
        const del = h("button", { type: "button", className: "hctl hdel", ariaLabel: t("hw_remove"), textContent: "✕" });
        del.onclick = e => { e.stopPropagation(); items.splice(items.indexOf(it), 1); save(items); ctx.render(); };
        cell.append(del);
      }
    }
    grid.append(cell);
  });
  block.append(grid);
  if (editing) {
    const add = h("button", { type: "button", className: "btn primary", textContent: "➕ " + t("hw_addWidget") });
    add.onclick = () => pickWidget(items);
    const reset = h("button", { type: "button", className: "btn", textContent: "↺ " + t("hw_reset") });
    reset.onclick = () => { settings.home.items = defaults(tiles); saveSettings(); ctx.render(); toast("↺ " + t("hw_resetDone")); };
    block.append(h("div", { className: "heditbar" }, add, reset));
  }
  wire(grid, items);
  return block;
};

function pickWidget(items) {
  openSheet(sh => {
    sh.append(h("h2", { textContent: "➕ " + t("hw_addWidget") }), h("p", { className: "sub", textContent: t("hw_addHelp") }));
    const g = h("div", { className: "wgpick" });
    W.forEach(w => {
      const prev = h("div", { className: "wgprev" }, widgetEl(w, "m"));
      const b = h("button", { type: "button", className: "wgpickbtn" }, prev);
      b.onclick = () => { items.unshift({ id: "w:" + w.key, s: "m" }); save(items); closeSheet(); ctx.render(); toast("✓ " + w.title()); };
      g.append(b);
    });
    sh.append(g);
  });
}

/* ================= Appui long et glisser-déposer ================= */
function wire(grid, items) {
  let timer = null, start = null, drag = null, suppress = false;
  const cellOf = el => el && el.closest ? el.closest(".hcell") : null;
  grid.addEventListener("click", e => {
    if (suppress) { e.preventDefault(); e.stopPropagation(); suppress = false; return; }
    if (editing && !e.target.closest(".hctl")) { e.preventDefault(); e.stopPropagation(); }
  }, true);
  grid.addEventListener("contextmenu", e => e.preventDefault());
  grid.addEventListener("pointerdown", e => {
    const cell = cellOf(e.target); if (!cell || e.target.closest(".hctl")) return;
    start = { x: e.clientX, y: e.clientY, cell, id: e.pointerId };
    if (!editing) {
      timer = setTimeout(() => { timer = null; suppress = true; if (navigator.vibrate) try { navigator.vibrate(30); } catch (er) {} editing = true; ctx.render(); }, 480);
    }
  });
  const cancel = () => { if (timer) { clearTimeout(timer); timer = null; } };
  const onMove = e => {
    if (!start || e.pointerId !== start.id) return;
    const dx = e.clientX - start.x, dy = e.clientY - start.y;
    if (!editing) { if (Math.abs(dx) + Math.abs(dy) > 10) { cancel(); start = null; } return; }
    if (!drag && Math.abs(dx) + Math.abs(dy) > 6) {
      const r = start.cell.getBoundingClientRect();
      const ghost = start.cell.cloneNode(true);
      ghost.classList.add("hghost");
      Object.assign(ghost.style, { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px" });
      document.body.append(ghost);
      start.cell.classList.add("hph");
      drag = { ghost, r, scroll: 0 };
      drag.loop = setInterval(() => { if (drag && drag.scroll) window.scrollBy(0, drag.scroll); }, 16);
    }
    if (!drag) return;
    e.preventDefault();
    drag.ghost.style.transform = "translate(" + dx + "px," + dy + "px) scale(1.04)";
    drag.scroll = e.clientY < 80 ? -10 : e.clientY > window.innerHeight - 80 ? 10 : 0;
    drag.ghost.style.pointerEvents = "none";
    const under = document.elementsFromPoint(e.clientX, e.clientY).map(cellOf).find(c => c && c !== start.cell && c.parentNode === grid);
    if (under) {
      const cells = [...grid.children], from = cells.indexOf(start.cell), to = cells.indexOf(under);
      const rr = under.getBoundingClientRect();
      // On ne bouge que quand le doigt a franchi le milieu de la case visée (évite les allers-retours)
      const past = from < to ? (e.clientY > rr.top + rr.height / 2 || e.clientX > rr.left + rr.width / 2) : (e.clientY < rr.top + rr.height / 2 || e.clientX < rr.left + rr.width / 2);
      if (past) { if (from < to) under.after(start.cell); else under.before(start.cell); }
    }
  };
  const onUp = e => {
    cancel();
    if (drag) {
      clearInterval(drag.loop); drag.ghost.remove(); start.cell.classList.remove("hph");
      const order = [...grid.children].map(c => c.dataset.id);
      items.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id)); save(items);
      drag = null; suppress = true; setTimeout(() => { suppress = false; }, 50);
    }
    start = null;
  };
  // Écouteurs posés une seule fois sur la fenêtre (le pointeur peut sortir de la grille)
  window.__homeDrag = { onMove, onUp };
}
window.addEventListener("pointermove", e => { if (window.__homeDrag) window.__homeDrag.onMove(e); }, { passive: false });
window.addEventListener("pointerup", e => { if (window.__homeDrag) window.__homeDrag.onUp(e); });
window.addEventListener("pointercancel", e => { if (window.__homeDrag) window.__homeDrag.onUp(e); });
// Retour : quitte d'abord le mode édition
ctx.backHooks.push(() => { if (editing && ctx.view() === "home") { editing = false; ctx.render(); return true; } return false; });
});
