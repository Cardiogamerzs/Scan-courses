// Pause WC : sudoku, avec Sovée à droite qui encourage.
(function () {
"use strict";
const SG = window.SoveeGames;
SG.text({
  su_title: "Sudoku", su_sub: "Sovée t'encourage", su_notes: "Notes", su_erase: "Effacer", su_start: "C'est parti ! Je suis avec toi 💪",
  su_cheer: ["Super !", "Bien joué 😄", "Tu gères !", "Allez, on continue !", "Trop fort 💪", "Yes !", "Ça avance bien !", "Concentration de champion 🧠", "Je savais que tu trouverais 😎", "Encore un ! 🎉"],
  su_oops: ["Oups, ce chiffre est déjà là 😅", "Hmm, regarde la ligne et la colonne 👀", "Pas tout à fait… on réessaie ?", "Presque ! Vérifie le carré 🔎"],
  su_rowDone: "Une ligne complète ! 🎯", su_boxDone: "Un carré entier, bravo 🟥", su_half: "La moitié est faite, courage !", su_almost: "Plus que quelques cases 🔥",
  su_win: t => "Grille terminée en " + t + " ! 🏆", su_hintSay: "Regarde ici 👉 c'est un bon début", su_errors: n => n + (n > 1 ? " erreurs" : " erreur")
}, {
  su_title: "Sudoku", su_sub: "Sovée cheers you on", su_notes: "Notes", su_erase: "Erase", su_start: "Let's go! I'm with you 💪",
  su_cheer: ["Great!", "Well done 😄", "You rock!", "Keep going!", "So strong 💪", "Yes!", "Nice progress!", "Champion focus 🧠", "I knew you'd find it 😎", "One more! 🎉"],
  su_oops: ["Oops, that number is already there 😅", "Hmm, check the row and column 👀", "Not quite… try again?", "Almost! Check the box 🔎"],
  su_rowDone: "A full row! 🎯", su_boxDone: "A full box, well done 🟥", su_half: "Halfway there, keep it up!", su_almost: "Just a few cells left 🔥",
  su_win: t => "Grid solved in " + t + "! 🏆", su_hintSay: "Look here 👉 it's a good start", su_errors: n => n + (n > 1 ? " mistakes" : " mistake")
});
// Génération : grille complète aléatoire, puis on retire des cases tant que la solution reste unique
function solveCount(g, limit) {
  let count = 0;
  const rows = new Array(9).fill(0), cols = new Array(9).fill(0), boxes = new Array(9).fill(0);
  for (let i = 0; i < 81; i++) if (g[i]) { const b = 1 << g[i], r = (i / 9) | 0, c = i % 9; rows[r] |= b; cols[c] |= b; boxes[((r / 3) | 0) * 3 + ((c / 3) | 0)] |= b; }
  const rec = () => {
    let best = -1, bestMask = 0, bestN = 10;
    for (let i = 0; i < 81; i++) {
      if (g[i]) continue;
      const r = (i / 9) | 0, c = i % 9, m = ~(rows[r] | cols[c] | boxes[((r / 3) | 0) * 3 + ((c / 3) | 0)]) & 0x3FE;
      let n = 0; for (let x = m; x; x &= x - 1) n++;
      if (n < bestN) { bestN = n; best = i; bestMask = m; if (n <= 1) break; }
    }
    if (best < 0) { count++; return count >= limit; }
    if (!bestN) return false;
    const r = (best / 9) | 0, c = best % 9, bx = ((r / 3) | 0) * 3 + ((c / 3) | 0);
    for (let v = 1; v <= 9; v++) {
      if (!(bestMask & (1 << v))) continue;
      g[best] = v; rows[r] |= 1 << v; cols[c] |= 1 << v; boxes[bx] |= 1 << v;
      const stop = rec();
      g[best] = 0; rows[r] &= ~(1 << v); cols[c] &= ~(1 << v); boxes[bx] &= ~(1 << v);
      if (stop) return true;
    }
    return false;
  };
  rec();
  return count;
}
function fullGrid() {
  const g = new Array(81).fill(0);
  const ok = (i, v) => { const r = (i / 9) | 0, c = i % 9; for (let k = 0; k < 9; k++) { if (g[r * 9 + k] === v || g[k * 9 + c] === v) return false; } const br = r - r % 3, bc = c - c % 3; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) if (g[(br + a) * 9 + bc + b] === v) return false; return true; };
  const fill = i => { if (i === 81) return true; for (const v of SG.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9])) { if (ok(i, v)) { g[i] = v; if (fill(i + 1)) return true; g[i] = 0; } } return false; };
  fill(0); return g;
}
function makePuzzle(level) {
  const sol = fullGrid(), puz = sol.slice();
  const target = level === "easy" ? 40 : level === "medium" ? 32 : 26;
  let givens = 81;
  for (const i of SG.shuffle([...Array(81).keys()])) {
    if (givens <= target) break;
    const v = puz[i]; puz[i] = 0;
    if (solveCount(puz.slice(), 2) !== 1) puz[i] = v; else givens--;
  }
  return { sol, puz, cur: puz.slice(), notes: {}, level, t: 0, err: 0, hints: 0 };
}

