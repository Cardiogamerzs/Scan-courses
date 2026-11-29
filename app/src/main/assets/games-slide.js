// Pause WC : puzzle de bâtons de bois coulissants. Fais glisser les bâtons pour libérer le passage :
// Sovée doit sortir à droite pour attraper le légume qui l'attend.
(function () {
"use strict";
const SG = window.SoveeGames;
SG.text({
  sl_title: "Bâtons coulissants", sl_sub: "Libère le chemin jusqu'au légume", sl_help: "Fais glisser les bâtons de bois (dans leur sens) pour que Sovée sorte à droite.",
  sl_min: n => "Faisable en " + n + " coups", sl_win: (n, v) => "Bravo ! Sovée a attrapé " + v + " en " + n + " coups 😋", sl_next: "Niveau suivant", sl_reset: "Recommencer",
  sl_hint: "Indice", sl_hintSay: "Essaie de bouger ce bâton-là 👉", sl_making: "Sovée prépare le niveau…", sl_say: ["Allez, pousse !", "On y est presque ?", "J'ai faim 😋", "Hop hop hop !"]
}, {
  sl_title: "Sliding sticks", sl_sub: "Clear the way to the vegetable", sl_help: "Slide the wooden sticks (along their direction) so Sovée can exit on the right.",
  sl_min: n => "Solvable in " + n + " moves", sl_win: (n, v) => "Well done! Sovée grabbed " + v + " in " + n + " moves 😋", sl_next: "Next level", sl_reset: "Restart",
  sl_hint: "Hint", sl_hintSay: "Try moving this stick 👉", sl_making: "Sovée is preparing the level…", sl_say: ["Come on, push!", "Almost there?", "I'm hungry 😋", "Hop hop hop!"]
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
const RANGE = { easy: [3, 7], medium: [8, 14], hard: [15, 60] };
// Tous les états atteignables depuis une position, puis distance de chacun à la sortie (BFS depuis les états gagnés) :
// on choisit comme départ un état dont le nombre minimal de coups tombe dans la bonne difficulté.
function hardest(bl, pos, cap, lo, hi, r) {
  const goal = N - 2, all = new Map(), q = [pos]; all.set(pos.join(","), pos);
  for (let i = 0; i < q.length; i++) {
    for (const [n] of succ(bl, q[i])) { const k = n.join(","); if (!all.has(k)) { all.set(k, n); q.push(n); if (all.size > cap) return null; } }
  }
  const dist = new Map(); let fr = [];
  all.forEach((p, k) => { if (p[0] === goal) { dist.set(k, 0); fr.push(p); } });
  if (!fr.length) return null;
  let d = 0, last = [];
  while (fr.length) {
    d++; const nf = [];
    for (const p of fr) for (const [n] of succ(bl, p)) { const k = n.join(","); if (!dist.has(k)) { dist.set(k, d); nf.push(n); } }
    if (nf.length) last = nf.map(p => [p, d]);
    fr = nf;
  }
  // Sovée ne doit pas déjà voir la sortie (sinon trop simple)
  const inRange = []; let maxD = 0;
  dist.forEach((v, k) => { if (v >= lo && v <= hi) inRange.push(k); if (v > maxD) maxD = v; });
  if (inRange.length) { const k = inRange[Math.floor(r() * inRange.length)]; return { pos: all.get(k), n: dist.get(k) }; }
  const k = [...dist.entries()].find(e => e[1] === maxD)[0];
  return { pos: all.get(k), n: maxD };
}
function makeLevel(diff, lvl) {
  const r = SG.rng(((["easy", "medium", "hard"].indexOf(diff) + 1) * 100003 + lvl * 7919) >>> 0);
  const [lo, hi] = RANGE[diff];
  let best = null; const t0 = Date.now();
  for (let a = 0; a < 120 && Date.now() - t0 < 2500; a++) {
    const bl = [{ x: 0, y: ROW, l: 2, v: false }], pos = [Math.floor(r() * 2)];
    const nb = diff === "easy" ? 6 + Math.floor(r() * 3) : diff === "medium" ? 8 + Math.floor(r() * 3) : 10 + Math.floor(r() * 3);
    let tries = 0;
    while (bl.length < nb + 1 && tries++ < 200) {
      const v = r() < 0.55, l = r() < 0.72 ? 2 : 3;
      const fixed = Math.floor(r() * N), p = Math.floor(r() * (N - l + 1));
      if (!v && fixed === ROW) continue;
      const b = v ? { x: fixed, y: 0, l, v } : { x: 0, y: fixed, l, v };
      const g = occ(bl, pos); let ok = true;
      for (let k = 0; k < l; k++) { const x = v ? fixed : p + k, y = v ? p + k : fixed; if (g[y * N + x] !== -1) { ok = false; break; } }
      if (!ok) continue;
      bl.push(b); pos.push(p);
    }
    const s = hardest(bl, pos, 25000, lo, hi, r);
    if (!s || s.n < 2) continue;
    const score = s.n >= lo && s.n <= hi ? 1000 + (diff === "hard" ? s.n : 0) : -Math.abs(s.n - lo);
    if (!best || score > best.score) best = { bl, pos: s.pos, min: s.n, score };
    if (s.n >= lo && s.n <= hi && (diff !== "hard" || s.n >= 18)) break;
  }
  best.veg = VEG[Math.floor(r() * VEG.length)];
  return { bl: best.bl, start: best.pos.slice(), pos: best.pos.slice(), min: best.min, veg: best.veg, moves: 0, diff, lvl };
}

let diff = SG.get("slide:lvl", "easy"), g = null;
const levels = () => SG.get("slide:levels", { easy: 1, medium: 1, hard: 1 });
const save = () => SG.set("slide:game", g);

SG.add({
  key: "slide", color: "linear-gradient(135deg,#b8763a,#7cc242)", title: () => SG.t("sl_title"), sub: () => SG.t("sl_sub"),
  info: () => SG.t("gm_level", levels()[diff] || 1),
  render(body, G) {
    const { h, t, art } = G;
    const head = h("div", {});
    head.append(G.diff(diff, k => { diff = k; SG.set("slide:lvl", k); g = null; G.rerender(); }));
    body.append(head);
    if (!g) { const sv = SG.get("slide:game", null); if (sv && sv.diff === diff && sv.lvl === levels()[diff]) g = sv; }
    if (!g) {
      const wait = h("p", { className: "tip", textContent: t("sl_making") }); body.append(wait);
      setTimeout(() => { g = makeLevel(diff, levels()[diff] || 1); save(); if (document.body.contains(wait)) G.rerender(); }, 30);
      return;
    }
    const info = h("div", { className: "sutop" }, h("span", { className: "gpill", textContent: "🪵 " + t("gm_level", g.lvl) }), h("span", { className: "gpill mv" }), h("span", { className: "gpill", textContent: "🎯 " + t("sl_min", g.min) }));
    const mv = info.querySelector(".mv");
    const wrapB = h("div", { className: "slwrap" });
    const board = h("div", { className: "slboard" });
    const exit = h("div", { className: "slexit", textContent: g.veg });
    exit.style.top = (ROW * 100 / N) + "%";
    wrapB.append(board, exit);
    const els = g.bl.map((b, i) => {
      const el = h("div", { className: "slb" + (i === 0 ? " sovee" : "") + (b.v ? " v" : " hz") });
      el.style.width = (b.v ? 1 : b.l) * 100 / N + "%"; el.style.height = (b.v ? b.l : 1) * 100 / N + "%";
      if (i === 0) el.innerHTML = art.hero({ size: 46, arms: "up", mood: "cheer", legs: false });
      board.append(el); return el;
    });
    const place = (i, p) => { const b = g.bl[i]; els[i].style.left = (b.v ? b.x : p) * 100 / N + "%"; els[i].style.top = (b.v ? p : b.y) * 100 / N + "%"; };
    const drawAll = () => { g.pos.forEach((p, i) => place(i, p)); mv.textContent = "👣 " + g.moves + " " + t("gm_moves").toLowerCase(); };
    const talk = G.talker({ size: 54 });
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
        el.classList.add("drag");
        const move = ev => { const d = ((b.v ? ev.clientY : ev.clientX) - p0) / cell; const np = Math.max(lo, Math.min(hi, start + d)); if (b.v) el.style.top = np * 100 / N + "%"; else el.style.left = np * 100 / N + "%"; el._np = np; };
        const up = () => {
          el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up);
          el.classList.remove("drag");
          const np = Math.round(el._np != null ? el._np : start); el._np = null;
          if (np !== start) { g.pos[i] = np; g.moves++; save(); if (Math.random() < 0.15) talk.say(SG.pick(t("sl_say")), "cheer", "thumb"); }
          drawAll();
          if (g.pos[0] === N - 2) win();
        };
        el.addEventListener("pointermove", move); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
      });
    });
    function win() {
      g.won = true; save();
      els[0].classList.add("out"); els[0].style.left = "100%";
      exit.classList.add("eaten");
      const L = levels(); L[diff] = (L[diff] || 1) + 1; SG.set("slide:levels", L);
      SG.win("slide");
      const msg = t("sl_win", g.moves, g.veg);
      talk.say(msg, "cheer", "up");
      setTimeout(() => G.finish({ won: true, title: t("gm_won"), text: msg, againLabel: t("sl_next"),
        art: art.hero({ size: 110, mood: "cheer", arms: "up", glasses: true }) + '<span style="font-size:64px">' + g.veg + "</span>",
        again: () => { g = null; G.rerender(); } }), 700);
    }
    const hint = G.btn("💡 " + t("sl_hint"), () => {
      if (g.won) return;
      const s = solve(g.bl, g.pos, 80000); if (!s || !s.first) return;
      const [i, np] = s.first; els.forEach(e => e.classList.remove("hint")); void els[i].offsetWidth; els[i].classList.add("hint"); setTimeout(() => els[i].classList.remove("hint"), 2100);
      talk.say(t("sl_hintSay") + (np > g.pos[i] ? (g.bl[i].v ? " ⬇️" : " ➡️") : (g.bl[i].v ? " ⬆️" : " ⬅️")), "wink", "thumb");
    });
    const reset = G.btn("↺ " + t("sl_reset"), () => { g.pos = g.start.slice(); g.moves = 0; g.won = false; save(); G.rerender(); });
    const skip = G.btn("⏭️ " + t("sl_next"), () => { g = null; const L = levels(); if (g === null) { L[diff] = (L[diff] || 1) + 1; SG.set("slide:levels", L); } G.rerender(); });
    body.append(info, wrapB, h("div", { className: "gbar" }, hint, reset, skip), talk);
    drawAll();
    talk.say(t("sl_help"), "happy", "wave");
    if (g.won) { els[0].style.left = "100%"; els[0].classList.add("out"); }
  }
});
})();
