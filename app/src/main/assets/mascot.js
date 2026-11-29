// Sovée, la mascotte : un cœur tout rond qui sourit.
// SoveeMascot.svg(humeur, taille) renvoie le dessin SVG ; humeurs : happy, wink, love, wow.
(function () {
"use strict";
let uid = 0;
const HEART = "M60 104C30 86 6 66 6 38C6 20 20 6 37 6C47 6 55 11 60 19C65 11 73 6 83 6C100 6 114 20 114 38C114 66 90 86 60 104Z";
const INK = "#3a1020";
function eye(x, y) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="5.2" ry="6.6" fill="' + INK + '"/><circle cx="' + (x + 1.8) + '" cy="' + (y - 2.4) + '" r="1.9" fill="#fff"/>'; }
function closedEye(x, y) { return '<path d="M' + (x - 6) + ' ' + y + 'q6 6 12 0" fill="none" stroke="' + INK + '" stroke-width="3.2" stroke-linecap="round"/>'; }
function loveEye(x, y) { return '<path transform="translate(' + (x - 7) + ' ' + (y - 7) + ') scale(.12)" d="' + HEART + '" fill="#e8335a" stroke="#fff" stroke-width="10"/>'; }
// Mascotte dessinée (image fournie par Erwan) ; l'ancien cœur SVG reste en secours
function img(size) {
  const s = size || 120;
  return '<img class="mascot" src="img/' + (s <= 48 ? "mascot-sm" : "mascot") + '.webp" width="' + s + '" height="' + s + '" alt="" draggable="false">';
}
function svg(mood, size) { return img(size); }
function heartSvg(mood, size) {
  const id = "sv" + (++uid);
  const s = size || 120;
  let eyes;
  if (mood === "wink") eyes = eye(44, 50) + closedEye(76, 51);
  else if (mood === "love") eyes = loveEye(44, 50) + loveEye(76, 50);
  else eyes = eye(44, 50) + eye(76, 50);
  const mouth = mood === "wow"
    ? '<ellipse cx="60" cy="68" rx="6" ry="7" fill="' + INK + '"/>'
    : '<path d="M48 61Q60 78 72 61Q60 66 48 61Z" fill="' + INK + '"/><ellipse cx="60" cy="69.5" rx="5" ry="2.6" fill="#ff8fa3"/>';
  return '<svg class="mascot" width="' + s + '" height="' + Math.round(s * 110 / 120) + '" viewBox="0 0 120 110" aria-hidden="true">' +
    '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="#ff7a93"/><stop offset="1" stop-color="#e8335a"/></linearGradient></defs>' +
    '<path d="' + HEART + '" fill="url(#' + id + ')"/>' +
    '<ellipse cx="33" cy="24" rx="12" ry="7" transform="rotate(-25 33 24)" fill="#fff" opacity=".45"/>' +
    '<ellipse cx="31" cy="63" rx="7.5" ry="4.6" fill="#ffb3c1" opacity=".9"/><ellipse cx="89" cy="63" rx="7.5" ry="4.6" fill="#ffb3c1" opacity=".9"/>' +
    eyes + mouth + '</svg>';
}
// Mascotte qui change de physique selon l'énergie (0 = toute faible, 1 = ultra en forme).
// Utilisée dans « Manger équilibré » : chaque repère coché du jour lui redonne des forces.
function mix(a, b, k) {
  const pa = [1, 3, 5].map(i => parseInt(a.substr(i, 2), 16)), pb = [1, 3, 5].map(i => parseInt(b.substr(i, 2), 16));
  return "#" + pa.map((v, i) => Math.round(v + (pb[i] - v) * k).toString(16).padStart(2, "0")).join("");
}
const f1 = n => Math.round(n * 10) / 10;
function energy(e, size) {
  e = Math.max(0, Math.min(1, +e || 0));
  const s = size || 150, id = "se" + (++uid), w = 1 - e;
  const body = mix("#c7a9ac", "#e8333a", e), dark = mix("#8f6f73", "#a3161c", e), OUT = "#2b1418";
  // Corps : tassé et penché quand elle est faible, bien droit et gonflé quand elle est en forme
  const sx = f1(1 + 0.1 * w), sy = 0.82 + 0.18 * e;
  const tilt = f1(-6 * w), drop = f1(10 * w);
  // Bras : pendants (faible) → levés en l'air (en forme)
  const ly = f1(132 - 92 * e), lx = f1(20 - 8 * e), ry = f1(132 - 92 * e), rx = f1(140 + 8 * e);
  const arm = (x0, x1, y1, side) => '<path d="M' + x0 + ' 88Q' + f1(x0 + side * (10 - 14 * e)) + " " + f1(104 - 20 * e) + " " + x1 + " " + y1 + '" fill="none" stroke="' + OUT + '" stroke-width="7.5" stroke-linecap="round"/>' +
    '<path d="M' + x0 + ' 88Q' + f1(x0 + side * (10 - 14 * e)) + " " + f1(104 - 20 * e) + " " + x1 + " " + y1 + '" fill="none" stroke="' + dark + '" stroke-width="4" stroke-linecap="round"/>' +
    '<circle cx="' + x1 + '" cy="' + y1 + '" r="7.5" fill="#fff" stroke="' + OUT + '" stroke-width="2.5"/>';
  // Jambes : genoux pliés (faible) → bien droites (en forme)
  const knee = f1(10 * w);
  const leg = (x, side) => '<path d="M' + x + " 128Q" + f1(x + side * knee) + " 142 " + x + ' 154" fill="none" stroke="' + OUT + '" stroke-width="7.5" stroke-linecap="round"/>' +
    '<path d="M' + x + " 128Q" + f1(x + side * knee) + " 142 " + x + ' 154" fill="none" stroke="' + dark + '" stroke-width="4" stroke-linecap="round"/>' +
    '<ellipse cx="' + f1(x + side * 4) + '" cy="158" rx="11" ry="6.5" fill="#fff" stroke="' + OUT + '" stroke-width="2.5"/>';
  // Yeux : paupières lourdes et cernes (faible), ronds et brillants, puis plissés de bonheur
  let eyes = "";
  [66, 94].forEach(x => {
    const y = 74;
    if (e >= 0.82) { eyes += '<path d="M' + (x - 7) + " " + (y + 2) + "q7 -9 14 0" + '" fill="none" stroke="' + OUT + '" stroke-width="3.6" stroke-linecap="round"/>'; return; }
    const lid = f1(12 * Math.max(0, 0.4 - e) / 0.4), ly2 = f1(y - 8 + lid);
    eyes += '<ellipse cx="' + x + '" cy="' + y + '" rx="5.6" ry="7" fill="' + OUT + '"/><circle cx="' + (x + 1.8) + '" cy="' + f1(y - 2.4 + lid * 0.45) + '" r="' + f1(1.2 + 1.2 * e) + '" fill="#fff"/>';
    if (lid > 4.5) eyes += '<path d="M' + (x - 7.5) + " " + (y - 9) + "H" + (x + 7.5) + "V" + ly2 + "Q" + x + " " + f1(+ly2 + 4) + " " + (x - 7.5) + " " + ly2 + 'Z" fill="' + body + '"/><path d="M' + (x - 6.5) + " " + f1(+ly2 + 0.6) + "Q" + x + " " + f1(+ly2 + 4.2) + " " + (x + 6.5) + " " + f1(+ly2 + 0.6) + '" fill="none" stroke="' + OUT + '" stroke-width="2.4" stroke-linecap="round"/>';
    if (e < 0.35) eyes += '<path d="M' + (x - 5) + " " + (y + 9) + "q5 3 10 0" + '" fill="none" stroke="' + dark + '" stroke-width="1.8" stroke-linecap="round" opacity="' + f1((0.35 - e) / 0.35) + '"/>';
  });
  // Bouche : triste → sourire → grand sourire ouvert
  const k = f1(-9 + 23 * e);
  let mouth;
  if (e < 0.5) mouth = '<path d="M71 ' + f1(93 - k / 3) + "Q80 " + f1(93 + k) + " 89 " + f1(93 - k / 3) + '" fill="none" stroke="' + OUT + '" stroke-width="3.2" stroke-linecap="round"/>';
  else { const o = f1(4 + 12 * (e - 0.5)); mouth = '<path d="M' + f1(72 - 6 * e) + " 90Q80 " + f1(90 + o * 1.6) + " " + f1(88 + 6 * e) + ' 90Z" fill="' + OUT + '" stroke="' + OUT + '" stroke-width="2.6" stroke-linejoin="round"/>' + (e > 0.6 ? '<ellipse cx="80" cy="' + f1(90 + o * 1.05) + '" rx="' + f1(3 + 3 * e) + '" ry="' + f1(1.5 + o / 5) + '" fill="#ff7b8c"/>' : ""); }
  const cheeks = '<ellipse cx="55" cy="87" rx="7" ry="4.3" fill="#ff9aa8" opacity="' + f1(0.15 + 0.75 * e) + '"/><ellipse cx="105" cy="87" rx="7" ry="4.3" fill="#ff9aa8" opacity="' + f1(0.15 + 0.75 * e) + '"/>';
  // Bandeau de sport à partir de la moitié des repères
  const band = e >= 0.5 ? '<g clip-path="url(#c' + id + ')"><rect x="10" y="' + f1(52 - 4) + '" width="140" height="11" fill="#fff" transform="rotate(-4 80 52)"/><rect x="10" y="' + f1(52) + '" width="140" height="3.4" fill="#7cc242" transform="rotate(-4 80 52)"/></g>' : "";
  // Petits détails : sueur et « zzz » quand elle est épuisée, étincelles quand elle pète la forme
  let extra = "";
  if (e < 0.3) extra += '<path d="M120 52q5 8 0 11q-5 -3 0 -11z" fill="#8fd3ff" stroke="' + OUT + '" stroke-width="1.6" opacity="' + f1(1 - e / 0.3) + '"/>' +
    '<text x="122" y="30" font-size="15" font-weight="800" fill="#7a8aa0" font-family="sans-serif" opacity="' + f1(1 - e / 0.3) + '">z<tspan font-size="11" dy="-7">z</tspan><tspan font-size="8" dy="-6">z</tspan></text>';
  if (e >= 0.7) extra += [[22, 26], [140, 24], [150, 70]].map(([x, y], i) => '<path class="spark" style="animation-delay:' + i * 0.35 + 's" transform="translate(' + x + " " + y + ')" d="M0 -7L2 -2L7 0L2 2L0 7L-2 2L-7 0L-2 -2Z" fill="#ffd43b" stroke="' + OUT + '" stroke-width="1.2"/>').join("");
  const heartT = "translate(" + f1(80 - 60 * sx) + " " + f1(24 + drop + 104 * (1 - sy)) + ") scale(" + sx + " " + f1(sy) + ")";
  return '<svg class="mascot energy" width="' + s + '" height="' + Math.round(s * 170 / 160) + '" viewBox="0 0 160 170" aria-hidden="true">' +
    '<defs><clipPath id="c' + id + '"><path transform="' + heartT + '" d="' + HEART + '"/></clipPath></defs>' +
    '<ellipse cx="80" cy="163" rx="' + f1(44 - 6 * e) + '" ry="5" fill="#000" opacity=".12"/>' +
    '<g transform="rotate(' + tilt + ' 80 150)">' +
    leg(68, -1) + leg(92, 1) + arm(34, lx, ly, -1) + arm(126, rx, ry, 1) +
    '<path transform="' + heartT + '" d="' + HEART + '" fill="' + body + '" stroke="' + OUT + '" stroke-width="' + f1(3.6 / sx) + '"/>' +
    '<g transform="translate(0 ' + f1(drop + 54 * (1 - sy)) + ')">' +
    '<ellipse cx="54" cy="44" rx="11" ry="6" transform="rotate(-25 54 44)" fill="#fff" opacity="' + f1(0.15 + 0.4 * e) + '"/>' +
    band + cheeks + eyes + mouth + "</g></g>" + extra + "</svg>";
}
window.SoveeMascot = { svg, img, heartSvg, energy, HEART };
})();