let g = null, level = SG.get("sudoku:lvl", "easy"), sel = -1, notes = false;
const save = () => SG.set("sudoku:game", g);
SG.add({
  key: "sudoku", color: "linear-gradient(135deg,#4dabf7,#e8335a)", title: () => SG.t("su_title"), sub: () => SG.t("su_sub"),
  info: () => { const b = SG.get("sudoku:best", {}); return b[level] ? "⏱️ " + SG.time(b[level]) : ""; },
  render(S, G) {
    const { h, t, sfx } = G;
    if (!g) { g = SG.get("sudoku:game", null); if (!g || !g.sol) g = makePuzzle(level); }
    const talk = S.talk;
    const top = h("div", { className: "sutop" });
    const timer = h("span", { className: "gpill" }), errs = h("span", { className: "gpill" });
    top.append(timer, errs);
    const grid = h("div", { className: "sugrid" }), cells = [];
    for (let i = 0; i < 81; i++) {
      const r = (i / 9) | 0, c = i % 9;
      const cell = h("button", { type: "button", className: "suc" + (c % 3 === 2 && c < 8 ? " br" : "") + (r % 3 === 2 && r < 8 ? " bb" : "") });
      cell.onclick = () => { sel = i; sfx("tap"); draw(); };
      cells.push(cell); grid.append(cell);
    }
    const pad = h("div", { className: "supad" });
    for (let v = 1; v <= 9; v++) { const b = h("button", { type: "button", className: "sun", textContent: String(v) }); b.onclick = () => put(v); pad.append(b); }
    const noteB = G.btn("✏️ " + t("su_notes"), () => { notes = !notes; sfx("tap"); noteB.setAttribute("aria-pressed", String(notes)); noteB.classList.toggle("on", notes); });
    const eraseB = G.btn("⌫ " + t("su_erase"), () => put(0));
    const hintB = G.btn("💡 " + t("gm_hint"), hint);
    const newB = G.btn("✨ " + t("gm_new"), () => { g = makePuzzle(level); sel = -1; save(); G.rerender(); });
    const say = (arr, mood, arms) => { const l = t(arr); talk.say(Array.isArray(l) ? SG.pick(l) : l, mood, arms); };
    function conflicts(i, v) {
      const r = (i / 9) | 0, c = i % 9, br = r - r % 3, bc = c - c % 3;
      for (let k = 0; k < 9; k++) { if (k !== c && g.cur[r * 9 + k] === v) return true; if (k !== r && g.cur[k * 9 + c] === v) return true; }
      for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) { const j = (br + a) * 9 + bc + b; if (j !== i && g.cur[j] === v) return true; }
      return false;
    }
    function draw() {
      const sv = sel >= 0 ? g.cur[sel] : 0, sr = (sel / 9) | 0, sc = sel % 9;
      cells.forEach((cell, i) => {
        const v = g.cur[i], r = (i / 9) | 0, c = i % 9, given = !!g.puz[i];
        cell.classList.toggle("given", given);
        cell.classList.toggle("sel", i === sel);
        cell.classList.toggle("peer", sel >= 0 && i !== sel && (r === sr || c === sc || ((r / 3) | 0) === ((sr / 3) | 0) && ((c / 3) | 0) === ((sc / 3) | 0)));
        cell.classList.toggle("same", !!sv && v === sv && i !== sel);
        cell.classList.toggle("bad", !!v && !given && v !== g.sol[i]);
        if (v) cell.textContent = String(v);
        else { const n = g.notes[i] || []; cell.innerHTML = n.length ? '<span class="sunotes">' + [1, 2, 3, 4, 5, 6, 7, 8, 9].map(x => "<i>" + (n.includes(x) ? x : "") + "</i>").join("") + "</span>" : ""; }
      });
      timer.textContent = "⏱️ " + SG.time(g.t); errs.textContent = "❌ " + t("su_errors", g.err);
      [...pad.children].forEach((b, k) => { const v = k + 1; b.classList.toggle("done", g.cur.filter((x, i) => x === v && x === g.sol[i]).length >= 9); });
    }
    function filled() { return g.cur.filter((v, i) => v && v === g.sol[i]).length; }
    function put(v) {
      if (sel < 0 || g.puz[sel] || g.won) return;
      if (notes && v) { sfx("letter"); const n = g.notes[sel] || []; g.notes[sel] = n.includes(v) ? n.filter(x => x !== v) : n.concat(v); g.cur[sel] = 0; save(); draw(); return; }
      const before = filled();
      g.cur[sel] = v; delete g.notes[sel];
      if (v && v !== g.sol[sel]) { g.err++; sfx("bad"); say("su_oops", "wow", "down"); }
      else if (!v) sfx("tap");
      else if (v) {
        // nettoie les notes de la ligne, colonne, carré
        const r = (sel / 9) | 0, c = sel % 9;
        Object.keys(g.notes).forEach(k => { const i = +k, rr = (i / 9) | 0, cc = i % 9; if (rr === r || cc === c || (((rr / 3) | 0) === ((r / 3) | 0) && ((cc / 3) | 0) === ((c / 3) | 0))) g.notes[k] = g.notes[k].filter(x => x !== v); });
        const n = filled(), empty = 81 - n;
        const rowDone = [...Array(9).keys()].every(k => g.cur[r * 9 + k] === g.sol[r * 9 + k]);
        const br = r - r % 3, bc = c - c % 3, boxDone = [0, 1, 2].every(a => [0, 1, 2].every(b => g.cur[(br + a) * 9 + bc + b] === g.sol[(br + a) * 9 + bc + b]));
        if (n === 81) { win(); save(); draw(); return; }
        sfx(boxDone || rowDone ? "word" : "good");
        if (boxDone) say("su_boxDone", "cheer", "up");
        else if (rowDone) say("su_rowDone", "cheer", "up");
        else if (empty <= 5 && before !== n) say("su_almost", "cheer", "thumb");
        else if (n >= 61 && before < 61 && level !== "easy") say("su_half", "happy", "thumb");
        else if (Math.random() < 0.45) say("su_cheer", Math.random() < 0.5 ? "cheer" : "happy", "thumb");
      }
      save(); draw();
    }
    function hint() {
      if (g.won) return;
      // Case la plus facile : celle qui a le moins de possibilités
      let best = -1, bn = 10;
      for (let i = 0; i < 81; i++) {
        if (g.cur[i] === g.sol[i]) continue;
        let n = 0; for (let v = 1; v <= 9; v++) if (!conflicts(i, v)) n++;
        if (n < bn) { bn = n; best = i; }
      }
      if (best < 0) return;
      sel = best; g.cur[best] = g.sol[best]; delete g.notes[best]; g.hints++; sfx("good");
      talk.say(t("su_hintSay"), "wink", "thumb");
      if (filled() === 81) win();
      save(); draw();
    }
    function win() {
      g.won = true;
      const best = SG.get("sudoku:best", {}); if (!best[g.level] || g.t < best[g.level]) { best[g.level] = g.t; SG.set("sudoku:best", best); }
      SG.win("sudoku");
      talk.say(t("su_win", SG.time(g.t)), "cheer", "up");
      G.finish({ won: true, title: t("gm_won"), text: t("su_win", SG.time(g.t)), art: G.art.hero({ size: 100, mood: "cheer", arms: "up", glasses: true }),
        again: () => { g = makePuzzle(level); sel = -1; save(); G.rerender(); } });
    }
    const tick = setInterval(() => {
      if (!document.body.contains(grid)) { clearInterval(tick); return; }
      if (!g.won && !document.hidden) { g.t++; timer.textContent = "⏱️ " + SG.time(g.t); if (g.t % 10 === 0) save(); }
    }, 1000);
    G.onLeave(() => { clearInterval(tick); save(); });
    S.diff = { cur: level, pick: k => { level = k; SG.set("sudoku:lvl", k); g = makePuzzle(k); sel = -1; save(); G.rerender(); } };
    S.fresh = () => { g = makePuzzle(level); sel = -1; save(); G.rerender(); };
    S.main.append(top, h("div", { className: "suarea" }, grid, pad));
    S.bar.append(noteB, eraseB, hintB);
    draw();
    talk.say(g.won ? t("su_win", SG.time(g.t)) : t("su_start"), g.won ? "cheer" : "happy", g.won ? "up" : "thumb");
  }
});
})();
