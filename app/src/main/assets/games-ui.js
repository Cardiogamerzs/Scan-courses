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
  gm_resume: "Reprendre", gm_diff: "Difficulté", gm_colors: "Couleurs du plateau", gm_sound: "Bruitages", gm_total: n => "🏆 " + n + (n > 1 ? " parties gagnées" : " partie gagnée") + " en tout"
}, {
  modGames: "Bathroom break", modGamesSub: "Little games with Sovée", gm_pick: "Pick a game", gm_intro: "Need a little break? Sovée prepared some games 😄",
  gm_easy: "Easy", gm_medium: "Medium", gm_hard: "Hard", gm_new: "New game", gm_undo: "Undo", gm_hint: "Hint", gm_again: "Play again",
  gm_won: "You won!", gm_lost: "You lost…", gm_drawn: "Draw", gm_wins: n => n + (n > 1 ? " wins" : " win"), gm_level: n => "Level " + n,
  gm_time: "Time", gm_moves: "Moves", gm_best: "Best", gm_yourTurn: "Your turn", gm_thinking: "The pirate is thinking…", gm_close: "Close",
  gm_resume: "Resume", gm_diff: "Difficulty", gm_colors: "Board colours", gm_sound: "Sound effects", gm_total: n => "🏆 " + n + (n > 1 ? " games won" : " game won") + " in total"
});

