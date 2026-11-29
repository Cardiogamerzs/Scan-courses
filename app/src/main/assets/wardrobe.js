// Sovée habillable : le cœur en entier (corps, bras, jambes) dessiné en SVG, avec des calques
// (cheveux, chapeau, lunettes, moustache, haut, pantalon, chaussures, badge sur le torse).
// Réutilisable partout (module « Personnalise Sovée », jeux « Pause WC »…) :
//   SoveeDress.draw({ sex: "f", hat: "crown", top: "tee_red" }, 160)  → chaîne SVG
//   SoveeDress.king(140) / SoveeDress.queen(140) → Sovée homme / femme avec une couronne
//   SoveeDress.current(140) → la tenue choisie par l'utilisateur
// Chaque objet se débloque avec une récompense (SoveeDress.ITEMS[i].need, voir dress-ui.js).
(function () {
"use strict";
let uid = 0;
const HEART = "M60 104C30 86 6 66 6 38C6 20 20 6 37 6C47 6 55 11 60 19C65 11 73 6 83 6C100 6 114 20 114 38C114 66 90 86 60 104Z";
const HT = "translate(22 38) scale(1.3)"; // le cœur occupe x 30→170, y 46→173
const OUT = "#2b1418";
const BODY = { // [clair, moyen, ombre, contour]
  red: ["#ff4d4f", "#e8232b", "#b5141b", "#6e0c10"], pink: ["#ff9ec4", "#f0609b", "#b02a66", "#6b1239"], violet: ["#b197fc", "#7950f2", "#4c2a9e", "#2b1566"],
  blue: ["#74c0fc", "#2f7fe0", "#1a4f9a", "#0f2f5e"], green: ["#8ce99a", "#2fb344", "#1b6e2a", "#0f4019"], gold: ["#ffe066", "#f2b705", "#a87800", "#5e4300"],
  black: ["#6b6f7d", "#2f3140", "#15161d", "#050508"], rainbow: ["#ff6b6b", "#f06595", "#7048e8", "#3b1f7a"]
};
const f1 = n => Math.round(n * 10) / 10;
const P = (d, fill, sw, extra) => '<path d="' + d + '" fill="' + (fill || "none") + '"' + (sw ? ' stroke="' + OUT + '" stroke-width="' + sw + '" stroke-linejoin="round" stroke-linecap="round"' : "") + (extra || "") + "/>";
const C = (x, y, r, fill, sw) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '"' + (sw ? ' stroke="' + OUT + '" stroke-width="' + sw + '"' : "") + "/>";
const E = (x, y, rx, ry, fill, sw, extra) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + fill + '"' + (sw ? ' stroke="' + OUT + '" stroke-width="' + sw + '"' : "") + (extra || "") + "/>";
const R = (x, y, w, hh, fill, sw, rx) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + hh + '"' + (rx ? ' rx="' + rx + '"' : "") + ' fill="' + fill + '"' + (sw ? ' stroke="' + OUT + '" stroke-width="' + sw + '"' : "") + "/>";
const TX = (x, y, s, txt, fill, w) => '<text x="' + x + '" y="' + y + '" font-size="' + s + '" font-weight="' + (w || 800) + '" text-anchor="middle" fill="' + fill + '" font-family="sans-serif">' + txt + "</text>";
const EMO = (x, y, s, e) => '<text x="' + x + '" y="' + y + '" font-size="' + s + '" text-anchor="middle" dominant-baseline="central">' + e + "</text>";

/* ---------------- Poses ----------------
   Le corps (cœur + visage + chapeau + lunettes…) est dessiné dans le « repère du cœur », puis penché de `lean` degrés.
   Bras et jambes partent d'ancrages du cœur (épaules, hanches) qui suivent ce penché, puis suivent une courbe
   [ancrage → contrôle e/k → poignet w / cheville f]. Manches, pantalons, chaussures, gants et objets tenus
   suivent ces courbes : tous les vêtements s'adaptent à chaque pose.
   g : gant (hold = tient l'objet, thumb, fist, open, point, peace) ; a : rotation du gant ; front : bras devant le cœur.
   Pieds : s = rotation de la chaussure, m = 1 pour tourner la pointe vers la droite (pied gauche).
   fx : effet autour (lines, sparkle, disco, jump, shine, hero, speed) ; dy : décalage vertical (saut). */
const PIV = [100, 110];
const ANCH = { sL: [56, 128], sR: [144, 128], hL: [90, 156], hR: [112, 156] };
const POSES = {
  // Pose de base : exactement le dessin d'origine (gourde dans une main, pouce levé, petits traits verts)
  thumb: { lean: -7, L: { c: [40, 150], w: [25, 152], g: "hold" }, R: { c: [168, 142], w: [176, 128], g: "thumb" }, lL: { k: [84, 172], f: [79, 184] }, lR: { k: [120, 172], f: [121, 184] }, fx: "lines", mood: "happy" },
  // Le dab : un bras tendu vers le ciel, la tête cachée dans le coude de l'autre
  dab: { lean: -10, L: { el: [20, 74], w: [100, 50], g: "fist", a: -20, front: true }, R: { e: [172, 96], w: [196, 58], g: "open", a: 50 }, lL: { k: [78, 174], f: [70, 186], s: -6 }, lR: { k: [124, 172], f: [132, 186], s: 6 }, fx: "sparkle", mood: "happy" },
  // Disco : doigt pointé vers le ciel, main sur la hanche, genou rentré
  disco: { lean: 8, L: { c: [16, 140], w: [50, 162], g: "fist", a: 200 }, R: { c: [168, 84], w: [182, 36], g: "point", a: -72 }, lL: { k: [82, 172], f: [76, 186], s: -6 }, lR: { k: [128, 170], f: [122, 186], s: 14 }, fx: "disco", mood: "happy" },
  // Saut de joie : en l'air, gourde levée, genoux repliés
  jump: { lean: 0, dy: -18, L: { c: [30, 104], w: [22, 72], g: "hold" }, R: { c: [170, 100], w: [178, 62], g: "open", a: 20 }, lL: { k: [70, 172], f: [54, 186], s: 26 }, lR: { k: [130, 172], f: [146, 186], s: -26 }, fx: "jump", mood: "yay" },
  // Gros biceps
  flex: { lean: 0, L: { c: [6, 130], w: [26, 92], g: "fist", a: -110 }, R: { c: [194, 130], w: [174, 92], g: "fist", a: -110 }, lL: { k: [76, 174], f: [70, 186], s: -4 }, lR: { k: [126, 174], f: [132, 186], s: 4 }, fx: "shine", mood: "grin", bulge: true },
  // Peace : V de la victoire près du visage, clin d'œil
  peace: { lean: 6, L: { c: [38, 154], w: [26, 156], g: "hold" }, R: { c: [190, 136], w: [166, 92], g: "peace", a: -12 }, lL: { k: [86, 172], f: [82, 186] }, lR: { k: [122, 172], f: [128, 186], s: 6 }, fx: "sparkle", mood: "wink" },
  // Super-héros : poings sur les hanches, torse bombé
  hero: { lean: 0, L: { c: [10, 132], w: [46, 160], g: "fist", a: 90 }, R: { c: [190, 132], w: [154, 160], g: "fist", a: 90 }, lL: { k: [76, 174], f: [68, 186], s: -4 }, lR: { k: [126, 174], f: [134, 186], s: 4 }, fx: "hero", mood: "proud" },
  // Sprint : penché en avant, un genou levé
  run: { lean: 12, dy: -4, L: { c: [28, 150], w: [20, 166], g: "hold" }, R: { c: [190, 132], w: [186, 104], g: "fist", a: -60 }, lL: { k: [74, 186], f: [52, 184], s: 34, m: 1 }, lR: { k: [148, 154], f: [146, 178], s: -8 }, fx: "speed", mood: "happy" }
};
const rotP = (p, a) => { const r = a * Math.PI / 180, c = Math.cos(r), s = Math.sin(r), dx = p[0] - PIV[0], dy = p[1] - PIV[1]; return [PIV[0] + dx * c - dy * s, PIV[1] + dx * s + dy * c]; };
const qpt = (c, t) => { const [a, b, e] = c, u = 1 - t; return [u * u * a[0] + 2 * u * t * b[0] + t * t * e[0], u * u * a[1] + 2 * u * t * b[1] + t * t * e[1]]; };
const qd = c => c.el ? "M" + c[0].map(f1).join(" ") + "L" + c.el.map(f1).join(" ") + " " + c[2].map(f1).join(" ") : "M" + c[0].map(f1).join(" ") + "Q" + c[1].map(f1).join(" ") + " " + c[2].map(f1).join(" ");
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
// Début de la courbe jusqu'à t (pour une manche courte ou un short)
const qpart = (c, t) => { if (c.el) { const r = t <= 0.5 ? [c[0], lerp(c[0], c.el, 0.5), lerp(c[0], c.el, t * 2)] : [c[0], c.el, lerp(c.el, c[2], t * 2 - 1)]; if (t > 0.5) r.el = c.el; return r; } const [a, b] = c, m = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; return [a, m, qpt(c, t)]; };
// Courbes des 4 membres pour une pose
function limbs(pose) {
  const L = pose.lean || 0;
  // c / k : point de contrôle de la courbe ; e / j : coude / genou par lequel le membre passe
  // el : coude bien plié (deux segments droits)
  const mk = (a, m, w) => { const s = rotP(a, L), t = m.e || m.j; if (m.el) { const r = [s, m.el, w]; r.el = m.el; return r; } return [s, t ? [2 * t[0] - (s[0] + w[0]) / 2, 2 * t[1] - (s[1] + w[1]) / 2] : (m.c || m.k), w]; };
  return { armL: mk(ANCH.sL, pose.L, pose.L.w), armR: mk(ANCH.sR, pose.R, pose.R.w), legL: mk(ANCH.hL, pose.lL, pose.lL.f), legR: mk(ANCH.hR, pose.lR, pose.lR.f) };
}
/* Gants de dessin animé (main droite, centrés en 0,0 ; la main gauche est le miroir) */
const GW = ' fill="#fff" stroke="' + OUT + '" stroke-width="2.4" stroke-linejoin="round"';
const GL = (d, w) => '<path d="' + d + '" fill="none" stroke="' + OUT + '" stroke-width="' + (w || 1.8) + '" stroke-linecap="round"/>';
const GLOVES = {
  fist: '<path d="M-11 -6 Q-12 10 -3 13 Q8 15 12 8 Q15 0 11 -8 Q2 -14 -11 -6 Z"' + GW + '/>' + GL("M5 -6 Q10 -5 11 -2 M6 0 Q11 1 12 4 M5 6 Q9 7 10 9") + GL("M-8 -6 Q0 -9 5 -4"),
  thumb: '<path d="M-7 -8 Q-11 -27 -2 -28 Q6 -28 4 -9 Z"' + GW + '/><path d="M-12 -6 Q-13 12 -2 14 Q6 15 9 10 L9 -8 Q0 -12 -12 -6 Z"' + GW + '/>' +
    '<ellipse cx="9" cy="-5" rx="6" ry="4.3"' + GW + '/><ellipse cx="10" cy="2" rx="6" ry="4.3"' + GW + '/><ellipse cx="9" cy="9" rx="5.5" ry="4"' + GW + '/>' + GL("M-6 -9 Q-1 -11 3 -9", 1.6),
  open: [-38, -13, 12, 37].map(a => '<ellipse cx="0" cy="-12" rx="3.8" ry="8" transform="rotate(' + a + ')"' + GW + '/>').join("") + '<ellipse cx="-11" cy="1" rx="3.8" ry="7.5" transform="rotate(-62 -11 1)"' + GW + '/><circle cx="0" cy="1" r="9.5"' + GW + '/>' + GL("M-4 -3 Q0 -1 4 -3", 1.4),
  point: '<path d="M2 -9 L24 -8 Q28 -5 24 -2 L4 -1 Z"' + GW + '/><path d="M-11 -6 Q-12 10 -3 13 Q8 15 12 8 Q14 2 11 -2 L2 -3 Q2 -9 -2 -10 Q-8 -9 -11 -6 Z"' + GW + '/>' + GL("M5 3 Q10 4 11 6 M4 8 Q8 9 9 11") + GL("M-7 -7 Q-1 -12 6 -10", 1.6),
  peace: '<ellipse cx="-4" cy="-16" rx="3.8" ry="9" transform="rotate(-14 -4 -16)"' + GW + '/><ellipse cx="5" cy="-16" rx="3.8" ry="9" transform="rotate(14 5 -16)"' + GW + '/>' +
    '<path d="M-11 -6 Q-12 10 -3 13 Q8 15 12 8 Q15 0 11 -8 Q2 -12 -11 -6 Z"' + GW + '/>' + GL("M5 0 Q10 1 11 4 M5 6 Q9 7 10 9") + GL("M-9 -2 Q-2 -6 4 -2", 1.6),
  hold: '<ellipse cx="-8" cy="-6" rx="5" ry="7" transform="rotate(-30 -8 -6)"' + GW + '/>' + [[-6, 8.5], [0, 9], [6, 8.5], [11.5, 7]].map(([y, rx]) => '<ellipse cx="3" cy="' + y + '" rx="' + rx + '" ry="4.4"' + GW + '/>').join("")
};
const GS = 1.22;
function glove(w, kind, a, left) {
  return '<g transform="translate(' + f1(w[0]) + " " + f1(w[1]) + ")" + (left ? " scale(-1 1)" : "") + (a ? " rotate(" + a + ")" : "") + " scale(" + GS + ')">' + (GLOVES[kind] || GLOVES.fist) + "</g>";
}
function limb(d, fill, line, w) { return P(d, "none", 0, ' stroke="' + line + '" stroke-width="' + (w + 4) + '" stroke-linecap="round" stroke-linejoin="round"') + P(d, "none", 0, ' stroke="' + fill + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"'); }
// Effets autour de Sovée
const FX = {
  lines: '<path d="M180 83 L184 93 M187 98 L196 91 M189 104 L198 103" fill="none" stroke="#5fae2e" stroke-width="4.2" stroke-linecap="round"/>',
  sparkle: [[176, 36, 7, "#ffd43b"], [24, 52, 5, "#74c0fc"], [186, 150, 4.5, "#ff8fa0"]].map(([x, y, r, c]) => star(x, y, r, c)).join(""),
  disco: star(150, 26, 6, "#ffd43b") + star(30, 70, 5, "#da77f2") + star(186, 120, 4, "#4dabf7") + '<text x="24" y="118" font-size="16" fill="#7048e8" font-family="sans-serif">♪</text><text x="170" y="74" font-size="14" fill="#f06595" font-family="sans-serif">♫</text>',
  jump: '<path d="M70 206 Q64 212 56 212 M100 204 V214 M130 206 Q136 212 144 212" fill="none" stroke="#adb5bd" stroke-width="3" stroke-linecap="round"/>',
  shine: star(10, 76, 5, "#ffd43b") + star(190, 76, 5, "#ffd43b") + '<path d="M2 96 L-4 92 M198 96 L204 92 M6 108 L-2 108 M194 108 L202 108" stroke="#fab005" stroke-width="2.5" stroke-linecap="round"/>',
  hero: '<g opacity=".5" stroke="#ffd43b" stroke-width="4" stroke-linecap="round">' + [-60, -35, -10, 15, 40, 65, 115, 140, 165, 190, 215, 240].map(a => { const r = a * Math.PI / 180; return '<path d="M' + f1(100 + Math.cos(r) * 96) + " " + f1(112 + Math.sin(r) * 96) + " L" + f1(100 + Math.cos(r) * 108) + " " + f1(112 + Math.sin(r) * 108) + '"/>'; }).join("") + "</g>",
  speed: '<path d="M2 80 H26 M8 96 H30 M0 112 H20" fill="none" stroke="#adb5bd" stroke-width="3.5" stroke-linecap="round"/>'
};
function star(x, y, r, c) { let d = ""; for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + i * Math.PI / 4, rr = i % 2 ? r * 0.38 : r; d += (i ? "L" : "M") + f1(x + rr * Math.cos(a)) + " " + f1(y + rr * Math.sin(a)); } return '<path d="' + d + 'Z" fill="' + c + '"/>'; }

/* ---------------- Chapeaux (repère 100 × 40, posé sur le haut du cœur) ---------------- */
const HAT_T = "translate(33 12) scale(1.4)";
const HATS = {
  straw: '<ellipse cx="50" cy="30" rx="46" ry="9" fill="#f2cf63" stroke="#2b1418" stroke-width="2"/><path d="M26 30 Q27 4 50 4 Q73 4 74 30 Z" fill="#f7dc8a" stroke="#2b1418" stroke-width="2"/><path d="M27 23 Q50 29 73 23 L74 30 Q50 36 26 30 Z" fill="#d62828"/>',
  santa: '<path d="M22 30 Q40 -6 72 2 Q90 8 92 26 L82 24 Q76 12 62 12 Q44 14 36 32 Z" fill="#d62828" stroke="#2b1418" stroke-width="2"/><circle cx="90" cy="28" r="7" fill="#fff" stroke="#2b1418" stroke-width="2"/><rect x="14" y="26" width="72" height="12" rx="6" fill="#fff" stroke="#2b1418" stroke-width="2"/>',
  crown: '<path d="M22 36 L26 8 L39 22 L50 2 L61 22 L74 8 L78 36 Z" fill="#ffd23f" stroke="#2b1418" stroke-width="2"/><circle cx="50" cy="27" r="4" fill="#e63946"/><circle cx="35" cy="29" r="3" fill="#4dabf7"/><circle cx="65" cy="29" r="3" fill="#40c057"/>',
  chef: '<path d="M28 36 L28 22 Q14 20 18 9 Q23 0 34 5 Q40 -5 50 0 Q60 -5 66 5 Q77 0 82 9 Q86 20 72 22 L72 36 Z" fill="#fff" stroke="#2b1418" stroke-width="2"/><rect x="28" y="28" width="44" height="8" fill="#eee" stroke="#2b1418" stroke-width="2"/>',
  cap: '<path d="M22 34 Q22 6 50 6 Q78 6 78 34 Z" fill="#1d4ed8" stroke="#2b1418" stroke-width="2"/><path d="M62 31 Q90 28 98 35 Q82 40 60 36 Z" fill="#1e3a8a" stroke="#2b1418" stroke-width="2"/><circle cx="50" cy="7" r="3" fill="#1e3a8a"/><path d="M50 8 L50 33" stroke="#1e3a8a" stroke-width="1.5"/>',
  capred: '<path d="M22 34 Q22 6 50 6 Q78 6 78 34 Z" fill="#e03131" stroke="#2b1418" stroke-width="2"/><path d="M40 31 Q10 28 2 35 Q18 40 40 36 Z" fill="#a51111" stroke="#2b1418" stroke-width="2"/><circle cx="50" cy="7" r="3" fill="#fff"/><text x="52" y="27" font-size="14" font-weight="900" text-anchor="middle" fill="#fff" font-family="sans-serif">S</text>',
  party: '<path d="M36 36 L52 -6 L68 36 Z" fill="#7c3aed" stroke="#2b1418" stroke-width="2"/><circle cx="52" cy="-6" r="5" fill="#facc15" stroke="#2b1418" stroke-width="1.5"/><circle cx="47" cy="22" r="2.5" fill="#facc15"/><circle cx="56" cy="12" r="2.5" fill="#22c55e"/><circle cx="58" cy="28" r="2.5" fill="#f43f5e"/>',
  beanie: '<path d="M20 34 Q20 2 50 2 Q80 2 80 34 Z" fill="#2a9d8f" stroke="#2b1418" stroke-width="2"/><rect x="18" y="27" width="64" height="10" rx="5" fill="#264653" stroke="#2b1418" stroke-width="2"/><circle cx="50" cy="0" r="7" fill="#e9c46a" stroke="#2b1418" stroke-width="2"/>',
  tophat: '<rect x="14" y="30" width="72" height="7" rx="3.5" fill="#212529" stroke="#2b1418" stroke-width="2"/><rect x="28" y="-14" width="44" height="46" rx="3" fill="#212529" stroke="#2b1418" stroke-width="2"/><rect x="28" y="20" width="44" height="7" fill="#c92a2a"/>',
  cowboy: '<path d="M4 28 Q20 38 50 36 Q80 38 96 28 Q92 38 50 42 Q8 38 4 28 Z" fill="#8d5524" stroke="#2b1418" stroke-width="2"/><path d="M26 33 Q24 4 40 6 Q50 12 60 6 Q76 4 74 33 Z" fill="#a0642f" stroke="#2b1418" stroke-width="2"/><path d="M26 27 Q50 32 74 27 L74 32 Q50 37 26 32 Z" fill="#3b2a1a"/>',
  pirate: '<path d="M6 30 Q14 8 30 18 Q50 -6 70 18 Q86 8 94 30 Q50 42 6 30 Z" fill="#212529" stroke="#2b1418" stroke-width="2"/><path d="M10 29 Q50 39 90 29" fill="none" stroke="#fcc419" stroke-width="2.5"/><circle cx="50" cy="20" r="6" fill="#fff"/><circle cx="48" cy="19" r="1.4" fill="#212529"/><circle cx="52" cy="19" r="1.4" fill="#212529"/><path d="M43 28 L57 24 M43 24 L57 28" stroke="#fff" stroke-width="2"/>',
  viking: '<path d="M22 34 Q22 4 50 4 Q78 4 78 34 Z" fill="#adb5bd" stroke="#2b1418" stroke-width="2"/><path d="M22 22 Q8 18 4 0 Q16 8 26 14 Z M78 22 Q92 18 96 0 Q84 8 74 14 Z" fill="#fff3bf" stroke="#2b1418" stroke-width="2"/><rect x="20" y="28" width="60" height="8" rx="2" fill="#868e96" stroke="#2b1418" stroke-width="2"/><path d="M50 4 V28" stroke="#868e96" stroke-width="4"/>',
  grad: '<path d="M50 6 L96 16 L50 26 L4 16 Z" fill="#212529" stroke="#2b1418" stroke-width="2"/><path d="M26 21 V34 Q50 40 74 34 V21 L50 26 Z" fill="#343a40" stroke="#2b1418" stroke-width="2"/><path d="M50 16 L84 22 V34" fill="none" stroke="#fcc419" stroke-width="2"/><circle cx="84" cy="35" r="3" fill="#fcc419"/>',
  headband: { raw: '<path d="M24 86 Q100 70 177 80 Q180 89 177 98 Q100 88 25 104 Q21 95 24 86 Z" fill="#f8f6f0" stroke="#2f4f1c" stroke-width="2.6" stroke-linejoin="round"/><path d="M25 95 Q100 79 177 89" fill="none" stroke="#7cc242" stroke-width="4.5"/><path d="M26 89.5 Q100 74 177 84 M26 100 Q100 84 177 94" fill="none" stroke="#a9d77e" stroke-width="1.2" opacity=".8"/>' },
  bow: '<path d="M50 14 L22 0 Q12 14 22 28 Z M50 14 L78 0 Q88 14 78 28 Z" fill="#f06595" stroke="#2b1418" stroke-width="2"/><circle cx="50" cy="14" r="7" fill="#d6336c" stroke="#2b1418" stroke-width="2"/>',
  flowers: '<path d="M14 32 Q50 20 86 32" fill="none" stroke="#2f9e44" stroke-width="4"/>' + [[18, 30, "#ff8787"], [34, 25, "#ffd43b"], [50, 23, "#f783ac"], [66, 25, "#74c0fc"], [82, 30, "#ffa94d"]].map(([x, y, c]) => '<circle cx="' + x + '" cy="' + y + '" r="7" fill="' + c + '" stroke="#2b1418" stroke-width="1.5"/><circle cx="' + x + '" cy="' + y + '" r="2.5" fill="#fff3bf"/>').join(""),
  propeller: '<path d="M22 34 Q22 6 50 6 Q78 6 78 34 Z" fill="#fab005" stroke="#2b1418" stroke-width="2"/><path d="M36 9 Q50 30 64 9" fill="none" stroke="#e03131" stroke-width="5"/><path d="M50 6 V-4" stroke="#2b1418" stroke-width="3"/><path d="M50 -4 Q30 -12 22 -4 Q36 -2 50 -4 Q70 -12 78 -4 Q64 -2 50 -4 Z" fill="#4dabf7" stroke="#2b1418" stroke-width="1.5"/>',
  wizard: '<path d="M14 36 Q50 26 86 36 Q50 44 14 36 Z" fill="#364fc7" stroke="#2b1418" stroke-width="2"/><path d="M28 34 Q44 -4 70 -14 Q62 10 72 34 Z" fill="#4263eb" stroke="#2b1418" stroke-width="2"/><path d="M44 16 l2 4 4 1 -4 1 -2 4 -2 -4 -4 -1 4 -1z M58 4 l1.5 3 3 1 -3 1 -1.5 3 -1.5 -3 -3 -1 3 -1z" fill="#ffd43b"/>',
  astro: '<path d="M14 40 Q14 -6 50 -6 Q86 -6 86 40" fill="#e9ecef" stroke="#2b1418" stroke-width="2.5"/><path d="M24 40 Q24 4 50 4 Q76 4 76 40" fill="#a5d8ff" opacity=".55" stroke="#2b1418" stroke-width="1.5"/><path d="M32 12 Q38 6 46 6" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>',
  nurse: '<path d="M24 34 L28 12 Q50 4 72 12 L76 34 Z" fill="#fff" stroke="#2b1418" stroke-width="2"/><path d="M47 14 h6 v6 h6 v6 h-6 v6 h-6 v-6 h-6 v-6 h6z" fill="#e03131"/>',
  bunny: '<path d="M34 30 Q22 -14 36 -16 Q46 -14 42 28 Z M66 30 Q78 -14 64 -16 Q54 -14 58 28 Z" fill="#fff" stroke="#2b1418" stroke-width="2"/><path d="M35 24 Q30 -6 36 -10 Q41 -6 39 24 Z M65 24 Q70 -6 64 -10 Q59 -6 61 24 Z" fill="#ffc9de"/><path d="M18 34 Q50 24 82 34" fill="none" stroke="#f783ac" stroke-width="5" stroke-linecap="round"/>'
};

/* ---------------- Lunettes (yeux en 79,103 et 121,103) ---------------- */
function lens(shape, fill, frame, w) {
  const fw = w || 3;
  if (shape === "round") return [79, 121].map(x => C(x, 103, 13, fill, 0).replace("/>", ' stroke="' + frame + '" stroke-width="' + fw + '"/>')).join("") + P("M92 102 Q100 97 108 102", "none", 0, ' stroke="' + frame + '" stroke-width="' + fw + '"');
  if (shape === "rect") return [66, 108].map(x => R(x, 92, 26, 21, fill, 0, 5).replace("/>", ' stroke="' + frame + '" stroke-width="' + fw + '"/>')).join("") + P("M92 101 H108", "none", 0, ' stroke="' + frame + '" stroke-width="' + fw + '"');
  if (shape === "sun") return P("M60 94 Q80 90 96 94 Q96 116 80 116 Q62 116 60 94 Z M104 94 Q120 90 140 94 Q138 116 120 116 Q104 116 104 94 Z", fill, 0, ' stroke="' + frame + '" stroke-width="' + fw + '"') + P("M96 96 Q100 93 104 96 M60 94 L48 90 M140 94 L152 90", "none", 0, ' stroke="' + frame + '" stroke-width="' + fw + '"') + P("M68 111 L77 96 M75 112 L83 99 M112 111 L121 96 M119 112 L127 99", "none", 0, ' stroke="#9aa0ad" stroke-width="2.6" stroke-linecap="round" opacity=".75"');
  if (shape === "heart") return [79, 121].map(x => '<path transform="translate(' + (x - 15) + ' 89) scale(.25)" d="' + HEART + '" fill="' + fill + '" stroke="' + frame + '" stroke-width="12"/>').join("") + P("M93 99 Q100 95 107 99", "none", 0, ' stroke="' + frame + '" stroke-width="' + fw + '"');
  if (shape === "star") { const st = (x) => { let d = ""; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 7 : 16; d += (i ? "L" : "M") + f1(x + r * Math.cos(a)) + " " + f1(103 + r * Math.sin(a)); } return d + "Z"; }; return P(st(79) + st(121), fill, 0, ' stroke="' + frame + '" stroke-width="' + fw + '"') + P("M95 101 H105", "none", 0, ' stroke="' + frame + '" stroke-width="' + fw + '"'); }
  return "";
}
const GLASSES = {
  round: () => lens("round", "rgba(255,255,255,.15)", "#2b1418"),
  sun: () => lens("sun", "#1b1d26", "#1b1d26"),
  sunup: () => '<g transform="translate(101 77) rotate(1) scale(1.12) translate(-100 -104)">' + lens("sun", "#1b1d26", "#1b1d26", 3.4) + "</g>",
  heart: () => lens("heart", "rgba(255,80,140,.55)", "#c2255c"),
  nerd: () => lens("rect", "rgba(255,255,255,.15)", "#1b1d26", 5),
  star: () => lens("star", "rgba(255,212,59,.6)", "#e67700"),
  pilot: () => lens("sun", "rgba(250,176,5,.55)", "#adb5bd"),
  ski: () => R(56, 90, 88, 26, "url(#sk)", 3, 13).replace('stroke="' + OUT + '"', 'stroke="#2b1418"') + P("M56 103 H34 M144 103 H166", "none", 0, ' stroke="#e64980" stroke-width="5"') + '<defs><linearGradient id="sk" x1="0" x2="1"><stop offset="0" stop-color="#ffd43b"/><stop offset=".5" stop-color="#ff922b"/><stop offset="1" stop-color="#f06595"/></linearGradient></defs>',
  monocle: () => C(121, 103, 13, "rgba(255,255,255,.2)", 0).replace("/>", ' stroke="#e8a317" stroke-width="3"/>') + P("M133 108 Q142 130 136 150", "none", 0, ' stroke="#e8a317" stroke-width="1.5"'),
  pixel: () => '<g fill="#111">' + R(58, 94, 84, 6, "#111") + [62, 104].map(x => R(x, 100, 30, 6, "#111") + R(x + 6, 106, 18, 6, "#111")).join("") + '</g><rect x="66" y="100" width="6" height="6" fill="#fff"/><rect x="108" y="100" width="6" height="6" fill="#fff"/>',
  three: () => R(64, 93, 30, 20, "rgba(255,40,40,.6)", 0, 3) + R(106, 93, 30, 20, "rgba(40,180,255,.6)", 0, 3) + P("M62 92 H138 V114 H106 V100 H94 V114 H62 Z", "none", 0, ' stroke="#fff" stroke-width="3.5"').replace('fill="none"', 'fill="none"') + P("M62 92 H138 V114 H106 V100 H94 V114 H62 Z", "none", 0, ' stroke="#2b1418" stroke-width="1.2"'),
  mask: () => P("M54 96 Q76 84 100 96 Q124 84 146 96 Q148 114 126 116 Q110 116 100 108 Q90 116 74 116 Q52 114 54 96 Z", "#1b1d26", 0) + E(79, 103, 7, 5, "#fff") + E(121, 103, 7, 5, "#fff") + P("M54 98 L36 92 M54 102 L34 106", "none", 0, ' stroke="#1b1d26" stroke-width="3"')
};

/* ---------------- Moustaches (sous les yeux, au-dessus du sourire) ---------------- */
const MOUS = {
  classic: '<path d="M100 115 Q90 109 80 113 Q72 118 76 123 Q86 120 100 120 Q114 120 124 123 Q128 118 120 113 Q110 109 100 115 Z" fill="#3b2314" stroke="#2b1418" stroke-width="1.5"/>',
  handle: '<path d="M100 116 Q86 110 76 117 Q68 124 62 114 Q60 124 70 128 Q84 130 100 121 Q116 130 130 128 Q140 124 138 114 Q132 124 124 117 Q114 110 100 116 Z" fill="#3b2314" stroke="#2b1418" stroke-width="1.5"/>',
  pencil: '<path d="M84 117 Q100 113 116 117" fill="none" stroke="#3b2314" stroke-width="3" stroke-linecap="round"/>',
  walrus: '<path d="M100 112 Q82 108 76 116 Q74 128 82 130 L84 124 L88 130 L92 124 L96 130 L100 124 L104 130 L108 124 L112 130 L116 124 L118 130 Q126 128 124 116 Q118 108 100 112 Z" fill="#8a8a8a" stroke="#2b1418" stroke-width="1.5"/>',
  chevron: '<path d="M100 113 Q88 111 80 115 L80 123 Q90 119 100 120 Q110 119 120 123 L120 115 Q112 111 100 113 Z" fill="#3b2314" stroke="#2b1418" stroke-width="1.5"/>',
  goatee: '<path d="M100 114 Q88 112 82 118 Q90 117 100 118 Q110 117 118 118 Q112 112 100 114 Z" fill="#3b2314"/><path d="M92 136 Q100 152 108 136 Q100 140 92 136 Z" fill="#3b2314" stroke="#2b1418" stroke-width="1.5"/>',
  red: '<path d="M100 115 Q90 109 80 113 Q72 118 76 123 Q86 120 100 120 Q114 120 124 123 Q128 118 120 113 Q110 109 100 115 Z" fill="#d9480f" stroke="#2b1418" stroke-width="1.5"/>',
  white: '<path d="M100 116 Q86 110 76 117 Q68 124 62 114 Q60 124 70 128 Q84 130 100 121 Q116 130 130 128 Q140 124 138 114 Q132 124 124 117 Q114 110 100 116 Z" fill="#f1f3f5" stroke="#2b1418" stroke-width="1.5"/>',
  beard: '<path d="M62 112 Q60 150 100 158 Q140 150 138 112 Q128 132 114 128 Q100 124 86 128 Q72 132 62 112 Z" fill="#5c3a21" stroke="#2b1418" stroke-width="1.5"/><path d="M100 116 Q88 110 80 116 Q88 121 100 120 Q112 121 120 116 Q112 110 100 116 Z" fill="#4a2d18"/>'
};

/* ---------------- Hauts (dans le cœur, sous le visage) ---------------- */
// Zone du torse : tout le cœur sous y = 136. Les manches couvrent le haut des bras.
// Les manches suivent les bras de la pose (len : 0.45 = manche courte, 1 = manche longue)
function sleeves(col, len, stripe) { return { col, len: Math.min(0.92, (len || 1) * 0.62), stripe }; }
function drawSleeves(sl, c) {
  const d = qd(qpart(c, sl.len));
  return P(d, "none", 0, ' stroke="' + OUT + '" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"') + P(d, "none", 0, ' stroke="' + sl.col + '" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"') +
    (sl.stripe ? P(d, "none", 0, ' stroke="' + sl.stripe + '" stroke-width="12" stroke-dasharray="2.5 4"') : "");
}
const TORSO_Y = 142;
// Chaque haut : { body: dessin dans le torse (découpé au cœur), sl: manches, back: derrière le corps, over: par-dessus tout }
function tee(col, deco) { return { body: R(0, TORSO_Y, 200, 60, col) + P("M84 " + TORSO_Y + " Q100 148 116 " + TORSO_Y, "none", 0, ' stroke="' + OUT + '" stroke-width="2.5"') + (deco || ""), sl: sleeves(col, 0.75), line: true }; }
const TOPS = {
  tee_white: tee("#f8f9fa"), tee_red: tee("#e03131"), tee_blue: tee("#1c7ed6"), tee_green: tee("#37b24d"), tee_yellow: tee("#fcc419"), tee_black: tee("#25262b"),
  tee_heart: tee("#f8f9fa", '<path transform="translate(88 147) scale(.2)" d="' + HEART + '" fill="#e03131"/>'),
  tee_sovee: tee("#7048e8", TX(100, 160, 9, "SOVÉE", "#fff")),
  polo: { body: R(0, TORSO_Y, 200, 60, "#0ca678") + P("M82 " + TORSO_Y + " L100 146 L92 152 Z M118 " + TORSO_Y + " L100 146 L108 152 Z", "#f8f9fa", 2) + C(100, 155, 1.8, "#fff") + C(100, 162, 1.8, "#fff"), sl: sleeves("#0ca678", 0.75), line: true },
  shirt: { body: R(0, TORSO_Y, 200, 60, "#a5d8ff") + P("M100 " + TORSO_Y + " V180", "none", 0, ' stroke="#4dabf7" stroke-width="2"') + [148, 156, 164].map(y => C(103, y, 1.8, "#fff", 1)).join("") + P("M80 " + TORSO_Y + " L100 144 L88 150 Z M120 " + TORSO_Y + " L100 144 L112 150 Z", "#fff", 2), sl: sleeves("#a5d8ff", 1.05), line: true },
  suit: { body: R(0, TORSO_Y, 200, 60, "#212529") + P("M84 " + TORSO_Y + " L100 170 L116 " + TORSO_Y + " Z", "#fff") + P("M96 140 L104 140 L102 146 L106 166 L100 172 L94 166 L98 146 Z", "#c92a2a", 1.2) + P("M84 " + TORSO_Y + " L100 170 M116 " + TORSO_Y + " L100 170", "none", 0, ' stroke="#495057" stroke-width="2.5"'), sl: sleeves("#212529", 1.05), line: true },
  tux: { body: R(0, TORSO_Y, 200, 60, "#1b1d26") + P("M86 " + TORSO_Y + " L100 172 L114 " + TORSO_Y + " Z", "#fff") + P("M90 140 L100 144 L110 140 L110 148 L100 144 L90 148 Z", "#1b1d26", 1) + C(100, 156, 1.6, "#1b1d26") + C(100, 163, 1.6, "#1b1d26"), sl: sleeves("#1b1d26", 1.05), line: true },
  breton: { body: R(0, TORSO_Y, 200, 60, "#fff") + [140, 148, 156, 164, 172].map(y => R(0, y, 200, 4, "#1c3d8f")).join(""), sl: sleeves("#fff", 0.75, "#1c3d8f"), line: true },
  foot: { body: R(0, TORSO_Y, 200, 60, "#1c3d8f") + R(0, TORSO_Y, 200, 4, "#fff") + TX(100, 166, 20, "10", "#fff", 900), sl: sleeves("#1c3d8f", 0.75), line: true },
  hoodie: { body: R(0, TORSO_Y, 200, 60, "#868e96") + P("M76 " + TORSO_Y + " Q100 156 124 " + TORSO_Y, "#6c757d", 2) + P("M94 146 V158 M106 146 V158", "none", 0, ' stroke="#f8f9fa" stroke-width="2"') + R(82, 160, 36, 10, "#6c757d", 1.5, 4), sl: sleeves("#868e96", 1.1), back: P("M44 128 Q30 112 48 106 L56 126 Z M156 128 Q170 112 152 106 L144 126 Z", "#868e96", 2.5), line: true },
  tank: { body: R(0, TORSO_Y, 200, 60, "#f76707") + TX(100, 162, 13, "★", "#fff"), line: true },
  doctor: { body: R(0, TORSO_Y, 200, 60, "#f8f9fa") + P("M100 " + TORSO_Y + " V180", "none", 0, ' stroke="#ced4da" stroke-width="2"') + P("M82 " + TORSO_Y + " Q84 160 98 162", "none", 0, ' stroke="#495057" stroke-width="2.5"') + C(99, 163, 4, "#adb5bd", 1.5) + R(108, 146, 12, 10, "#a5d8ff", 1.2, 2) + P("M111 146 V142 M117 146 V140", "none", 0, ' stroke="#1c7ed6" stroke-width="1.5"'), sl: sleeves("#f8f9fa", 1.1), skirt: P("M68 164 L100 174 L132 164 L138 200 L62 200 Z", "#f8f9fa", 2.5) + P("M100 174 V200", "none", 0, ' stroke="#ced4da" stroke-width="2"'), line: true },
  kimono: { body: R(0, TORSO_Y, 200, 60, "#f8f9fa") + P("M80 " + TORSO_Y + " L112 176 M120 " + TORSO_Y + " L96 162", "none", 0, ' stroke="#ced4da" stroke-width="3"') + R(0, 164, 200, 8, "#1b1d26"), sl: sleeves("#f8f9fa", 1.15), line: true },
  hawaii: { body: R(0, TORSO_Y, 200, 60, "#22b8cf") + [[76, 146, "#ffd43b"], [118, 150, "#ff8787"], [96, 164, "#ffd43b"], [130, 166, "#fff"], [70, 166, "#ff8787"]].map(([x, y, c]) => C(x, y, 4, c) + C(x, y, 1.5, "#fff3bf")).join("") + P("M84 " + TORSO_Y + " L100 146 L116 " + TORSO_Y, "none", 0, ' stroke="#fff" stroke-width="3"'), sl: sleeves("#22b8cf", 0.75), line: true },
  xmas: { body: R(0, TORSO_Y, 200, 60, "#c92a2a") + R(0, 146, 200, 7, "#fff") + [70, 86, 102, 118, 134].map(x => P("M" + x + " 149 l3 -3 3 3 -3 3z", "#2f9e44")).join("") + P("M100 158 l-7 12 h14 z", "#2f9e44") + C(100, 157, 2, "#ffd43b"), sl: sleeves("#c92a2a", 1.1), line: true },
  hero: { body: R(0, TORSO_Y, 200, 60, "#1971c2") + P("M86 146 L114 146 L100 168 Z", "#ffd43b", 2) + TX(100, 158, 10, "S", "#c92a2a", 900), sl: sleeves("#1971c2", 1.1), back: P("M44 126 Q20 180 40 214 L160 214 Q180 180 156 126 Z", "#e03131", 2.5), line: true },
  dress: { body: R(0, TORSO_Y, 200, 60, "#f783ac") + [[80, 150], [100, 160], [120, 150], [92, 144], [110, 168]].map(([x, y]) => C(x, y, 2.5, "#fff")).join(""), skirt: P("M70 162 L100 172 L130 162 Q150 186 146 198 Q100 208 54 198 Q50 186 70 162 Z", "#f783ac", 2.5) + [[70, 188], [90, 196], [112, 194], [132, 188], [100, 182]].map(([x, y]) => C(x, y, 2.5, "#fff")).join(""), line: true },
  gala: { body: R(0, TORSO_Y, 200, 60, "#862e9c") + P("M80 " + TORSO_Y + " Q100 150 120 " + TORSO_Y, "none", 0, ' stroke="#fcc2d7" stroke-width="2"') + [[86, 150], [106, 156], [120, 146], [96, 164]].map(([x, y]) => P("M" + x + " " + (y - 3) + " l1 2 2 1 -2 1 -1 2 -1 -2 -2 -1 2 -1z", "#fff")).join(""), skirt: P("M72 162 L100 172 L128 162 Q150 200 156 214 Q100 222 44 214 Q50 200 72 162 Z", "#862e9c", 2.5), line: true },
  pirate: { body: R(0, TORSO_Y, 200, 60, "#f8f0e3") + P("M90 " + TORSO_Y + " L100 152 L110 " + TORSO_Y, "#e9d8b4", 1.5) + R(0, 158, 200, 9, "#c92a2a") + C(100, 162, 4, "#fcc419", 1.2), sl: sleeves("#f8f0e3", 1.15), line: true },
  armor: { body: R(0, TORSO_Y, 200, 60, "#adb5bd") + P("M60 150 H140 M60 164 H140", "none", 0, ' stroke="#868e96" stroke-width="2"') + [68, 132].map(x => C(x, 144, 1.6, "#495057")).join(""), sl: sleeves("#adb5bd", 0.75), line: true },
  jersey: { body: R(0, TORSO_Y, 200, 60, "#f8f9fa") + P("M0 154 L200 140 V148 L0 162 Z", "#e03131") + P("M0 164 L200 150 V156 L0 170 Z", "#1c7ed6") + TX(100, 176, 8, "1", "#212529"), sl: sleeves("#f8f9fa", 0.75), line: true }
};

/* ---------------- Pantalons (sur les jambes, sous le cœur) ---------------- */
// Les jambes du pantalon suivent celles de la pose. deco : seam (couture), side (bande), crease (pli), dots (pois), bands (rayures)
function legs(col, len, deco, sw) { return { col, len: (len || 1) * 0.92, deco, sw: sw || 15 }; }
function drawLegs(pt, pose) {
  const parts = [pose.legL, pose.legR].map(c => qpart(c, pt.len)), d = parts.map(qd).join(" ");
  const a = pose.legL[0], b = pose.legR[0], hip = "M" + f1(a[0]) + " " + f1(a[1] - 6) + " L" + f1(b[0]) + " " + f1(b[1] - 6);
  let g = P(d, "none", 0, ' stroke="' + OUT + '" stroke-width="' + (pt.sw + 5) + '" stroke-linecap="butt"') + P(hip, "none", 0, ' stroke="' + OUT + '" stroke-width="' + (pt.sw + 13) + '" stroke-linecap="round"') +
    P(d, "none", 0, ' stroke="' + pt.col + '" stroke-width="' + pt.sw + '" stroke-linecap="butt"') + P(hip, "none", 0, ' stroke="' + pt.col + '" stroke-width="' + (pt.sw + 8) + '" stroke-linecap="round"');
  const dd = parts.map(c => qd(qpart([qpt(c, 0.22), c[1], c[2]], 0.95))).join(" ");
  if (pt.deco === "seam") g += P(dd, "none", 0, ' stroke="#91a7ff" stroke-width="1.2" stroke-dasharray="3 2"');
  if (pt.deco === "side") g += P(dd, "none", 0, ' stroke="#fff" stroke-width="2.2"');
  if (pt.deco === "crease") g += P(dd, "none", 0, ' stroke="#495057" stroke-width="1.5"');
  if (pt.deco === "dots") g += P(d, "none", 0, ' stroke="#fff3bf" stroke-width="5" stroke-linecap="round" stroke-dasharray="0.1 9"');
  if (pt.deco === "bands") g += P(d, "none", 0, ' stroke="#c92a2a" stroke-width="' + pt.sw + '" stroke-dasharray="4 6"');
  return g;
}
const PANTS = {
  jeans: legs("#3b5bdb", 1, "seam"),
  black: legs("#25262b", 1),
  shorts: legs("#e8590c", 0.45),
  jog: legs("#868e96", 1, "side"),
  suit: legs("#212529", 1, "crease"),
  white: legs("#f1f3f5", 1),
  bermuda: legs("#20c997", 0.6, "dots"),
  pirate: legs("#f8f9fa", 0.85, "bands"),
  legging: legs("#e64980", 1, null, 12),
  red: legs("#c92a2a", 1),
  kilt: P("M74 158 H126 L132 196 H68 Z", "#2b8a3e", 2.5) + [80, 92, 104, 116].map(x => P("M" + x + " 158 L" + (x - 2) + " 196", "none", 0, ' stroke="#c92a2a" stroke-width="2.5"')).join("") + P("M70 172 H130 M69 184 H131", "none", 0, ' stroke="#ffd43b" stroke-width="2"'),
  skirt: P("M78 158 H122 L136 194 Q100 202 64 194 Z", "#4263eb", 2.5) + P("M88 160 L82 196 M100 160 V199 M112 160 L118 196", "none", 0, ' stroke="#364fc7" stroke-width="1.5"'),
  tutu: P("M70 162 Q60 180 64 182 Q76 186 82 178 Q88 188 100 184 Q112 188 118 178 Q124 186 136 182 Q140 180 130 162 Z", "#fcc2d7", 2.5) + P("M74 170 Q100 176 126 170", "none", 0, ' stroke="#f783ac" stroke-width="2"')
};

/* ---------------- Chaussures ----------------
   Une seule chaussure, pointe vers la droite, cheville en (0,0) ; elle est posée sur chaque pied de la pose
   (retournée pour le pied gauche, penchée selon la pose). pal = couleurs du corps (pour le pied nu des tongs, escarpins). */
const SW = ' stroke="' + OUT + '" stroke-width="2.6" stroke-linejoin="round"';
const UPPER = "M-12 -3 C-15 4 -15 14 -14 21 L28 21 C32 20 32 13 27 10 C22 6 15 5 10 1 C6 -4 -6 -7 -12 -3 Z";
function sneaker(col, sole, accent, extra) {
  return '<path d="' + UPPER + '" fill="' + col + '"' + SW + '/>' + (accent || "") +
    P("M3 2 L9 -1 M6 6 L12 3 M9 10 L15 7", "none", 0, ' stroke="' + OUT + '" stroke-width="2" stroke-linecap="round"') +
    P("M17 21 C17 14 21 11 26 10", "none", 0, ' stroke="' + OUT + '" stroke-width="1.8"') +
    '<rect x="-17" y="19" width="50" height="8.5" rx="4.2" fill="' + sole + '"' + SW + '/>' + (extra || "");
}
const LEAF = '<path d="M-10 15 Q-7 4 4 5 Q1 16 -10 15 Z" fill="#5fae2e" stroke="#2f4f1c" stroke-width="1.4"/><path d="M-8 13.5 Q-3 9 2 6.5" fill="none" stroke="#fff" stroke-width="1.2"/>';
const SHOES = {
  sneakers: () => sneaker("#fbfaf7", "#ecebe6", LEAF),
  red: () => sneaker("#e03131", "#fff", P("M-8 12 Q4 6 18 12", "none", 0, ' stroke="#fff" stroke-width="3.2" stroke-linecap="round"')),
  gold: () => sneaker("#fcc419", "#fff3bf", star(-2, 11, 6, "#fff")),
  cleats: () => sneaker("#212529", "#fcc419", P("M-8 12 L16 8", "none", 0, ' stroke="#fcc419" stroke-width="3" stroke-linecap="round"'), [-12, -2, 8, 18, 27].map(x => R(x, 27, 3.5, 4, "#fcc419", 1.2)).join("")),
  roller: () => sneaker("#f783ac", "#fff", P("M-6 12 Q4 8 14 12", "none", 0, ' stroke="#fff" stroke-width="2.6"'), R(-14, 27, 44, 3, "#adb5bd", 1.2) + [-8, 7, 22].map(x => C(x, 33, 4.5, "#7950f2", 2)).join("")),
  astro: () => '<path d="M-15 -6 Q-19 8 -17 23 L31 23 Q36 13 26 8 Q16 4 12 -6 Z" fill="#e9ecef"' + SW + '/>' + R(-16, 4, 30, 5, "#4dabf7", 1.4, 2) + '<rect x="-19" y="21" width="54" height="9" rx="4.5" fill="#868e96"' + SW + '/>',
  black: () => '<path d="M-12 3 C-14 9 -14 15 -13 18 L28 18 C32 17 31 11 26 9 C20 7 12 6 8 3 C2 0 -8 -1 -12 3 Z" fill="#25262b"' + SW + '/>' + P("M14 9 Q20 10 24 12", "none", 0, ' stroke="#868e96" stroke-width="1.8" stroke-linecap="round"') + '<rect x="-15" y="17" width="46" height="5" rx="2.5" fill="#111"' + SW + '/>',
  boots: () => '<path d="M-10 -16 L9 -16 L10 6 C18 8 30 10 31 18 L31 21 L-12 21 Z" fill="#8d5524"' + SW + '/>' + R(-11, -16, 21, 5, "#6b3e18", 1.6) + P("M-4 -6 Q0 2 5 -6 M-4 2 Q0 10 5 2", "none", 0, ' stroke="#e8a85c" stroke-width="1.5"') + '<rect x="-14" y="20" width="12" height="8" rx="1.5" fill="#5c3412"' + SW + '/><rect x="-2" y="20" width="35" height="4.5" rx="2" fill="#5c3412"' + SW + '/>',
  rain: () => '<path d="M-11 -18 L10 -18 L10 6 C18 8 30 10 31 18 L31 21 L-13 21 Z" fill="#fcc419"' + SW + '/>' + R(-12, -18, 23, 5, "#f59f00", 1.6) + '<rect x="-15" y="19" width="48" height="7" rx="3.5" fill="#495057"' + SW + '/>',
  flip: pal => '<ellipse cx="8" cy="14" rx="16" ry="6.5" fill="' + pal[1] + '" stroke="' + pal[3] + '" stroke-width="2.4"/><ellipse cx="9" cy="23" rx="24" ry="5" fill="#22b8cf"' + SW + '/>' + P("M-2 22 L6 12 L16 22", "none", 0, ' stroke="#f76707" stroke-width="3.6" stroke-linecap="round"'),
  heels: pal => '<ellipse cx="8" cy="10" rx="16" ry="6" fill="' + pal[1] + '" stroke="' + pal[3] + '" stroke-width="2.4"/><path d="M-12 8 Q-2 12 6 13 Q20 14 30 20 L30 23 L8 23 Q0 18 -8 18 Z" fill="#e03131"' + SW + '/><path d="M-12 8 L-11 28 L-7 28 L-5 16" fill="#e03131"' + SW + '/>',
  bunny: () => '<ellipse cx="8" cy="15" rx="24" ry="11" fill="#fff"' + SW + '/><path d="M18 6 Q14 -12 20 -13 Q25 -10 22 6 M24 7 Q26 -9 32 -8 Q34 -2 27 9" fill="#fff"' + SW + '/><path d="M19 3 Q17 -8 20 -9 M26 3 Q28 -5 30 -5" fill="none" stroke="#ffc9de" stroke-width="2.4"/>' + C(30, 15, 2.6, "#f783ac") + C(22, 11, 1.8, OUT) + C(28, 9, 1.8, OUT)
};
function shoeAt(sh, f, s, flip, pal) { return '<g transform="translate(' + f1(f[0]) + " " + f1(f[1]) + ")" + (s ? " rotate(" + s + ")" : "") + (flip ? " scale(-1 1)" : "") + ' scale(1 1.08)">' + sh(pal) + "</g>"; }

/* ---------------- Dans la main (main gauche en 16,166) ---------------- */
const HAND = {
  bottle: '<g transform="translate(25 156) rotate(-16)">' + R(-4.5, -37, 9, 7, "#3f8f22", 2.2, 2) + R(-10, -32, 20, 12, "#4f9a2b", 2.4, 4) + R(-12, -22, 24, 44, "#a8dd6e", 2.6, 8) + R(-12, 10, 24, 12, "#8acb4f", 0, 0) + R(-12, -22, 24, 44, "none", 2.6, 8) +
    R(-9, -18, 4.5, 26, "#fff", 0, 2.2).replace("/>", ' opacity=".45"/>') + '<path d="M-6 6 Q-5 -9 8 -10 Q8 4 -6 6 Z" fill="#fff" stroke="#2f4f1c" stroke-width="1.6"/><path d="M-6 6 Q-3 4 1 -2 Q-1 -6 0 -10 Q3 -3 1 -2 Q4 -3 8 -10 Q0 -2 -6 6 Z" fill="#5fae2e"/><path d="M-4.5 4.5 Q1 -1 6 -8" fill="none" stroke="#2f4f1c" stroke-width="1.2"/></g>',
  apple: P("M16 148 Q4 140 4 156 Q6 176 16 172 Q26 176 28 156 Q28 140 16 148 Z", "#e03131", 2.2) + P("M16 148 Q16 140 19 136", "none", 0, ' stroke="#5c3a21" stroke-width="2.5"') + P("M18 140 Q26 134 28 140 Q22 144 18 140 Z", "#40c057", 1.5),
  carrot: P("M10 140 L22 140 L16 190 Z", "#fd7e14", 2.2) + P("M12 150 h5 M13 160 h4 M14 170 h3", "none", 0, ' stroke="#d9480f" stroke-width="1.5"') + P("M16 140 Q8 126 10 120 Q16 130 16 140 Q16 124 22 118 Q22 132 16 140", "#40c057", 1.5),
  dumbbell: R(-2, 163, 36, 6, "#868e96", 2, 3) + R(-6, 152, 9, 28, "#343a40", 2, 3) + R(29, 152, 9, 28, "#343a40", 2, 3),
  racket: P("M16 168 L16 140", "none", 0, ' stroke="#2b1418" stroke-width="5" stroke-linecap="round"') + E(16, 120, 15, 20, "#ffe066", 2.5) + E(16, 120, 11, 16, "none", 0, ' stroke="#ced4da" stroke-width="1"') + P("M6 112 H26 M5 120 H27 M6 128 H26 M10 104 V136 M16 101 V139 M22 104 V136", "none", 0, ' stroke="#adb5bd" stroke-width="1"') + C(34, 140, 5, "#c0eb75", 1.5),
  fork: P("M16 192 V146", "none", 0, ' stroke="#adb5bd" stroke-width="5" stroke-linecap="round"') + P("M8 128 V140 Q8 148 16 148 Q24 148 24 140 V128 M13 128 V142 M19 128 V142", "none", 0, ' stroke="#adb5bd" stroke-width="3" stroke-linecap="round"'),
  baguette: P("M2 194 L30 120 Q34 114 30 112 Q26 112 24 118 L-2 192 Q0 198 2 194 Z", "#e8a85c", 2.2) + P("M12 160 l8 -4 M16 148 l8 -4 M20 136 l8 -4 M8 172 l8 -4", "none", 0, ' stroke="#b0702a" stroke-width="2" stroke-linecap="round"'),
  book: R(0, 146, 32, 38, "#4263eb", 2.5, 3) + R(4, 150, 24, 30, "#748ffc", 0, 2) + TX(16, 170, 11, "📖", "#fff", 400),
  balloon: P("M16 160 Q20 120 30 92", "none", 0, ' stroke="#495057" stroke-width="1.2"') + '<path transform="translate(14 64) scale(.28)" d="' + HEART + '" fill="#f06595" stroke="#2b1418" stroke-width="8"/>',
  bouquet: P("M12 184 L16 160 L20 184 Z", "#40c057", 2) + [[8, 150, "#ff8787"], [24, 150, "#ffd43b"], [16, 142, "#f783ac"], [6, 138, "#74c0fc"], [26, 138, "#ffa94d"]].map(([x, y, c]) => C(x, y, 6, c, 1.5) + C(x, y, 2, "#fff3bf")).join(""),
  trophy: P("M4 140 H28 V148 Q28 164 16 166 Q4 164 4 148 Z", "#fcc419", 2.2) + P("M4 144 Q-4 144 -2 152 Q2 158 6 156 M28 144 Q36 144 34 152 Q30 158 26 156", "none", 0, ' stroke="#2b1418" stroke-width="2"') + R(12, 166, 8, 8, "#fcc419", 2) + R(6, 174, 20, 7, "#a87800", 2, 2)
};

/* ---------------- Badges ultimes (sur le torse) ---------------- */
// Médaille dessinée + emoji, posée sur la poitrine.
function badge(emo, ring) { return C(100, 155, 11.5, ring || "#fcc419", 2) + C(100, 155, 8.5, "#fff") + EMO(100, 155.5, 11, emo); }

/* ---------------- Catalogue : chaque objet = une récompense ---------------- */
// [id, catégorie, nom FR, nom EN, dessin, condition]
// Conditions : ["free"], ["days", n] jours d'utilisation, ["streak", n] jours d'affilée, ["eq", n] journées 17/17,
// ["eqhalf", n] journées ≥ 9 points, ["scan", n], ["recipe", n], ["wins", n] semaines de défis réussies,
// ["level", n] niveau XP, ["badge", clé] badge du module Défis, ["ach", clé] succès, ["xmas"] période de Noël,
// ["shop", n] articles cochés, ["water", n] journées à 8 verres, ["move", n] journées avec activité,
// ["fl", n] journées à 5 fruits et légumes, ["contrib", n] compositions ajoutées.
const ITEMS = [
  // Chapeaux
  ["hat_headband", "hat", "Bandeau de sport", "Sport headband", "headband", ["free"]],
  ["hat_cap", "hat", "Casquette bleue", "Blue cap", "cap", ["days", 2]],
  ["hat_beanie", "hat", "Bonnet", "Beanie", "beanie", ["streak", 3]],
  ["hat_straw", "hat", "Chapeau de paille", "Straw hat", "straw", ["streak", 7]],
  ["hat_capred", "hat", "Casquette Sovée", "Sovée cap", "capred", ["scan", 25]],
  ["hat_chef", "hat", "Toque de chef", "Chef's hat", "chef", ["recipe", 10]],
  ["hat_party", "hat", "Chapeau de fête", "Party hat", "party", ["wins", 1]],
  ["hat_bow", "hat", "Grand nœud", "Big bow", "bow", ["eqhalf", 3]],
  ["hat_flowers", "hat", "Couronne de fleurs", "Flower crown", "flowers", ["fl", 7]],
  ["hat_cowboy", "hat", "Chapeau de cow-boy", "Cowboy hat", "cowboy", ["days", 20]],
  ["hat_pirate", "hat", "Tricorne de pirate", "Pirate hat", "pirate", ["streak", 14]],
  ["hat_propeller", "hat", "Casquette à hélice", "Propeller cap", "propeller", ["ach", "surprise"]],
  ["hat_grad", "hat", "Toque de diplômé", "Graduation cap", "grad", ["level", 3]],
  ["hat_nurse", "hat", "Coiffe d'infirmier", "Nurse cap", "nurse", ["ach", "health7"]],
  ["hat_santa", "hat", "Bonnet de Noël", "Santa hat", "santa", ["xmas"]],
  ["hat_viking", "hat", "Casque de viking", "Viking helmet", "viking", ["eq", 10]],
  ["hat_bunny", "hat", "Oreilles de lapin", "Bunny ears", "bunny", ["veg", 5]],
  ["hat_tophat", "hat", "Haut-de-forme", "Top hat", "tophat", ["streak", 30]],
  ["hat_wizard", "hat", "Chapeau de magicien", "Wizard hat", "wizard", ["days", 50]],
  ["hat_astro", "hat", "Casque d'astronaute", "Astronaut helmet", "astro", ["streak", 60]],
  ["hat_crown", "hat", "Couronne", "Crown", "crown", ["eq", 30]],
  // Lunettes
  ["gl_round", "glasses", "Lunettes rondes", "Round glasses", "round", ["streak", 2]],
  ["gl_sunup", "glasses", "Lunettes relevées sur le front", "Sunglasses on the forehead", "sunup", ["free"]],
  ["gl_sun", "glasses", "Lunettes de soleil", "Sunglasses", "sun", ["free"]],
  ["gl_nerd", "glasses", "Grosses lunettes", "Nerd glasses", "nerd", ["scan", 50]],
  ["gl_heart", "glasses", "Lunettes cœur", "Heart glasses", "heart", ["eq", 1]],
  ["gl_star", "glasses", "Lunettes étoiles", "Star glasses", "star", ["wins", 2]],
  ["gl_pilot", "glasses", "Lunettes d'aviateur", "Aviator glasses", "pilot", ["days", 15]],
  ["gl_three", "glasses", "Lunettes 3D", "3D glasses", "three", ["ach", "compare5"]],
  ["gl_ski", "glasses", "Masque de ski", "Ski goggles", "ski", ["move", 10]],
  ["gl_monocle", "glasses", "Monocle", "Monocle", "monocle", ["level", 5]],
  ["gl_mask", "glasses", "Masque de justicier", "Hero mask", "mask", ["ach", "noscan"]],
  ["gl_pixel", "glasses", "Lunettes pixel", "Pixel shades", "pixel", ["streak", 21]],
  // Moustaches
  ["mo_pencil", "mous", "Fine moustache", "Pencil moustache", "pencil", ["free"]],
  ["mo_classic", "mous", "Moustache classique", "Classic moustache", "classic", ["days", 3]],
  ["mo_chevron", "mous", "Moustache chevron", "Chevron moustache", "chevron", ["scan", 10]],
  ["mo_goatee", "mous", "Bouc", "Goatee", "goatee", ["recipe", 5]],
  ["mo_red", "mous", "Moustache rousse", "Ginger moustache", "red", ["eqhalf", 10]],
  ["mo_handle", "mous", "Moustache en guidon", "Handlebar moustache", "handle", ["streak", 10]],
  ["mo_walrus", "mous", "Moustache de morse", "Walrus moustache", "walrus", ["days", 30]],
  ["mo_beard", "mous", "Belle barbe", "Full beard", "beard", ["days", 75]],
  ["mo_white", "mous", "Moustache de sage", "Wise moustache", "white", ["level", 6]],
  // Hauts
  ["top_tee_white", "top", "T-shirt blanc", "White T-shirt", "tee_white", ["free"]],
  ["top_tee_red", "top", "T-shirt rouge", "Red T-shirt", "tee_red", ["days", 1]],
  ["top_tee_blue", "top", "T-shirt bleu", "Blue T-shirt", "tee_blue", ["scan", 1]],
  ["top_tee_green", "top", "T-shirt vert", "Green T-shirt", "tee_green", ["eqhalf", 1]],
  ["top_tee_yellow", "top", "T-shirt jaune", "Yellow T-shirt", "tee_yellow", ["recipe", 1]],
  ["top_tee_black", "top", "T-shirt noir", "Black T-shirt", "tee_black", ["days", 7]],
  ["top_tee_heart", "top", "T-shirt cœur", "Heart T-shirt", "tee_heart", ["eq", 3]],
  ["top_tee_sovee", "top", "T-shirt Sovée", "Sovée T-shirt", "tee_sovee", ["streak", 5]],
  ["top_tank", "top", "Débardeur de sport", "Sports tank top", "tank", ["move", 3]],
  ["top_polo", "top", "Polo", "Polo shirt", "polo", ["days", 10]],
  ["top_shirt", "top", "Chemise", "Shirt", "shirt", ["shop", 20]],
  ["top_breton", "top", "Marinière", "Breton top", "breton", ["streak", 10]],
  ["top_foot", "top", "Maillot de foot", "Football jersey", "foot", ["wins", 3]],
  ["top_jersey", "top", "Maillot de cycliste", "Cycling jersey", "jersey", ["move", 20]],
  ["top_hoodie", "top", "Sweat à capuche", "Hoodie", "hoodie", ["days", 25]],
  ["top_hawaii", "top", "Chemise hawaïenne", "Hawaiian shirt", "hawaii", ["fl", 15]],
  ["top_kimono", "top", "Kimono", "Kimono", "kimono", ["ach", "region"]],
  ["top_pirate", "top", "Chemise de pirate", "Pirate shirt", "pirate", ["ach", "bio10"]],
  ["top_doctor", "top", "Blouse de médecin", "Doctor's coat", "doctor", ["eq", 7]],
  ["top_dress", "top", "Robe à pois", "Polka-dot dress", "dress", ["eqhalf", 20]],
  ["top_xmas", "top", "Pull de Noël", "Christmas jumper", "xmas", ["xmas"]],
  ["top_suit", "top", "Costume classe", "Smart suit", "suit", ["streak", 21]],
  ["top_armor", "top", "Armure de chevalier", "Knight armour", "armor", ["wins", 6]],
  ["top_hero", "top", "Tenue de super-héros", "Superhero suit", "hero", ["eq", 20]],
  ["top_gala", "top", "Robe de gala", "Ball gown", "gala", ["streak", 45]],
  ["top_tux", "top", "Smoking", "Tuxedo", "tux", ["streak", 100]],
  // Pantalons
  ["pa_jeans", "pants", "Jean", "Jeans", "jeans", ["free"]],
  ["pa_shorts", "pants", "Short", "Shorts", "shorts", ["days", 2]],
  ["pa_black", "pants", "Pantalon noir", "Black trousers", "black", ["days", 5]],
  ["pa_jog", "pants", "Jogging", "Joggers", "jog", ["move", 1]],
  ["pa_red", "pants", "Pantalon rouge", "Red trousers", "red", ["scan", 100]],
  ["pa_white", "pants", "Pantalon blanc", "White trousers", "white", ["eqhalf", 5]],
  ["pa_bermuda", "pants", "Bermuda à fleurs", "Floral shorts", "bermuda", ["water", 7]],
  ["pa_legging", "pants", "Legging", "Leggings", "legging", ["move", 7]],
  ["pa_skirt", "pants", "Jupe plissée", "Pleated skirt", "skirt", ["recipe", 25]],
  ["pa_tutu", "pants", "Tutu", "Tutu", "tutu", ["eq", 5]],
  ["pa_pirate", "pants", "Pantalon de pirate", "Pirate trousers", "pirate", ["streak", 14]],
  ["pa_suit", "pants", "Pantalon de costume", "Suit trousers", "suit", ["streak", 21]],
  ["pa_kilt", "pants", "Kilt écossais", "Scottish kilt", "kilt", ["days", 40]],
  // Chaussures
  ["sh_sneakers", "shoes", "Baskets blanches", "White trainers", "sneakers", ["free"]],
  ["sh_red", "shoes", "Baskets rouges", "Red trainers", "red", ["streak", 3]],
  ["sh_flip", "shoes", "Tongs", "Flip-flops", "flip", ["days", 4]],
  ["sh_black", "shoes", "Chaussures de ville", "Smart shoes", "black", ["days", 12]],
  ["sh_rain", "shoes", "Bottes de pluie", "Rain boots", "rain", ["water", 3]],
  ["sh_boots", "shoes", "Bottes de cow-boy", "Cowboy boots", "boots", ["days", 20]],
  ["sh_cleats", "shoes", "Crampons", "Football boots", "cleats", ["move", 14]],
  ["sh_heels", "shoes", "Escarpins", "High heels", "heels", ["eq", 2]],
  ["sh_roller", "shoes", "Rollers", "Roller skates", "roller", ["streak", 7]],
  ["sh_bunny", "shoes", "Chaussons lapin", "Bunny slippers", "bunny", ["streak", 14]],
  ["sh_astro", "shoes", "Bottes lunaires", "Moon boots", "astro", ["streak", 60]],
  ["sh_gold", "shoes", "Baskets en or", "Golden trainers", "gold", ["eq", 50]],
  // Couleur du cœur
  // Poses (les vêtements suivent chaque pose)
  ["po_thumb", "pose", "Pouce levé", "Thumbs up", "thumb", ["free"]],
  ["po_peace", "pose", "Peace et clin d'œil", "Peace & wink", "peace", ["free"]],
  ["po_dab", "pose", "Le dab", "The dab", "dab", ["eq", 1]],
  ["po_jump", "pose", "Saut de joie", "Jump for joy", "jump", ["streak", 3]],
  ["po_flex", "pose", "Gros biceps", "Big biceps", "flex", ["move", 3]],
  ["po_run", "pose", "Sprint", "Sprint", "run", ["streak", 5]],
  ["po_hero", "pose", "Super-héros", "Superhero", "hero", ["wins", 1]],
  ["po_disco", "pose", "Roi du disco", "Disco king", "disco", ["eq", 10]],
  // Dans la main
  ["ha_bottle", "hand", "Gourde de sport", "Sports bottle", "bottle", ["free"]],
  ["ha_apple", "hand", "Pomme", "Apple", "apple", ["fl", 1]],
  ["ha_carrot", "hand", "Carotte", "Carrot", "carrot", ["veg", 1]],
  ["ha_balloon", "hand", "Ballon cœur", "Heart balloon", "balloon", ["streak", 4]],
  ["ha_dumbbell", "hand", "Haltère", "Dumbbell", "dumbbell", ["move", 5]],
  ["ha_book", "hand", "Livre de recettes", "Recipe book", "book", ["days", 8]],
  ["ha_baguette", "hand", "Baguette", "Baguette", "baguette", ["shop", 10]],
  ["ha_racket", "hand", "Raquette de tennis", "Tennis racket", "racket", ["move", 12]],
  ["ha_fork", "hand", "Fourchette géante", "Giant fork", "fork", ["recipe", 15]],
  ["ha_bouquet", "hand", "Bouquet de fleurs", "Bunch of flowers", "bouquet", ["eq", 4]],
  ["ha_trophy", "hand", "Trophée", "Trophy", "trophy", ["wins", 4]],
  ["co_red", "color", "Rouge d'origine", "Original red", "red", ["free"]],
  ["co_pink", "color", "Rose", "Pink", "pink", ["days", 3]],
  ["co_blue", "color", "Bleu", "Blue", "blue", ["streak", 5]],
  ["co_green", "color", "Vert", "Green", "green", ["fl", 3]],
  ["co_violet", "color", "Violet", "Purple", "violet", ["wins", 2]],
  ["co_black", "color", "Noir pirate", "Pirate black", "black", ["streak", 30]],
  ["co_gold", "color", "Doré", "Gold", "gold", ["eq", 15]],
  ["co_rainbow", "color", "Arc-en-ciel", "Rainbow", "rainbow", ["streak", 365]],
  // Badges ultimes (sur le torse)
  ["bd_heart", "badge", "Cœur d'or", "Golden heart", ["💛", "#fcc419"], ["eq", 1]],
  ["bd_first", "badge", "Premier pas", "First step", ["🌱", "#69db7c"], ["badge", "first"]],
  ["bd_streak7", "badge", "Flamme de 7 jours", "7-day flame", ["🔥", "#ff922b"], ["streak", 7]],
  ["bd_streak30", "badge", "Flamme de 30 jours", "30-day flame", ["🔥", "#e03131"], ["streak", 30]],
  ["bd_streak100", "badge", "Flamme de 100 jours", "100-day flame", ["☄️", "#7048e8"], ["streak", 100]],
  ["bd_scan50", "badge", "Photographe", "Photographer", ["📸", "#4dabf7"], ["badge", "scan50"]],
  ["bd_scan200", "badge", "Scanneur d'élite", "Elite scanner", ["🏅", "#fcc419"], ["badge", "scan200"]],
  ["bd_green25", "badge", "Hibou malin", "Wise owl", ["🦉", "#69db7c"], ["badge", "green25"]],
  ["bd_alt10", "badge", "Détective", "Detective", ["🔍", "#adb5bd"], ["badge", "alt10"]],
  ["bd_chef", "badge", "Chef cuisinier", "Head chef", ["👨‍🍳", "#fff"], ["badge", "chef"]],
  ["bd_veggie", "badge", "Ami des légumes", "Veggie friend", ["🥕", "#ff922b"], ["badge", "veggie"]],
  ["bd_planner", "badge", "Organisateur", "Organiser", ["📋", "#74c0fc"], ["badge", "planner"]],
  ["bd_pet", "badge", "Ami des animaux", "Pet lover", ["🐾", "#e599f7"], ["badge", "pet"]],
  ["bd_week", "badge", "Semaine parfaite", "Perfect week", ["🏆", "#fcc419"], ["badge", "week"]],
  ["bd_weeks4", "badge", "Roi des défis", "Challenge king", ["👑", "#fcc419"], ["badge", "weeks4"]],
  ["bd_bio", "badge", "Pirate du bio", "Organic pirate", ["🏴‍☠️", "#212529"], ["ach", "bio10"]],
  ["bd_vegking", "badge", "Roi des légumes", "Veg king", ["🥦", "#40c057"], ["ach", "vegking"]],
  ["bd_gaspi", "badge", "Anti-gaspi", "Zero waste", ["🧊", "#66d9e8"], ["ach", "antigaspi"]],
  ["bd_navig", "badge", "Navigateur", "Navigator", ["🧭", "#ffa94d"], ["ach", "navig"]],
  ["bd_moon", "badge", "Oiseau de nuit", "Night owl", ["🌙", "#5c7cfa"], ["ach", "noscan"]],
  ["bd_judge", "badge", "Juge impartial", "Fair judge", ["⚖️", "#adb5bd"], ["ach", "compare5"]],
  ["bd_strat", "badge", "Grand stratège", "Strategist", ["📅", "#74c0fc"], ["ach", "planner"]],
  ["bd_medas", "badge", "Cœur méditerranéen", "Mediterranean heart", ["🫒", "#94d82d"], ["ach", "medas"]],
  ["bd_health", "badge", "Patient modèle", "Model patient", ["📈", "#ff8787"], ["ach", "health7"]],
  ["bd_ticket", "badge", "Comptable", "Accountant", ["🧾", "#fff"], ["ach", "ticket"]],
  ["bd_dice", "badge", "Aventurier", "Adventurer", ["🎲", "#f783ac"], ["ach", "surprise"]],
  ["bd_xmas", "badge", "Lutin gourmand", "Greedy elf", ["🎄", "#40c057"], ["ach", "xmas"]],
  ["bd_water", "badge", "Hydratation", "Hydration", ["💧", "#4dabf7"], ["ach", "water"]],
  ["bd_france", "badge", "Tour de France", "Tour de France", ["🗺️", "#ffd43b"], ["ach", "region"]],
  ["bd_eq7", "badge", "Semaine équilibrée", "Balanced week", ["🥗", "#69db7c"], ["eq", 7]],
  ["bd_eq30", "badge", "Mois équilibré", "Balanced month", ["🍎", "#ff6b6b"], ["eq", 30]],
  ["bd_days100", "badge", "Fidèle de Sovée", "Sovée regular", ["💯", "#ff8787"], ["days", 100]],
  ["bd_contrib", "badge", "Contributeur", "Contributor", ["🤝", "#ffd8a8"], ["contrib", 1]],
  ["bd_legend", "badge", "Légende des mers", "Sea legend", ["⚓", "#fcc419"], ["level", 7]],
  ["bd_cardio", "badge", "Cœur de champion", "Champion's heart", ["🫀", "#ff8787"], ["eq", 100]]
].map(([id, cat, fr, en, art, need]) => ({ id, cat, fr, en, art, need }));
// Cadrage des vignettes : on zoome sur la partie du corps concernée
const THUMB = { pose: "-6 14 212 212", hand: "-8 98 76 76", hat: "14 -14 172 112", glasses: "40 54 124 76", mous: "54 92 104 64", top: "0 70 200 150", pants: "44 140 120 70", shoes: "34 164 132 60", badge: "80 128 58 56" };
const CATS = [["sex", "🚻"], ["pose", "🤸"], ["hat", "🎩"], ["glasses", "🕶️"], ["mous", "🥸"], ["top", "👕"], ["pants", "👖"], ["shoes", "👟"], ["hand", "🧴"], ["badge", "🏅"], ["color", "🎨"]];
const byId = {}; ITEMS.forEach(x => { byId[x.id] = x; });

/* ---------------- Dessin complet ---------------- */
// o = { sex: "m"|"f", hat, glasses, mous, top, pants, shoes, badge, color } (ids d'objets) ; size en px ; opt.mood : "happy" | "wink" | "wow" | "sad"
function art(id) { const x = byId[id]; return x ? x.art : null; }
function draw(o, size, opt) {
  o = o || {}; opt = opt || {};
  const id = "sd" + (++uid), s = size || 160, f = o.sex === "f";
  const pal = BODY[art(o.color) || "red"] || BODY.red, line = pal[3];
  const top = TOPS[art(o.top)], pants = PANTS[art(o.pants)], sh = SHOES[art(o.shoes)] || SHOES.sneakers;
  const pose = POSES[opt.pose || art(o.pose) || "thumb"] || POSES.thumb, Lb = limbs(pose);
  const RB = '<g transform="rotate(' + (pose.lean || 0) + ' 100 110)">'; // repère du cœur, penché
  const fill = art(o.color) === "rainbow"
    ? '<linearGradient id="g' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff6b6b"/><stop offset=".25" stop-color="#ffd43b"/><stop offset=".5" stop-color="#69db7c"/><stop offset=".75" stop-color="#4dabf7"/><stop offset="1" stop-color="#9775fa"/></linearGradient>'
    : '<linearGradient id="g' + id + '" x1=".2" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="' + pal[0] + '"/><stop offset=".55" stop-color="' + pal[1] + '"/><stop offset="1" stop-color="' + pal[2] + '"/></linearGradient>';
  const squash = x => '<g transform="translate(0 158) scale(1 .72) translate(0 -158)">' + x + "</g>";
  let g = "";
  // Derrière le corps : cheveux longs blonds (Sovée femme), cape, capuche
  let back = "";
  if (f) back += P("M48 66 Q20 96 26 150 Q30 186 50 200 Q44 170 52 140 Z M152 66 Q180 96 174 150 Q170 186 150 200 Q156 170 148 140 Z", "#ffd43b", 2.5) +
    P("M38 110 Q34 150 46 186 M162 110 Q166 150 154 186", "none", 0, ' stroke="#f0b400" stroke-width="2" stroke-linecap="round"');
  if (top && top.back) back += top.back;
  if (back) g += RB + back + "</g>";
  // Jambes, pantalon, chaussures (les chaussures suivent les pieds de la pose)
  g += limb(qd(Lb.legL), pal[1], line, 8.5) + limb(qd(Lb.legR), pal[1], line, 8.5);
  if (pants && typeof pants !== "string") g += drawLegs(pants, Lb);
  g += shoeAt(sh, pose.lL.f, pose.lL.s, !pose.lL.m, pal) + shoeAt(sh, pose.lR.f, pose.lR.s, pose.lR.m === 0, pal);
  if (typeof pants === "string" || (top && top.skirt)) g += RB + squash((typeof pants === "string" ? pants : "") + (top && top.skirt ? top.skirt : "")) + "</g>";
  // Bras et manches
  const arm = (c, side) => {
    let x = limb(qd(c), pal[1], line, 8);
    if (pose.bulge) { const m = c.el || qpt(c, 0.5); x += C(f1(m[0]), f1(m[1] - 5), 8, pal[1], 0).replace("/>", ' stroke="' + line + '" stroke-width="2.6"/>'); }
    if (top && top.sl) x += drawSleeves(top.sl, c);
    return x;
  };
  const armL = arm(Lb.armL), armR = arm(Lb.armR);
  g += (pose.L.front ? "" : armL) + (pose.R.front ? "" : armR);
  // Le cœur, ses vêtements et son visage (repère du cœur)
  let b = '<path transform="' + HT + '" d="' + HEART + '" fill="url(#g' + id + ')"/>';
  b += '<g clip-path="url(#c' + id + ')"><ellipse cx="52" cy="150" rx="62" ry="44" fill="' + pal[2] + '" opacity=".28"/>' + (top ? top.body : "") + "</g>";
  b += '<path transform="' + HT + '" d="' + HEART + '" fill="none" stroke="' + line + '" stroke-width="' + f1(3.6 / 1.3) + '" stroke-linejoin="round"/>';
  if (!top) b += E(138, 58, 14, 5.5, "#fff", 0, ' opacity=".5" transform="rotate(22 138 58)"') + E(64, 64, 8, 3.6, "#fff", 0, ' opacity=".4" transform="rotate(-24 64 64)"');
  else b += E(138, 58, 12, 4.5, "#fff", 0, ' opacity=".45" transform="rotate(22 138 58)"');
  // Visage (décalé, Sovée regarde un peu de côté comme sur le dessin)
  const mood = opt.mood || pose.mood || "happy", DK = "#2b0f12";
  let fc = E(63, 117, 8.5, 5.5, "#ff8fa0", 0, ' opacity=".75"') + E(137, 116, 8.5, 5.5, "#ff8fa0", 0, ' opacity=".75"');
  const closed = x => P("M" + (x - 10) + " 106 Q" + x + " 94 " + (x + 11) + " 105", "none", 0, ' stroke="' + DK + '" stroke-width="4.4" stroke-linecap="round"');
  const open = x => E(x, 103, 6.2, 8.2, DK) + C(x + 2.2, 99.6, 2.3, "#fff");
  const bigMouth = '<path d="M86 116 Q101 120 116 114 Q117 134 102 139 Q87 138 86 116 Z" fill="#5a0f17" stroke="' + DK + '" stroke-width="2.6" stroke-linejoin="round"/>' +
    '<path d="M88 117.4 Q101 121 114.6 115.6 L114.2 119.6 Q101 124.6 88.6 121.4 Z" fill="#fff"/>' +
    '<clipPath id="m' + id + '"><path d="M86 116 Q101 120 116 114 Q117 134 102 139 Q87 138 86 116 Z"/></clipPath><ellipse clip-path="url(#m' + id + ')" cx="103" cy="135" rx="10" ry="6" fill="#ff6f80"/>';
  if (mood === "wink") fc += open(80) + closed(122);
  else if (mood === "happy" || mood === "happy2") fc += closed(80) + closed(122);
  else fc += open(80) + open(122);
  if (mood === "grin") fc += P("M68 90 L88 95 M134 90 L114 95", "none", 0, ' stroke="' + DK + '" stroke-width="3.4" stroke-linecap="round"');
  if (f) fc += P("M70 96 l-5 -4 M73 94 l-3 -6 M130 96 l5 -4 M127 94 l3 -6", "none", 0, ' stroke="' + DK + '" stroke-width="2.2" stroke-linecap="round"');
  if (mood === "wow") fc += E(101, 127, 6, 7.5, "#5a0f17", 0, ' stroke="' + DK + '" stroke-width="2.4"');
  else if (mood === "sad") fc += P("M90 132 Q101 121 112 132", "none", 0, ' stroke="' + DK + '" stroke-width="3.4" stroke-linecap="round"');
  else if (mood === "proud") fc += P("M86 120 Q101 136 116 119", "none", 0, ' stroke="' + DK + '" stroke-width="3.6" stroke-linecap="round"');
  else if (mood === "grin") fc += '<path d="M85 117 Q101 122 117 116 Q114 134 101 135 Q88 134 85 117 Z" fill="#fff" stroke="' + DK + '" stroke-width="2.6" stroke-linejoin="round"/>' + P("M86 125 Q101 129 116 124 M93 119 V133 M101 120 V135 M109 119 V133", "none", 0, ' stroke="' + DK + '" stroke-width="1.4"');
  else if (mood === "wink") fc += bigMouth + '<path d="M98 132 Q100 146 108 144 Q112 140 109 131 Z" fill="#ff6f80" stroke="' + DK + '" stroke-width="2.2"/>';
  else fc += bigMouth;
  if (f) fc += P("M86 117 Q101 121 116 115", "none", 0, ' stroke="#e64980" stroke-width="2.4" stroke-linecap="round"');
  const mo = MOUS[art(o.mous)]; if (mo) fc += mo;
  const glA = art(o.glasses), gl = GLASSES[glA];
  if (gl && glA !== "sunup") fc += gl();
  b += '<g transform="translate(5 2)">' + fc + "</g>";
  // Badge sur la poitrine, frange blonde, chapeau, lunettes relevées
  const bd = art(o.badge); if (bd) b += '<g transform="translate(4 2)">' + badge(bd[0], bd[1]) + "</g>";
  if (f) b += P("M46 66 Q52 40 78 44 Q92 46 100 62 Q108 46 122 44 Q148 40 154 66 Q148 58 136 60 Q124 54 116 66 Q108 58 100 70 Q92 58 84 66 Q76 54 64 60 Q52 58 46 66 Z", "#ffd43b", 2.5) +
    P("M70 50 Q78 48 86 52", "none", 0, ' stroke="#fff3bf" stroke-width="2.5" stroke-linecap="round"');
  const hat = HATS[art(o.hat)];
  if (hat) b += hat.raw ? hat.raw : '<g transform="' + HAT_T + '">' + hat + "</g>";
  if (gl && glA === "sunup") b += '<g transform="translate(5 2)">' + gl() + "</g>";
  g += RB + b + "</g>";
  // Bras devant, objet tenu, gants (toujours par-dessus)
  g += (pose.L.front ? armL : "") + (pose.R.front ? armR : "");
  const hd = HAND[art(o.hand)];
  [["L", Lb.armL, true], ["R", Lb.armR, false]].forEach(([k, c, left]) => {
    const P2 = pose[k], w = c[2];
    if (P2.g === "hold") {
      if (hd) g += '<g transform="translate(' + f1(w[0] - 25) + " " + f1(w[1] - 152) + ')"><g transform="translate(9 -14)">' + hd + "</g></g>";
      g += glove(w, "hold", P2.a, left);
    } else g += glove(w, P2.g, P2.a, left);
  });
  if (pose.fx && FX[pose.fx]) g += FX[pose.fx];
  if (opt.extra) g += opt.extra;
  if (pose.dy) g = '<g transform="translate(0 ' + pose.dy + ')">' + g + "</g>";
  const sh0 = pose.dy ? E(100, 214, 44, 4.5, "#000", 0, ' opacity=".1"') : E(100, 214, 62, 5.5, "#000", 0, ' opacity=".14"');
  const vb = (opt.vb || "0 -12 200 232").split(" ").map(Number);
  return '<svg class="sovee-dress" width="' + s + '" height="' + Math.round(s * vb[3] / vb[2]) + '" viewBox="' + vb.join(" ") + '" aria-hidden="true"><defs>' + fill +
    '<clipPath id="c' + id + '"><path transform="' + HT + '" d="' + HEART + '"/></clipPath></defs>' + sh0 + g + "</svg>";
}
// Tenue de base : la tenue de sport du dessin d'origine (bandeau, lunettes de soleil, gourde, baskets blanches)
const BASE = { sex: "m", pose: "po_thumb", hat: "hat_headband", glasses: "gl_sunup", mous: null, top: null, pants: null, shoes: "sh_sneakers", hand: "ha_bottle", badge: null, color: "co_red" };
// Sovée homme roi / Sovée femme reine (pour les jeux)
const king = (size, extra) => draw(Object.assign({ sex: "m", hat: "hat_crown", top: "top_suit", pants: "pa_suit", shoes: "sh_black" }, extra || {}), size);
const queen = (size, extra) => draw(Object.assign({ sex: "f", hat: "hat_crown", top: "top_gala", shoes: "sh_heels" }, extra || {}), size);
// Tenue choisie par l'utilisateur (settings.sovee, rempli par dress-ui.js)
function current(size, opt) {
  let o = {};
  try { o = (JSON.parse(localStorage.getItem("sc-settings") || "{}") || {}).sovee || BASE; } catch (e) { o = BASE; }
  return draw(window.__soveeOutfit || o, size, opt);
}
window.SoveeDress = { POSES, draw, king, queen, current, ITEMS, CATS, THUMB, BASE, byId, HEART };
})();
