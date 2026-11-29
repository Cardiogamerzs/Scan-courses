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
const BODY = {
  red: ["#ff5a5f", "#e0262f", "#a3161c"], pink: ["#ff9ec4", "#f0609b", "#b02a66"], violet: ["#b197fc", "#7950f2", "#4c2a9e"],
  blue: ["#74c0fc", "#2f7fe0", "#1a4f9a"], green: ["#8ce99a", "#2fb344", "#1b6e2a"], gold: ["#ffe066", "#f2b705", "#a87800"],
  black: ["#6b6f7d", "#2f3140", "#15161d"], rainbow: ["#ff6b6b", "#f06595", "#7048e8"]
};
const f1 = n => Math.round(n * 10) / 10;
const P = (d, fill, sw, extra) => '<path d="' + d + '" fill="' + (fill || "none") + '"' + (sw ? ' stroke="' + OUT + '" stroke-width="' + sw + '" stroke-linejoin="round" stroke-linecap="round"' : "") + (extra || "") + "/>";
const C = (x, y, r, fill, sw) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '"' + (sw ? ' stroke="' + OUT + '" stroke-width="' + sw + '"' : "") + "/>";
const E = (x, y, rx, ry, fill, sw, extra) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + fill + '"' + (sw ? ' stroke="' + OUT + '" stroke-width="' + sw + '"' : "") + (extra || "") + "/>";
const R = (x, y, w, hh, fill, sw, rx) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + hh + '"' + (rx ? ' rx="' + rx + '"' : "") + ' fill="' + fill + '"' + (sw ? ' stroke="' + OUT + '" stroke-width="' + sw + '"' : "") + "/>";
const TX = (x, y, s, txt, fill, w) => '<text x="' + x + '" y="' + y + '" font-size="' + s + '" font-weight="' + (w || 800) + '" text-anchor="middle" fill="' + fill + '" font-family="sans-serif">' + txt + "</text>";
const EMO = (x, y, s, e) => '<text x="' + x + '" y="' + y + '" font-size="' + s + '" text-anchor="middle" dominant-baseline="central">' + e + "</text>";

/* ---------------- Membres ---------------- */
/* ---------------- Poses ----------------
   Chaque membre = courbe quadratique [départ, coude/genou, main/pied]. Les manches, pantalons,
   chaussures et objets tenus suivent ces courbes : tous les vêtements s'adaptent à chaque pose.
   hl / hr : forme des mains (fist, thumb, open, hold). front : bras dessinés devant le cœur. */
