// Pause WC : tir de bulles. Sovée tient le lance-pierre : tire l'élastique vers le bas pour viser, lâche pour tirer.
// 3 bulles de la même couleur (ou plus) éclatent ; les bulles qui ne tiennent plus à rien tombent.
(function () {
"use strict";
const SG = window.SoveeGames;
SG.text({
  bb_title: "Tir de bulles", bb_sub: "Sovée tire à l'élastique", bb_help: "Tire l'élastique vers le bas pour viser, puis lâche ! Touche la bulle de droite pour l'échanger.",
  bb_score: "Points", bb_win: n => "Toutes les bulles ont éclaté ! " + n + " points 🎉", bb_lose: n => "Les bulles sont arrivées en bas… " + n + " points", bb_say: ["Joli tir !", "Splash 💦", "Combo !", "En plein dans le mille 🎯", "Waouh !"],
  bb_drop: "Attention, une rangée descend !", bb_combo: "COMBO", bb_super: "SUPER !", bb_mega: "MÉGA COMBO !", bb_lost: "Combo perdu…"
}, {
  bb_title: "Bubble shot", bb_sub: "Sovée shoots with a slingshot", bb_help: "Pull the band down to aim, then let go! Tap the bubble on the right to swap it.",
  bb_score: "Score", bb_win: n => "All bubbles popped! " + n + " points 🎉", bb_lose: n => "The bubbles reached the bottom… " + n + " points", bb_say: ["Nice shot!", "Splash 💦", "Combo!", "Bullseye 🎯", "Wow!"],
  bb_drop: "Watch out, a row is coming down!", bb_combo: "COMBO", bb_super: "SUPER!", bb_mega: "MEGA COMBO!", bb_lost: "Combo lost…"
});
const COLORS = [["#ff6b6b", "🍓"], ["#ffa94d", "🍊"], ["#ffd43b", "🍋"], ["#69db7c", "🥝"], ["#4dabf7", "🫐"], ["#b197fc", "🍇"]];
const CONF = { easy: { c: 4, rows: 5, drop: 8, aim: 3 }, medium: { c: 5, rows: 6, drop: 6, aim: 2 }, hard: { c: 6, rows: 7, drop: 5, aim: 1 } };
const W = 360, H = 560, COLS = 9, R = W / (COLS * 2), ROWH = R * Math.sqrt(3), LINE = H - 128;
const SX = W / 2, SY = H - 70;
let level = SG.get("bubble:lvl", "easy");

SG.add({
  key: "bubble", color: "linear-gradient(135deg,#4dabf7,#845ef7)", title: () => SG.t("bb_title"), sub: () => SG.t("bb_sub"),
  info: () => { const b = SG.get("bubble:best", 0); return b ? "⭐ " + b : ""; },
  render(S, G) {
    const { h, t, art, sfx } = G;
    const cf = CONF[level];
    const canvas = h("canvas", { className: "bbcanvas" });
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = W * dpr; canvas.height = H * dpr;
    const cx = canvas.getContext("2d"); cx.scale(dpr, dpr);
    const talk = S.talk;
    const multEl = h("span", { className: "gpill bbmult" });
    const scoreEl = h("span", { className: "gpill" });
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
    function shade(hex) { const n = parseInt(hex.slice(1), 16); const f = v => Math.round(v * 0.62); return "rgb(" + f(n >> 16) + "," + f((n >> 8) & 255) + "," + f(n & 255) + ")"; }
    const sovee = art.toImage(art.hero({ size: 90, mood: "cheer", arms: "none", glasses: true }));
    const soveeSad = art.toImage(art.hero({ size: 90, mood: "sad", arms: "none", glasses: true }));
    // Repères du dessin de Sovée (viewBox -14 -4 148 134) pour lui dessiner des bras qui tiennent l'élastique
    const IX = SX - 132, IY = H - 108, IK = 90 / 148, sh = (x, y) => [IX + (x + 14) * IK, IY + (y + 4) * IK];
    // État
    let rows, p0, cur, next, shot, falling, pops, score, misses, over, aim, shots, streak = 0, fx = [], parts = [], flash = 0, flashCol = "#fff", shake = 0;
    // Combo : chaque tir réussi d'affilée augmente le multiplicateur (x2, x3…)
    const mult = () => Math.min(8, 1 + streak);
    function showMult() { const m = 1 + (streak || 0); multEl.textContent = m > 1 ? "🔥 x" + Math.min(8, m) : "x1"; multEl.classList.toggle("hot", m > 1); multEl.classList.remove("bump"); void multEl.offsetWidth; if (m > 1) multEl.classList.add("bump"); }
    function floatText(x, y, text, col, size) { fx.push({ x, y, text, col: col || "#fff", size: size || 22, t: 0 }); }
    function burst(x, y, col, n) { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = 2 + Math.random() * 4; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, col, t: 0, r: 2 + Math.random() * 3 }); } }
    function rnd(colors) { return colors[Math.floor(Math.random() * colors.length)]; }
    const odd = r => (r + p0) % 2 === 1;
    const ncols = r => odd(r) ? COLS - 1 : COLS;
    const pos = (r, c) => [R + c * 2 * R + (odd(r) ? R : 0), R + r * ROWH];
    function present() { const s = new Set(); rows.forEach(row => row.forEach(v => { if (v >= 0) s.add(v); })); return [...s]; }
    function newRow(r) { return Array.from({ length: ncols(r) }, () => Math.floor(Math.random() * cf.c)); }
    function reset() {
      p0 = 0; rows = []; for (let r = 0; r < cf.rows; r++) rows.push(newRow(r));
      cur = rnd(present()); next = rnd(present()); shot = null; falling = []; pops = []; score = 0; misses = 0; over = false; aim = null; shots = 0; streak = 0; fx = []; parts = []; flash = 0; shake = 0; showMult();
    }
    reset();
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
      const s = snap(x, y); if (!s) return;
      const [r, c] = s; rows[r][c] = col;
      // Groupe de la même couleur
      const seen = new Set([r + "," + c]), q = [[r, c]], grp = [];
      while (q.length) { const [a, b] = q.pop(); grp.push([a, b]); nb(a, b).forEach(([x2, y2]) => { const k = x2 + "," + y2; if (!seen.has(k) && rows[x2][y2] === col) { seen.add(k); q.push([x2, y2]); } }); }
      if (grp.length >= 3) {
        const m = mult();
        let cxs = 0, cys = 0;
        grp.forEach(([a, b], k) => { const [px, py] = pos(a, b); cxs += px; cys += py; pops.push({ x: px, y: py, col: rows[a][b], t: -k * 2 }); burst(px, py, COLORS[rows[a][b]][0], 6); rows[a][b] = -1; setTimeout(() => sfx("pop"), k * 45); });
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
        if (m > 1) { floatText(W / 2, H * 0.42, t("bb_combo") + " x" + m + " !", "#ff8787", 30 + m * 2); sfx("promote"); }
        if (big >= 6) { flash = 1; flashCol = big >= 10 ? "#ffd43b" : "#ffffff"; shake = big >= 10 ? 14 : 8; floatText(W / 2, H * 0.32, big >= 10 ? t("bb_mega") : t("bb_super"), big >= 10 ? "#ffd43b" : "#74c0fc", big >= 10 ? 40 : 34); sfx("win"); talk.say(SG.pick(t("bb_say")), "cheer", "up"); }
        else if (m > 2 || Math.random() < 0.25) talk.say(SG.pick(t("bb_say")), "cheer", "up");
        streak++; showMult();
        misses = 0;
      } else {
        sfx("stick");
        if (streak > 1) floatText(W / 2, H * 0.45, t("bb_lost"), "#adb5bd", 20);
        streak = 0; showMult();
        misses++;
        if (misses >= cf.drop) {
          misses = 0; p0 ^= 1;
          const pr = present(); rows.unshift(Array.from({ length: ncols(0) }, () => pr.length ? rnd(pr) : Math.floor(Math.random() * cf.c)));
          talk.say(t("bb_drop"), "wow", "down"); sfx("rumble"); shake = 6;
        }
      }
      while (rows.length && rows[rows.length - 1].every(v => v < 0)) rows.pop();
      scoreEl.textContent = "⭐ " + score;
      // Fin ?
      if (!rows.length || rows.every(row => row.every(v => v < 0))) return end(true);
      for (let a = 0; a < rows.length; a++) if (rows[a].some(v => v >= 0) && pos(a, 0)[1] + R > LINE) return end(false);
      const pr = present(); if (!pr.includes(cur)) cur = rnd(pr); if (!pr.includes(next)) next = rnd(pr);
    }
    function end(won) {
      over = true;
      const best = SG.get("bubble:best", 0); if (score > best) SG.set("bubble:best", score);
      if (won) SG.win("bubble"); else SG.lose("bubble");
      const msg = won ? t("bb_win", score) : t("bb_lose", score);
      talk.say(msg, won ? "cheer" : "sad", won ? "up" : "down");
      setTimeout(() => G.finish({ won, title: won ? t("gm_won") : t("gm_lost"), text: msg, art: art.hero({ size: 90, mood: won ? "cheer" : "sad", arms: won ? "up" : "down", glasses: won }), again: () => { reset(); scoreEl.textContent = "⭐ 0"; } }), 600);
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
      cur = next; const pr = present(); next = pr.length ? rnd(pr) : 0; shots++;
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
      rows.forEach((row, a) => row.forEach((v, b) => { if (v < 0) return; const [x, y] = pos(a, b); cx.drawImage(sprites[v], x - R, y - R, R * 2, R * 2); }));
      falling.forEach(f => { cx.globalAlpha = 0.85; cx.drawImage(sprites[f.col], f.x - R, f.y - R, R * 2, R * 2); cx.globalAlpha = 1; });
      pops.forEach(p => { if (p.t < 0) { const [x, y] = [p.x, p.y]; cx.drawImage(sprites[p.col], x - R, y - R, R * 2, R * 2); return; } cx.strokeStyle = COLORS[p.col][0]; cx.lineWidth = 3; cx.globalAlpha = 1 - p.t / 12; cx.beginPath(); cx.arc(p.x, p.y, R + p.t * 1.6, 0, Math.PI * 2); cx.stroke(); cx.globalAlpha = 1; });
      // Sovée et le lance-pierre
      const img = over && !rows.every(r => r.every(v => v < 0)) ? soveeSad : sovee;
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
      if (!shot && !over) cx.drawImage(sprites[cur], bx - R, by - R, R * 2, R * 2);
      arm(rs, shot || over ? [rs[0] + 16, rs[1] + 18] : [bx - R * 0.7, by + R * 0.5]);
      if (shot) cx.drawImage(sprites[shot.col], shot.x - R, shot.y - R, R * 2, R * 2);
      // Bulle suivante
      if (!over) { cx.globalAlpha = 0.95; cx.drawImage(sprites[next], NX - R, NY - R, R * 2, R * 2); cx.globalAlpha = 1; cx.fillStyle = "rgba(255,255,255,.7)"; cx.font = "11px sans-serif"; cx.textAlign = "center"; cx.fillText("⇄", NX, NY - R - 5); }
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
    scoreEl.textContent = "⭐ 0";
    S.diff = { cur: level, pick: k => { level = k; SG.set("bubble:lvl", k); G.rerender(); } };
    S.fresh = () => { reset(); scoreEl.textContent = "⭐ 0"; };
    S.main.append(h("div", { className: "sutop" }, scoreEl, multEl, h("span", { className: "gpill", textContent: "🏅 " + SG.get("bubble:best", 0) })), h("div", { className: "bbwrap" }, canvas));
    S.bar.append(G.btn("✨ " + t("gm_new"), S.fresh));
    talk.say(t("bb_help"), "happy", "wave");
    requestAnimationFrame(loop);
  }
});
})();
