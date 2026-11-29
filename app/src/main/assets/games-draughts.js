// Pause WC : jeu de dames classique (10 × 10, règles internationales : prise obligatoire, prise majoritaire,
// dames volantes). Quand un pion arrive au bout, il devient Sovée couronnée : c'est elle, la dame !
(function () {
"use strict";
const SG = window.SoveeGames;
SG.text({
  dr_title: "Dames", dr_sub: "Ton pion devient Sovée la dame", dr_you: "Tu joues les cœurs rouges (en bas). La prise est obligatoire, et il faut prendre le plus de pions possible.",
  dr_must: "Prise obligatoire : il faut prendre le maximum de pions", dr_queen: "Bravo, ton pion devient Sovée, la dame 👑", dr_win: "Bravo, tu as battu les pirates !", dr_lose: "Les pirates ont gagné cette fois…",
  dr_draw: "Partie nulle (25 coups sans prise)", dr_pirateQueen: "Aïe, le pirate a une dame !"
}, {
  dr_title: "Draughts", dr_sub: "Your piece becomes Sovée the queen", dr_you: "You play the red hearts (bottom). Capturing is mandatory, and you must take as many pieces as possible.",
  dr_must: "Capture is mandatory: take the most pieces", dr_queen: "Well done, your piece becomes Sovée, the queen 👑", dr_win: "Well done, you beat the pirates!", dr_lose: "The pirates won this time…",
  dr_draw: "Draw (25 moves without capture)", dr_pirateQueen: "Ouch, the pirate got a queen!"
});
const S = 10, DIRS = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
const inb = (r, c) => r >= 0 && r < S && c >= 0 && c < S;
// Cases : 1 = pion Sovée, 2 = dame Sovée, -1 = pion pirate, -2 = dame pirate ; Sovée monte (ligne 9 → 0)
function start() { const b = new Array(S * S).fill(0); for (let r = 0; r < S; r++) for (let c = 0; c < S; c++) if ((r + c) % 2) { if (r < 4) b[r * S + c] = -1; else if (r > 5) b[r * S + c] = 1; } return b; }
function moves(b, s) {
  const caps = [], simple = [];
  for (let i = 0; i < S * S; i++) {
    const p = b[i]; if (!p || Math.sign(p) !== s) continue;
    const r0 = Math.floor(i / S), c0 = i % S, king = Math.abs(p) === 2;
    // Prises (recherche en profondeur ; les pions pris restent sur le plateau jusqu'à la fin de la rafle)
    const dfs = (r, c, taken, path) => {
      let ext = false;
      for (const [dr, dc] of DIRS) {
        if (king) {
          let rr = r + dr, cc = c + dc;
          while (inb(rr, cc) && (b[rr * S + cc] === 0 || rr * S + cc === i)) { rr += dr; cc += dc; }
          if (!inb(rr, cc)) continue;
          const k = rr * S + cc;
          if (Math.sign(b[k]) !== -s || taken.includes(k)) continue;
          let lr = rr + dr, lc = cc + dc;
          while (inb(lr, lc) && (b[lr * S + lc] === 0 || lr * S + lc === i)) {
            ext = true; dfs(lr, lc, taken.concat(k), path.concat(lr * S + lc));
            lr += dr; lc += dc;
          }
        } else {
          const mr = r + dr, mc = c + dc, lr = r + 2 * dr, lc = c + 2 * dc;
          if (!inb(lr, lc)) continue;
          const k = mr * S + mc, l = lr * S + lc;
          if (Math.sign(b[k]) === -s && !taken.includes(k) && (b[l] === 0 || l === i)) { ext = true; dfs(lr, lc, taken.concat(k), path.concat(l)); }
        }
      }
      if (!ext && taken.length) caps.push({ path, taken });
    };
    dfs(r0, c0, [], [i]);
    if (caps.length) continue;
    for (const [dr, dc] of DIRS) {
      if (!king && dr !== -s) continue;
      let rr = r0 + dr, cc = c0 + dc;
      while (inb(rr, cc) && b[rr * S + cc] === 0) { simple.push({ path: [i, rr * S + cc], taken: [] }); if (!king) break; rr += dr; cc += dc; }
    }
  }
  if (caps.length) { const mx = Math.max(...caps.map(m => m.taken.length)); return caps.filter(m => m.taken.length === mx); }
  return simple;
}
function apply(b, m) {
  const n = b.slice(), from = m.path[0], to = m.path[m.path.length - 1], p = n[from];
  n[from] = 0; m.taken.forEach(k => n[k] = 0);
  const row = Math.floor(to / S);
  n[to] = (p === 1 && row === 0) ? 2 : (p === -1 && row === S - 1) ? -2 : p;
  return n;
}
function evalB(b) {
  let v = 0;
  for (let i = 0; i < S * S; i++) {
    const p = b[i]; if (!p) continue;
    const r = Math.floor(i / S), c = i % S;
    if (p === 1) v += 100 + (9 - r) * 3 + (c > 0 && c < 9 ? 2 : 0);
    else if (p === -1) v -= 100 + r * 3 + (c > 0 && c < 9 ? 2 : 0);
    else v += p > 0 ? 320 : -320;
  }
  return v;
}
function negamax(b, s, d, a, be, st) {
  st.n++;
  const ms = moves(b, s);
  if (!ms.length) return -100000 - d;
  if (d === 0 || st.n > st.max) return s * evalB(b);
  let best = -Infinity;
  for (const m of ms) {
    const v = -negamax(apply(b, m), -s, d - 1, -be, -a, st);
    if (v > best) best = v; if (v > a) a = v; if (a >= be) break;
  }
  return best;
}
function ai(b, level) {
  const ms = SG.shuffle(moves(b, -1)); if (!ms.length) return null;
  if (ms.length === 1) return ms[0];
  const d = level === "hard" ? 6 : level === "medium" ? 3 : 1, noise = level === "easy" ? 120 : level === "medium" ? 20 : 4;
  const st = { n: 0, max: level === "hard" ? 80000 : 20000 };
  let best = null, bv = -Infinity;
  for (const m of ms) { const v = -negamax(apply(b, m), 1, d - 1, -Infinity, Infinity, st) + Math.random() * noise; if (v > bv) { bv = v; best = m; } }
  return best;
}

let st = null, level = SG.get("draughts:lvl", "medium"), sel = -1, busy = false, last = null;
function save() { SG.set("draughts:game", st); }
function fresh() { st = { b: start(), turn: 1, quiet: 0, hist: [] }; last = null; sel = -1; busy = false; save(); }

SG.add({
  key: "draughts", color: "linear-gradient(135deg,#c2255c,#1b1d26)", title: () => SG.t("dr_title"), sub: () => SG.t("dr_sub"),
  render(body, G) {
    const { h, t, art } = G;
    if (!st) { st = SG.get("draughts:game", null); if (!st || !st.b) fresh(); }
    const status = h("div", { className: "gstatus" });
    const board = h("div", { className: "dboard" });
    const cells = [];
    for (let i = 0; i < S * S; i++) {
      const r = Math.floor(i / S), c = i % S;
      const cell = h("button", { type: "button", className: "dsq " + ((r + c) % 2 ? "dk" : "lt") });
      if ((r + c) % 2) cell.onclick = () => tap(i); else cell.disabled = true;
      cells.push(cell); board.append(cell);
    }
    const talk = G.talker({ size: 54 });
    const pieceArt = p => p === 1 ? art.token("w", 40) : p === -1 ? art.token("b", 40)
      : '<span class="dq ' + (p > 0 ? "w" : "b") + '">' + art.hero({ pirate: p < 0, gender: p > 0 ? "f" : "f", crown: true, legs: false, arms: "none", size: 40 }) + "</span>";
    function draw() {
      const ms = st.turn === 1 && !busy ? moves(st.b, 1) : [];
      const mine = sel >= 0 ? ms.filter(m => m.path[0] === sel) : [];
      const movable = new Set(ms.map(m => m.path[0]));
      cells.forEach((cell, i) => {
        const p = st.b[i];
        cell.innerHTML = p ? pieceArt(p) : "";
        cell.classList.toggle("sel", i === sel);
        cell.classList.toggle("can", sel < 0 && movable.has(i) && ms[0] && ms[0].taken.length > 0);
        cell.classList.toggle("tgt", mine.some(m => m.path[m.path.length - 1] === i));
        cell.classList.toggle("last", !!last && last.includes(i));
        cell.classList.toggle("gone", false);
      });
    }
    function end() {
      const ms = moves(st.b, st.turn);
      if (ms.length && st.quiet < 50) return false;
      st.done = true; save();
      const win = !ms.length && st.turn === -1, lose = !ms.length && st.turn === 1;
      if (win) SG.win("draughts"); else if (lose) SG.lose("draughts"); else SG.draw("draughts");
      const msg = win ? t("dr_win") : lose ? t("dr_lose") : t("dr_draw");
      status.textContent = msg; talk.say(msg, win ? "cheer" : lose ? "sad" : "wow", win ? "up" : "down");
      setTimeout(() => G.finish({ won: win, title: win ? t("gm_won") : lose ? t("gm_lost") : t("gm_drawn"), text: msg,
        art: win ? art.hero({ gender: "f", crown: true, mood: "cheer", arms: "up", size: 120 }) : art.hero({ pirate: true, gender: "f", crown: true, mood: "laugh", arms: "hips", size: 120 }),
        again: () => { fresh(); G.rerender(); } }), 500);
      return true;
    }
    function doMove(m, who) {
      const before = st.b, p = before[m.path[0]];
      st.b = apply(before, m); st.turn = -st.turn; st.quiet = m.taken.length || Math.abs(p) === 1 ? 0 : st.quiet + 1;
      last = m.path.slice(); sel = -1;
      const to = m.path[m.path.length - 1];
      if (Math.abs(p) === 1 && Math.abs(st.b[to]) === 2) talk.say(who === 1 ? t("dr_queen") : t("dr_pirateQueen"), who === 1 ? "cheer" : "wow", who === 1 ? "up" : "down");
      save();
    }
    function tap(i) {
      if (busy || st.turn !== 1 || st.done) return;
      const ms = moves(st.b, 1);
      if (sel >= 0) {
        const m = ms.find(x => x.path[0] === sel && x.path[x.path.length - 1] === i);
        if (m) {
          st.hist.push({ b: st.b.slice(), quiet: st.quiet }); if (st.hist.length > 30) st.hist.shift();
          doMove(m, 1); draw();
          if (end()) return; think(); return;
        }
      }
      if (st.b[i] > 0) {
        if (!ms.some(m => m.path[0] === i)) { if (ms.length && ms[0].taken.length) { status.textContent = t("dr_must"); talk.say(t("dr_must"), "wow", "down"); } sel = -1; }
        else sel = sel === i ? -1 : i;
      } else sel = -1;
      draw();
    }
    function think() {
      busy = true; status.textContent = t("gm_thinking"); draw();
      setTimeout(() => {
        if (!document.body.contains(board)) { busy = false; return; }
        const m = ai(st.b, level);
        busy = false;
        if (m) doMove(m, -1);
        draw();
        if (end()) return;
        const ms = moves(st.b, 1);
        status.textContent = ms.length && ms[0].taken.length ? t("dr_must") : t("gm_yourTurn");
      }, 380);
    }
    const undo = G.btn("↩️ " + t("gm_undo"), () => { if (busy || !st.hist.length) return; const p = st.hist.pop(); st.b = p.b; st.quiet = p.quiet; st.turn = 1; st.done = false; last = null; sel = -1; save(); draw(); status.textContent = t("gm_yourTurn"); });
    const nw = G.btn("✨ " + t("gm_new"), () => { fresh(); G.rerender(); });
    body.append(G.diff(level, k => { level = k; SG.set("draughts:lvl", k); G.rerender(); }), status, board, h("div", { className: "gbar" }, undo, nw), talk);
    draw();
    talk.say(t("dr_you"), "happy", "wave");
    if (st.done) status.textContent = t("gm_new") + " ?";
    else if (st.turn === -1) think();
    else status.textContent = t("gm_yourTurn");
  }
});
})();