const POSES = {
  thumb: { armL: [[40, 128], [14, 136], [22, 154]], armR: [[160, 124], [192, 138], [186, 106]], legL: [[88, 160], [84, 194], [80, 223]], legR: [[112, 160], [116, 194], [120, 223]], hl: "hold", hr: "thumb", tilt: -2 },
  wave: { armL: [[40, 128], [20, 150], [22, 164]], armR: [[160, 124], [190, 114], [182, 70]], legL: [[88, 160], [86, 196], [86, 223]], legR: [[112, 160], [114, 196], [114, 223]], hl: "hold", hr: "open", tilt: 3 },
  victory: { armL: [[42, 122], [16, 100], [20, 62]], armR: [[158, 122], [184, 100], [180, 62]], legL: [[88, 160], [80, 194], [74, 223]], legR: [[112, 160], [120, 194], [126, 223]], hl: "hold", hr: "fist", tilt: 0 },
  muscle: { armL: [[40, 126], [0, 134], [18, 96]], armR: [[160, 126], [200, 134], [182, 96]], legL: [[88, 160], [82, 194], [78, 223]], legR: [[112, 160], [118, 194], [122, 223]], hl: "hold", hr: "fist", tilt: 0, bulge: true },
  run: { armL: [[40, 126], [16, 112], [34, 100]], armR: [[160, 128], [184, 154], [194, 138]], legL: [[88, 160], [64, 180], [66, 214]], legR: [[112, 160], [128, 196], [146, 206]], hl: "hold", hr: "fist", tilt: 8 },
  hero: { armL: [[44, 132], [20, 150], [52, 162]], armR: [[156, 132], [180, 150], [148, 162]], legL: [[88, 160], [78, 194], [72, 224]], legR: [[112, 160], [122, 194], [128, 224]], hl: "fist", hr: "fist", tilt: 0, front: true, noHold: true },
  love: { armL: [[44, 118], [4, 70], [92, 34]], armR: [[156, 118], [196, 70], [108, 34]], legL: [[88, 160], [86, 196], [86, 223]], legR: [[112, 160], [114, 196], [114, 223]], hl: "fist", hr: "fist", tilt: 0, noHold: true, heart: true }
};
const qpt = (c, t) => { const [a, b, e] = c, u = 1 - t; return [u * u * a[0] + 2 * u * t * b[0] + t * t * e[0], u * u * a[1] + 2 * u * t * b[1] + t * t * e[1]]; };
const qd = c => "M" + c[0].map(f1).join(" ") + "Q" + c[1].map(f1).join(" ") + " " + c[2].map(f1).join(" ");
// Début de la courbe jusqu'à t (pour une manche courte ou un short)
const qpart = (c, t) => { const [a, b] = c, m = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; return [a, m, qpt(c, t)]; };
function hand(x, y, kind, side) {
  let g = "";
  if (kind === "thumb") g += P("M" + f1(x - 4) + " " + f1(y - 5) + " Q" + f1(x - 7) + " " + f1(y - 21) + " " + f1(x) + " " + f1(y - 24) + " Q" + f1(x + 6) + " " + f1(y - 23) + " " + f1(x + 4) + " " + f1(y - 5), "#fff", 2.4);
  if (kind === "open") g += [-9, -3, 3, 9].map(d => E(f1(x + d * 0.9), f1(y - 9 + Math.abs(d) * 0.35), 2.8, 5.5, "#fff", 2)).join("");
  g += C(f1(x), f1(y), 8.5, "#fff", 2.5);
  if (kind === "thumb" || kind === "fist") g += P("M" + f1(x - 4) + " " + f1(y - 1) + " h8 M" + f1(x - 4) + " " + f1(y + 3) + " h8", "none", 0, ' stroke="' + OUT + '" stroke-width="1.3"');
  return g;
}
function limb(d, dark) { return P(d, "none", 0, ' stroke="' + OUT + '" stroke-width="9" stroke-linecap="round"') + P(d, "none", 0, ' stroke="' + dark + '" stroke-width="5" stroke-linecap="round"'); }

