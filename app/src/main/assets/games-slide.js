// Pause WC : Surf'fun. Sur une rivière, fais glisser les troncs d'arbres pour libérer le passage :
// Sovée, sur sa planche de surf, doit sortir à droite pour attraper le légume qui l'attend.
(function () {
"use strict";
const SG = window.SoveeGames;
SG.text({
  sl_title: "Surf'fun", sl_sub: "Sovée surfe jusqu'au légume", sl_help: "Fais glisser les troncs (dans leur sens) pour que Sovée sorte à droite sur sa planche 🏄",
  sl_min: n => "Faisable en " + n + " coups", sl_win: (n, v) => "Bravo ! Sovée a attrapé " + v + " en " + n + " coups 😋", sl_next: "Niveau suivant", sl_reset: "Recommencer", sl_nextAuto: "Niveau suivant dans un instant…", sl_allDone: "Les 100 niveaux sont réussis, champion ! 🏆", sl_pick: "Rejouer un niveau",
  sl_hint: "Indice", sl_hintSay: "Essaie de bouger ce tronc-là 👉", sl_making: "Sovée prépare le niveau…", sl_say: ["Allez, pousse !", "On y est presque ?", "J'ai faim 😋", "Quelle vague ! 🌊", "Splash 💦"]
}, {
  sl_title: "Surf'fun", sl_sub: "Sovée surfs to the vegetable", sl_help: "Slide the logs (along their direction) so Sovée can surf out on the right 🏄",
  sl_min: n => "Solvable in " + n + " moves", sl_win: (n, v) => "Well done! Sovée grabbed " + v + " in " + n + " moves 😋", sl_next: "Next level", sl_reset: "Restart", sl_nextAuto: "Next level coming up…", sl_allDone: "All 100 levels done, champion! 🏆", sl_pick: "Replay a level",
  sl_hint: "Hint", sl_hintSay: "Try moving this log 👉", sl_making: "Sovée is preparing the level…", sl_say: ["Come on, push!", "Almost there?", "I'm hungry 😋", "What a wave! 🌊", "Splash 💦"]
});
const N = 6, ROW = 2;
const VEG = ["🥕", "🥦", "🍅", "🍆", "🌽", "🫑", "🥒", "🧅", "🥬", "🍠", "🫛", "🥔"];
// Bloc : { x, y, l (longueur), v (vertical) } ; bloc 0 = Sovée (horizontal, ligne 2)
function occ(bl, pos) {
  const g = new Int8Array(N * N).fill(-1);
  bl.forEach((b, i) => { const p = pos[i]; for (let k = 0; k < b.l; k++) { const x = b.v ? b.x : p + k, y = b.v ? p + k : b.y; g[y * N + x] = i; } });
  return g;
}
function succ(bl, pos) {
  const g = occ(bl, pos), out = [];
  bl.forEach((b, i) => {
    const p = pos[i];
    for (const dir of [-1, 1]) {
      for (let s = 1; s < N; s++) {
        const np = p + dir * s;
        if (np < 0 || np + b.l > N) break;
        const edge = dir < 0 ? np : np + b.l - 1;
        const cell = b.v ? edge * N + b.x : b.y * N + edge;
        if (g[cell] !== -1) break;
        const n = pos.slice(); n[i] = np; out.push([n, i, np]);
      }
    }
  });
  return out;
}
function solve(bl, pos, cap) {
  const goal = N - 2, start = pos.join(",");
  if (pos[0] === goal) return { n: 0, first: null };
  const seen = new Map([[start, null]]); let q = [pos], d = 0;
  while (q.length) {
    d++; const nq = [];
    for (const s of q) {
      for (const [n, i, np] of succ(bl, s)) {
        const k = n.join(","); if (seen.has(k)) continue;
        seen.set(k, [s.join(","), i, np]);
        if (n[0] === goal) {
          // remonte jusqu'au premier coup
          let cur = k, step = seen.get(cur);
          while (step && step[0] !== start) { cur = step[0]; step = seen.get(cur); }
          return { n: d, first: step ? [step[1], step[2]] : null };
        }
        nq.push(n);
      }
      if (seen.size > cap) return null;
    }
    q = nq;
  }
  return null;
}
// Niveaux tout prêts (games-slide-levels.js) : 100 par difficulté, du plus simple au plus dur
function makeLevel(diff, lvl) {
  const list = (window.SoveeSlideLevels || {})[diff] || [];
  const n = Math.max(1, Math.min(list.length, lvl));
  const [code, min] = list[n - 1].split(":");
  const bl = [], pos = [];
  for (let i = 0; i < code.length; i += 4) {
    const v = code[i] === "v", fixed = +code[i + 1], l = +code[i + 2], p = +code[i + 3];
    bl.push(v ? { x: fixed, y: 0, l, v } : { x: 0, y: fixed, l, v }); pos.push(p);
  }
  return { bl, start: pos.slice(), pos, min: +min, veg: VEG[(n * 7 + diff.length) % VEG.length], moves: 0, diff, lvl: n };
}
const MAXL = 100;
// Tronc d'arbre (SVG à la bonne proportion) : écorce, nœuds et cernes aux deux bouts
function trunk(l, v, seed) {
  const L = l * 100, k = seed * 37;
  let bark = "";
  for (let i = 0; i < l * 3; i++) { const x = 22 + ((i * 53 + k) % (L - 44)); bark += '<path d="M' + x + ' ' + (24 + (i * 7 + k) % 14) + 'q14 3 26 0" stroke="#5a3311" stroke-width="3" fill="none" stroke-linecap="round" opacity=".55"/>'; }
  const knot = '<ellipse cx="' + (L * 0.4 + (k % 30)) + '" cy="62" rx="7" ry="4.5" fill="#6b3d16" stroke="#4a2a0c" stroke-width="2"/>';
  const ring = cx => '<ellipse cx="' + cx + '" cy="50" rx="15" ry="38" fill="#e9c38f" stroke="#7a4a1c" stroke-width="3"/><ellipse cx="' + cx + '" cy="50" rx="9" ry="24" fill="none" stroke="#c4935a" stroke-width="2.5"/><ellipse cx="' + cx + '" cy="50" rx="3.5" ry="9" fill="#b07a40"/>';
  const g = '<rect x="10" y="12" width="' + (L - 20) + '" height="76" rx="30" fill="url(#slbark)" stroke="#4a2a0c" stroke-width="4"/>' +
    '<path d="M30 24H' + (L - 30) + '" stroke="#e0a868" stroke-width="5" stroke-linecap="round" opacity=".55"/>' + bark + knot + ring(L - 22) +
    '<path d="M24 22c-12 8 -12 48 0 56" stroke="#4a2a0c" stroke-width="3.5" fill="none"/>';
  const defs = '<defs><linearGradient id="slbark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b47a3f"/><stop offset=".5" stop-color="#8f5a29"/><stop offset="1" stop-color="#6a3f19"/></linearGradient></defs>';
  return v ? '<svg viewBox="0 0 100 ' + L + '" preserveAspectRatio="none">' + defs + '<g transform="translate(100 0) rotate(90)">' + g + "</g></svg>"
           : '<svg viewBox="0 0 ' + L + ' 100" preserveAspectRatio="none">' + defs + g + "</svg>";
}
// Planche de surf rouge avec un trait blanc au milieu
const BOARD = '<svg class="slsurf" viewBox="0 0 200 56" preserveAspectRatio="none"><ellipse cx="100" cy="47" rx="88" ry="7" fill="#0b4f7a" opacity=".35"/><path d="M40 38L30 52L50 40Z" fill="#7a0f14"/><path d="M6 26C6 16 30 10 100 10C150 10 182 14 196 22C190 32 168 40 100 40C30 40 6 36 6 26Z" fill="#b71d2a" stroke="#7a0f14" stroke-width="3.5" stroke-linejoin="round"/><path d="M8 23C10 15 34 11 100 11C150 11 180 15 192 21C178 27 150 31 100 31C34 31 10 29 8 23Z" fill="#e8333a"/><path d="M16 22C40 20 150 20 186 21" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M30 15C70 12 130 12 170 15" stroke="#ff8a95" stroke-width="3" stroke-linecap="round" fill="none" opacity=".8"/></svg>';

let diff = SG.get("slide:lvl", "easy"), g = null;
const levels = () => SG.get("slide:levels", { easy: 1, medium: 1, hard: 1 });
const save = () => SG.set("slide:game", g);

SG.add({
  key: "slide", color: "linear-gradient(135deg,#3fa9d6,#1b6ea0)", title: () => SG.t("sl_title"), sub: () => SG.t("sl_sub"),
  info: () => SG.t("gm_level", levels()[diff] || 1),
  render(S, G) {
    const { h, t, art, sfx } = G;
    S.diff = { cur: diff, pick: k => { diff = k; SG.set("slide:lvl", k); g = null; G.rerender(); } };
    if (!g) { const sv = SG.get("slide:game", null); if (sv && sv.diff === diff && sv.lvl === Math.min(MAXL, levels()[diff] || 1) && !sv.won) g = sv; }
    if (!g) { g = makeLevel(diff, levels()[diff] || 1); save(); }
    const info = h("div", { className: "sutop" }, h("span", { className: "gpill", textContent: "🌊 " + t("gm_level", g.lvl) + "/" + MAXL }), h("span", { className: "gpill mv" }), h("span", { className: "gpill", textContent: "🎯 " + g.min }));
    const mv = info.querySelector(".mv");
    const wrapB = h("div", { className: "slwrap" });
    const board = h("div", { className: "slboard" });
    const exit = h("div", { className: "slexit", textContent: g.veg });
    exit.style.top = (ROW * 100 / N) + "%";
    wrapB.append(board, exit);
    const els = g.bl.map((b, i) => {
      const el = h("div", { className: "slb" + (i === 0 ? " sovee" : " log") + (b.v ? " v" : " hz") });
      el.style.width = (b.v ? 1 : b.l) * 100 / N + "%"; el.style.height = (b.v ? b.l : 1) * 100 / N + "%";
      if (i === 0) el.innerHTML = BOARD + '<div class="slrider">' + art.hero({ size: 46, arms: "surf", surf: true, mood: "cheer", glasses: true }) + "</div>";
      else { el.innerHTML = '<div class="sllog">' + trunk(b.l, b.v, i) + "</div>"; el.firstChild.style.animationDelay = -(i * 0.37) + "s"; }
      board.append(el); return el;
    });
    const place = (i, p) => { const b = g.bl[i]; els[i].style.left = (b.v ? b.x : p) * 100 / N + "%"; els[i].style.top = (b.v ? p : b.y) * 100 / N + "%"; };
    const drawAll = () => { g.pos.forEach((p, i) => place(i, p)); mv.textContent = "👣 " + g.moves; };
    const talk = S.talk;
    // Ondes sur l'eau : petits cercles qui s'agrandissent là où un tronc ou la planche bouge
    function ripple(x, y, big) {
      const r = h("i", { className: "slrip" + (big ? " big" : "") }); r.style.left = x * 100 / N + "%"; r.style.top = y * 100 / N + "%";
      board.append(r); setTimeout(() => r.remove(), 1100);
    }
    function splash(i, from, to) {
      const b = g.bl[i], dir = Math.sign(to - from);
      // aux deux bouts du tronc + sillage derrière
      const lead = dir > 0 ? to + b.l : to, tail = dir > 0 ? to : to + b.l;
      const at = p => b.v ? [b.x + 0.5, p] : [p, b.y + 0.5];
      ripple(...at(lead), true); ripple(...at(tail)); setTimeout(() => ripple(...at(tail - dir * 0.6)), 160);
      if (i === 0) { const el = els[0]; el.classList.remove("rev", "fwd"); void el.offsetWidth; el.classList.add(dir > 0 ? "fwd" : "rev"); for (let k = 0; k < 6; k++) { const d = h("i", { className: "sldrop" }); const [x, y] = at(tail); d.style.left = x * 100 / N + "%"; d.style.top = (y + (Math.random() - 0.5) * 0.6) * 100 / N + "%"; d.style.setProperty("--dx", (-dir * (10 + Math.random() * 26)) + "px"); d.style.setProperty("--dy", (-8 - Math.random() * 20) + "px"); board.append(d); setTimeout(() => d.remove(), 700); } }
    }
    // Glisser un bloc
    els.forEach((el, i) => {
      el.addEventListener("pointerdown", e => {
        if (g.won) return;
        e.preventDefault(); el.setPointerCapture(e.pointerId);
        const b = g.bl[i], cell = board.clientWidth / N, start = g.pos[i], o = occ(g.bl, g.pos);
        let lo = start, hi = start;
        while (lo - 1 >= 0 && o[b.v ? (lo - 1) * N + b.x : b.y * N + lo - 1] === -1) lo--;
        while (hi + b.l < N && o[b.v ? (hi + b.l) * N + b.x : b.y * N + hi + b.l] === -1) hi++;
        const p0 = b.v ? e.clientY : e.clientX;
        el.classList.add("drag"); ripple(b.v ? b.x + 0.5 : start + b.l / 2, b.v ? start + b.l / 2 : b.y + 0.5);
        const move = ev => { const d = ((b.v ? ev.clientY : ev.clientX) - p0) / cell; const np = Math.max(lo, Math.min(hi, start + d)); if (b.v) el.style.top = np * 100 / N + "%"; else el.style.left = np * 100 / N + "%"; el._np = np; };
        const up = () => {
          el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up);
          el.classList.remove("drag");
          const np = Math.round(el._np != null ? el._np : start); el._np = null;
          if (np !== start) { splash(i, start, np); g.pos[i] = np; g.moves++; sfx(i === 0 ? "slide" : "wood"); save(); if (Math.random() < 0.15) talk.say(SG.pick(t("sl_say")), "cheer", "thumb"); }
          drawAll();
          if (g.pos[0] === N - 2) win();
        };
        el.addEventListener("pointermove", move); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
      });
    });
    function win() {
      g.won = true; save();
      els[0].classList.add("out"); els[0].style.left = "100%"; for (let k = 0; k < 4; k++) setTimeout(() => ripple(4 + k * 0.6, ROW + 0.5, k % 2 === 0), k * 140);
      exit.classList.add("eaten"); sfx("slide"); setTimeout(() => sfx("crunch"), 550);
      const L = levels(), last = g.lvl >= MAXL, next = Math.min(MAXL, g.lvl + 1); L[diff] = Math.max(L[diff] || 1, next); SG.set("slide:levels", L);
      SG.win("slide");
      const msg = t("sl_win", g.moves, g.veg) + (last ? " " + t("sl_allDone") : "");
      talk.say(msg, "cheer", "up");
      // Pas de bouton : le niveau suivant arrive tout seul
      setTimeout(() => G.finish({ won: true, title: last ? t("sl_allDone") : t("gm_won"), text: last ? msg : t("sl_nextAuto"), auto: 2300,
        art: art.hero({ size: 90, mood: "cheer", arms: "up", glasses: true }) + '<span style="font-size:56px">' + g.veg + "</span>",
        again: () => { g = makeLevel(diff, next); save(); G.rerender(); } }), 650);
    }
    const hint = G.btn("💡 " + t("sl_hint"), () => {
      if (g.won) return;
      const s = solve(g.bl, g.pos, 80000); if (!s || !s.first) return;
      const [i, np] = s.first; els.forEach(e => e.classList.remove("hint")); void els[i].offsetWidth; els[i].classList.add("hint"); setTimeout(() => els[i].classList.remove("hint"), 2100);
      talk.say(t("sl_hintSay") + (np > g.pos[i] ? (g.bl[i].v ? " ⬇️" : " ➡️") : (g.bl[i].v ? " ⬆️" : " ⬅️")), "wink", "thumb");
    });
    const reset = G.btn("↺ " + t("sl_reset"), () => { g.pos = g.start.slice(); g.moves = 0; g.won = false; save(); G.rerender(); });
    S.options = sh => {
      // Rejouer un niveau déjà réussi
      const L = levels()[diff] || 1;
      sh.append(h("h3", { className: "shh", textContent: "🏄 " + t("sl_pick") }));
      const row = h("div", { className: "sllv" });
      for (let n = 1; n <= Math.min(MAXL, L); n++) { const b = h("button", { type: "button", className: "sllvb" + (n === g.lvl ? " on" : ""), textContent: String(n) }); b.onclick = () => { g = makeLevel(diff, n); save(); document.querySelector("#layer").textContent = ""; G.rerender(); }; row.append(b); }
      sh.append(row);
    };
    S.main.append(info, wrapB);
    S.bar.append(hint, reset);
    drawAll();
    talk.say(t("sl_help") + " " + t("sl_min", g.min) + ".", "happy", "wave");
    if (g.won) { els[0].style.left = "100%"; els[0].classList.add("out"); }
  }
});
})();
