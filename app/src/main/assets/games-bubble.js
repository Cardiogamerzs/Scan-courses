// Pause WC : tir de bulles. Sovée tient le lance-pierre : tire l'élastique vers le bas pour viser, lâche pour tirer.
// 3 bulles de la même couleur (ou plus) éclatent ; les bulles qui ne tiennent plus à rien tombent.
(function () {
"use strict";
const SG = window.SoveeGames;
SG.text({
  bb_title: "Tir de bulles", bb_sub: "Sovée tire à l'élastique", bb_help: "Tire l'élastique vers le bas pour viser, puis lâche ! Touche la bulle de droite pour l'échanger.",
  bb_score: "Points", bb_win: n => "Toutes les bulles ont éclaté ! " + n + " points 🎉", bb_lose: n => "Les bulles sont arrivées en bas… " + n + " points", bb_say: ["Joli tir !", "Splash 💦", "Combo !", "En plein dans le mille 🎯", "Waouh !"],
  bb_drop: "Attention, une rangée descend !", bb_combo: "COMBO", bb_super: "SUPER !", bb_mega: "MÉGA COMBO !", bb_lost: "Combo perdu…",
  bb_lvWin: (n, s) => "Niveau " + n + " réussi ! " + s + " points 🎉", bb_next: "Niveau suivant dans un instant…", bb_retry: "Réessayer", bb_pick: "Rejouer un niveau", bb_all: "Les 100 niveaux sont réussis, champion ! 🏆",
  bb_bonus: { 20: "Bonus bombe 💣 : elle fait tout sauter autour !", 21: "Bonus arc-en-ciel 🌈 : il prend la couleur de ses voisines !", 22: "Bonus éclair ⚡ : il efface toute la rangée !" },
  bb_stone: "Les cailloux 🪨 ne s'éclatent pas : fais-les tomber ou utilise une bombe !", bb_left: "tirs avant la descente"
}, {
  bb_title: "Bubble shot", bb_sub: "Sovée shoots with a slingshot", bb_help: "Pull the band down to aim, then let go! Tap the bubble on the right to swap it.",
  bb_score: "Score", bb_win: n => "All bubbles popped! " + n + " points 🎉", bb_lose: n => "The bubbles reached the bottom… " + n + " points", bb_say: ["Nice shot!", "Splash 💦", "Combo!", "Bullseye 🎯", "Wow!"],
  bb_drop: "Watch out, a row is coming down!", bb_combo: "COMBO", bb_super: "SUPER!", bb_mega: "MEGA COMBO!", bb_lost: "Combo lost…",
  bb_lvWin: (n, s) => "Level " + n + " cleared! " + s + " points 🎉", bb_next: "Next level coming up…", bb_retry: "Try again", bb_pick: "Replay a level", bb_all: "All 100 levels done, champion! 🏆",
  bb_bonus: { 20: "Bomb bonus 💣: it blows up everything around!", 21: "Rainbow bonus 🌈: it takes its neighbours' colour!", 22: "Lightning bonus ⚡: it clears the whole row!" },
  bb_stone: "Stones 🪨 don't pop: make them fall or use a bomb!", bb_left: "shots before the drop"
});
const COLORS = [["#ff6b6b", "🍓"], ["#ffa94d", "🍊"], ["#ffd43b", "🍋"], ["#69db7c", "🥝"], ["#4dabf7", "🫐"], ["#b197fc", "🍇"]];
// Niveaux : plus on avance, plus il y a de couleurs, de rangées et de cailloux, et plus le plafond descend vite
const BASE = { easy: { c: 3, rows: 4, drop: 10, aim: 3, st: 0 }, medium: { c: 4, rows: 5, drop: 8, aim: 2, st: 1 }, hard: { c: 5, rows: 6, drop: 8, aim: 2, st: 2 } };
const MAXL = 100, STONE = 6, BOMB = 20, RAIN = 21, BOLT = 22;
function conf(diff, n) {
  const b = BASE[diff];
  return { c: Math.min(6, b.c + Math.floor((n - 1) / 12)), rows: Math.min(8, b.rows + Math.floor((n - 1) / 12)), drop: Math.max(4, b.drop - Math.floor((n - 1) / 12)),
    aim: Math.max(1, b.aim - Math.floor(n / 45)), stones: n < 6 ? 0 : Math.min(12, b.st + Math.floor((n - 4) / 6)) };
}
const W = 360, H = 560, COLS = 9, R = W / (COLS * 2), ROWH = R * Math.sqrt(3), LINE = H - 128;
const SX = W / 2, SY = H - 70;
let level = SG.get("bubble:lvl", "easy");
const levels = () => SG.get("bubble:levels", { easy: 1, medium: 1, hard: 1 });

SG.add({
  key: "bubble", color: "linear-gradient(135deg,#4dabf7,#845ef7)", title: () => SG.t("bb_title"), sub: () => SG.t("bb_sub"),
  info: () => SG.t("gm_level", levels()[level] || 1),
  render(S, G) {
    const { h, t, art, sfx } = G;
    let lv = Math.min(MAXL, levels()[level] || 1), cf = conf(level, lv);
    const canvas = h("canvas", { className: "bbcanvas" });
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = W * dpr; canvas.height = H * dpr;
    const cx = canvas.getContext("2d"); cx.scale(dpr, dpr);
    const talk = S.talk;
    const multEl = h("span", { className: "gpill bbmult" });
    const scoreEl = h("span", { className: "gpill" }), lvEl = h("span", { className: "gpill" }), leftEl = h("span", { className: "gpill bbleft" });
    // Images
    const sprites = COLORS.map(([col, emo]) => {
      const c = document.createElement("canvas"), s = Math.ceil(R * 2 * dpr); c.width = c.height = s;
      const x = c.getContext("2d"); x.scale(dpr, dpr);
      const gr = x.createRadialGradient(R * 0.7, R * 0.6, R * 0.2, R, R, R);
      gr.addColorStop(0, "#ffffff"); gr.addColorStop(0.25, col); gr.addColorStop(1, shade(col));
      x.fillStyle = gr; x.beginPath(); x.arc(R, R, R - 0.8, 0, Math.PI * 2); x.fill();
      x.strokeStyle = "rgba(0,0,0,.25)"; x.lineWidth = 1.2; x.stroke();
      x.font = Math.round(R * 1.05) + "px sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(emo, R, R + 1);
      return c;
    });
    const special = (bg, emo) => {
      const c = document.createElement("canvas"), s = Math.ceil(R * 2 * dpr); c.width = c.height = s;
      const x = c.getContext("2d"); x.scale(dpr, dpr);
      const gr = x.createRadialGradient(R * 0.7, R * 0.6, R * 0.2, R, R, R);
      bg.forEach((col, i) => gr.addColorStop(i / (bg.length - 1), col));
      x.fillStyle = gr; x.beginPath(); x.arc(R, R, R - 0.8, 0, Math.PI * 2); x.fill();
      x.strokeStyle = "rgba(0,0,0,.3)"; x.lineWidth = 1.4; x.stroke();
      x.font = Math.round(R * 1.1) + "px sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(emo, R, R + 1);
      return c;
    };
    sprites[STONE] = special(["#e9ecef", "#868e96", "#495057"], "🪨");
    sprites[BOMB] = special(["#ffffff", "#495057", "#212529"], "💣");
    sprites[RAIN] = special(["#ff6b6b", "#ffd43b", "#69db7c", "#4dabf7", "#b197fc"], "🌈");
    sprites[BOLT] = special(["#fff9db", "#fcc419", "#e67700"], "⚡");
    const spr = v => sprites[v] || sprites[0];
    const tint = v => v < STONE ? COLORS[v][0] : v === STONE ? "#adb5bd" : v === BOMB ? "#ff922b" : v === RAIN ? "#f783ac" : "#ffd43b";
    function shade(hex) { const n = parseInt(hex.slice(1), 16); const f = v => Math.round(v * 0.62); return "rgb(" + f(n >> 16) + "," + f((n >> 8) & 255) + "," + f(n & 255) + ")"; }
    const sovee = art.toImage(art.hero({ size: 90, mood: "cheer", arms: "none", glasses: true }));
    const soveeSad = art.toImage(art.hero({ size: 90, mood: "sad", arms: "none", glasses: true }));
    // Repères du dessin de Sovée (viewBox -14 -4 148 134) pour lui dessiner des bras qui tiennent l'élastique
    const IX = SX - 132, IY = H - 108, IK = 90 / 148, sh = (x, y) => [IX + (x + 14) * IK, IY + (y + 4) * IK];
    // État
    let rows, p0, cur, next, shot, falling, pops, score, left, over, aim, shots, bonusQ = 0, streak = 0, fx = [], parts = [], flash = 0, flashCol = "#fff", shake = 0;
    // Combo : chaque tir réussi d'affilée augmente le multiplicateur (x2, x3…)
    const mult = () => Math.min(8, 1 + streak);
    function showMult() { const m = 1 + (streak || 0); multEl.textContent = m > 1 ? "🔥 x" + Math.min(8, m) : "x1"; multEl.classList.toggle("hot", m > 1); multEl.classList.remove("bump"); void multEl.offsetWidth; if (m > 1) multEl.classList.add("bump"); }
    function floatText(x, y, text, col, size) { fx.push({ x, y, text, col: col || "#fff", size: size || 22, t: 0 }); }
    function burst(x, y, col, n) { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = 2 + Math.random() * 4; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, col, t: 0, r: 2 + Math.random() * 3 }); } }
    function rnd(colors) { return colors[Math.floor(Math.random() * colors.length)]; }
    const odd = r => (r + p0) % 2 === 1;
    const ncols = r => odd(r) ? COLS - 1 : COLS;
    const pos = (r, c) => [R + c * 2 * R + (odd(r) ? R : 0), R + r * ROWH];
    function present() { const s = new Set(); rows.forEach(row => row.forEach(v => { if (v >= 0 && v < STONE) s.add(v); })); return s.size ? [...s] : [0]; }
    const colored = () => rows.some(row => row.some(v => v >= 0 && v < STONE));
    // Prochaine bulle : un bonus gagné passe en priorité
    function deal() { if (bonusQ > 0) { bonusQ--; const b = SG.pick([BOMB, RAIN, BOLT, RAIN, BOMB]); setTimeout(() => { if (!over) talk.say(t("bb_bonus")[b], "cheer", "thumb"); }, 300); return b; } return rnd(present()); }
    function giveBonus(x, y) { bonusQ++; floatText(x, y, "🎁 BONUS !", "#63e6be", 26); sfx("promote"); }
    // Grille du niveau : toujours la même pour un même niveau, avec des grappes de couleurs
    function build() {
      const R2 = SG.rng((lv * 7919 + level.length * 104729) >>> 0);
      p0 = 0; rows = [];
      for (let r = 0; r < cf.rows; r++) {
        const row = [];
        for (let c = 0; c < ncols(r); c++) {
          let v = Math.floor(R2() * cf.c);
          if (c > 0 && R2() < 0.4) v = row[c - 1];
          else if (r > 0 && R2() < 0.35) v = rows[r - 1][Math.min(c, rows[r - 1].length - 1)];
          row.push(v);
        }
        rows.push(row);
      }
      for (let k = 0; k < cf.stones; k++) { const r = 1 + Math.floor(R2() * (cf.rows - 1)), c = Math.floor(R2() * ncols(r)); if (rows[r]) rows[r][c] = STONE; }
    }
    function reset() {
      cf = conf(level, lv); build();
      bonusQ = level === "hard" ? 0 : 1;
      cur = rnd(present()); next = rnd(present()); shot = null; falling = []; pops = []; score = 0; left = cf.drop; over = false; aim = null; shots = 0; streak = 0; fx = []; parts = []; flash = 0; shake = 0; showMult();
      lvEl.textContent = "🫧 " + t("gm_level", lv) + "/" + MAXL; scoreEl.textContent = "⭐ 0"; showLeft();
    }
    function showLeft() { leftEl.textContent = "⬇️ " + left; leftEl.classList.toggle("warn", left <= 2); leftEl.title = t("bb_left"); }
    function nb(r, c) {
      const o = [[r, c - 1], [r, c + 1]];
      const d = odd(r) ? [0, 1] : [-1, 0];
      [r - 1, r + 1].forEach(rr => d.forEach(k => o.push([rr, c + k])));
      return o.filter(([rr, cc]) => rr >= 0 && rr < rows.length && cc >= 0 && cc < ncols(rr));
    }
    function snap(x, y) {
      let r = Math.max(0, Math.round((y - R) / ROWH));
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
        kind = "bomb"; flash = 0.8; flashCol = "#ff922b"; shake = 12; sfx("boom");
      } else if (col === BOLT) {
        // Éclair : toute la rangée disparaît
        grp = []; rows[r].forEach((v, b) => { if (v >= 0) grp.push([r, b]); });
        kind = "bolt"; flash = 0.9; flashCol = "#fff3bf"; shake = 8; sfx("check");
      } else {
        if (col === RAIN) {
          // Arc-en-ciel : prend la couleur la plus présente autour de lui
          const cnt = {}; nb(r, c).forEach(([a, b]) => { const v = rows[a][b]; if (v >= 0 && v < STONE) cnt[v] = (cnt[v] || 0) + 1; });
          const ks = Object.keys(cnt).sort((p, q) => cnt[q] - cnt[p]); col = ks.length ? +ks[0] : rnd(present());
          burst(lx, ly, "#f783ac", 10);
        }
        rows[r][c] = col;
        const seen = new Set([r + "," + c]), q = [[r, c]]; grp = [];
        while (q.length) { const [a, b] = q.pop(); grp.push([a, b]); nb(a, b).forEach(([x2, y2]) => { const k = x2 + "," + y2; if (!seen.has(k) && rows[x2][y2] === col) { seen.add(k); q.push([x2, y2]); } }); }
        if (grp.length < 3) grp = null;
      }
      if (grp && grp.length) {
        const m = mult();
        let cxs = 0, cys = 0;
        grp.forEach(([a, b], k) => { const v = rows[a][b], [px, py] = pos(a, b); cxs += px; cys += py; pops.push({ x: px, y: py, col: v, t: -k * 2 }); burst(px, py, tint(v), 6); rows[a][b] = -1; setTimeout(() => sfx("pop"), k * 45); });
        let gain = grp.length * 10 * m;
        // Bulles qui ne tiennent plus
        const keep = new Set(), st = [];
        rows[0] && rows[0].forEach((v, cc) => { if (v >= 0) { keep.add("0," + cc); st.push([0, cc]); } });
        while (st.length) { const [a, b] = st.pop(); nb(a, b).forEach(([x2, y2]) => { const k = x2 + "," + y2; if (!keep.has(k) && rows[x2][y2] >= 0) { keep.add(k); st.push([x2, y2]); } }); }
        let fell = 0;
        rows.forEach((row, a) => row.forEach((v, b) => { if (v >= 0 && !keep.has(a + "," + b)) { const [px, py] = pos(a, b); falling.push({ x: px, y: py, vy: 0, vx: (Math.random() - 0.5) * 2, col: v }); rows[a][b] = -1; fell++; } }));
        gain += fell * 20 * m;
        if (fell) setTimeout(() => sfx("drop"), 200);
        score += gain;
        const mx = cxs / grp.length, my = cys / grp.length, big = grp.length + fell;
        floatText(mx, my, "+" + gain, "#ffe066", 20 + Math.min(16, big * 1.5));
        if (m > 1) { floatText(W / 2, H * 0.42, t("bb_combo") + " x" + m + " !", "#ff8787", 30 + m * 2); if (kind === "match") sfx("promote"); }
        if (big >= 6) { flash = Math.max(flash, 1); if (kind === "match") flashCol = big >= 10 ? "#ffd43b" : "#ffffff"; shake = Math.max(shake, big >= 10 ? 14 : 8); floatText(W / 2, H * 0.32, big >= 10 ? t("bb_mega") : t("bb_super"), big >= 10 ? "#ffd43b" : "#74c0fc", big >= 10 ? 40 : 34); sfx("win"); talk.say(SG.pick(t("bb_say")), "cheer", "up"); }
        else if (m > 2 || Math.random() < 0.25) talk.say(SG.pick(t("bb_say")), "cheer", "up");
        streak++; showMult();
        // Bonus gagnés : tous les 3 tirs réussis d'affilée, ou une grosse chute
        if (kind === "match" && (streak % 3 === 0 || fell >= 5)) giveBonus(mx, my - 30);
      } else {
        sfx("stick");
        if (streak > 1) floatText(W / 2, H * 0.45, t("bb_lost"), "#adb5bd", 20);
        streak = 0; showMult();
      }
      // Le plafond descend d'une rangée tous les « drop » tirs
      left--;
      if (left <= 0 && colored()) {
        left = cf.drop; p0 ^= 1;
        const pr = present(); rows.unshift(Array.from({ length: ncols(0) }, () => Math.random() < 0.03 * Math.min(3, cf.stones) ? STONE : rnd(pr)));
        talk.say(t("bb_drop"), "wow", "down"); sfx("rumble"); shake = Math.max(shake, 6);
      } else if (left === 1) sfx("tap");
      showLeft();
      while (rows.length && rows[rows.length - 1].every(v => v < 0)) rows.pop();
      scoreEl.textContent = "⭐ " + score;
      // Fin ? Plus aucune bulle de couleur : les cailloux restants tombent
      if (!colored()) {
        rows.forEach((row, a) => row.forEach((v, b) => { if (v >= 0) { const [px, py] = pos(a, b); falling.push({ x: px, y: py, vy: 0, vx: (Math.random() - 0.5) * 2, col: v }); rows[a][b] = -1; } }));
        return end(true);
      }
      for (let a = 0; a < rows.length; a++) if (rows[a].some(v => v >= 0) && pos(a, 0)[1] + R > LINE) return end(false);
      const pr = present(); if (cur < STONE && !pr.includes(cur)) cur = rnd(pr); if (next < STONE && !pr.includes(next)) next = rnd(pr);
    }
    function end(won) {
      over = true;
      if (won) { score += 50 * lv; scoreEl.textContent = "⭐ " + score; }
      const best = SG.get("bubble:best", 0); if (score > best) SG.set("bubble:best", score);
      if (won) SG.win("bubble"); else SG.lose("bubble");
      const last = won && lv >= MAXL, nextLv = Math.min(MAXL, lv + 1);
      if (won) { const L = levels(); L[level] = Math.max(L[level] || 1, nextLv); SG.set("bubble:levels", L); }
      const msg = won ? t("bb_lvWin", lv, score) + (last ? " " + t("bb_all") : "") : t("bb_lose", score);
      talk.say(msg, won ? "cheer" : "sad", won ? "up" : "down");
      setTimeout(() => G.finish(won
        ? { won, title: last ? t("bb_all") : t("gm_won"), text: last ? msg : t("bb_next"), auto: 2300, art: art.hero({ size: 90, mood: "cheer", arms: "up", glasses: true }), again: () => { lv = nextLv; reset(); } }
        : { won, title: t("gm_lost"), text: msg, againLabel: t("bb_retry"), art: art.hero({ size: 90, mood: "sad", arms: "down" }), again: () => reset() }), 700);
    }
    // Visée
    const toLocal = e => { const b = canvas.getBoundingClientRect(); return [(e.clientX - b.left) * W / b.width, (e.clientY - b.top) * H / b.height]; };
    const NX = W - 44, NY = H - 34;
    canvas.addEventListener("pointerdown", e => {
      if (over || shot) return;
      const [x, y] = toLocal(e);
      if ((x - NX) ** 2 + (y - NY) ** 2 < (R + 10) ** 2) { [cur, next] = [next, cur]; sfx("tap"); return; }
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
      shot = { x: SX, y: SY, vx: Math.cos(ang) * 11, vy: Math.sin(ang) * 11, col: cur }; sfx("shoot");
      cur = next; next = deal(); shots++;
    };
    canvas.addEventListener("pointerup", release); canvas.addEventListener("pointercancel", release);
    // Trajectoire prévue
    function preview() {
      const dx = SX - aim.x, dy = SY - aim.y, L = Math.hypot(dx, dy); if (L < 14) return;
      let ang = Math.atan2(dy, dx); const lim = 0.12; ang = Math.max(-Math.PI + lim, Math.min(-lim, ang));
      let x = SX, y = SY, vx = Math.cos(ang) * 6, vy = Math.sin(ang) * 6, bounces = 0, n = 0;
      cx.fillStyle = "rgba(255,255,255,.85)";
      while (n++ < 400 && y > R) {
        x += vx; y += vy;
        if (x < R || x > W - R) { vx = -vx; x = Math.max(R, Math.min(W - R, x)); if (++bounces > cf.aim) break; }
        if (hit(x, y)) break;
        if (n % 4 === 0) { cx.beginPath(); cx.arc(x, y, 2.2, 0, Math.PI * 2); cx.fill(); }
        if (cf.aim === 1 && n > 60) break;
      }
    }
    function hit(x, y) {
      if (y <= R) return true;
      for (let a = Math.max(0, Math.floor((y - R) / ROWH) - 1); a < Math.min(rows.length, Math.floor((y - R) / ROWH) + 2); a++) {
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
          if (hit(shot.x, shot.y)) { const s = shot; shot = null; land(s.x, Math.max(R, s.y), s.col); }
        }
      }
      falling.forEach(f => { f.vy += 0.5; f.y += f.vy; f.x += f.vx; }); falling = falling.filter(f => f.y < H + R);
      pops.forEach(p => p.t++); pops = pops.filter(p => p.t < 12);
      parts.forEach(p => { p.vy += 0.15; p.x += p.vx; p.y += p.vy; p.t++; }); parts = parts.filter(p => p.t < 40);
      fx.forEach(f => { f.t++; f.y -= 0.8; }); fx = fx.filter(f => f.t < 60);
      flash *= 0.88; if (flash < 0.02) flash = 0; shake *= 0.85; if (shake < 0.5) shake = 0;
    }
    function drawScene() {
      cx.save();
      if (shake) cx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
      const bg = cx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#1c2340"); bg.addColorStop(1, "#3b2a5a");
      cx.fillStyle = bg; cx.fillRect(0, 0, W, H);
      // ligne de danger
      cx.strokeStyle = "rgba(255,107,107,.55)"; cx.setLineDash([6, 6]); cx.lineWidth = 2; cx.beginPath(); cx.moveTo(0, LINE); cx.lineTo(W, LINE); cx.stroke(); cx.setLineDash([]);
      rows.forEach((row, a) => row.forEach((v, b) => { if (v < 0) return; const [x, y] = pos(a, b); cx.drawImage(spr(v), x - R, y - R, R * 2, R * 2); }));
      falling.forEach(f => { cx.globalAlpha = 0.85; cx.drawImage(spr(f.col), f.x - R, f.y - R, R * 2, R * 2); cx.globalAlpha = 1; });
      pops.forEach(p => { if (p.t < 0) { const [x, y] = [p.x, p.y]; cx.drawImage(spr(p.col), x - R, y - R, R * 2, R * 2); return; } cx.strokeStyle = tint(p.col); cx.lineWidth = 3; cx.globalAlpha = 1 - p.t / 12; cx.beginPath(); cx.arc(p.x, p.y, R + p.t * 1.6, 0, Math.PI * 2); cx.stroke(); cx.globalAlpha = 1; });
      // Sovée et le lance-pierre
      const img = over && colored() ? soveeSad : sovee;
      if (img.complete && img.naturalWidth) cx.drawImage(img, IX, IY, 90, 90 * img.naturalHeight / img.naturalWidth);
      // Bras de Sovée : l'un salue, l'autre tient la bulle dans l'élastique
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
      if (!shot && !over) cx.drawImage(spr(cur), bx - R, by - R, R * 2, R * 2);
      arm(rs, shot || over ? [rs[0] + 16, rs[1] + 18] : [bx - R * 0.7, by + R * 0.5]);
      if (shot) cx.drawImage(spr(shot.col), shot.x - R, shot.y - R, R * 2, R * 2);
      // Bulle suivante
      if (!over) { cx.globalAlpha = 0.95; cx.drawImage(spr(next), NX - R, NY - R, R * 2, R * 2); cx.globalAlpha = 1; cx.fillStyle = "rgba(255,255,255,.7)"; cx.font = "11px sans-serif"; cx.textAlign = "center"; cx.fillText("⇄", NX, NY - R - 5); }
      // Éclats, textes de combo, flash
      parts.forEach(p => { cx.globalAlpha = 1 - p.t / 40; cx.fillStyle = p.col; cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, Math.PI * 2); cx.fill(); });
      cx.globalAlpha = 1;
      fx.forEach(f => {
        const k = f.t < 8 ? 0.6 + f.t / 20 : 1;
        cx.globalAlpha = f.t > 40 ? (60 - f.t) / 20 : 1;
        cx.font = "900 " + Math.round(f.size * k) + "px 'Bricolage Grotesque', sans-serif"; cx.textAlign = "center"; cx.textBaseline = "middle";
        cx.lineWidth = 5; cx.strokeStyle = "rgba(0,0,0,.55)"; cx.strokeText(f.text, f.x, f.y); cx.fillStyle = f.col; cx.fillText(f.text, f.x, f.y);
      });
      cx.globalAlpha = 1;
      if (streak > 1 && !over) { const m = Math.min(8, 1 + streak); cx.font = "900 15px sans-serif"; cx.textAlign = "left"; cx.textBaseline = "top"; cx.fillStyle = "hsl(" + (Date.now() / 5 % 360) + ",90%,65%)"; cx.fillText("🔥 COMBO x" + m, 8, LINE + 6); }
      if (flash) { cx.globalAlpha = flash * 0.7; cx.fillStyle = flashCol; cx.fillRect(-20, -20, W + 40, H + 40); cx.globalAlpha = 1; }
      cx.restore();
    }
    let raf = 0;
    const loop = () => { if (!document.body.contains(canvas)) return; step(); drawScene(); raf = requestAnimationFrame(loop); };
    G.onLeave(() => cancelAnimationFrame(raf));
    S.diff = { cur: level, pick: k => { level = k; SG.set("bubble:lvl", k); G.rerender(); } };
    S.fresh = () => reset();
    S.options = sh => {
      // Rejouer un niveau déjà débloqué
      const L = levels()[level] || 1;
      sh.append(h("h3", { className: "shh", textContent: "🫧 " + t("bb_pick") }));
      const row = h("div", { className: "sllv" });
      for (let n = 1; n <= Math.min(MAXL, L); n++) { const b = h("button", { type: "button", className: "sllvb" + (n === lv ? " on" : ""), textContent: String(n) }); b.onclick = () => { lv = n; document.querySelector("#layer").textContent = ""; const ov = S.scr.querySelector(".gover"); if (ov) ov.remove(); reset(); }; row.append(b); }
      sh.append(row);
    };
    S.main.append(h("div", { className: "sutop" }, lvEl, scoreEl, multEl, leftEl), h("div", { className: "bbwrap" }, canvas));
    S.bar.append(G.btn("↺ " + t("bb_retry"), () => reset()));
    reset();
    talk.say(t("bb_help") + (cf.stones ? " " + t("bb_stone") : ""), "happy", "wave");
    requestAnimationFrame(loop);
  }
});
})();
