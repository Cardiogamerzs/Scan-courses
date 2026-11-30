// Pause WC : démineur. Les mines, c'est Black le pirate, un cœur pirate caché sous les cases !
(function () {
"use strict";
const SG = window.SoveeGames;
SG.text({
  mn_title: "Démineur", mn_sub: "Évite Black le pirate", mn_dig: "Creuser", mn_flag: "Drapeau", mn_help: "Touche une case pour creuser. Appui long (ou mode 🚩) pour poser un drapeau là où Black se cache.",
  mn_boom: "Arrr ! Black le pirate t'a eu 🏴‍☠️", mn_win: t => "Tous les pirates sont trouvés en " + t + " ! 🎉", mn_left: n => n + " pirates", mn_say: ["Prudence…", "Bien joué !", "Il se cache où, ce Black ?", "Pas de pirate ici 😅"]
}, {
  mn_title: "Minesweeper", mn_sub: "Avoid Black the pirate", mn_dig: "Dig", mn_flag: "Flag", mn_help: "Tap a cell to dig. Long press (or 🚩 mode) to flag where Black is hiding.",
  mn_boom: "Arrr! Black the pirate got you 🏴‍☠️", mn_win: t => "All pirates found in " + t + "! 🎉", mn_left: n => n + " pirates", mn_say: ["Careful…", "Nice!", "Where is Black hiding?", "No pirate here 😅"]
});
const CONF = { easy: { w: 8, h: 9, m: 10 }, medium: { w: 9, h: 12, m: 18 }, hard: { w: 10, h: 14, m: 30 } };
let level = SG.get("mines:lvl", "easy"), g = null, flagMode = false;
function fresh() { const c = CONF[level]; g = { w: c.w, h: c.h, m: c.m, mines: null, open: [], flag: [], t: 0, over: false, won: false, level }; }
function plant(safe) {
  const n = g.w * g.h, near = new Set();
  const sr = Math.floor(safe / g.w), sc = safe % g.w;
  for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { const r = sr + dr, c = sc + dc; if (r >= 0 && r < g.h && c >= 0 && c < g.w) near.add(r * g.w + c); }
  const cand = SG.shuffle([...Array(n).keys()].filter(i => !near.has(i)));
  g.mines = cand.slice(0, g.m);
}
const nbrs = i => { const r = Math.floor(i / g.w), c = i % g.w, o = []; for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { if (!dr && !dc) continue; const rr = r + dr, cc = c + dc; if (rr >= 0 && rr < g.h && cc >= 0 && cc < g.w) o.push(rr * g.w + cc); } return o; };
const isMine = i => g.mines.includes(i);
const count = i => nbrs(i).filter(isMine).length;

SG.add({
  key: "mines", color: "linear-gradient(135deg,#25262f,#e8335a)", title: () => SG.t("mn_title"), sub: () => SG.t("mn_sub"),
  info: () => { const b = SG.get("mines:best", {}); return b[level] ? "⏱️ " + SG.time(b[level]) : ""; },
  render(S, G) {
    const { h, t, art, sfx } = G;
    if (!g) { g = SG.get("mines:game", null); if (!g || g.level !== level) fresh(); }
    const save = () => SG.set("mines:game", g);
    const pirate = art.hero({ pirate: true, mood: "laugh", arms: "none", legs: false, size: 30 });
    const top = h("div", { className: "sutop" });
    const left = h("span", { className: "gpill" }), timer = h("span", { className: "gpill" });
    const face = h("button", { type: "button", className: "mnface" });
    face.onclick = () => { fresh(); save(); G.rerender(); };
    top.append(left, face, timer);
    const grid = h("div", { className: "mngrid" });
    grid.style.gridTemplateColumns = "repeat(" + g.w + ",1fr)";
    const cells = [];
    for (let i = 0; i < g.w * g.h; i++) {
      const cell = h("button", { type: "button", className: "mnc" });
      let timerLP = null, long = false;
      cell.addEventListener("pointerdown", () => { long = false; timerLP = setTimeout(() => { long = true; toggleFlag(i); if (navigator.vibrate) try { navigator.vibrate(30); } catch (e) {} }, 420); });
      const cancel = () => clearTimeout(timerLP);
      cell.addEventListener("pointerup", cancel); cell.addEventListener("pointerleave", cancel); cell.addEventListener("pointercancel", cancel);
      cell.addEventListener("contextmenu", e => e.preventDefault());
      cell.onclick = () => { if (long) { long = false; return; } if (flagMode) toggleFlag(i); else dig(i); };
      cells.push(cell); grid.append(cell);
    }
    const talk = S.talk;
    function draw() {
      cells.forEach((cell, i) => {
        const o = g.open.includes(i), f = g.flag.includes(i);
        cell.className = "mnc" + (o ? " open" : "") + (f ? " flag" : "");
        if (o && g.mines && isMine(i)) { cell.innerHTML = pirate; cell.classList.add("boom"); }
        else if (o) { const n = count(i); cell.textContent = n || ""; if (n) cell.classList.add("n" + n); }
        else if (g.over && g.mines && isMine(i) && !f) { cell.innerHTML = pirate; cell.classList.add("reveal"); }
        else if (f) cell.textContent = g.over && g.mines && !isMine(i) ? "❌" : "🚩";
        else cell.textContent = "";
      });
      left.innerHTML = ""; left.append(document.createTextNode("🏴‍☠️ " + Math.max(0, g.m - g.flag.length)));
      timer.textContent = "⏱️ " + SG.time(g.t);
      face.innerHTML = g.won ? art.hero({ size: 40, mood: "cheer", arms: "up", legs: false, glasses: true }) : g.over ? art.hero({ size: 40, pirate: true, mood: "laugh", arms: "none", legs: false }) : art.hero({ size: 40, mood: "happy", arms: "none", legs: false });
      modeB.innerHTML = flagMode ? "🚩 " + t("mn_flag") : "⛏️ " + t("mn_dig");
      modeB.classList.toggle("on", flagMode);
    }
    function toggleFlag(i) {
      if (g.over || g.open.includes(i)) return;
      g.flag = g.flag.includes(i) ? g.flag.filter(x => x !== i) : g.flag.concat(i);
      sfx("flag"); save(); draw();
    }
    function flood(i) {
      const st = [i];
      while (st.length) {
        const x = st.pop(); if (g.open.includes(x) || g.flag.includes(x)) continue;
        g.open.push(x);
        if (!isMine(x) && count(x) === 0) nbrs(x).forEach(y => { if (!g.open.includes(y)) st.push(y); });
      }
    }
    function dig(i) {
      if (g.over || g.flag.includes(i)) return;
      if (!g.mines) plant(i);
      if (g.open.includes(i)) {
        // Ouvre les voisins si le bon nombre de drapeaux est posé
        const n = count(i), fl = nbrs(i).filter(x => g.flag.includes(x)).length;
        if (!n || fl !== n) return;
        const closed = nbrs(i).filter(x => !g.open.includes(x) && !g.flag.includes(x));
        if (closed.some(isMine)) { closed.forEach(x => g.open.push(x)); lose(); return; }
        closed.forEach(flood);
      } else if (isMine(i)) { g.open.push(i); lose(); return; }
      else { const n0 = g.open.length; flood(i); sfx(g.open.length - n0 > 3 ? "slide" : "dig"); if (Math.random() < 0.12) talk.say(SG.pick(t("mn_say")), "happy", "thumb"); }
      if (g.open.length === g.w * g.h - g.m) win();
      save(); draw();
    }
    function lose() {
      g.over = true; save(); draw(); SG.lose("mines"); sfx("boom"); sfx("pirate");
      talk.say(t("mn_boom"), "sad", "down");
      setTimeout(() => G.finish({ title: t("gm_lost"), text: t("mn_boom"), won: false, art: art.hero({ pirate: true, mood: "laugh", arms: "hips", size: 100 }), again: () => { fresh(); save(); G.rerender(); } }), 700);
    }
    function win() {
      g.over = g.won = true;
      g.mines.forEach(m => { if (!g.flag.includes(m)) g.flag.push(m); });
      const best = SG.get("mines:best", {}); if (!best[g.level] || g.t < best[g.level]) { best[g.level] = g.t; SG.set("mines:best", best); }
      SG.win("mines");
      talk.say(t("mn_win", SG.time(g.t)), "cheer", "up");
      setTimeout(() => G.finish({ won: true, title: t("gm_won"), text: t("mn_win", SG.time(g.t)), art: art.hero({ size: 90, mood: "cheer", arms: "up", glasses: true }) + art.hero({ pirate: true, mood: "sad", arms: "down", size: 70 }), again: () => { fresh(); save(); G.rerender(); } }), 500);
    }
    const tick = setInterval(() => {
      if (!document.body.contains(grid)) { clearInterval(tick); return; }
      if (g.mines && !g.over && !document.hidden) { g.t++; timer.textContent = "⏱️ " + SG.time(g.t); }
    }, 1000);
    G.onLeave(() => { clearInterval(tick); save(); });
    const modeB = G.btn("", () => { flagMode = !flagMode; sfx("tap"); draw(); });
    S.diff = { cur: level, pick: k => { level = k; SG.set("mines:lvl", k); fresh(); save(); G.rerender(); } };
    S.fresh = () => { fresh(); save(); G.rerender(); };
    grid.style.width = "min(100cqw, calc((100cqh - 46px) * " + g.w + " / " + g.h + "))";
    S.main.append(top, grid);
    S.bar.append(modeB, G.btn("✨ " + t("gm_new"), S.fresh));
    draw();
    talk.say(t("mn_help"), "happy", "wave");
  }
});
})();