/* ---------------- Chapeaux (repère 100 × 40, posé sur le haut du cœur) ---------------- */
const HAT_T = "translate(30 12) scale(1.4)";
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
  headband: '<path d="M14 30 Q50 18 86 30 L86 40 Q50 28 14 40 Z" fill="#fff" stroke="#2b1418" stroke-width="2"/><path d="M14 34 Q50 22 86 34" fill="none" stroke="#7cc242" stroke-width="3.5"/>',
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
  if (shape === "sun") return P("M60 94 Q80 90 96 94 Q96 116 80 116 Q62 116 60 94 Z M104 94 Q120 90 140 94 Q138 116 120 116 Q104 116 104 94 Z", fill, 0, ' stroke="' + frame + '" stroke-width="' + fw + '"') + P("M96 96 Q100 93 104 96 M60 94 L48 90 M140 94 L152 90", "none", 0, ' stroke="' + frame + '" stroke-width="' + fw + '"') + P("M66 98 L74 98 M110 98 L118 98", "none", 0, ' stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".7"');
  if (shape === "heart") return [79, 121].map(x => '<path transform="translate(' + (x - 15) + ' 89) scale(.25)" d="' + HEART + '" fill="' + fill + '" stroke="' + frame + '" stroke-width="12"/>').join("") + P("M93 99 Q100 95 107 99", "none", 0, ' stroke="' + frame + '" stroke-width="' + fw + '"');
  if (shape === "star") { const st = (x) => { let d = ""; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 7 : 16; d += (i ? "L" : "M") + f1(x + r * Math.cos(a)) + " " + f1(103 + r * Math.sin(a)); } return d + "Z"; }; return P(st(79) + st(121), fill, 0, ' stroke="' + frame + '" stroke-width="' + fw + '"') + P("M95 101 H105", "none", 0, ' stroke="' + frame + '" stroke-width="' + fw + '"'); }
  return "";
}
const GLASSES = {
  round: () => lens("round", "rgba(255,255,255,.15)", "#2b1418"),
  sun: () => lens("sun", "#1b1d26", "#1b1d26"),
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
function drawSleeves(sl, pose) {
  return [pose.armL, pose.armR].map(c => { const d = qd(qpart(c, sl.len));
    return P(d, "none", 0, ' stroke="' + OUT + '" stroke-width="17" stroke-linecap="round"') + P(d, "none", 0, ' stroke="' + sl.col + '" stroke-width="12" stroke-linecap="round"') +
      (sl.stripe ? P(d, "none", 0, ' stroke="' + sl.stripe + '" stroke-width="12" stroke-dasharray="2.5 4"') : ""); }).join("");
}
const TORSO_Y = 139;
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
function legs(col, len, deco, sw) { return { col, len: len || 1, deco, sw: sw || 15 }; }
function drawLegs(pt, pose) {
  const parts = [pose.legL, pose.legR].map(c => qpart(c, pt.len)), d = parts.map(qd).join(" ");
  let g = P(d, "none", 0, ' stroke="' + OUT + '" stroke-width="' + (pt.sw + 5) + '" stroke-linecap="butt"') + P("M80 158 H120 V172 H80 Z", OUT) +
    P(d, "none", 0, ' stroke="' + pt.col + '" stroke-width="' + pt.sw + '" stroke-linecap="butt"') + P("M82.5 158 H117.5 V172 H82.5 Z", pt.col);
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

/* ---------------- Chaussures (pieds en 86,226 et 114,226) ---------------- */
function shoes(col, sole, extra) {
  return [[-1, 86], [1, 114]].map(([s, x]) => {
    const cx = x + s * 5;
    return P("M" + (cx - 15) + " 232 Q" + (cx - 15) + " 218 " + (cx - 4) + " 217 Q" + (cx + 8) + " 216 " + (cx + 15) + " 228 L" + (cx + 15) + " 232 Z", col, 2.5) + R(cx - 16, 229, 32, 5, sole || "#e9ecef", 2, 2.5) + (extra ? extra(cx, s) : "");
  }).join("");
}
const SHOES = {
  sneakers: shoes("#fff", "#e9ecef", (cx, s) => P("M" + (cx - 2) + " 223 q4 -3 8 0", "none", 0, ' stroke="#7cc242" stroke-width="3"')),
  red: shoes("#e03131", "#fff", cx => P("M" + (cx - 6) + " 221 l8 0 M" + (cx - 7) + " 225 l9 0", "none", 0, ' stroke="#fff" stroke-width="1.6"')),
  black: shoes("#25262b", "#1b1d26"),
  boots: [[-1, 86], [1, 114]].map(([s, x]) => { const cx = x + s * 5; return P("M" + (cx - 10) + " 200 H" + (cx + 6) + " V220 Q" + (cx + 16) + " 222 " + (cx + 16) + " 232 H" + (cx - 14) + " Z", "#8d5524", 2.5) + R(cx - 11, 200, 18, 5, "#6b3e18", 1.5); }).join(""),
  rain: [[-1, 86], [1, 114]].map(([s, x]) => { const cx = x + s * 5; return P("M" + (cx - 10) + " 198 H" + (cx + 6) + " V220 Q" + (cx + 16) + " 222 " + (cx + 16) + " 232 H" + (cx - 14) + " Z", "#fcc419", 2.5); }).join(""),
  flip: [[-1, 86], [1, 114]].map(([s, x]) => { const cx = x + s * 5; return E(cx, 230, 16, 5, "#22b8cf", 2.5) + P("M" + (cx - 6) + " 228 L" + cx + " 222 L" + (cx + 6) + " 228", "none", 0, ' stroke="#f76707" stroke-width="2.5"'); }).join(""),
  cleats: shoes("#212529", "#fcc419", cx => [-10, -3, 4, 11].map(d => R(cx + d - 1.5, 234, 3, 3, "#fcc419")).join("") + P("M" + (cx - 8) + " 222 L" + (cx + 8) + " 226", "none", 0, ' stroke="#fcc419" stroke-width="2.5"')),
  heels: [[-1, 86], [1, 114]].map(([s, x]) => { const cx = x + s * 4; return P("M" + (cx - 12) + " 226 Q" + (cx - 2) + " 216 " + (cx + 14) + " 230 L" + (cx + 14) + " 233 L" + (cx - 6) + " 233 Z", "#e03131", 2.2) + R(cx - 13, 226, 3.5, 10, "#e03131", 1.5); }).join(""),
  roller: shoes("#f783ac", "#fff", cx => [-9, 0, 9].map(d => C(cx + d, 239, 3.5, "#7950f2", 1.5)).join("")),
  bunny: [[-1, 86], [1, 114]].map(([s, x]) => { const cx = x + s * 5; return E(cx, 228, 16, 8, "#fff", 2.5) + P("M" + (cx + 2) + " 222 Q" + (cx + 1) + " 208 " + (cx + 5) + " 208 Q" + (cx + 8) + " 212 " + (cx + 6) + " 222 M" + (cx + 7) + " 222 Q" + (cx + 9) + " 210 " + (cx + 13) + " 211 Q" + (cx + 15) + " 216 " + (cx + 11) + " 224", "#fff", 2) + C(cx + 12, 228, 2, "#f783ac"); }).join(""),
  gold: shoes("#fcc419", "#fff3bf", cx => P("M" + (cx - 4) + " 222 l2 -4 2 4", "#fff")),
  astro: shoes("#e9ecef", "#868e96", cx => R(cx - 12, 220, 22, 3, "#4dabf7"))
};

/* ---------------- Dans la main (main gauche en 16,166) ---------------- */
const HAND = {
  bottle: R(6, 136, 21, 50, "#8ce99a", 2.5, 6) + R(9, 128, 15, 10, "#2f9e44", 2, 3) + R(6, 150, 21, 22, "#69db7c", 0) + P("M12 166 Q16 154 22 160 Q20 168 12 166 Z", "#fff") + P("M13 165 L20 159", "none", 0, ' stroke="#69db7c" stroke-width="1.4"') + R(6, 136, 21, 50, "none", 2.5, 6),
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
  // Poses
  ["po_thumb", "pose", "Pouce levé", "Thumbs up", "thumb", ["free"]],
  ["po_wave", "pose", "Coucou", "Hello wave", "wave", ["free"]],
  ["po_victory", "pose", "Victoire", "Victory", "victory", ["eq", 1]],
  ["po_muscle", "pose", "Gros muscles", "Big muscles", "muscle", ["move", 3]],
  ["po_run", "pose", "En pleine course", "Running", "run", ["streak", 5]],
  ["po_hero", "pose", "Super-héros", "Superhero", "hero", ["wins", 1]],
  ["po_love", "pose", "Cœur avec les bras", "Heart arms", "love", ["eq", 10]],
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
const THUMB = { pose: "0 20 200 200", hand: "-10 84 64 116", hat: "16 -14 168 112", glasses: "44 70 112 64", mous: "50 84 100 76", top: "0 64 200 170", pants: "40 136 120 112", shoes: "52 192 96 54", badge: "72 128 56 56" };
const CATS = [["sex", "🚻"], ["pose", "🤸"], ["hat", "🎩"], ["glasses", "🕶️"], ["mous", "🥸"], ["top", "👕"], ["pants", "👖"], ["shoes", "👟"], ["hand", "🧴"], ["badge", "🏅"], ["color", "🎨"]];
const byId = {}; ITEMS.forEach(x => { byId[x.id] = x; });

/* ---------------- Dessin complet ---------------- */
// o = { sex: "m"|"f", hat, glasses, mous, top, pants, shoes, badge, color } (ids d'objets) ; size en px ; opt.mood : "happy" | "wink" | "wow" | "sad"
function art(id) { const x = byId[id]; return x ? x.art : null; }
function draw(o, size, opt) {
  o = o || {}; opt = opt || {};
  const id = "sd" + (++uid), s = size || 160, f = o.sex === "f";
  const pal = BODY[art(o.color) || "red"] || BODY.red, dark = pal[2];
  const top = TOPS[art(o.top)], pants = PANTS[art(o.pants)], sh = SHOES[art(o.shoes)] || SHOES.sneakers;
  const pose = POSES[opt.pose || art(o.pose) || "thumb"] || POSES.thumb;
  const fill = art(o.color) === "rainbow"
    ? '<linearGradient id="g' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff6b6b"/><stop offset=".25" stop-color="#ffd43b"/><stop offset=".5" stop-color="#69db7c"/><stop offset=".75" stop-color="#4dabf7"/><stop offset="1" stop-color="#9775fa"/></linearGradient>'
    : '<linearGradient id="g' + id + '" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="' + pal[0] + '"/><stop offset="1" stop-color="' + pal[1] + '"/></linearGradient>';
  let g = "";
  // Ombre
  g += E(100, 238, 46, 6, "#000", 0, ' opacity=".13"');
  // Derrière le corps : cheveux longs blonds (Sovée femme), cape, capuche
  if (f) g += P("M48 66 Q20 96 26 150 Q30 186 50 200 Q44 170 52 140 Z M152 66 Q180 96 174 150 Q170 186 150 200 Q156 170 148 140 Z", "#ffd43b", 2.5) +
    P("M38 110 Q34 150 46 186 M162 110 Q166 150 154 186", "none", 0, ' stroke="#f0b400" stroke-width="2" stroke-linecap="round"');
  if (top && top.back) g += top.back;
  // Jambes, pantalon, chaussures (les chaussures suivent les pieds de la pose)
  g += limb(qd(pose.legL), dark) + limb(qd(pose.legR), dark);
  if (pants) g += typeof pants === "string" ? pants : drawLegs(pants, pose);
  const fl = pose.legL[2], fr = pose.legR[2];
  g += '<g transform="translate(' + f1(fl[0] - 86) + " " + f1(fl[1] - 222) + ')"><g clip-path="url(#l' + id + ')">' + sh + "</g></g>" +
    '<g transform="translate(' + f1(fr[0] - 114) + " " + f1(fr[1] - 222) + ')"><g clip-path="url(#r' + id + ')">' + sh + "</g></g>";
  if (top && top.skirt) g += top.skirt;
  // Bras, manches, objet tenu et gants
  const hl = pose.armL[2], hr = pose.armR[2];
  let arms = limb(qd(pose.armL), dark) + limb(qd(pose.armR), dark);
  if (pose.bulge) arms += [pose.armL, pose.armR].map(c => { const m = qpt(c, 0.45); return C(f1(m[0]), f1(m[1] - 4), 7, dark, 2.5); }).join("");
  if (top && top.sl) arms += typeof top.sl === "string" ? top.sl : drawSleeves(top.sl, pose);
  const hd = HAND[art(o.hand)];
  if (hd && !pose.noHold) arms += '<g transform="translate(' + f1(hl[0] - 16) + " " + f1(hl[1] - 166) + ')">' + hd + "</g>";
  arms += hand(hl[0], hl[1], hd && !pose.noHold ? "hold" : pose.hl === "hold" ? "fist" : pose.hl, -1) + hand(hr[0], hr[1], pose.hr, 1);
  if (pose.heart) arms += '<path transform="translate(88 6) scale(.2)" d="' + HEART + '" fill="#ff6b8a" stroke="' + OUT + '" stroke-width="10"/>';
  if (!pose.front) g += arms;
  // Le cœur
  g += '<path transform="' + HT + '" d="' + HEART + '" fill="url(#g' + id + ')"/>';
  if (top) g += '<g clip-path="url(#c' + id + ')">' + top.body + "</g>";
  g += '<path transform="' + HT + '" d="' + HEART + '" fill="none" stroke="' + OUT + '" stroke-width="' + f1(3.4 / 1.3) + '"/>';
  if (pose.front) g += arms;
  // Reflet
  g += E(60, 72, 13, 7.5, "#fff", 0, ' opacity=".45" transform="rotate(-28 60 72)"');
  // Visage
  const mood = opt.mood || "happy";
  g += E(64, 120, 8, 5, "#ff9aa8", 0, ' opacity=".85"') + E(136, 120, 8, 5, "#ff9aa8", 0, ' opacity=".85"');
  if (mood === "wink") g += E(79, 103, 6.5, 8.5, OUT) + C(81.5, 99.5, 2.3, "#fff") + P("M113 104 q8 -8 16 0", "none", 0, ' stroke="' + OUT + '" stroke-width="3.6" stroke-linecap="round"');
  else if (mood === "happy2") g += P("M71 105 q8 -9 16 0 M113 105 q8 -9 16 0", "none", 0, ' stroke="' + OUT + '" stroke-width="3.6" stroke-linecap="round"');
  else g += E(79, 103, 6.5, 8.5, OUT) + E(121, 103, 6.5, 8.5, OUT) + C(81.5, 99.5, 2.3, "#fff") + C(123.5, 99.5, 2.3, "#fff");
  if (f) g += P("M71 96 l-5 -4 M73 94 l-3 -6 M129 96 l5 -4 M127 94 l3 -6", "none", 0, ' stroke="' + OUT + '" stroke-width="2.2" stroke-linecap="round"');
  if (mood === "wow") g += E(100, 128, 6, 7.5, OUT);
  else if (mood === "sad") g += P("M90 132 Q100 122 110 132", "none", 0, ' stroke="' + OUT + '" stroke-width="3.2" stroke-linecap="round"');
  else g += P("M86 122 Q100 140 114 122 Z", OUT, 2.4) + E(100, 131, 5.5, 3, "#ff7b8c");
  if (f) g += P("M86 122 Q100 128 114 122", "none", 0, ' stroke="#e64980" stroke-width="2.4" stroke-linecap="round"');
  // Frange blonde (Sovée femme)
  if (f) g += P("M46 66 Q52 40 78 44 Q92 46 100 62 Q108 46 122 44 Q148 40 154 66 Q148 58 136 60 Q124 54 116 66 Q108 58 100 70 Q92 58 84 66 Q76 54 64 60 Q52 58 46 66 Z", "#ffd43b", 2.5) +
    P("M70 50 Q78 48 86 52", "none", 0, ' stroke="#fff3bf" stroke-width="2.5" stroke-linecap="round"');
  // Accessoires
  const mo = MOUS[art(o.mous)]; if (mo) g += mo;
  const gl = GLASSES[art(o.glasses)]; if (gl) g += gl();
  const bd = art(o.badge); if (bd && top) g += badge(bd[0], bd[1]); else if (bd) g += badge(bd[0], bd[1]);
  const hat = HATS[art(o.hat)]; if (hat) g += '<g transform="' + HAT_T + '">' + hat + "</g>";
  if (opt.extra) g += opt.extra;
  if (pose.tilt) g = E(100, 238, 46, 6, "#000", 0, ' opacity=".13"') + '<g transform="rotate(' + pose.tilt + ' 100 236)">' + g.replace(E(100, 238, 46, 6, "#000", 0, ' opacity=".13"'), "") + "</g>";
  const vb = (opt.vb || "0 -14 200 262").split(" ").map(Number);
  return '<svg class="sovee-dress" width="' + s + '" height="' + Math.round(s * vb[3] / vb[2]) + '" viewBox="' + vb.join(" ") + '" aria-hidden="true"><defs>' + fill +
    '<clipPath id="c' + id + '"><path transform="' + HT + '" d="' + HEART + '"/></clipPath>' +
    '<clipPath id="l' + id + '"><rect x="-40" y="150" width="140" height="120"/></clipPath><clipPath id="r' + id + '"><rect x="100" y="150" width="140" height="120"/></clipPath></defs>' + g + "</svg>";
}
// Tenue de base : la tenue de sport du dessin d'origine (bandeau, lunettes de soleil, gourde, baskets blanches)
const BASE = { sex: "m", pose: "po_thumb", hat: "hat_headband", glasses: "gl_sun", mous: null, top: null, pants: null, shoes: "sh_sneakers", hand: "ha_bottle", badge: null, color: "co_red" };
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