(window.SC_EXT = window.SC_EXT || []).push(function (ctx) {
const { h, t, go, header, VIEWS, toast, settings } = ctx;
const A = window.SoveeGameArt;
Object.defineProperty(SG, "lang", { get: () => settings.lang, configurable: true });
let cur = null;           // jeu ouvert (clé) ou null = liste des jeux
let leave = [];           // à appeler en quittant un jeu (minuteurs…)
function stopGame() { leave.forEach(f => { try { f(); } catch (e) {} }); leave = []; }

// Bruitages générés (Web Audio) : rien à télécharger, l'APK ne grossit pas
let AC = null, MASTER = null;
// Volume propre à chaque jeu : 0 à 10, et coupé ou non
SG.vol = key => { const v = SG.get("vol", {})[key || cur || "_"]; return v || { v: 7, off: false }; };
SG.setVol = (key, o) => { const all = SG.get("vol", {}); all[key || cur || "_"] = o; SG.set("vol", all); };
function sfx(name) {
  const V = SG.vol(); if (V.off || !V.v) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    if (!MASTER) { MASTER = AC.createGain(); MASTER.connect(AC.destination); }
    MASTER.gain.value = Math.pow(V.v / 10, 1.6) * 1.3;
    if (AC.state === "suspended") AC.resume();
    const now = AC.currentTime;
    const tone = (f, d, o) => {
      o = o || {};
      const osc = AC.createOscillator(), g = AC.createGain();
      osc.type = o.type || "sine"; osc.frequency.setValueAtTime(f, now + (o.at || 0));
      if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, now + (o.at || 0) + d);
      g.gain.setValueAtTime(0.0001, now + (o.at || 0));
      g.gain.exponentialRampToValueAtTime(o.vol || 0.25, now + (o.at || 0) + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + (o.at || 0) + d);
      osc.connect(g); g.connect(MASTER); osc.start(now + (o.at || 0)); osc.stop(now + (o.at || 0) + d + 0.02);
    };
    const noise = (d, o) => {
      o = o || {};
      const len = Math.floor(AC.sampleRate * d), buf = AC.createBuffer(1, len, AC.sampleRate), ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, o.decay || 3);
      const src = AC.createBufferSource(), g = AC.createGain(), f = AC.createBiquadFilter();
      f.type = o.filter || "lowpass"; f.frequency.value = o.freq || 1200;
      g.gain.value = o.vol || 0.35; src.buffer = buf; src.connect(f); f.connect(g); g.connect(MASTER); src.start(now + (o.at || 0));
    };
    const S = {
      // Échecs et dames : petits « toc » doux, comme une pièce posée sur un plateau feutré
      move: () => { tone(330, 0.09, { vol: 0.16, to: 220 }); noise(0.05, { freq: 380, vol: 0.18, decay: 8 }); },
      capture: () => { tone(280, 0.1, { vol: 0.16, to: 190 }); tone(420, 0.08, { vol: 0.08, at: 0.06, to: 300 }); noise(0.06, { freq: 420, vol: 0.2, decay: 7 }); },
      check: () => { tone(740, 0.22, { vol: 0.08 }); tone(988, 0.3, { vol: 0.07, at: 0.1 }); },
      promote: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.2, { vol: 0.1, at: i * 0.08 })),
      win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i > 3 ? 0.3 : 0.16, { type: "triangle", vol: 0.22, at: i * 0.11 })),
      lose: () => [392, 349, 311, 262].forEach((f, i) => tone(f, 0.3, { type: "triangle", vol: 0.12, at: i * 0.2 })),
      tap: () => tone(1200, 0.04, { type: "sine", vol: 0.12 }),
      good: () => { tone(880, 0.08, { type: "sine", vol: 0.18 }); tone(1320, 0.12, { type: "sine", vol: 0.16, at: 0.07 }); },
      bad: () => tone(220, 0.18, { type: "square", vol: 0.08, to: 150 }),
      letter: () => tone(700 + Math.random() * 200, 0.05, { type: "triangle", vol: 0.12 }),
      word: () => [660, 880, 1100].forEach((f, i) => tone(f, 0.1, { type: "sine", vol: 0.16, at: i * 0.06 })),
      wood: () => { noise(0.09, { freq: 600, vol: 0.55, decay: 5 }); tone(120, 0.08, { type: "triangle", vol: 0.25 }); },
      slide: () => noise(0.12, { freq: 400, vol: 0.25, decay: 1.5, filter: "bandpass" }),
      crunch: () => { noise(0.18, { freq: 3000, vol: 0.5, decay: 2, filter: "highpass" }); noise(0.1, { freq: 2500, vol: 0.4, at: 0.12, filter: "highpass" }); },
      dig: () => noise(0.06, { freq: 700, vol: 0.4, decay: 5 }),
      flag: () => { tone(900, 0.05, { type: "square", vol: 0.08 }); tone(1300, 0.06, { type: "square", vol: 0.07, at: 0.05 }); },
      boom: () => { noise(0.7, { freq: 300, vol: 0.9, decay: 2 }); tone(80, 0.5, { type: "sine", vol: 0.4, to: 30 }); },
      pirate: () => [196, 233, 196, 147].forEach((f, i) => tone(f, 0.18, { type: "sawtooth", vol: 0.08, at: 0.5 + i * 0.16 })),
      stretch: () => tone(220, 0.12, { type: "sawtooth", vol: 0.04, to: 330 }),
      shoot: () => { tone(300, 0.16, { type: "triangle", vol: 0.25, to: 900 }); noise(0.05, { freq: 2000, vol: 0.2 }); },
      stick: () => tone(400, 0.05, { type: "sine", vol: 0.15 }),
      pop: () => { tone(900 + Math.random() * 400, 0.07, { type: "sine", vol: 0.25, to: 300 }); noise(0.04, { freq: 4000, vol: 0.15, filter: "highpass" }); },
      drop: () => tone(500, 0.35, { type: "sine", vol: 0.15, to: 120 }),
      rumble: () => noise(0.4, { freq: 200, vol: 0.5, decay: 1.2 })
    };
    (S[name] || S.tap)();
  } catch (e) {}
}
SG.sfx = sfx;
// Réglage du volume du jeu ouvert : couper, moins fort, 10 crans, plus fort
function volumeRow(onChange) {
  const row = h("div", { className: "optcard gvol" });
  const mute = h("button", { type: "button", className: "gvb" }), minus = h("button", { type: "button", className: "gvb", textContent: "−" }), plus = h("button", { type: "button", className: "gvb", textContent: "+" });
  const bars = h("div", { className: "gvbars" });
  const cells = Array.from({ length: 10 }, (_, i) => { const c = h("button", { type: "button", className: "gvc", ariaLabel: String(i + 1) }); c.style.height = (30 + i * 7) + "%"; c.onclick = () => set(i + 1); bars.append(c); return c; });
  function draw() { const V = SG.vol(); const on = !V.off && V.v > 0; mute.textContent = on ? "🔊" : "🔇"; mute.classList.toggle("off", !on); cells.forEach((c, i) => c.classList.toggle("on", on && i < V.v)); if (onChange) onChange(); }
  function set(v) { v = Math.max(0, Math.min(10, v)); SG.setVol(null, { v, off: v === 0 }); draw(); if (v) sfx("good"); }
  mute.onclick = () => { const V = SG.vol(); const on = !V.off && V.v > 0; SG.setVol(null, { v: V.v || 5, off: on }); draw(); if (!on) sfx("good"); };
  minus.onclick = () => { const V = SG.vol(); set((V.off ? 0 : V.v) - 1); };
  plus.onclick = () => { const V = SG.vol(); set((V.off ? 0 : V.v) + 1); };
  row.append(h("div", { className: "gvt", textContent: t("gm_sound") }), h("div", { className: "gvline" }, mute, minus, bars, plus));
  draw(); return row;
}
// Couleurs unies des plateaux (échecs, dames)
const BOARDS = { rose: ["#fde8ec", "#e98ba0"], bleu: ["#eef3f7", "#5b8fb0"], vert: ["#eef2e2", "#7fa65a"], bois: ["#f3dfc1", "#b07d52"], gris: ["#ececec", "#8f9aa6"], violet: ["#f1eafc", "#9b7fd1"] };
// Outils communs passés aux jeux
let scr = null;
const G = {
  h, t, toast, settings, art: A, SG, BOARDS, sfx,
  onLeave: f => leave.push(f),
  rerender: () => { if (ctx.view() === "games") ctx.render(); },
  board: () => BOARDS[SG.get("board", "rose")] || BOARDS.rose,
  // Choix des couleurs du plateau (dans la feuille d'options)
  boardColors(sheet, onPick) {
    const row = h("div", { className: "gcolors" }), curB = SG.get("board", "rose");
    Object.entries(BOARDS).forEach(([k, [l, d]]) => {
      const b = h("button", { type: "button", className: "gcol" + (k === curB ? " on" : ""), ariaLabel: k });
      b.style.background = "linear-gradient(135deg," + l + " 0 50%," + d + " 50%)";
      b.onclick = () => { SG.set("board", k); ctx.closeSheet(); onPick && onPick(k); };
      row.append(b);
    });
    sheet.append(h("h3", { className: "shh", textContent: "🎨 " + t("gm_colors") }), row);
  },
  diff(curD, onPick, list) {
    const s = h("div", { className: "seg gseg" });
    (list || [["easy", t("gm_easy")], ["medium", t("gm_medium")], ["hard", t("gm_hard")]]).forEach(([k, l]) => {
      const b = h("button", { type: "button", textContent: l }); b.setAttribute("aria-pressed", String(curD === k)); b.onclick = () => onPick(k); s.append(b);
    });
    return s;
  },
  btn(label, onClick, cls) { const b = h("button", { type: "button", className: "gbtn " + (cls || "") }); b.innerHTML = label; b.onclick = onClick; return b; },
  // Sovée qui parle, en haut à gauche avec sa bulle (avec la tenue choisie dans « Personnalise Sovée » si elle existe)
  talker(o) {
    const el = h("div", { className: "gtalk" });
    const bub = h("div", { className: "gbub" }), pic = h("div", { className: "gpic" });
    el.append(pic, bub);
    el.say = (text, mood, arms) => {
      bub.textContent = text;
      const sz = (o && o.size) || 58;
      pic.innerHTML = (!(o && (o.gender || o.crown || o.pirate)) && dressed(sz, mood)) || A.hero(Object.assign({ size: sz, mood: mood || "happy", arms: arms || "thumb", glasses: mood !== "sad" && mood !== "wow" }, o || {}));
      pic.classList.remove("gjump"); void pic.offsetWidth; pic.classList.add("gjump");
    };
    return el;
  },
  // Fin de partie : carte au milieu de l'écran (tout reste visible, pas de défilement)
  finish(o) {
    if (!scr) return;
    const ov = h("div", { className: "gover" }), card = h("div", { className: "gocard" });
    const pic = h("div", { className: "gend" }); pic.innerHTML = o.art || "";
    card.append(pic, h("h2", { textContent: o.title }));
    if (o.text) card.append(h("p", { textContent: o.text }));
    const close = () => ov.remove();
    if (o.auto) { setTimeout(() => { if (document.body.contains(ov)) { close(); o.again && o.again(); } }, o.auto); }
    else {
      const row = h("div", { className: "gorow" });
      const again = h("button", { type: "button", className: "btn primary", textContent: o.againLabel || t("gm_again") }); again.onclick = () => { close(); if (o.again) o.again(); };
      const shut = h("button", { type: "button", className: "btn", textContent: t("gm_close") }); shut.onclick = close;
      row.append(shut, again); card.append(row);
    }
    if (o.won) sfx("win"); else if (o.won === false) sfx("lose");
    ov.append(card); scr.append(ov);
    if (o.won) confetti(ov);
  },
  // Glisser-déposer sur un plateau carré de n × n cases (et aussi : toucher la pièce puis la case)
  boardInput(board, n, cb) {
    let sel = -1, from = -1, ghost = null, start = null, moved = false;
    const at = (x, y) => { const r = board.getBoundingClientRect(); const c = Math.floor((x - r.left) / r.width * n), w = Math.floor((y - r.top) / r.height * n); return c < 0 || w < 0 || c >= n || w >= n ? -1 : w * n + c; };
    const place = e => { const sz = ghost._sz; ghost.style.left = (e.clientX - sz / 2) + "px"; ghost.style.top = (e.clientY - sz * 0.8) + "px"; };
    const setSel = i => { sel = i; cb.select(i); };
    board.addEventListener("pointerdown", e => {
      if (!cb.enabled()) return;
      const i = at(e.clientX, e.clientY); if (i < 0) return;
      e.preventDefault();
      if (sel >= 0 && i !== sel && cb.targets(sel).includes(i)) { const f = sel; setSel(-1); cb.drop(f, i); return; }
      if (!cb.pick(i)) { setSel(-1); return; }
      setSel(i); from = i; moved = false; start = [e.clientX, e.clientY];
      try { board.setPointerCapture(e.pointerId); } catch (err) {}
      ghost = h("div", { className: "gghost" }); ghost.innerHTML = cb.pieceHTML(i);
      ghost._sz = board.clientWidth / n * 1.35; ghost.style.width = ghost.style.height = ghost._sz + "px";
      document.body.append(ghost); place(e); cb.lift(i, true);
    });
    board.addEventListener("pointermove", e => { if (!ghost) return; place(e); if (Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 8) moved = true; });
    const up = e => {
      if (!ghost) return;
      ghost.remove(); ghost = null; cb.lift(from, false);
      const i = at(e.clientX, e.clientY);
      if (moved && i >= 0 && i !== from && cb.targets(from).includes(i)) { setSel(-1); cb.drop(from, i); }
      else if (moved && i !== from) setSel(-1);
    };
    board.addEventListener("pointerup", up); board.addEventListener("pointercancel", up);
    return { clear: () => setSel(-1) };
  }
};
function dressed(size, mood) {
  const D = window.SoveeDress; if (!D || !D.current) return "";
  try { return D.current(size, { mood: mood === "cheer" || mood === "laugh" ? "happy2" : mood === "sad" || mood === "wow" || mood === "wink" ? mood : "happy" }) || ""; } catch (e) { return ""; }
}
G.dressed = (size, mood) => dressed(size, mood);
// Carte des niveaux partagée par les jeux : un chemin sinueux, Sovée saute de case en case.
// o = { scr, max, unlocked, stars: {n: 1..3}, from, to, title, tag, deco: [emojis], theme: "garden"|"school"|"sun", jumped, onPlay(n), onClose() }
G.levelMap = o => {
  const old = o.scr.querySelector(".bbmap"); if (old) old.remove();
  const max = o.max, unlocked = Math.min(max, o.unlocked || 1), SS = o.stars || {};
  const map = h("div", { className: "bbmap th-" + (o.theme || "garden") });
  const close = h("button", { type: "button", className: "bbmx", textContent: "✕" });
  const head = h("div", { className: "bbmhead" }, h("b", { textContent: "🗺️ " + o.title }), o.tag ? h("span", { className: "bbmdiff", textContent: o.tag }) : "", close);
  close.onclick = () => { map.remove(); if (o.onClose) o.onClose(); };
  const scroll = h("div", { className: "bbmscroll" }), land = h("div", { className: "bbmland" });
  scroll.append(land);
  const play = h("button", { type: "button", className: "btn primary bbmplay", textContent: "▶ " + t("gm_level", o.to) });
  play.onclick = () => { sfx("tap"); map.remove(); o.onPlay(o.to); };
  map.append(head, scroll, play);
  o.scr.append(map);
  // Avec beaucoup de niveaux, on ne dessine qu'un morceau du chemin autour de Sovée
  const lo = max > 120 ? Math.max(1, Math.min(o.from, o.to) - 30) : 1, hi = max > 120 ? Math.min(max, lo + 79) : max;
  const w = scroll.clientWidth || 360, STEP = 92, PAD = 110, total = PAD * 2 + (hi - lo) * STEP;
  land.style.height = total + "px";
  const P = i => [Math.round(w / 2 + Math.sin(i * 0.95) * w * 0.28), total - PAD - (i - lo) * STEP];
  let d = "M" + P(lo).join(" ");
  for (let i = lo; i < hi; i++) { const [x1, y1] = P(i), [x2, y2] = P(i + 1); d += " C" + x1 + " " + (y1 - STEP / 2) + " " + x2 + " " + (y2 + STEP / 2) + " " + x2 + " " + y2; }
  land.innerHTML = '<svg class="bbmsvg" width="' + w + '" height="' + total + '"><path d="' + d + '" class="bbmedge"/><path d="' + d + '" class="bbmroad"/><path d="' + d + '" class="bbmdash"/></svg>';
  const DECO = o.deco || ["🌳", "🥕", "🌻", "🍓", "🥦", "🌷", "🍄", "🌽", "🍅", "🌲", "🫑", "🌼", "🥬", "🐝", "🍆", "🪴"];
  for (let i = lo; i <= hi; i++) {
    const [x, y] = P(i), st = SS[i] || 0, state = i < unlocked || st ? "done" : i === unlocked ? "cur" : "lock";
    const n = h("button", { type: "button", className: "bbmn " + state + (i % 10 === 0 ? " big" : "") });
    n.style.left = x + "px"; n.style.top = y + "px";
    n.innerHTML = "<span>" + (i % 10 === 0 && state === "lock" ? "🎁" : i) + "</span>" + (st ? '<i class="bbmst">' + "★".repeat(st) + "<em>" + "★".repeat(3 - st) + "</em></i>" : "");
    if (state !== "lock") n.onclick = () => { sfx("tap"); map.remove(); o.onPlay(i); };
    land.append(n);
    const side = Math.sin(i * 0.95) > 0 ? -1 : 1, dc = h("span", { className: "bbmdeco", textContent: DECO[(i * 5) % DECO.length] });
    dc.style.left = (x + side * (w * 0.22 + (i % 3) * 10)) + "px"; dc.style.top = (y - 6) + "px"; land.append(dc);
  }
  const tok = h("div", { className: "bbmtok" });
  tok.innerHTML = '<div class="bbmhop">' + (dressed(54, "cheer") || A.hero({ size: 54, mood: "cheer", arms: "up" })) + "</div>";
  const put = i => { const [x, y] = P(i); tok.style.left = x + "px"; tok.style.top = (y - 30) + "px"; };
  put(o.from); land.append(tok);
  scroll.scrollTop = P(o.from)[1] - scroll.clientHeight * 0.6;
  if (o.jumped && o.to !== o.from) {
    setTimeout(() => { tok.classList.add("go"); put(o.to); sfx("good"); scroll.scrollTo({ top: P(o.to)[1] - scroll.clientHeight * 0.6, behavior: "smooth" }); }, 500);
    setTimeout(() => { tok.classList.remove("go"); play.classList.add("pulse"); }, 1500);
  }
  return map;
};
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
  slide: () => '<span class="gsurf">' + A.hero({ size: 40, arms: "surf", surf: true, mood: "cheer", glasses: true }) + '</span><span style="font-size:30px">🥕</span>',
  mines: () => A.hero({ pirate: true, size: 46, mood: "laugh", arms: "hips" }),
  heat: () => '<span style="font-size:30px">🥶</span>' + A.hero({ size: 44, mood: "laugh", arms: "up" }) + '<span style="font-size:30px">🔥</span>',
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
      b.append(art, h("b", { textContent: x.title() }));  // sans description sous le nom (demande d'Erwan du 12/12)
      if (info) b.append(h("em", { textContent: info }));
      b.onclick = () => { cur = x.key; go("games"); };
      grid.append(b);
    });
    wrap.append(grid);
    return;
  }
  stopGame(); wrap.remove();
  // Écran de jeu fixe : rien ne défile, le jeu prend toute la place disponible
  scr = h("div", { className: "gscreen gs-" + g.key });
  const top = h("div", { className: "gtopbar" });
  const back = h("button", { type: "button", className: "iconbtn", ariaLabel: t("back") });
  back.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>';
  back.onclick = () => window.onBack();
  const opt = h("button", { type: "button", className: "gopt" });
  // Bouton son : touche = couper / remettre ; les crans de volume sont dans ⚙️
  const snd = h("button", { type: "button", className: "gopt gsnd" });
  const sndIcon = () => { const V = SG.vol(); snd.textContent = V.off || !V.v ? "🔇" : V.v < 4 ? "🔈" : V.v < 8 ? "🔉" : "🔊"; };
  snd.onclick = () => { const V = SG.vol(); SG.setVol(null, { v: V.v || 5, off: !(V.off || !V.v) ? true : false }); sndIcon(); sfx("good"); };
  sndIcon();
  top.append(back, h("h1", { textContent: g.title() }), snd, opt);
  const talk = G.talker();
  const main = h("div", { className: "gmain" }), bar = h("div", { className: "gbar" });
  scr.append(top, talk, main, bar); root.append(scr);
  const S = { main, bar, talk, scr, diff: null, options: null };
  try { g.render(S, G); } catch (e) { console.error(e); main.append(h("p", { className: "notice", textContent: String(e && e.message || e) })); }
  const dl = S.diff ? { easy: t("gm_easy"), medium: t("gm_medium"), hard: t("gm_hard") }[S.diff.cur] : "";
  opt.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1L7 17M17 7l2.1-2.1"/></svg>' + (dl ? "<span>" + dl + "</span>" : "");
  opt.onclick = () => ctx.openSheet(sh => {
    sh.append(h("h2", { textContent: g.title() }));
    if (S.diff) { sh.append(h("h3", { className: "shh", textContent: t("gm_diff") }), G.diff(S.diff.cur, k => { ctx.closeSheet(); S.diff.pick(k); })); }
    if (S.options) S.options(sh);
    sh.append(volumeRow(sndIcon));
    if (S.fresh) { const b = h("button", { type: "button", className: "btn primary full", style: "margin-top:16px", textContent: "✨ " + t("gm_new") }); b.onclick = () => { ctx.closeSheet(); S.fresh(); }; sh.append(b); }
  });
};
ctx.backHooks.push(() => { if (ctx.view() === "games" && cur) { stopGame(); cur = null; go("games"); return true; } if (ctx.view() !== "games") stopGame(); return false; });
ctx.modules.push({ key: "games", color: "linear-gradient(135deg,#845ef7,#e8335a)", title: () => t("modGames"), sub: () => t("modGamesSub"),
  badge: () => SG.wins() ? "🏆 " + SG.wins() : null,
  icon: '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="12" rx="6"/><path d="M7 11v4M5 13h4"/><circle cx="16" cy="12" r="1" fill="#fff"/><circle cx="18" cy="15" r="1" fill="#fff"/><path d="M12 7V4"/></svg>' });
ctx.openGame = key => { cur = key; go("games"); };
});
})();
