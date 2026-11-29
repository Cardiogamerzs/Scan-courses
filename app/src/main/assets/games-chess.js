// Pause WC : échecs. Sovée (roi) et Sovée (reine, longs cheveux blonds) contre le cœur pirate et sa reine pirate.
// L'échiquier est posé sur le torse de Sovée (grand cœur derrière, discret).
(function () {
"use strict";
const SG = window.SoveeGames;
SG.text({
  gc_title: "Échecs", gc_sub: "Sovée contre les cœurs pirates", gc_check: "Échec !", gc_mateWin: "Échec et mat ! Sovée a gagné 👑", gc_mateLose: "Échec et mat… les pirates ont gagné 🏴‍☠️",
  gc_stale: "Pat : plus aucun coup possible", gc_you: "Tu joues Sovée (en bas)", gc_draw50: "Partie nulle", gc_promo: "Ton pion devient Sovée la reine 👑"
}, {
  gc_title: "Chess", gc_sub: "Sovée against the pirate hearts", gc_check: "Check!", gc_mateWin: "Checkmate! Sovée wins 👑", gc_mateLose: "Checkmate… the pirates win 🏴‍☠️",
  gc_stale: "Stalemate: no legal move left", gc_you: "You play Sovée (bottom)", gc_draw50: "Draw", gc_promo: "Your pawn becomes Queen Sovée 👑"
});

/* ---------- Moteur ---------- */
// Plateau : 64 cases, index = ligne*8 + colonne, ligne 0 en haut (camp pirate). Majuscules = Sovée (blancs).
const START = "rnbqkbnrpppppppp" + ".".repeat(32) + "PPPPPPPPRNBQKBNR";
const VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
const isW = c => c >= "A" && c <= "Z";
const side = c => c === "." ? 0 : isW(c) ? 1 : -1;
const N = [-17, -15, -10, -6, 6, 10, 15, 17], KD = [-9, -8, -7, -1, 1, 7, 8, 9];
const rc = i => [i >> 3, i & 7];
// Bonus de position (pions qui avancent, pièces au centre)
const CENTER = Array.from({ length: 64 }, (_, i) => { const [r, c] = rc(i); return 14 - 4 * (Math.abs(3.5 - r) + Math.abs(3.5 - c)); });
function newGame() { return { b: START.split(""), turn: 1, castle: { K: true, Q: true, k: true, q: true }, ep: -1, half: 0, hist: [] }; }
function attacked(b, sq, by) {
  const [r, c] = rc(sq);
  // pions
  const pr = r + (by === 1 ? 1 : -1);
  if (pr >= 0 && pr < 8) for (const dc of [-1, 1]) { const cc = c + dc; if (cc >= 0 && cc < 8 && b[pr * 8 + cc] === (by === 1 ? "P" : "p")) return true; }
  for (const d of N) { const t = sq + d; if (t < 0 || t > 63) continue; const [tr, tc] = rc(t); if (Math.abs(tr - r) + Math.abs(tc - c) !== 3 || tr === r || tc === c) continue; if (b[t] === (by === 1 ? "N" : "n")) return true; }
  for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    let rr = r + dr, cc = c + dc, n = 1;
    while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) {
      const p = b[rr * 8 + cc];
      if (p !== ".") {
        if (side(p) === by) {
          const l = p.toLowerCase(), diag = dr && dc;
          if (l === "q" || (l === "r" && !diag) || (l === "b" && diag) || (l === "k" && n === 1)) return true;
        }
        break;
      }
      rr += dr; cc += dc; n++;
    }
  }
  return false;
}
function kingSq(b, s) { const k = s === 1 ? "K" : "k"; return b.indexOf(k); }
function inCheck(st, s) { const k = kingSq(st.b, s); return k >= 0 && attacked(st.b, k, -s); }
function pseudo(st) {
  const b = st.b, s = st.turn, mv = [];
  for (let i = 0; i < 64; i++) {
    const p = b[i]; if (side(p) !== s) continue;
    const l = p.toLowerCase(), [r, c] = rc(i);
    if (l === "p") {
      const dir = s === 1 ? -1 : 1, r1 = r + dir, last = s === 1 ? 0 : 7, home = s === 1 ? 6 : 1;
      if (r1 >= 0 && r1 < 8 && b[r1 * 8 + c] === ".") {
        mv.push({ f: i, t: r1 * 8 + c, pr: r1 === last });
        if (r === home && b[(r + 2 * dir) * 8 + c] === ".") mv.push({ f: i, t: (r + 2 * dir) * 8 + c, dbl: true });
      }
      for (const dc of [-1, 1]) {
        const cc = c + dc; if (cc < 0 || cc > 7 || r1 < 0 || r1 > 7) continue;
        const t = r1 * 8 + cc;
        if (side(b[t]) === -s) mv.push({ f: i, t, pr: r1 === last, cap: b[t] });
        else if (t === st.ep) mv.push({ f: i, t, ep: true, cap: s === 1 ? "p" : "P" });
      }
    } else if (l === "n") {
      for (const d of N) { const t = i + d; if (t < 0 || t > 63) continue; const [tr, tc] = rc(t); if (Math.abs(tr - r) + Math.abs(tc - c) !== 3 || tr === r || tc === c) continue; if (side(b[t]) !== s) mv.push({ f: i, t, cap: b[t] !== "." ? b[t] : null }); }
    } else {
      const dirs = l === "r" ? [[1, 0], [-1, 0], [0, 1], [0, -1]] : l === "b" ? [[1, 1], [1, -1], [-1, 1], [-1, -1]] : [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
      for (const [dr, dc] of dirs) {
        let rr = r + dr, cc = c + dc;
        while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) {
          const t = rr * 8 + cc;
          if (b[t] === ".") mv.push({ f: i, t });
          else { if (side(b[t]) === -s) mv.push({ f: i, t, cap: b[t] }); break; }
          if (l === "k") break;
          rr += dr; cc += dc;
        }
      }
      if (l === "k") {
        // Roque
        const row = s === 1 ? 56 : 0, K = s === 1 ? "K" : "k", Q = s === 1 ? "Q" : "q";
        if (i === row + 4 && !attacked(b, i, -s)) {
          if (st.castle[K] && b[row + 5] === "." && b[row + 6] === "." && b[row + 7] === (s === 1 ? "R" : "r") && !attacked(b, row + 5, -s) && !attacked(b, row + 6, -s)) mv.push({ f: i, t: row + 6, cs: "k" });
          if (st.castle[Q] && b[row + 3] === "." && b[row + 2] === "." && b[row + 1] === "." && b[row] === (s === 1 ? "R" : "r") && !attacked(b, row + 3, -s) && !attacked(b, row + 2, -s)) mv.push({ f: i, t: row + 2, cs: "q" });
        }
      }
    }
  }
  return mv;
}
function play(st, m) {
  const b = st.b.slice(), s = st.turn, p = b[m.f];
  const n = { b, turn: -s, castle: Object.assign({}, st.castle), ep: -1, half: st.half + 1, hist: st.hist };
  b[m.t] = m.pr ? (s === 1 ? "Q" : "q") : p; b[m.f] = ".";
  if (m.ep) b[m.t + (s === 1 ? 8 : -8)] = ".";
  if (m.dbl) n.ep = (m.f + m.t) / 2;
  if (m.cs) { const row = s === 1 ? 56 : 0; if (m.cs === "k") { b[row + 5] = b[row + 7]; b[row + 7] = "."; } else { b[row + 3] = b[row]; b[row] = "."; } }
  if (p === "K") n.castle.K = n.castle.Q = false;
  if (p === "k") n.castle.k = n.castle.q = false;
  if (m.f === 63 || m.t === 63) n.castle.K = false; if (m.f === 56 || m.t === 56) n.castle.Q = false;
  if (m.f === 7 || m.t === 7) n.castle.k = false; if (m.f === 0 || m.t === 0) n.castle.q = false;
  if (m.cap || p.toLowerCase() === "p") n.half = 0;
  return n;
}
function legal(st) { return pseudo(st).filter(m => { const n = play(st, m); const k = kingSq(n.b, st.turn); return k >= 0 && !attacked(n.b, k, -st.turn); }); }
function evaluate(b) {
  let v = 0;
  for (let i = 0; i < 64; i++) {
    const p = b[i]; if (p === ".") continue;
    const l = p.toLowerCase(), s = isW(p) ? 1 : -1, [r] = rc(i);
    let x = VAL[l];
    if (l === "p") x += (s === 1 ? 6 - r : r - 1) * 8 + CENTER[i] * 0.5;
    else if (l === "n" || l === "b") x += CENTER[i];
    else if (l === "q") x += CENTER[i] * 0.3;
    else if (l === "k") x += (s === 1 ? (r === 7 ? 10 : -10) : (r === 0 ? 10 : -10));
    v += s * x;
  }
  return v;
}
// Recherche négamax avec élagage alpha-bêta
function search(st, depth, alpha, beta, stats) {
  stats.n++;
  if (depth === 0) return st.turn * evaluate(st.b);
  const moves = legal(st);
  if (!moves.length) return inCheck(st, st.turn) ? -100000 - depth : 0;
  moves.sort((a, b) => (b.cap ? VAL[b.cap.toLowerCase()] * 10 - VAL[st.b[b.f].toLowerCase()] : 0) - (a.cap ? VAL[a.cap.toLowerCase()] * 10 - VAL[st.b[a.f].toLowerCase()] : 0));
  let best = -Infinity;
  for (const m of moves) {
    const v = -search(play(st, m), depth - 1, -beta, -alpha, stats);
    if (v > best) best = v;
    if (v > alpha) alpha = v;
    if (alpha >= beta) break;
    if (stats.n > stats.max) break;
  }
  return best;
}
function aiMove(st, level) {
  const moves = legal(st); if (!moves.length) return null;
  const depth = level === "hard" ? 3 : level === "medium" ? 2 : 1;
  const stats = { n: 0, max: level === "hard" ? 60000 : 20000 };
  const noise = level === "easy" ? 160 : level === "medium" ? 30 : 6;
  let best = null, bestV = -Infinity;
  SG.shuffle(moves);
  for (const m of moves) {
    const v = -search(play(st, m), depth - 1, -Infinity, Infinity, stats) + Math.random() * noise;
    if (v > bestV) { bestV = v; best = m; }
  }
  return best;
}

