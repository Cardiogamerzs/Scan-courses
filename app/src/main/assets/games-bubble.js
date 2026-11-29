// Pause WC : Fruit'zip (tir de bulles) en plein écran. Sovée tient le lance-pierre : tire l'élastique vers le bas pour viser, lâche pour tirer.
// Chaque niveau a un quota de bulles : de nouvelles rangées arrivent jusqu'au quota, et on gagne quand tout est éclaté.
// Après une victoire, Sovée avance sur le chemin des niveaux (carte façon potager).
(function () {
"use strict";
const SG = window.SoveeGames;
SG.text({
  bb_title: "Fruit'zip", bb_sub: "Sovée tire les fruits à l'élastique", bb_help: "Tire l'élastique vers le bas pour viser, puis lâche ! Le bouton ⇄ échange la boule.",
  bb_lose: n => "Les bulles sont arrivées en bas… " + n + " points", bb_say: ["Joli tir !", "Splash 💦", "Combo !", "En plein dans le mille 🎯", "Waouh !"],
  bb_drop: "Une rangée arrive !", bb_combo: "COMBO", bb_super: "SUPER !", bb_mega: "MÉGA COMBO !", bb_lost: "Combo perdu…",
  bb_lvWin: (n, s) => "Niveau " + n + " réussi ! " + s + " points 🎉", bb_retry: "Réessayer", bb_all: "Les 100 niveaux sont réussis, champion ! 🏆",
  bb_bonus: { 20: "💣 BOMBE !", 21: "🌈 ARC-EN-CIEL !", 22: "⚡ ÉCLAIR !" },
  bb_map: "Le chemin de Sovée", bb_mapBtn: "Carte des niveaux", bb_play: n => "▶ Jouer le niveau " + n, bb_last: "Dernière rangée !", bb_clear: "Plus de nouvelles bulles : vide l'écran !",
  bb_lv: "Niv."
}, {
  bb_title: "Fruit'zip", bb_sub: "Sovée slings fruit bubbles", bb_help: "Pull the band down to aim, then let go! The ⇄ button swaps the ball.",
  bb_lose: n => "The bubbles reached the bottom… " + n + " points", bb_say: ["Nice shot!", "Splash 💦", "Combo!", "Bullseye 🎯", "Wow!"],
  bb_drop: "A row is coming!", bb_combo: "COMBO", bb_super: "SUPER!", bb_mega: "MEGA COMBO!", bb_lost: "Combo lost…",
  bb_lvWin: (n, s) => "Level " + n + " cleared! " + s + " points 🎉", bb_retry: "Try again", bb_all: "All 100 levels done, champion! 🏆",
  bb_bonus: { 20: "💣 BOMB!", 21: "🌈 RAINBOW!", 22: "⚡ LIGHTNING!" },
  bb_map: "Sovée's path", bb_mapBtn: "Level map", bb_play: n => "▶ Play level " + n, bb_last: "Last row!", bb_clear: "No more new bubbles: clear the screen!",
  bb_lv: "Lv."
});
const COLORS = [["#ff6b6b", "🍓"], ["#ffa94d", "🍊"], ["#ffd43b", "🍋"], ["#69db7c", "🥝"], ["#4dabf7", "🫐"], ["#b197fc", "🍇"]];
// Niveaux : plus on avance, plus il y a de bulles à éclater, de couleurs et de cailloux, et plus les rangées arrivent vite
const BASE = { easy: { c: 3, rows: 4, drop: 9, aim: 3, st: 0, q: 50, dq: 4 }, medium: { c: 4, rows: 5, drop: 7, aim: 2, st: 1, q: 80, dq: 5 }, hard: { c: 5, rows: 6, drop: 6, aim: 2, st: 2, q: 110, dq: 6 } };
const MAXL = 100, STONE = 6, BOMB = 20, RAIN = 21, BOLT = 22;
function conf(diff, n) {
  const b = BASE[diff];
  return { c: Math.min(6, b.c + Math.floor((n - 1) / 12)), rows: Math.min(8, b.rows + Math.floor((n - 1) / 12)), drop: Math.max(3, b.drop - Math.floor((n - 1) / 15)),
    aim: Math.max(1, b.aim - Math.floor(n / 45)), stones: n < 6 ? 0 : Math.min(10, b.st + Math.floor((n - 4) / 7)), quota: Math.min(450, b.q + b.dq * (n - 1)) };
}
const W = 360, COLS = 9, R = W / (COLS * 2), ROWH = R * Math.sqrt(3), TOP = 44;
let level = SG.get("bubble:lvl", "easy");
const levels = () => SG.get("bubble:levels", { easy: 1, medium: 1, hard: 1 });
const starsOf = () => SG.get("bubble:stars", { easy: {}, medium: {}, hard: {} });

SG.add({
  key: "bubble", color: "linear-gradient(135deg,#4dabf7,#845ef7)", title: () => SG.t("bb_title"), sub: () => SG.t("bb_sub"),
  info: () => SG.t("gm_level", levels()[level] || 1),
  render(S, G) {
    const { h, t, art, sfx } = G;
    let lv = Math.min(MAXL, levels()[level] || 1), cf = conf(level, lv);
    // Le jeu prend toute la place : la hauteur du dessin suit celle de l'écran
    const mw = S.main.clientWidth || 360, mh = S.main.clientHeight || 600;
    const H = Math.round(Math.max(540, Math.min(860, W * mh / mw)));
    const LINE = H - 132, SX = W / 2 + 18, SY = H - 76;
    const canvas = h("canvas", { className: "bbcanvas" });
    canvas.style.aspectRatio = W + "/" + H; canvas.style.width = "min(100cqw, calc(100cqh * " + W + " / " + H + "))";
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = W * dpr; canvas.height = H * dpr;
    const cx = canvas.getContext("2d"); cx.scale(dpr, dpr);
    const talk = S.talk;
    // Images des bulles
    const ball = (stops, emo) => {
      const c = document.createElement("canvas"), s = Math.ceil(R * 2 * dpr); c.width = c.height = s;
      const x = c.getContext("2d"); x.scale(dpr, dpr);
      const gr = x.createRadialGradient(R * 0.7, R * 0.6, R * 0.2, R, R, R);
      stops.forEach((col, i) => gr.addColorStop(i / (stops.length - 1), col));
      x.fillStyle = gr; x.beginPath(); x.arc(R, R, R - 0.8, 0, Math.PI * 2); x.fill();
      x.strokeStyle = "rgba(0,0,0,.25)"; x.lineWidth = 1.2; x.stroke();
      x.font = Math.round(R * 1.05) + "px sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(emo, R, R + 1);
      return c;
    };
    function shade(hex) { const n = parseInt(hex.slice(1), 16); const f = v => Math.round(v * 0.62); return "rgb(" + f(n >> 16) + "," + f((n >> 8) & 255) + "," + f(n & 255) + ")"; }
    const sprites = COLORS.map(([col, emo]) => ball(["#ffffff", col, col, shade(col)], emo));
    sprites[STONE] = ball(["#e9ecef", "#868e96", "#495057"], "🪨");
    sprites[BOMB] = ball(["#ffffff", "#495057", "#212529"], "💣");
    sprites[RAIN] = ball(["#ff6b6b", "#ffd43b", "#69db7c", "#4dabf7", "#b197fc"], "🌈");
    sprites[BOLT] = ball(["#fff9db", "#fcc419", "#e67700"], "⚡");
    const spr = v => sprites[v] || sprites[0];
    const tint = v => v < STONE ? COLORS[v][0] : v === STONE ? "#adb5bd" : v === BOMB ? "#ff922b" : v === RAIN ? "#f783ac" : "#ffd43b";
    const sovee = art.toImage(art.hero({ size: 90, mood: "cheer", arms: "none", glasses: true }));
    const soveeSad = art.toImage(art.hero({ size: 90, mood: "sad", arms: "none", glasses: true }));
    // Repères du dessin de Sovée (viewBox -14 -4 148 134) pour lui dessiner des bras qui tiennent l'élastique
    const IX = SX - 140, IY = H - 112, IK = 90 / 148, sh = (x, y) => [IX + (x + 14) * IK, IY + (y + 4) * IK];
    // Boule suivante et bouton d'échange
    const SWX = W - 52, SWY = H - 46;
    // État
    let rows, p0, cur, next, shot, falling, pops, score, left, over, aim, shots, remain, done, bonusQ = 0, streak = 0, fx = [], parts = [], flash = 0, flashCol = "#fff", shake = 0, swapAnim = 0, barShow = 0;
    const mult = () => Math.min(8, 1 + streak);
    function floatText(x, y, text, col, size) { fx.push({ x, y, text, col: col || "#fff", size: size || 22, t: 0 }); }
    function burst(x, y, col, n) { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = 2 + Math.random() * 4; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, col, t: 0, r: 2 + Math.random() * 3 }); } }
    function rnd(colors) { return colors[Math.floor(Math.random() * colors.length)]; }
    const odd = r => (r + p0) % 2 === 1;
    const ncols = r => odd(r) ? COLS - 1 : COLS;
    const pos = (r, c) => [R + c * 2 * R + (odd(r) ? R : 0), TOP + R + r * ROWH];
    function present() { const s = new Set(); rows.forEach(row => row.forEach(v => { if (v >= 0 && v < STONE) s.add(v); })); return s.size ? [...s] : [Math.floor(Math.random() * cf.c)]; }
    const countColored = () => { let n = 0; rows.forEach(row => row.forEach(v => { if (v >= 0 && v < STONE) n++; })); return n; };
    const colored = () => countColored() > 0;
    // Prochaine boule : un bonus gagné passe en priorité
    function deal() { if (bonusQ > 0) { bonusQ--; return SG.pick([BOMB, RAIN, BOLT, RAIN, BOMB]); } return rnd(present()); }
    function giveBonus(x, y) { bonusQ++; floatText(x, y, "🎁 BONUS !", "#63e6be", 26); sfx("promote"); }
    // Grille de départ : toujours la même pour un même niveau, avec des grappes de couleurs
    let R2 = Math.random;
    function makeRow(n, prev) {
      const row = [];
      for (let c = 0; c < n; c++) {
        let v = Math.floor(R2() * cf.c);
        const up = prev ? prev[Math.min(c, prev.length - 1)] : -1;
        if (c > 0 && row[c - 1] >= 0 && row[c - 1] < STONE && R2() < 0.42) v = row[c - 1];
        else if (up >= 0 && up < STONE && R2() < 0.33) v = up;
        row.push(v);
      }
      return row;
    }
    function build() {
      R2 = SG.rng((lv * 7919 + level.length * 104729) >>> 0);
      p0 = 0; rows = [];
      for (let r = 0; r < cf.rows; r++) rows.push(makeRow(ncols(r), rows[r - 1]));
      for (let k = 0; k < cf.stones; k++) { const r = 1 + Math.floor(R2() * (cf.rows - 1)), c = Math.floor(R2() * ncols(r)); if (rows[r]) rows[r][c] = STONE; }
      R2 = Math.random;
    }
    // Nouvelle rangée par le haut, tant que le quota du niveau n'est pas atteint
    function addRow() {
      if (remain <= 0) return false;
      p0 ^= 1;
      const n = ncols(0), row = makeRow(n, rows[0]);
      if (cf.stones && Math.random() < 0.25) row[Math.floor(Math.random() * n)] = STONE;
      let k = row.filter(v => v >= 0 && v < STONE).length;
      // Dernière rangée incomplète : on laisse des trous
      while (k > remain) { const i = Math.floor(Math.random() * n); if (row[i] >= 0 && row[i] < STONE) { row[i] = -1; k--; } }
      remain -= k; rows.unshift(row);
      if (remain <= 0) floatText(W / 2, H * 0.5, t("bb_clear"), "#ffe066", 17);
      return true;
    }
    function reset() {
      cf = conf(level, lv); build();
      const init = countColored(); cf.quota = Math.max(cf.quota, init + 20); remain = cf.quota - init; done = 0;
      bonusQ = level === "hard" ? 0 : 1;
      cur = rnd(present()); next = rnd(present()); shot = null; falling = []; pops = []; score = 0; left = cf.drop; over = false; aim = null; shots = 0; streak = 0; fx = []; parts = []; flash = 0; shake = 0;
      const ov = S.scr.querySelector(".gover"); if (ov) ov.remove();
      const mp = S.scr.querySelector(".bbmap"); if (mp) mp.remove();
    }
    function nb(r, c) {
      const o = [[r, c - 1], [r, c + 1]];
      const d = odd(r) ? [0, 1] : [-1, 0];
      [r - 1, r + 1].forEach(rr => d.forEach(k => o.push([rr, c + k])));
      return o.filter(([rr, cc]) => rr >= 0 && rr < rows.length && cc >= 0 && cc < ncols(rr));
    }
    function snap(x, y) {
      let r = Math.max(0, Math.round((y - TOP - R) / ROWH));
      while (rows.length <= r + 1) rows.push(Array(ncols(rows.length)).fill(-1));
      let best = null, bd = Infinity;
      for (let rr = Math.max(0, r - 1); rr <= r + 1; rr++) for (let c = 0; c < ncols(rr); c++) {
        if (rows[rr][c] >= 0) continue;
        const [px, py] = pos(rr, c), d = (px - x) ** 2 + (py - y) ** 2;
        if (d < bd) { bd = d; best = [rr, c]; }
      }
      return best;
    }
    function land(x, y, col) {
      const sn = snap(x, y); if (!sn) return;
      const [r, c] = sn;
      const [lx, ly] = pos(r, c);
      let grp = null, kind = "match";
      if (col === BOMB) {
        // Bombe : tout ce qui est à moins de deux cases saute, cailloux compris
        grp = []; rows.forEach((row, a) => row.forEach((v, b) => { if (v < 0) return; const [px, py] = pos(a, b); if ((px - lx) ** 2 + (py - ly) ** 2 <= (R * 4.3) ** 2) grp.push([a, b]); }));
        kind = "bomb"; flash = 0.8; flashCol = "#ff922b"; shake = 12; sfx("boom"); floatText(lx, ly - 20, t("bb_bonus")[BOMB], "#ff922b", 28);
      } else if (col === BOLT) {
        // Éclair : toute la rangée disparaît
        grp = []; rows[r].forEach((v, b) => { if (v >= 0) grp.push([r, b]); });
        kind = "bolt"; flash = 0.9; flashCol = "#fff3bf"; shake = 8; sfx("check"); floatText(W / 2, ly - 24, t("bb_bonus")[BOLT], "#ffd43b", 28);
      } else {
        if (col === RAIN) {
          // Arc-en-ciel : prend la couleur la plus présente autour de lui
          const cnt = {}; nb(r, c).forEach(([a, b]) => { const v = rows[a][b]; if (v >= 0 && v < STONE) cnt[v] = (cnt[v] || 0) + 1; });
          const ks = Object.keys(cnt).sort((p, q) => cnt[q] - cnt[p]); col = ks.length ? +ks[0] : rnd(present());
          burst(lx, ly, "#f783ac", 10); floatText(lx, ly - 20, t("bb_bonus")[RAIN], "#f783ac", 24);
        }
        rows[r][c] = col;
        const seen = new Set([r + "," + c]), q = [[r, c]]; grp = [];
        while (q.length) { const [a, b] = q.pop(); grp.push([a, b]); nb(a, b).forEach(([x2, y2]) => { const k = x2 + "," + y2; if (!seen.has(k) && rows[x2][y2] === col) { seen.add(k); q.push([x2, y2]); } }); }
        if (grp.length < 3) grp = null;
      }
      if (grp && grp.length) {
        const m = mult();
        let cxs = 0, cys = 0, gone = 0;
        grp.forEach(([a, b], k) => { const v = rows[a][b], [px, py] = pos(a, b); if (v < STONE) gone++; cxs += px; cys += py; pops.push({ x: px, y: py, col: v, t: -k * 2 }); burst(px, py, tint(v), 6); rows[a][b] = -1; setTimeout(() => sfx("pop"), k * 45); });
        let gain = grp.length * 10 * m;
        // Bulles qui ne tiennent plus
        const keep = new Set(), st = [];
        rows[0] && rows[0].forEach((v, cc) => { if (v >= 0) { keep.add("0," + cc); st.push([0, cc]); } });
        while (st.length) { const [a, b] = st.pop(); nb(a, b).forEach(([x2, y2]) => { const k = x2 + "," + y2; if (!keep.has(k) && rows[x2][y2] >= 0) { keep.add(k); st.push([x2, y2]); } }); }
        let fell = 0;
        rows.forEach((row, a) => row.forEach((v, b) => { if (v >= 0 && !keep.has(a + "," + b)) { const [px, py] = pos(a, b); falling.push({ x: px, y: py, vy: 0, vx: (Math.random() - 0.5) * 2, col: v }); if (v < STONE) gone++; rows[a][b] = -1; fell++; } }));
        done += gone; barShow = 1;
        gain += fell * 20 * m;
        if (fell) setTimeout(() => sfx("drop"), 200);
        score += gain;
        const mx = cxs / grp.length, my = cys / grp.length, big = grp.length + fell;
        floatText(mx, my, "+" + gain, "#ffe066", 20 + Math.min(16, big * 1.5));
        if (m > 1) { floatText(W / 2, H * 0.42, t("bb_combo") + " x" + m + " !", "#ff8787", 30 + m * 2); if (kind === "match") sfx("promote"); }
        if (big >= 6) { flash = Math.max(flash, 1); if (kind === "match") flashCol = big >= 10 ? "#ffd43b" : "#ffffff"; shake = Math.max(shake, big >= 10 ? 14 : 8); floatText(W / 2, H * 0.32, big >= 10 ? t("bb_mega") : t("bb_super"), big >= 10 ? "#ffd43b" : "#74c0fc", big >= 10 ? 40 : 34); sfx("win"); }
        streak++;
        // Bonus gagnés : tous les 3 tirs réussis d'affilée, ou une grosse chute
        if (kind === "match" && (streak % 3 === 0 || fell >= 5)) giveBonus(mx, my - 30);
      } else {
        sfx("stick");
        if (streak > 1) floatText(W / 2, H * 0.45, t("bb_lost"), "#adb5bd", 20);
        streak = 0;
      }
      // Une rangée arrive tous les « drop » tirs, ou tout de suite si l'écran se vide
      left--;
      if (remain > 0 && (left <= 0 || countColored() < COLS * 2)) {
        left = cf.drop; addRow();
        if (remain <= 0) floatText(W / 2, TOP + 40, t("bb_last"), "#ffe066", 20); else floatText(W / 2, TOP + 34, "⬇️ " + t("bb_drop"), "#fff", 17);
        sfx("rumble"); shake = Math.max(shake, 5);
      } else if (left <= 0) left = cf.drop;
      while (rows.length && rows[rows.length - 1].every(v => v < 0)) rows.pop();
      // Fin ? Quota atteint et plus aucune bulle de couleur : les cailloux restants tombent
      if (remain <= 0 && !colored()) {
        rows.forEach((row, a) => row.forEach((v, b) => { if (v >= 0) { const [px, py] = pos(a, b); falling.push({ x: px, y: py, vy: 0, vx: (Math.random() - 0.5) * 2, col: v }); rows[a][b] = -1; } }));
        return end(true);
      }
      for (let a = 0; a < rows.length; a++) if (rows[a].some(v => v >= 0) && pos(a, 0)[1] + R > LINE) return end(false);
      const pr = present(); if (cur < STONE && !pr.includes(cur)) cur = rnd(pr); if (next < STONE && !pr.includes(next)) next = rnd(pr);
    }
    // Étoiles : plus on éclate de bulles par tir, mieux c'est
    const starsFor = () => { const k = done / Math.max(1, shots); return k >= 2.6 ? 3 : k >= 1.8 ? 2 : 1; };
    function end(won) {
      over = true;
      if (won) score += 50 * lv;
      const best = SG.get("bubble:best", 0); if (score > best) SG.set("bubble:best", score);
      if (won) SG.win("bubble"); else SG.lose("bubble");
      if (won) {
        const nextLv = Math.min(MAXL, lv + 1), st = starsFor();
        const L = levels(); L[level] = Math.max(L[level] || 1, nextLv); SG.set("bubble:levels", L);
        const SS = starsOf(); SS[level] = SS[level] || {}; SS[level][lv] = Math.max(SS[level][lv] || 0, st); SG.set("bubble:stars", SS);
        flash = 1; flashCol = "#fff"; sfx("win");
        floatText(W / 2, H * 0.4, "★".repeat(st) + "☆".repeat(3 - st), "#ffd43b", 46);
        floatText(W / 2, H * 0.5, t("bb_lvWin", lv, score), "#fff", 20);
        // Après la victoire : la carte, Sovée avance d'une case
        setTimeout(() => showMap(lv, nextLv, true), 1500);
      } else {
        const msg = t("bb_lose", score);
        setTimeout(() => G.finish({ won, title: t("gm_lost"), text: msg, againLabel: t("bb_retry"), art: art.hero({ size: 90, mood: "sad", arms: "down" }), again: () => reset() }), 700);
      }
    }
    // Carte des niveaux : un chemin à travers le potager, Sovée saute de case en case
    function showMap(from, to, justWon) {
      const old = S.scr.querySelector(".bbmap"); if (old) old.remove();
      const unlocked = Math.min(MAXL, levels()[level] || 1), SS = (starsOf()[level]) || {};
      const map = h("div", { className: "bbmap" });
      const close = h("button", { type: "button", className: "bbmx", textContent: "✕" });
      const head = h("div", { className: "bbmhead" }, h("b", { textContent: "🗺️ " + t("bb_map") }), h("span", { className: "bbmdiff", textContent: { easy: t("gm_easy"), medium: t("gm_medium"), hard: t("gm_hard") }[level] }), close);
      close.onclick = () => { map.remove(); if (over) { lv = to; reset(); } };
      const scroll = h("div", { className: "bbmscroll" }), land_ = h("div", { className: "bbmland" });
      scroll.append(land_);
      const play = h("button", { type: "button", className: "btn primary bbmplay", textContent: t("bb_play", to) });
      play.onclick = () => { sfx("tap"); lv = to; reset(); };
      map.append(head, scroll, play);
      S.scr.append(map);
      const w = scroll.clientWidth || 360, STEP = 92, PAD = 110, total = PAD * 2 + (MAXL - 1) * STEP;
      land_.style.height = total + "px";
      const P = i => [Math.round(w / 2 + Math.sin(i * 0.95) * w * 0.28), total - PAD - (i - 1) * STEP];
      // Chemin
      let d = "M" + P(1).join(" ");
      for (let i = 1; i < MAXL; i++) { const [x1, y1] = P(i), [x2, y2] = P(i + 1); d += " C" + x1 + " " + (y1 - STEP / 2) + " " + x2 + " " + (y2 + STEP / 2) + " " + x2 + " " + y2; }
      land_.innerHTML = '<svg class="bbmsvg" width="' + w + '" height="' + total + '"><path d="' + d + '" class="bbmedge"/><path d="' + d + '" class="bbmroad"/><path d="' + d + '" class="bbmdash"/></svg>';
      const DECO = ["🌳", "🥕", "🌻", "🍓", "🥦", "🌷", "🍄", "🌽", "🍅", "🌲", "🫑", "🌼", "🥬", "🐝", "🍆", "🪴"];
      for (let i = 1; i <= MAXL; i++) {
        const [x, y] = P(i), st = SS[i] || 0, state = i < unlocked || st ? "done" : i === unlocked ? "cur" : "lock";
        const n = h("button", { type: "button", className: "bbmn " + state + (i % 10 === 0 ? " big" : "") });
        n.style.left = x + "px"; n.style.top = y + "px";
        n.innerHTML = "<span>" + (i % 10 === 0 && state === "lock" ? "🎁" : i) + "</span>" + (st ? '<i class="bbmst">' + "★".repeat(st) + "<em>" + "★".repeat(3 - st) + "</em></i>" : "");
        if (state !== "lock") n.onclick = () => { sfx("tap"); lv = i; reset(); };
        land_.append(n);
        // Décor du potager, de l'autre côté du chemin
        const side = Math.sin(i * 0.95) > 0 ? -1 : 1, dc = h("span", { className: "bbmdeco", textContent: DECO[(i * 5) % DECO.length] });
        dc.style.left = (x + side * (w * 0.22 + (i % 3) * 10)) + "px"; dc.style.top = (y - 6) + "px"; land_.append(dc);
      }
      // Sovée sur le chemin
      const tok = h("div", { className: "bbmtok" });
      tok.innerHTML = '<div class="bbmhop">' + (G.dressed(54, "cheer") || art.hero({ size: 54, mood: "cheer", arms: "up" })) + "</div>";
      const put = i => { const [x, y] = P(i); tok.style.left = x + "px"; tok.style.top = (y - 30) + "px"; };
      put(from); land_.append(tok);
      scroll.scrollTop = P(from)[1] - scroll.clientHeight * 0.6;
      if (justWon && to !== from) {
        setTimeout(() => {
          tok.classList.add("go"); put(to); sfx("good");
          scroll.scrollTo({ top: P(to)[1] - scroll.clientHeight * 0.6, behavior: "smooth" });
        }, 500);
        setTimeout(() => { tok.classList.remove("go"); play.classList.add("pulse"); }, 1500);
      }
      if (justWon && from >= MAXL) talk.say(t("bb_all"), "cheer", "up");
    }
    // Visée
    const toLocal = e => { const b = canvas.getBoundingClientRect(); return [(e.clientX - b.left) * W / b.width, (e.clientY - b.top) * H / b.height]; };
    function swap() { if (over || shot) return; [cur, next] = [next, cur]; swapAnim = 1; sfx("tap"); }
    canvas.addEventListener("pointerdown", e => {
      if (over || shot) return;
      const [x, y] = toLocal(e);
      if ((x - SWX) ** 2 + (y - SWY) ** 2 < (R + 22) ** 2) { swap(); return; }
      canvas.setPointerCapture(e.pointerId); aim = { x: SX, y: SY }; sfx("stretch");
      moveAim(e);
    });
    function moveAim(e) {
      if (!aim) return;
      const [x, y] = toLocal(e);
      let dx = x - SX, dy = y - SY; const L = Math.hypot(dx, dy) || 1, k = Math.min(70, L) / L;
      dx *= k; dy *= k;
      // On tire vers le bas → la bulle part vers le haut
      if (dy < 8) dy = 8;
      aim.x = SX + dx; aim.y = SY + dy;
    }
    canvas.addEventListener("pointermove", moveAim);
    const release = () => {
      if (!aim) return;
      const dx = SX - aim.x, dy = SY - aim.y, L = Math.hypot(dx, dy); aim = null;
      if (L < 14) return;
      let ang = Math.atan2(dy, dx); const lim = 0.12; ang = Math.max(-Math.PI + lim, Math.min(-lim, ang));
      shot = { x: SX, y: SY, vx: Math.cos(ang) * 12, vy: Math.sin(ang) * 12, col: cur }; sfx("shoot");
      cur = next; next = deal(); shots++;
    };
    canvas.addEventListener("pointerup", release); canvas.addEventListener("pointercancel", release);
    // Trajectoire prévue
    function preview() {
      const dx = SX - aim.x, dy = SY - aim.y, L = Math.hypot(dx, dy); if (L < 14) return;
      let ang = Math.atan2(dy, dx); const lim = 0.12; ang = Math.max(-Math.PI + lim, Math.min(-lim, ang));
      let x = SX, y = SY, vx = Math.cos(ang) * 6, vy = Math.sin(ang) * 6, bounces = 0, n = 0;
      cx.fillStyle = cur < STONE ? COLORS[cur][0] : "#fff";
      while (n++ < 500 && y > TOP + R) {
        x += vx; y += vy;
        if (x < R || x > W - R) { vx = -vx; x = Math.max(R, Math.min(W - R, x)); if (++bounces > cf.aim) break; }
        if (hit(x, y)) break;
        if (n % 4 === 0) { cx.beginPath(); cx.arc(x, y, 2.8, 0, Math.PI * 2); cx.fill(); }
        if (cf.aim === 1 && n > 70) break;
      }
    }
    function hit(x, y) {
      if (y <= TOP + R) return true;
      const r0 = Math.floor((y - TOP - R) / ROWH);
      for (let a = Math.max(0, r0 - 1); a < Math.min(rows.length, r0 + 2); a++) {
        for (let b = 0; b < rows[a].length; b++) { if (rows[a][b] < 0) continue; const [px, py] = pos(a, b); if ((px - x) ** 2 + (py - y) ** 2 < (R * 1.75) ** 2) return true; }
      }
      return false;
    }
    function step() {
      if (shot) {
        for (let k = 0; k < 4 && shot; k++) {
          shot.x += shot.vx / 4; shot.y += shot.vy / 4;
          if (shot.x < R) { shot.x = R; shot.vx = -shot.vx; }
          if (shot.x > W - R) { shot.x = W - R; shot.vx = -shot.vx; }
          if (hit(shot.x, shot.y)) { const s = shot; shot = null; land(s.x, Math.max(TOP + R, s.y), s.col); }
        }
      }
      falling.forEach(f => { f.vy += 0.5; f.y += f.vy; f.x += f.vx; }); falling = falling.filter(f => f.y < H + R);
      pops.forEach(p => p.t++); pops = pops.filter(p => p.t < 12);
      parts.forEach(p => { p.vy += 0.15; p.x += p.vx; p.y += p.vy; p.t++; }); parts = parts.filter(p => p.t < 40);
      fx.forEach(f => { f.t++; if (f.t > 0) f.y -= 0.8; }); fx = fx.filter(f => f.t < 60);
      flash *= 0.88; if (flash < 0.02) flash = 0; shake *= 0.85; if (shake < 0.5) shake = 0;
      swapAnim *= 0.85; if (swapAnim < 0.02) swapAnim = 0; barShow *= 0.95;
    }
    function rr(x, y, w, h_, r) { cx.beginPath(); cx.moveTo(x + r, y); cx.arcTo(x + w, y, x + w, y + h_, r); cx.arcTo(x + w, y + h_, x, y + h_, r); cx.arcTo(x, y + h_, x, y, r); cx.arcTo(x, y, x + w, y, r); cx.closePath(); }
    function hud() {
      // Bandeau du haut : niveau, progression vers le quota, points
      cx.fillStyle = "rgba(14,18,44,.6)"; cx.fillRect(0, 0, W, TOP - 6);
      cx.font = "800 13px sans-serif"; cx.textBaseline = "middle"; cx.textAlign = "left"; cx.fillStyle = "#fff";
      const mid = (TOP - 6) / 2;
      cx.fillText(t("bb_lv") + " " + lv, 8, mid);
      const bx = 62, bw = W - 62 - 92, bh = 18, by = mid - bh / 2, k = Math.min(1, done / cf.quota);
      rr(bx, by, bw, bh, 9); cx.fillStyle = "rgba(255,255,255,.18)"; cx.fill();
      if (k > 0) { rr(bx, by, Math.max(bh, bw * k), bh, 9); const g = cx.createLinearGradient(bx, 0, bx + bw, 0); g.addColorStop(0, "#63e6be"); g.addColorStop(1, "#4dabf7"); cx.fillStyle = g; cx.fill(); }
      if (barShow > 0.05) { rr(bx, by, bw, bh, 9); cx.strokeStyle = "rgba(255,255,255," + barShow.toFixed(2) + ")"; cx.lineWidth = 2; cx.stroke(); }
      cx.textAlign = "center"; cx.fillStyle = "#fff"; cx.font = "800 11px sans-serif";
      cx.fillText("🫧 " + Math.min(done, cf.quota) + " / " + cf.quota, bx + bw / 2, mid + 1);
      cx.textAlign = "right"; cx.font = "800 15px sans-serif"; cx.fillStyle = "#ffe066"; cx.fillText("⭐ " + score, W - 8, mid);
      // Rangée qui arrive : petits points sous le bandeau (rouges = tirs déjà utilisés)
      if (remain > 0) for (let i = 0; i < cf.drop; i++) { cx.fillStyle = i < left ? "rgba(255,255,255,.7)" : "rgba(255,107,107,.95)"; cx.beginPath(); cx.arc(W / 2 - (cf.drop - 1) * 6 + i * 12, TOP - 1, 3, 0, Math.PI * 2); cx.fill(); }
    }
    function drawScene() {
      cx.save();
      if (shake) cx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
      const bg = cx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#1c2340"); bg.addColorStop(0.7, "#3b2a5a"); bg.addColorStop(1, "#4a2f63");
      cx.fillStyle = bg; cx.fillRect(-20, -20, W + 40, H + 40);
      // ligne de danger
      cx.strokeStyle = "rgba(255,107,107,.5)"; cx.setLineDash([6, 6]); cx.lineWidth = 2; cx.beginPath(); cx.moveTo(0, LINE); cx.lineTo(W, LINE); cx.stroke(); cx.setLineDash([]);
      rows.forEach((row, a) => row.forEach((v, b) => { if (v < 0) return; const [x, y] = pos(a, b); cx.drawImage(spr(v), x - R, y - R, R * 2, R * 2); }));
      falling.forEach(f => { cx.globalAlpha = 0.85; cx.drawImage(spr(f.col), f.x - R, f.y - R, R * 2, R * 2); cx.globalAlpha = 1; });
      pops.forEach(p => { if (p.t < 0) { cx.drawImage(spr(p.col), p.x - R, p.y - R, R * 2, R * 2); return; } cx.strokeStyle = tint(p.col); cx.lineWidth = 3; cx.globalAlpha = 1 - p.t / 12; cx.beginPath(); cx.arc(p.x, p.y, R + p.t * 1.6, 0, Math.PI * 2); cx.stroke(); cx.globalAlpha = 1; });
      hud();
      // Sovée et le lance-pierre
      const img = over && colored() ? soveeSad : sovee;
      if (img.complete && img.naturalWidth) cx.drawImage(img, IX, IY, 90, 90 * img.naturalHeight / img.naturalWidth);
      const arm = (from, to) => { cx.lineCap = "round"; cx.strokeStyle = "#2b1418"; cx.lineWidth = 5.5; cx.beginPath(); cx.moveTo(from[0], from[1]); cx.quadraticCurveTo((from[0] + to[0]) / 2, Math.max(from[1], to[1]) + 8, to[0], to[1]); cx.stroke(); cx.strokeStyle = "#b71d2a"; cx.lineWidth = 2.6; cx.stroke(); cx.fillStyle = "#fff"; cx.strokeStyle = "#2b1418"; cx.lineWidth = 2; cx.beginPath(); cx.arc(to[0], to[1], 5.5, 0, Math.PI * 2); cx.fill(); cx.stroke(); };
      const ls = sh(12, 54), rs = sh(108, 54);
      arm(ls, over ? [ls[0] - 8, ls[1] + 26] : [ls[0] - 14, ls[1] - 24]);
      const fx1 = SX - 24, fx2 = SX + 24, fy = SY - 6;
      cx.lineCap = "round";
      cx.strokeStyle = "#6b3f14"; cx.lineWidth = 9;
      cx.beginPath(); cx.moveTo(SX, H - 4); cx.lineTo(SX, SY + 30); cx.lineTo(fx1, fy); cx.moveTo(SX, SY + 30); cx.lineTo(fx2, fy); cx.stroke();
      cx.strokeStyle = "#a0632b"; cx.lineWidth = 5;
      cx.beginPath(); cx.moveTo(SX, H - 4); cx.lineTo(SX, SY + 30); cx.lineTo(fx1, fy); cx.moveTo(SX, SY + 30); cx.lineTo(fx2, fy); cx.stroke();
      const bx = aim ? aim.x : SX, by = aim ? aim.y : SY;
      cx.strokeStyle = "#7cc242"; cx.lineWidth = 3.5;
      cx.beginPath(); cx.moveTo(fx1, fy); cx.lineTo(bx, by + R * 0.4); cx.lineTo(fx2, fy); cx.stroke();
      if (aim) preview();
      if (!shot && !over) { const s = 1 + swapAnim * 0.25; cx.drawImage(spr(cur), bx - R * s, by - R * s, R * 2 * s, R * 2 * s); }
      arm(rs, shot || over ? [rs[0] + 16, rs[1] + 18] : [bx - R * 0.7, by + R * 0.5]);
      if (shot) cx.drawImage(spr(shot.col), shot.x - R, shot.y - R, R * 2, R * 2);
      // Bouton d'échange : la boule suivante dans un rond avec deux flèches qui tournent
      if (!over) {
        cx.save(); cx.translate(SWX, SWY); cx.rotate(-swapAnim * Math.PI);
        cx.fillStyle = "rgba(255,255,255,.14)"; cx.beginPath(); cx.arc(0, 0, R + 16, 0, Math.PI * 2); cx.fill();
        cx.strokeStyle = "rgba(255,255,255,.9)"; cx.lineWidth = 3; cx.lineCap = "round";
        for (const a0 of [0, Math.PI]) {
          const a1 = a0 + 2.6, rad = R + 10;
          cx.beginPath(); cx.arc(0, 0, rad, a0 + 0.35, a1); cx.stroke();
          const ax = Math.cos(a1) * rad, ay = Math.sin(a1) * rad, ta = a1 + Math.PI / 2;
          cx.beginPath(); cx.moveTo(ax + Math.cos(ta - 2.5) * 7, ay + Math.sin(ta - 2.5) * 7); cx.lineTo(ax, ay); cx.lineTo(ax + Math.cos(ta + 2.5) * 7, ay + Math.sin(ta + 2.5) * 7); cx.stroke();
        }
        cx.restore();
        cx.drawImage(spr(next), SWX - R * 0.9, SWY - R * 0.9, R * 1.8, R * 1.8);
      }
      // Éclats, textes de combo, flash
      parts.forEach(p => { cx.globalAlpha = 1 - p.t / 40; cx.fillStyle = p.col; cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, Math.PI * 2); cx.fill(); });
      cx.globalAlpha = 1;
      fx.forEach(f => {
        const tt = Math.max(0, f.t), k = tt < 8 ? 0.6 + tt / 20 : 1;
        cx.globalAlpha = tt > 40 ? (60 - tt) / 20 : 1;
        cx.font = "900 " + Math.round(f.size * k) + "px 'Bricolage Grotesque', sans-serif"; cx.textAlign = "center"; cx.textBaseline = "middle";
        cx.lineWidth = 5; cx.strokeStyle = "rgba(0,0,0,.55)"; cx.strokeText(f.text, f.x, f.y); cx.fillStyle = f.col; cx.fillText(f.text, f.x, f.y);
      });
      cx.globalAlpha = 1;
      if (streak > 1 && !over) { const m = Math.min(8, 1 + streak); cx.font = "900 16px sans-serif"; cx.textAlign = "left"; cx.textBaseline = "top"; cx.fillStyle = "hsl(" + (Date.now() / 5 % 360) + ",90%,65%)"; cx.fillText("🔥 COMBO x" + m, 8, LINE + 6); }
      if (flash) { cx.globalAlpha = flash * 0.7; cx.fillStyle = flashCol; cx.fillRect(-20, -20, W + 40, H + 40); cx.globalAlpha = 1; }
      cx.restore();
    }
    let raf = 0;
    const loop = () => { if (!document.body.contains(canvas)) return; step(); drawScene(); raf = requestAnimationFrame(loop); };
    G.onLeave(() => cancelAnimationFrame(raf));
    S.diff = { cur: level, pick: k => { level = k; SG.set("bubble:lvl", k); G.rerender(); } };
    S.fresh = () => reset();
    S.options = sh => {
      const b = h("button", { type: "button", className: "btn full", style: "margin-top:12px", textContent: "🗺️ " + t("bb_mapBtn") });
      b.onclick = () => { document.querySelector("#layer").textContent = ""; showMap(lv, lv, false); };
      sh.append(b);
    };
    S.main.append(h("div", { className: "bbwrap" }, canvas));
    reset();
    // Aide affichée un moment au milieu de l'écran
    floatText(W / 2, H * 0.55, t("bb_help"), "#fff", 14); fx[fx.length - 1].t = -100;
    requestAnimationFrame(loop);
  }
});
})();
