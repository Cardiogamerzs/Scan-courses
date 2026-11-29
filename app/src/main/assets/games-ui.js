// Module « Pause WC » : petits jeux avec Sovée (échecs, dames, sudoku, mots croisés, bâtons coulissants,
// démineur avec Black le pirate, tir de bulles à l'élastique).
// Chaque jeu est dans son fichier (games-*.js) et s'inscrit avec SoveeGames.add({ key, ... }).
(function () {
"use strict";
const GKEY = "sc-games";
const SG = window.SoveeGames = window.SoveeGames || { list: [] };
SG.add = g => { SG.list.push(g); };
SG.t = (k, ...a) => { const I = window.I18N, v = (I[SG.lang] || I.fr)[k] ?? I.fr[k]; return typeof v === "function" ? v(...a) : v; };
SG.text = (fr, en) => { Object.assign(window.I18N.fr, fr); if (en) Object.assign(window.I18N.en, en); };
// Générateur pseudo-aléatoire reproductible (même graine = même partie)
SG.rng = seed => { let a = (seed >>> 0) || 1; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
SG.shuffle = (arr, r = Math.random) => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
SG.pick = (arr, r = Math.random) => arr[Math.floor(r() * arr.length)];
SG.time = s => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
// Statistiques et parties en cours, gardées sur le téléphone
SG.load = () => { try { return JSON.parse(localStorage.getItem(GKEY)) || {}; } catch (e) { return {}; } };
SG.get = (game, def) => { const all = SG.load(); return all[game] != null ? all[game] : def; };
SG.set = (game, val) => { const all = SG.load(); all[game] = val; try { localStorage.setItem(GKEY, JSON.stringify(all)); } catch (e) {} };
// Victoires par jeu (utilisable pour les récompenses de la mascotte)
SG.win = (game, extra) => { const s = SG.get(game + ":st", { w: 0, l: 0, d: 0 }); s.w++; Object.assign(s, extra || {}); SG.set(game + ":st", s); SG.set("total", (SG.get("total", 0) || 0) + 1); };
SG.lose = game => { const s = SG.get(game + ":st", { w: 0, l: 0, d: 0 }); s.l++; SG.set(game + ":st", s); };
SG.draw = game => { const s = SG.get(game + ":st", { w: 0, l: 0, d: 0 }); s.d++; SG.set(game + ":st", s); };
SG.stats = game => SG.get(game + ":st", { w: 0, l: 0, d: 0 });
SG.wins = () => SG.get("total", 0) || 0;

SG.text({
  modGames: "Pause WC", modGamesSub: "Petits jeux avec Sovée", gm_pick: "Choisis ton jeu", gm_intro: "Une petite pause ? Sovée a préparé des jeux 😄",
  gm_easy: "Facile", gm_medium: "Moyen", gm_hard: "Difficile", gm_new: "Nouvelle partie", gm_undo: "Annuler", gm_hint: "Indice", gm_again: "Rejouer",
  gm_won: "Gagné !", gm_lost: "Perdu…", gm_drawn: "Match nul", gm_wins: n => n + (n > 1 ? " victoires" : " victoire"), gm_level: n => "Niveau " + n,
  gm_time: "Temps", gm_moves: "Coups", gm_best: "Record", gm_yourTurn: "À toi de jouer", gm_thinking: "Le pirate réfléchit…", gm_close: "Fermer",
  gm_resume: "Reprendre", gm_diff: "Difficulté", gm_total: n => "🏆 " + n + (n > 1 ? " parties gagnées" : " partie gagnée") + " en tout"
}, {
  modGames: "Bathroom break", modGamesSub: "Little games with Sovée", gm_pick: "Pick a game", gm_intro: "Need a little break? Sovée prepared some games 😄",
  gm_easy: "Easy", gm_medium: "Medium", gm_hard: "Hard", gm_new: "New game", gm_undo: "Undo", gm_hint: "Hint", gm_again: "Play again",
  gm_won: "You won!", gm_lost: "You lost…", gm_drawn: "Draw", gm_wins: n => n + (n > 1 ? " wins" : " win"), gm_level: n => "Level " + n,
  gm_time: "Time", gm_moves: "Moves", gm_best: "Best", gm_yourTurn: "Your turn", gm_thinking: "The pirate is thinking…", gm_close: "Close",
  gm_resume: "Resume", gm_diff: "Difficulty", gm_total: n => "🏆 " + n + (n > 1 ? " games won" : " game won") + " in total"
});

(window.SC_EXT = window.SC_EXT || []).push(function (ctx) {
const { h, t, go, header, VIEWS, toast, settings } = ctx;
const A = window.SoveeGameArt;
Object.defineProperty(SG, "lang", { get: () => settings.lang, configurable: true });
let cur = null;           // jeu ouvert (clé) ou null = liste des jeux
let leave = [];           // à appeler en quittant un jeu (minuteurs…)
function stopGame() { leave.forEach(f => { try { f(); } catch (e) {} }); leave = []; }

// Outils communs passés aux jeux
const G = {
  h, t, toast, settings, art: A, SG,
  onLeave: f => leave.push(f),
  rerender: () => { if (ctx.view() === "games") ctx.render(); },
  // Sélecteur de difficulté
  diff(curD, onPick, list) {
    const s = h("div", { className: "seg gseg" });
    (list || [["easy", t("gm_easy")], ["medium", t("gm_medium")], ["hard", t("gm_hard")]]).forEach(([k, l]) => {
      const b = h("button", { type: "button", textContent: l }); b.setAttribute("aria-pressed", String(curD === k)); b.onclick = () => onPick(k); s.append(b);
    });
    return s;
  },
  btn(label, onClick, cls) { const b = h("button", { type: "button", className: "btn small " + (cls || ""), textContent: label }); b.onclick = onClick; return b; },
  // Sovée qui parle (bulle) : avec la tenue choisie dans « Personnalise Sovée » quand ce module est là
  talker(o) {
    const el = h("div", { className: "gtalk" + (o && o.left ? " left" : "") });
    const bub = h("div", { className: "gbub" }), pic = h("div", { className: "gpic" });
    el.append(bub, pic);
    el.say = (text, mood, arms) => { bub.textContent = text; pic.innerHTML = (!(o && (o.gender || o.crown || o.pirate)) && dressed((o && o.size) || 64, mood)) || A.hero(Object.assign({ size: (o && o.size) || 64, mood: mood || "happy", arms: arms || "thumb", glasses: !(o && o.gender === "f") && mood !== "sad" && mood !== "wow" }, o || {})); pic.classList.remove("gjump"); void pic.offsetWidth; pic.classList.add("gjump"); };
    return el;
  },
  // Fenêtre de fin de partie
  finish(o) {
    ctx.openSheet(sh => {
      const pic = h("div", { className: "gend" }); pic.innerHTML = o.art || "";
      sh.append(pic, h("h2", { style: "text-align:center;margin:6px 0", textContent: o.title }));
      if (o.text) sh.append(h("p", { className: "sub", style: "text-align:center", textContent: o.text }));
      const row = h("div", { className: "row", style: "display:flex;gap:8px;margin-top:14px;flex-wrap:wrap" });
      const again = h("button", { type: "button", className: "btn primary", textContent: o.againLabel || t("gm_again") }); again.onclick = () => { ctx.closeSheet(); if (o.again) o.again(); };
      const close = h("button", { type: "button", className: "btn", textContent: t("gm_close") }); close.onclick = () => ctx.closeSheet();
      row.append(close, again); sh.append(row);
      if (o.won) confetti(sh);
    });
  }
};
function dressed(size, mood) {
  const D = window.SoveeDress; if (!D || !D.current) return "";
  try { return D.current(size, { mood: mood === "cheer" || mood === "laugh" ? "happy2" : mood === "sad" || mood === "wow" || mood === "wink" ? mood : "happy" }) || ""; } catch (e) { return ""; }
}
function confetti(host) {
  const box = h("div", { className: "gconf" });
  const cols = ["#e8333a", "#ffd43b", "#7cc242", "#4dabf7", "#f783ac", "#ff922b"];
  for (let i = 0; i < 36; i++) { const p = h("i"); p.style.left = Math.random() * 100 + "%"; p.style.background = cols[i % cols.length]; p.style.animationDelay = Math.random() * 0.6 + "s"; p.style.transform = "rotate(" + Math.random() * 360 + "deg)"; box.append(p); }
  host.append(box); setTimeout(() => box.remove(), 2600);
}
G.confetti = confetti;

// Petits dessins pour les cartes de la liste
const CARD_ART = {
  chess: () => A.piece("k", "w", 46) + A.piece("q", "b", 46),
  draughts: () => A.token("w", 34) + A.hero({ crown: true, size: 40, legs: false, arms: "none", glasses: true }) + A.token("b", 34),
  sudoku: () => '<span class="gnum">7</span>' + A.hero({ size: 44, glasses: true, arms: "thumb" }),
  cross: () => A.hero({ size: 40, mood: "wow", arms: "wave" }) + A.chest(false, 46),
  slide: () => '<span class="gstick"></span>' + A.hero({ size: 34, arms: "up", mood: "cheer", legs: false }) + '<span style="font-size:30px">🥕</span>',
  mines: () => A.hero({ pirate: true, size: 46, mood: "laugh", arms: "hips" }),
  bubble: () => '<span class="gballs"><i style="background:#ff6b6b"></i><i style="background:#ffd43b"></i><i style="background:#69db7c"></i></span>' + A.hero({ size: 44, mood: "cheer", arms: "up" })
};

VIEWS.games = root => {
  const wrap = h("div", { className: "wrap games" }); root.append(wrap);
  const g = cur && SG.list.find(x => x.key === cur);
  if (!g) {
    stopGame(); cur = null;
    wrap.append(h("header", {}, header(t("modGames"), { back: true })));
    const hero = h("div", { className: "ghero" }); hero.innerHTML = A.hero({ size: 74, mood: "cheer", arms: "wave", glasses: true }) + A.hero({ size: 74, gender: "f", mood: "happy", arms: "wave" });
    hero.append(h("div", {}, h("b", { textContent: t("gm_intro") }), h("span", { textContent: SG.wins() ? t("gm_total", SG.wins()) : t("gm_pick") })));
    wrap.append(hero);
    const grid = h("div", { className: "glist" });
    SG.list.forEach(x => {
      const b = h("button", { type: "button", className: "gcard" });
      b.style.setProperty("--g1", x.color || "#e8333a");
      const art = h("div", { className: "gart" }); art.innerHTML = CARD_ART[x.key] ? CARD_ART[x.key]() : "";
      const st = SG.stats(x.key), info = x.info ? x.info() : st.w ? t("gm_wins", st.w) : "";
      b.append(art, h("b", { textContent: x.title() }), h("span", { textContent: x.sub() }));
      if (info) b.append(h("em", { textContent: info }));
      b.onclick = () => { cur = x.key; go("games"); };
      grid.append(b);
    });
    wrap.append(grid);
    return;
  }
  stopGame();
  wrap.append(h("header", {}, header(g.title(), { back: true })));
  const body = h("div", { className: "gbody gb-" + g.key }); wrap.append(body);
  try { g.render(body, G); } catch (e) { console.error(e); body.append(h("p", { className: "notice", textContent: String(e && e.message || e) })); }
};
ctx.backHooks.push(() => { if (ctx.view() === "games" && cur) { stopGame(); cur = null; go("games"); return true; } if (ctx.view() !== "games") stopGame(); return false; });
ctx.modules.push({ key: "games", color: "linear-gradient(135deg,#845ef7,#e8335a)", title: () => t("modGames"), sub: () => t("modGamesSub"),
  badge: () => SG.wins() ? "🏆 " + SG.wins() : null,
  icon: '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="12" rx="6"/><path d="M7 11v4M5 13h4"/><circle cx="16" cy="12" r="1" fill="#fff"/><circle cx="18" cy="15" r="1" fill="#fff"/><path d="M12 7V4"/></svg>' });
ctx.openGame = key => { cur = key; go("games"); };
});
})();