/* ---------- Interface ---------- */
let game = null, level = SG.get("chess:lvl", "medium"), sel = -1, busy = false, last = null;
function saveGame() { SG.set("chess:game", game ? { b: game.b.join(""), turn: game.turn, castle: game.castle, ep: game.ep, half: game.half, hist: game.hist.slice(-40), last } : null); }
function loadGame() { const g = SG.get("chess:game", null); if (!g || !g.b) return newGame(); last = g.last || null; return { b: g.b.split(""), turn: g.turn, castle: g.castle, ep: g.ep, half: g.half || 0, hist: g.hist || [] }; }

SG.add({
  key: "chess", color: "linear-gradient(135deg,#e8335a,#2b2d3a)", title: () => SG.t("gc_title"), sub: () => SG.t("gc_sub"),
  render(body, G) {
    const { h, t, art } = G;
    if (!game) game = loadGame();
    const status = h("div", { className: "gstatus" });
    const wrap = h("div", { className: "chesswrap" });
    const torso = h("div", { className: "torso" });
    torso.innerHTML = '<svg viewBox="0 0 120 110" preserveAspectRatio="none" aria-hidden="true"><path d="' + art.HEART + '" fill="#e8333a" stroke="#2b1418" stroke-width="2.4"/><rect x="0" y="22" width="120" height="7" fill="#fff" opacity=".9" clip-path="url(#chc)"/><rect x="0" y="24.6" width="120" height="2" fill="#7cc242" clip-path="url(#chc)"/><defs><clipPath id="chc"><path d="' + art.HEART + '"/></clipPath></defs></svg>';
    const board = h("div", { className: "chessboard" });
    wrap.append(torso, board);
    const cells = [];
    for (let i = 0; i < 64; i++) {
      const [r, c] = rc(i);
      const cell = h("button", { type: "button", className: "sq " + ((r + c) % 2 ? "dk" : "lt") });
      cell.onclick = () => tap(i);
      cells.push(cell); board.append(cell);
    }
    const talk = G.talker({ size: 54, gender: "f", crown: true });
    function draw() {
      const moves = sel >= 0 ? legal(game).filter(m => m.f === sel) : [];
      const chk = inCheck(game, game.turn) ? kingSq(game.b, game.turn) : -1;
      cells.forEach((cell, i) => {
        const p = game.b[i];
        cell.innerHTML = p === "." ? "" : art.piece(p.toLowerCase(), isW(p) ? "w" : "b", 64);
        cell.classList.toggle("sel", i === sel);
        cell.classList.toggle("last", !!last && (last.f === i || last.t === i));
        cell.classList.toggle("chk", i === chk);
        const tg = moves.find(m => m.t === i);
        cell.classList.toggle("tgt", !!tg && !tg.cap);
        cell.classList.toggle("cap", !!tg && !!tg.cap);
      });
    }
    function over() {
      const moves = legal(game);
      if (moves.length && game.half < 100) return false;
      busy = true;
      const mated = !moves.length && inCheck(game, game.turn);
      const youWin = mated && game.turn === -1, youLose = mated && game.turn === 1;
      if (youWin) SG.win("chess"); else if (youLose) SG.lose("chess"); else SG.draw("chess");
      const msg = youWin ? t("gc_mateWin") : youLose ? t("gc_mateLose") : !moves.length ? t("gc_stale") : t("gc_draw50");
      status.textContent = msg;
      talk.say(msg, youWin ? "cheer" : youLose ? "sad" : "wow", youWin ? "up" : "down");
      game.done = true; saveGame();
      setTimeout(() => G.finish({ won: youWin, title: youWin ? t("gm_won") : youLose ? t("gm_lost") : t("gm_drawn"), text: msg,
        art: youWin ? art.hero({ crown: true, glasses: true, mood: "cheer", arms: "up", size: 110 }) + art.hero({ gender: "f", crown: true, mood: "cheer", arms: "up", size: 110 }) : art.hero({ pirate: true, crown: true, mood: "laugh", arms: "hips", size: 110 }),
        again: () => { game = newGame(); last = null; sel = -1; busy = false; saveGame(); G.rerender(); } }), 600);
      return true;
    }
    function tap(i) {
      if (busy || game.turn !== 1 || game.done) return;
      const p = game.b[i];
      if (sel >= 0) {
        const m = legal(game).find(x => x.f === sel && x.t === i);
        if (m) {
          game.hist.push({ b: game.b.join(""), turn: game.turn, castle: game.castle, ep: game.ep, half: game.half, last });
          const wasPr = m.pr;
          game = Object.assign(play(game, m), { hist: game.hist }); last = { f: m.f, t: m.t }; sel = -1; draw(); saveGame();
          if (wasPr) talk.say(t("gc_promo"), "cheer", "up");
          if (over()) return;
          think(); return;
        }
      }
      sel = side(p) === 1 && sel !== i ? i : -1; draw();
    }
    function think() {
      busy = true; status.textContent = t("gm_thinking");
      setTimeout(() => {
        if (!document.body.contains(board)) { busy = false; return; }
        const m = aiMove(game, level);
        if (m) { game = Object.assign(play(game, m), { hist: game.hist }); last = { f: m.f, t: m.t }; }
        busy = false; draw(); saveGame();
        if (over()) return;
        if (inCheck(game, 1)) { status.textContent = t("gc_check"); talk.say(t("gc_check") + " 😱", "wow", "down"); }
        else status.textContent = t("gm_yourTurn");
      }, 350);
    }
    const undo = G.btn("↩️ " + t("gm_undo"), () => {
      if (busy || !game.hist.length) return;
      const prev = game.hist.pop(); const hist = game.hist;
      game = { b: prev.b.split(""), turn: prev.turn, castle: prev.castle, ep: prev.ep, half: prev.half, hist }; last = prev.last || null; sel = -1; draw(); saveGame();
      status.textContent = t("gm_yourTurn");
    });
    const fresh = G.btn("✨ " + t("gm_new"), () => { game = newGame(); last = null; sel = -1; busy = false; saveGame(); G.rerender(); });
    body.append(G.diff(level, k => { level = k; SG.set("chess:lvl", k); G.rerender(); }), status, wrap, h("div", { className: "gbar" }, undo, fresh), talk);
    draw();
    talk.say(t("gc_you"), "happy", "wave");
    if (game.done) { status.textContent = t("gm_new") + " ?"; }
    else if (game.turn === -1) think();
    else status.textContent = inCheck(game, 1) ? t("gc_check") : t("gm_yourTurn");
  }
});
})();
