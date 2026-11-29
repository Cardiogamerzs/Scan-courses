// Pause WC : mots croisés. Aide Sovée à trouver sa bouteille d'eau dans le coffre :
// plus la grille se remplit, plus Sovée avance ; grille finie = coffre ouvert et bouteille trouvée !
(function () {
"use strict";
const SG = window.SoveeGames;
SG.text({
  cw_title: "Mots croisés", cw_sub: "Aide Sovée à trouver sa bouteille d'eau", cw_across: "Horizontal", cw_down: "Vertical",
  cw_start: "Ma bouteille d'eau est dans ce coffre ! Remplis la grille pour l'ouvrir 🙏", cw_good: ["Bien vu !", "Encore un mot 💪", "On se rapproche du coffre !", "Je sens l'eau fraîche 💧", "Génial !"],
  cw_bad: "Hmm, ce mot n'est pas bon 🤔", cw_found: "Ma bouteille ! Merci, je meurs de soif 💧😄", cw_win: "Coffre ouvert : Sovée a retrouvé sa bouteille d'eau !",
  cw_letter: "Une lettre", cw_word: "Tout le mot", cw_theme: "Thème", cw_map: "Le chemin des mots", cw_mapBtn: "Carte des niveaux", cw_next: "Grille réussie ! En route vers la suivante…", cw_all: "Les 30 grilles de ce thème sont finies, champion ! 🏆"
}, {
  cw_title: "Crossword", cw_sub: "Help Sovée find his water bottle", cw_across: "Across", cw_down: "Down",
  cw_start: "My water bottle is in this chest! Fill the grid to open it 🙏", cw_good: ["Nice!", "One more word 💪", "Getting closer to the chest!", "I can smell fresh water 💧", "Brilliant!"],
  cw_bad: "Hmm, that word isn't right 🤔", cw_found: "My bottle! Thanks, I'm so thirsty 💧😄", cw_win: "Chest open: Sovée found his water bottle!",
  cw_letter: "A letter", cw_word: "Whole word", cw_theme: "Theme", cw_map: "The word path", cw_mapBtn: "Level map", cw_next: "Grid done! On to the next one…", cw_all: "All 30 grids of this theme are done, champion! 🏆"
});
// Progression : 30 grilles par thème, de plus en plus de mots et de plus grandes grilles
const MAXL = 30;
const conf = n => ({ n: Math.min(14, 5 + Math.floor((n - 1) / 3)), w: Math.min(12, 8 + Math.floor((n - 1) / 6)), first: n <= 5 });
function generate(list, cf) {
  const uniq = [...new Map(list.map(x => [x[0], x])).values()].filter(x => x[0].length >= 3 && x[0].length <= cf.w);
  let best = null;
  for (let attempt = 0; attempt < 40; attempt++) {
    const pool = SG.shuffle(uniq.slice());
    const grid = new Map(), dirs = new Map(), placed = [];
    let minR = 0, maxR = 0, minC = 0, maxC = 0;
    const key = (r, c) => r + "," + c;
    const first = pool.findIndex(x => x[0].length >= 5 && x[0].length <= Math.min(8, cf.w));
    const fw = pool.splice(first < 0 ? 0 : first, 1)[0];
    const put = (w, clue, r, c, d) => {
      const dr = d ? 1 : 0, dc = d ? 0 : 1;
      for (let k = 0; k < w.length; k++) { const kk = key(r + k * dr, c + k * dc); grid.set(kk, w[k]); dirs.set(kk, (dirs.get(kk) || 0) | (d ? 2 : 1)); }
      placed.push({ w, clue, r, c, d });
      minR = Math.min(minR, r); minC = Math.min(minC, c); maxR = Math.max(maxR, r + (w.length - 1) * dr); maxC = Math.max(maxC, c + (w.length - 1) * dc);
    };
    put(fw[0], fw[1], 0, 0, 0);
    const fits = (w, r, c, d) => {
      const dr = d ? 1 : 0, dc = d ? 0 : 1;
      if (grid.has(key(r - dr, c - dc)) || grid.has(key(r + w.length * dr, c + w.length * dc))) return -1;
      let cross = 0;
      for (let k = 0; k < w.length; k++) {
        const rr = r + k * dr, cc = c + k * dc, ex = grid.get(key(rr, cc));
        if (ex) { if (ex !== w[k] || (dirs.get(key(rr, cc)) & (d ? 2 : 1))) return -1; cross++; }
        else if (grid.has(key(rr + dc, cc + dr)) || grid.has(key(rr - dc, cc - dr))) return -1;
      }
      if (!cross || cross === w.length) return -1;
      const nMinR = Math.min(minR, r), nMaxR = Math.max(maxR, r + (w.length - 1) * dr), nMinC = Math.min(minC, c), nMaxC = Math.max(maxC, c + (w.length - 1) * dc);
      if (nMaxR - nMinR + 1 > cf.h || nMaxC - nMinC + 1 > cf.w) return -1;
      return cross;
    };
    for (const [w, clue] of pool) {
      if (placed.length >= cf.n) break;
      if (placed.some(p => p.w === w)) continue;
      const opts = [];
      for (const p of placed) {
        for (let i = 0; i < p.w.length; i++) {
          const pr = p.r + (p.d ? i : 0), pc = p.c + (p.d ? 0 : i), d = p.d ? 0 : 1;
          for (let j = 0; j < w.length; j++) {
            if (w[j] !== p.w[i]) continue;
            const r = d ? pr - j : pr, c = d ? pc : pc - j;
            const s = fits(w, r, c, d); if (s > 0) opts.push([s + Math.random() * 0.5, r, c, d]);
          }
        }
      }
      if (!opts.length) continue;
      opts.sort((a, b) => b[0] - a[0]);
      put(w, clue, opts[0][1], opts[0][2], opts[0][3]);
    }
    const score = placed.length * 100 - Math.abs((maxR - minR) - (maxC - minC)) * 3;
    if (!best || score > best.score) best = { score, placed: placed.map(p => Object.assign({}, p, { r: p.r - minR, c: p.c - minC })), W: maxC - minC + 1, H: maxR - minR + 1 };
    if (placed.length >= cf.n && Math.abs((maxR - minR) - (maxC - minC)) <= 3) break;
  }
  // Numérotation (ordre de lecture)
  const starts = [...new Set(best.placed.map(p => p.r * 100 + p.c))].sort((a, b) => a - b);
  best.placed.forEach(p => p.n = starts.indexOf(p.r * 100 + p.c) + 1);
  best.placed.sort((a, b) => a.d - b.d || a.n - b.n);
  const sol = {};
  best.placed.forEach(p => { for (let k = 0; k < p.w.length; k++) sol[(p.r + (p.d ? k : 0)) + "," + (p.c + (p.d ? 0 : k))] = p.w[k]; });
  const cur = {};
  if (cf.first) best.placed.forEach(p => cur[p.r + "," + p.c] = p.w[0]);
  return { words: best.placed, W: best.W, H: best.H, sol, cur, t: 0, hints: 0, sel: 0, pos: 0 };
}

let g = null, theme = SG.get("cross:theme", "mix");
const save = () => SG.set("cross:game", g);
const prog = () => SG.get("cross:prog", {});
const unlocked = () => Math.min(MAXL, prog()[theme] || 1);
const starsOf = () => (SG.get("cross:stars", {})[theme]) || {};
// Liste de mots du thème choisi (« mix » = tous les thèmes ensemble)
function words(lang) {
  const T = window.SoveeCrossThemes || { fr: {}, en: {} }, base = window.SoveeCrossWords[lang] || [];
  if (theme === "food") return base;
  if (theme === "mix" || !T[lang][theme]) return base.concat(...Object.values(T[lang]));
  return T[lang][theme];
}
const newGame = (lang, n) => { n = n || unlocked(); g = generate(words(lang), conf(n)); g.lang = lang; g.theme = theme; g.lvl = n; save(); };

SG.add({
  key: "cross", color: "linear-gradient(135deg,#f59f00,#e8335a)", title: () => SG.t("cw_title"), sub: () => SG.t("cw_sub"),
  render(S, G) {
    const { h, t, art, settings, sfx } = G;
    const lang = settings.lang === "en" ? "en" : "fr";
    if (!g) g = SG.get("cross:game", null);
    if (!g || !g.words || (g.lang || "fr") !== lang || g.theme !== theme || !g.lvl) newGame(lang);
    const cellsOf = p => Array.from({ length: p.w.length }, (_, k) => (p.r + (p.d ? k : 0)) + "," + (p.c + (p.d ? 0 : k)));
    const total = Object.keys(g.sol).length;
    // Parcours de Sovée jusqu'au coffre
    const track = h("div", { className: "cwtrack" });
    const walker = h("div", { className: "cwwalker" }), box = h("div", { className: "cwchest" });
    track.append(h("div", { className: "cwpath" }), walker, box);
    const TH = ((window.SoveeCrossThemes || {}).list || []).find(x => x.key === theme) || { icon: "🎲", fr: "", en: "" };
    const lvPill = h("div", { className: "cwlv" }, h("span", { className: "gpill", textContent: TH.icon + " " + (lang === "en" ? TH.en : TH.fr) }), h("span", { className: "gpill", textContent: "🗺️ " + t("gm_level", g.lvl) + "/" + MAXL }));
    lvPill.onclick = () => openMap(g.lvl, g.lvl, false);
    const clue = h("div", { className: "cwclue" });
    const grid = h("div", { className: "cwgrid" });
    grid.style.gridTemplateColumns = "repeat(" + g.W + ",1fr)";
    grid.style.width = "min(100cqw, calc(100cqh * " + g.W + " / " + g.H + "), " + g.W * 40 + "px)";
    const cells = {};
    const nums = {}; g.words.forEach(p => nums[p.r + "," + p.c] = p.n);
    for (let r = 0; r < g.H; r++) for (let c = 0; c < g.W; c++) {
      const k = r + "," + c;
      if (!g.sol[k]) { grid.append(h("div", { className: "cwx" })); continue; }
      const cell = h("button", { type: "button", className: "cwc" });
      cell.onclick = () => { sfx("tap"); tapCell(k); };
      cells[k] = cell; grid.append(cell);
    }
    const talk = { say: (text, mood, arms) => { S.talk.say(text, mood, arms); walker.classList.remove("gjump"); void walker.offsetWidth; walker.classList.add("gjump"); } };
    function correctCount() { return Object.keys(g.sol).filter(k => g.cur[k] === g.sol[k]).length; }
    function wordOk(p) { return cellsOf(p).every(k => g.cur[k] === g.sol[k]); }
    function draw() {
      const p = g.words[g.sel], selCells = cellsOf(p), ck = selCells[g.pos];
      Object.entries(cells).forEach(([k, cell]) => {
        cell.innerHTML = (nums[k] ? "<sup>" + nums[k] + "</sup>" : "") + (g.cur[k] || "");
        cell.classList.toggle("inword", selCells.includes(k));
        cell.classList.toggle("cur", k === ck && !g.won);
        cell.classList.toggle("ok", g.words.some(w => cellsOf(w).includes(k) && wordOk(w)));
      });
      clue.innerHTML = "";
      clue.append(h("b", { textContent: p.n + (p.d ? " ↓ " : " → ") }), h("span", { textContent: p.clue + " (" + p.w.length + ")" }));
      const pct = correctCount() / total;
      walker.innerHTML = art.hero({ size: 34, mood: g.won ? "cheer" : pct > 0.6 ? "happy" : "wow", arms: g.won ? "up" : "wave", glasses: false });
      walker.style.left = "calc(" + (g.won ? 72 : pct * 68) + "% )";
      box.innerHTML = art.chest(!!g.won, 44);
      listBtns.forEach((b, i) => { b.classList.toggle("on", i === g.sel); b.classList.toggle("ok", wordOk(g.words[i])); });
    }
    function tapCell(k) {
      if (g.won) return;
      const cur = g.words[g.sel];
      const inCur = cellsOf(cur).indexOf(k);
      const all = g.words.map((p, i) => [i, cellsOf(p).indexOf(k)]).filter(x => x[1] >= 0);
      if (inCur >= 0 && g.pos === inCur && all.length > 1) { const o = all.find(x => x[0] !== g.sel); g.sel = o[0]; g.pos = o[1]; }
      else if (inCur >= 0) g.pos = inCur;
      else { g.sel = all[0][0]; g.pos = all[0][1]; }
      draw();
    }
    function nextWord(step) { g.sel = (g.sel + step + g.words.length) % g.words.length; const cs = cellsOf(g.words[g.sel]); g.pos = Math.max(0, cs.findIndex(k => !g.cur[k])); draw(); }
    function type(L) {
      if (g.won) return;
      const p = g.words[g.sel], cs = cellsOf(p);
      if (L === "⌫") {
        if (!g.cur[cs[g.pos]] && g.pos > 0) g.pos--;
        delete g.cur[cs[g.pos]]; save(); draw(); return;
      }
      const was = wordOk(p);
      g.cur[cs[g.pos]] = L; sfx("letter");
      if (g.pos < cs.length - 1) g.pos++;
      after(p, was);
    }
    function after(p, was) {
      const cs = cellsOf(p);
      if (correctCount() === total) { win(); return; }
      if (!was && wordOk(p)) {
        sfx("word"); talk.say(SG.pick(t("cw_good")), "cheer", "thumb");
        // mot suivant non fini
        const n = g.words.findIndex((w, i) => i > g.sel && !wordOk(w)); const any = n >= 0 ? n : g.words.findIndex(w => !wordOk(w));
        if (any >= 0) { g.sel = any; const c2 = cellsOf(g.words[any]); g.pos = Math.max(0, c2.findIndex(k => g.cur[k] !== g.sol[k])); }
      } else if (cs.every(k => g.cur[k]) && !wordOk(p)) {
        sfx("bad"); talk.say(t("cw_bad"), "wow", "down");
        cs.forEach(k => { cells[k].classList.remove("shake"); void cells[k].offsetWidth; cells[k].classList.add("shake"); });
      }
      save(); draw();
    }
    function hint(whole) {
      if (g.won) return;
      const p = g.words[g.sel], cs = cellsOf(p), was = wordOk(p);
      const todo = cs.filter(k => g.cur[k] !== g.sol[k]); if (!todo.length) return;
      (whole ? todo : [todo[0]]).forEach(k => g.cur[k] = g.sol[k]); g.hints += whole ? todo.length : 1;
      after(p, was);
    }
    function win() {
      g.won = true; save(); draw();
      SG.win("cross");
      // Étoiles : moins on a utilisé d'indices, mieux c'est
      const st = g.hints === 0 ? 3 : g.hints <= 3 ? 2 : 1, n = g.lvl, nextLv = Math.min(MAXL, n + 1);
      const P = prog(); P[theme] = Math.max(P[theme] || 1, nextLv); SG.set("cross:prog", P);
      const AS = SG.get("cross:stars", {}); AS[theme] = AS[theme] || {}; AS[theme][n] = Math.max(AS[theme][n] || 0, st); SG.set("cross:stars", AS);
      talk.say(t("cw_found") + " " + "⭐".repeat(st), "cheer", "up");
      G.confetti && G.confetti(S.scr);
      setTimeout(() => openMap(n, nextLv, true), 1800);
      if (n >= MAXL) setTimeout(() => S.talk.say(t("cw_all"), "cheer", "up"), 2000);
    }
    function openMap(from, to, jumped) {
      const TH2 = ((window.SoveeCrossThemes || {}).list || []).find(x => x.key === theme) || {};
      G.levelMap({ scr: S.scr, max: MAXL, unlocked: unlocked(), stars: starsOf(), from, to, jumped, theme: "school",
        title: t("cw_map"), tag: (TH2.icon || "") + " " + (lang === "en" ? TH2.en : TH2.fr),
        deco: ["📚", "✏️", "🔤", "📖", "🖍️", "📝", "🎒", "💡", "🔍", "📐", "🧩", "📜"],
        onPlay: k => { newGame(lang, k); G.rerender(); }, onClose: () => { if (g.won) { newGame(lang, to); G.rerender(); } } });
    }
    const listBtns = [];
    // Clavier
    const kb = h("div", { className: "cwkb" });
    const rows = lang === "en" ? ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM⌫"] : ["AZERTYUIOP", "QSDFGHJKLM", "WXCVBN⌫"];
    rows.forEach(r => { const row = h("div", {}); [...r].forEach(L => { const b = h("button", { type: "button", textContent: L, className: L === "⌫" ? "wide" : "" }); b.onclick = () => type(L); row.append(b); }); kb.append(row); });
    const nav = h("div", { className: "cwnav" });
    const prev = G.btn("◀", () => nextWord(-1)), next = G.btn("▶", () => nextWord(1));
    nav.append(prev, clue, next);
    S.options = sh => {
      // Choix du thème : chaque thème a son propre chemin de 30 grilles
      sh.append(h("h3", { className: "shh", textContent: t("cw_theme") }));
      const box2 = h("div", { className: "cwthemes" });
      ((window.SoveeCrossThemes || {}).list || []).forEach(x => {
        const b = h("button", { type: "button", className: "cwth" + (x.key === theme ? " on" : "") });
        const lv = Math.min(MAXL, prog()[x.key] || 1);
        b.append(h("span", { className: "cwthi", textContent: x.icon }), h("span", { textContent: lang === "en" ? x.en : x.fr }), h("small", { textContent: t("gm_level", lv) }));
        b.onclick = () => { theme = x.key; SG.set("cross:theme", theme); document.querySelector("#layer").textContent = ""; newGame(lang); G.rerender(); };
        box2.append(b);
      });
      sh.append(box2);
      const mb = h("button", { type: "button", className: "btn full", style: "margin-top:12px", textContent: "🗺️ " + t("cw_mapBtn") });
      mb.onclick = () => { document.querySelector("#layer").textContent = ""; openMap(g.lvl, g.lvl, false); };
      sh.append(mb);
    };
    S.fresh = () => { newGame(lang, g.lvl); G.rerender(); };
    S.main.append(lvPill, track, nav, h("div", { className: "cwgridwrap" }, grid), kb);
    S.bar.append(G.btn("💡 " + t("cw_letter"), () => hint(false)), G.btn("🔎 " + t("cw_word"), () => hint(true)));
    draw();
    talk.say(g.won ? t("cw_found") : t("cw_start"), g.won ? "cheer" : "wow", g.won ? "up" : "wave");
  }
});
})();
