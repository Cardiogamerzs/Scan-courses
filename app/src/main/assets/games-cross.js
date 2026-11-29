// Pause WC : mots croisés. Aide Sovée à trouver sa bouteille d'eau dans le coffre :
// plus la grille se remplit, plus Sovée avance ; grille finie = coffre ouvert et bouteille trouvée !
(function () {
"use strict";
const SG = window.SoveeGames;
SG.text({
  cw_title: "Mots croisés", cw_sub: "Aide Sovée à trouver sa bouteille d'eau", cw_across: "Horizontal", cw_down: "Vertical",
  cw_start: "Ma bouteille d'eau est dans ce coffre ! Remplis la grille pour l'ouvrir 🙏", cw_good: ["Bien vu !", "Encore un mot 💪", "On se rapproche du coffre !", "Je sens l'eau fraîche 💧", "Génial !"],
  cw_bad: "Hmm, ce mot n'est pas bon 🤔", cw_found: "Ma bouteille ! Merci, je meurs de soif 💧😄", cw_win: "Coffre ouvert : Sovée a retrouvé sa bouteille d'eau !",
  cw_letter: "Une lettre", cw_word: "Tout le mot", cw_sizeE: "6 mots, premières lettres données", cw_sizeM: "9 mots", cw_sizeH: "13 mots, plus long"
}, {
  cw_title: "Crossword", cw_sub: "Help Sovée find his water bottle", cw_across: "Across", cw_down: "Down",
  cw_start: "My water bottle is in this chest! Fill the grid to open it 🙏", cw_good: ["Nice!", "One more word 💪", "Getting closer to the chest!", "I can smell fresh water 💧", "Brilliant!"],
  cw_bad: "Hmm, that word isn't right 🤔", cw_found: "My bottle! Thanks, I'm so thirsty 💧😄", cw_win: "Chest open: Sovée found his water bottle!",
  cw_letter: "A letter", cw_word: "Whole word", cw_sizeE: "6 words, first letters given", cw_sizeM: "9 words", cw_sizeH: "13 words, longer"
});
const CONF = { easy: { n: 6, w: 9, h: 10 }, medium: { n: 9, w: 11, h: 12 }, hard: { n: 13, w: 12, h: 14 } };
function generate(list, level) {
  const cf = CONF[level];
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
  if (level === "easy") best.placed.forEach(p => cur[p.r + "," + p.c] = p.w[0]);
  return { words: best.placed, W: best.W, H: best.H, sol, cur, level, t: 0, hints: 0, sel: 0, pos: 0 };
}

let g = null, level = SG.get("cross:lvl", "easy");
const save = () => SG.set("cross:game", g);
const newGame = lang => { g = generate(window.SoveeCrossWords[lang === "en" ? "en" : "fr"], level); g.lang = lang; save(); };

SG.add({
  key: "cross", color: "linear-gradient(135deg,#f59f00,#e8335a)", title: () => SG.t("cw_title"), sub: () => SG.t("cw_sub"),
  render(body, G) {
    const { h, t, art, settings } = G;
    const lang = settings.lang === "en" ? "en" : "fr";
    if (!g) g = SG.get("cross:game", null);
    if (!g || !g.words || (g.lang || "fr") !== lang) newGame(lang);
    const cellsOf = p => Array.from({ length: p.w.length }, (_, k) => (p.r + (p.d ? k : 0)) + "," + (p.c + (p.d ? 0 : k)));
    const total = Object.keys(g.sol).length;
    // Parcours de Sovée jusqu'au coffre
    const track = h("div", { className: "cwtrack" });
    const walker = h("div", { className: "cwwalker" }), box = h("div", { className: "cwchest" });
    track.append(h("div", { className: "cwpath" }), walker, box);
    const clue = h("div", { className: "cwclue" });
    const grid = h("div", { className: "cwgrid" });
    grid.style.gridTemplateColumns = "repeat(" + g.W + ",1fr)";
    grid.style.width = "min(100%, " + g.W * 32 + "px)";
    const cells = {};
    const nums = {}; g.words.forEach(p => nums[p.r + "," + p.c] = p.n);
    for (let r = 0; r < g.H; r++) for (let c = 0; c < g.W; c++) {
      const k = r + "," + c;
      if (!g.sol[k]) { grid.append(h("div", { className: "cwx" })); continue; }
      const cell = h("button", { type: "button", className: "cwc" });
      cell.onclick = () => tapCell(k);
      cells[k] = cell; grid.append(cell);
    }
    const sayEl = h("div", { className: "cwsay" }); track.append(sayEl);
    const talk = { say: text => { sayEl.textContent = text; walker.classList.remove("gjump"); void walker.offsetWidth; walker.classList.add("gjump"); } };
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
      walker.innerHTML = art.hero({ size: 44, mood: g.won ? "cheer" : pct > 0.6 ? "happy" : "wow", arms: g.won ? "up" : "wave", glasses: false });
      walker.style.left = "calc(" + (g.won ? 72 : pct * 68) + "% )";
      box.innerHTML = art.chest(!!g.won, 54);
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
      g.cur[cs[g.pos]] = L;
      if (g.pos < cs.length - 1) g.pos++;
      after(p, was);
    }
    function after(p, was) {
      const cs = cellsOf(p);
      if (correctCount() === total) { win(); return; }
      if (!was && wordOk(p)) {
        talk.say(SG.pick(t("cw_good")), "cheer", "thumb");
        // mot suivant non fini
        const n = g.words.findIndex((w, i) => i > g.sel && !wordOk(w)); const any = n >= 0 ? n : g.words.findIndex(w => !wordOk(w));
        if (any >= 0) { g.sel = any; const c2 = cellsOf(g.words[any]); g.pos = Math.max(0, c2.findIndex(k => g.cur[k] !== g.sol[k])); }
      } else if (cs.every(k => g.cur[k]) && !wordOk(p)) {
        talk.say(t("cw_bad"), "wow", "down");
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
      talk.say(t("cw_found"), "cheer", "up");
      setTimeout(() => G.finish({ won: true, title: t("gm_won"), text: t("cw_win"),
        art: art.hero({ size: 110, mood: "cheer", arms: "thumb", glasses: true }) + art.chest(true, 90),
        again: () => { newGame(lang); G.rerender(); } }), 900);
    }
    // Liste des définitions
    const list = h("div", { className: "cwlist" }), listBtns = [];
    [0, 1].forEach(d => {
      list.append(h("h4", { textContent: d ? "↓ " + t("cw_down") : "→ " + t("cw_across") }));
      g.words.forEach((p, i) => { if (p.d !== d) return; const b = h("button", { type: "button" }, h("b", { textContent: p.n + ". " }), document.createTextNode(p.clue)); listBtns[i] = b; b.onclick = () => { g.sel = i; g.pos = Math.max(0, cellsOf(p).findIndex(k => !g.cur[k])); draw(); window.scrollTo({ top: 0, behavior: "smooth" }); }; list.append(b); });
    });
    // Clavier
    const kb = h("div", { className: "cwkb" });
    const rows = lang === "en" ? ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM⌫"] : ["AZERTYUIOP", "QSDFGHJKLM", "WXCVBN⌫"];
    rows.forEach(r => { const row = h("div", {}); [...r].forEach(L => { const b = h("button", { type: "button", textContent: L, className: L === "⌫" ? "wide" : "" }); b.onclick = () => type(L); row.append(b); }); kb.append(row); });
    const nav = h("div", { className: "cwnav" });
    const prev = G.btn("◀", () => nextWord(-1)), next = G.btn("▶", () => nextWord(1));
    nav.append(prev, clue, next);
    body.append(G.diff(level, k => { level = k; SG.set("cross:lvl", k); newGame(lang); G.rerender(); }),
      h("p", { className: "tip", style: "margin:6px 0 0", textContent: t(level === "easy" ? "cw_sizeE" : level === "medium" ? "cw_sizeM" : "cw_sizeH") }),
      track, nav, grid, kb,
      h("div", { className: "gbar" }, G.btn("💡 " + t("cw_letter"), () => hint(false)), G.btn("🔎 " + t("cw_word"), () => hint(true)), G.btn("✨ " + t("gm_new"), () => { newGame(lang); G.rerender(); })),
      list);
    draw();
    talk.say(g.won ? t("cw_found") : t("cw_start"), g.won ? "cheer" : "wow", g.won ? "up" : "wave");
  }
});
})();
