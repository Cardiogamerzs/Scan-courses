// Pause WC : dessins des personnages des mini-jeux (SVG).
// Sovée homme (bandeau + lunettes), Sovée femme (longs cheveux blonds), les cœurs pirates (Black et sa reine),
// les pièces d'échecs et de dames, le coffre, la bouteille d'eau.
(function () {
"use strict";
const HEART = "M60 104C30 86 6 66 6 38C6 20 20 6 37 6C47 6 55 11 60 19C65 11 73 6 83 6C100 6 114 20 114 38C114 66 90 86 60 104Z";
const OUT = "#2b1418";
let uid = 0;

// Un personnage cœur complet.
// o = { pirate, gender: "m"|"f", crown, mood: "happy"|"cheer"|"sad"|"wow"|"wink"|"laugh", glasses, arms: "down"|"up"|"thumb"|"wave"|"hips"|"surf", legs, surf, size }
function hero(o) {
  o = o || {};
  const id = "ga" + (++uid);
  const pirate = !!o.pirate, fem = o.gender === "f", s = o.size || 64, mood = o.mood || "happy";
  const body = o.pink ? "#ff8cc6" : pirate ? (fem ? "#3b2a4d" : "#25262f") : "#e8333a";
  const shade = o.pink ? "#d6338f" : pirate ? (fem ? "#22162e" : "#121219") : "#b71d2a";
  const hiOp = pirate ? 0.22 : 0.45;
  const legs = o.legs !== false;
  let g = "";
  // Cheveux longs (derrière le cœur)
  if (fem) {
    const hair = pirate ? "#8b1e3f" : "#f7cf4f", hairD = pirate ? "#5a0f27" : "#d8a21c";
    g += '<path d="M60 4C22 -8 -6 22 0 64C3 86 -2 102 -8 116C8 116 18 106 22 92L98 92C102 106 112 116 128 116C122 102 117 86 120 64C126 22 98 -8 60 4Z" fill="' + hair + '" stroke="' + hairD + '" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M8 70C10 86 8 98 2 108M112 70C110 86 112 98 118 108" fill="none" stroke="' + hairD + '" stroke-width="2.4" stroke-linecap="round"/>';
  }
  // Jambes et baskets
  if (legs && o.surf) {
    // Posture de surfeur : jambes écartées, genoux fléchis, pieds bien à plat sur la planche
    const leg = "M48 90Q26 102 30 120M72 90Q94 102 90 120";
    g += '<path d="' + leg + '" fill="none" stroke="' + OUT + '" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="' + leg + '" fill="none" stroke="' + shade + '" stroke-width="3.6" stroke-linecap="round"/>' +
      '<ellipse cx="27" cy="123" rx="12" ry="5.5" fill="#fff" stroke="' + OUT + '" stroke-width="2.5"/>' +
      '<ellipse cx="93" cy="123" rx="12" ry="5.5" fill="#fff" stroke="' + OUT + '" stroke-width="2.5"/>' +
      '<path d="M88 121q4 -3 9 0" stroke="#7cc242" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
  } else if (legs) {
    const shoe = pirate ? "#5b3b1e" : "#fff", shoeS = pirate ? "#2b1a0c" : OUT;
    g += '<path d="M48 92L45 118M72 92L75 118" stroke="' + OUT + '" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M48 92L45 118M72 92L75 118" stroke="' + shade + '" stroke-width="3.6" stroke-linecap="round"/>' +
      '<ellipse cx="41" cy="121" rx="11" ry="6" fill="' + shoe + '" stroke="' + shoeS + '" stroke-width="2.5"/>' +
      '<ellipse cx="79" cy="121" rx="11" ry="6" fill="' + shoe + '" stroke="' + shoeS + '" stroke-width="2.5"/>' +
      (pirate ? "" : '<path d="M76 119q4 -3 9 0" stroke="#7cc242" stroke-width="2.4" fill="none" stroke-linecap="round"/>');
  }
  // Bras
  const arms = o.arms || "down";
  const arm = (x0, y0, x1, y1, cx, cy) => '<path d="M' + x0 + " " + y0 + "Q" + cx + " " + cy + " " + x1 + " " + y1 + '" fill="none" stroke="' + OUT + '" stroke-width="7" stroke-linecap="round"/>' +
    '<path d="M' + x0 + " " + y0 + "Q" + cx + " " + cy + " " + x1 + " " + y1 + '" fill="none" stroke="' + shade + '" stroke-width="3.6" stroke-linecap="round"/>' +
    '<circle cx="' + x1 + '" cy="' + y1 + '" r="7" fill="' + (pirate ? "#d9d2c5" : "#fff") + '" stroke="' + OUT + '" stroke-width="2.4"/>';
  if (arms === "surf") g += arm(14, 50, -12, 34, -2, 34) + arm(106, 54, 132, 62, 122, 50);
  else if (arms === "up") g += arm(12, 52, -6, 22, -2, 44) + arm(108, 52, 126, 22, 122, 44);
  else if (arms === "thumb") g += arm(12, 56, -2, 82, 0, 66) + arm(108, 54, 124, 36, 124, 54) + '<path d="M124 30v-9" stroke="' + OUT + '" stroke-width="5" stroke-linecap="round"/>';
  else if (arms === "wave") g += arm(12, 56, -2, 82, 0, 66) + arm(108, 52, 128, 26, 126, 46);
  else if (arms === "hips") g += arm(12, 52, 4, 74, -6, 60) + arm(108, 52, 116, 74, 126, 60);
  else if (arms !== "none") g += arm(12, 56, -2, 84, 0, 68) + arm(108, 56, 122, 84, 120, 68);
  // Le cœur
  g += '<defs><clipPath id="c' + id + '"><path d="' + HEART + '"/></clipPath></defs>' +
    '<path d="' + HEART + '" fill="' + body + '" stroke="' + OUT + '" stroke-width="4" stroke-linejoin="round"/>' +
    '<ellipse cx="34" cy="26" rx="12" ry="7" transform="rotate(-25 34 26)" fill="#fff" opacity="' + hiOp + '"/>';
  // Frange (femme)
  if (fem) {
    const hair = pirate ? "#8b1e3f" : "#f7cf4f", hairD = pirate ? "#5a0f27" : "#d8a21c";
    g += '<path clip-path="url(#c' + id + ')" d="M0 0H120V22C112 34 100 26 92 32C86 24 76 30 68 26C62 34 52 28 46 32C40 26 30 34 22 28C14 34 6 26 0 30Z" fill="' + hair + '" stroke="' + hairD + '" stroke-width="2.4"/>';
  }
  // Bandeau (Sovée homme)
  if (!pirate && !fem && o.band !== false) g += '<g clip-path="url(#c' + id + ')"><rect x="0" y="22" width="120" height="11" fill="#fff" transform="rotate(-4 60 27)"/><rect x="0" y="26" width="120" height="3.4" fill="#7cc242" transform="rotate(-4 60 27)"/></g>';
  // Yeux
  const eye = (x, y) => '<ellipse cx="' + x + '" cy="' + y + '" rx="5.4" ry="6.8" fill="' + OUT + '"/><circle cx="' + (x + 1.8) + '" cy="' + (y - 2.4) + '" r="2" fill="#fff"/>';
  const happyEye = (x, y) => '<path d="M' + (x - 7) + " " + (y + 2) + 'q7 -9 14 0" fill="none" stroke="' + OUT + '" stroke-width="3.6" stroke-linecap="round"/>';
  const ink = pirate ? "#f1e6d2" : OUT;
  const eyeP = (x, y) => '<ellipse cx="' + x + '" cy="' + y + '" rx="5.4" ry="6.8" fill="' + ink + '"/><circle cx="' + (x + 1.2) + '" cy="' + (y + 1) + '" r="2.6" fill="#111"/>';
  let eyes = "";
  if (o.glasses && !pirate) {
    eyes = '<path d="M28 42h64" stroke="' + OUT + '" stroke-width="3"/><path d="M30 41h24v8a8 8 0 0 1 -8 8h-8a8 8 0 0 1 -8 -8z" fill="#1d1f26" stroke="' + OUT + '" stroke-width="2"/><path d="M66 41h24v8a8 8 0 0 1 -8 8h-8a8 8 0 0 1 -8 -8z" fill="#1d1f26" stroke="' + OUT + '" stroke-width="2"/><path d="M34 45l6 -3M70 45l6 -3" stroke="#fff" stroke-width="2" opacity=".6" stroke-linecap="round"/>';
  } else if (pirate) {
    eyes = eyeP(44, 50) + '<path d="M36 40l14 4" stroke="' + ink + '" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M66 44l18 -6" stroke="#111" stroke-width="2.4"/><path d="M14 30L104 60" stroke="#111" stroke-width="2.4" clip-path="url(#c' + id + ')"/><ellipse cx="76" cy="50" rx="9" ry="8" fill="#111" stroke="#000" stroke-width="1"/>';
  } else if (mood === "cheer" || mood === "laugh") eyes = happyEye(44, 50) + happyEye(76, 50);
  else if (mood === "wink") eyes = eye(44, 50) + happyEye(76, 50);
  else eyes = eye(44, 50) + eye(76, 50);
  if (fem && !(o.glasses && !pirate)) eyes += '<path d="M37 43l-4 -4M40 41l-2 -5M83 43l4 -4M80 41l2 -5" stroke="' + ink + '" stroke-width="2" stroke-linecap="round"/>';
  if (mood === "sad" && !pirate) eyes += '<path d="M34 38l12 4M86 38l-12 4" stroke="' + OUT + '" stroke-width="2.6" stroke-linecap="round"/>';
  // Bouche
  let mouth;
  if (pirate) mouth = mood === "sad"
    ? '<path d="M50 74Q60 66 70 74" fill="none" stroke="' + ink + '" stroke-width="3" stroke-linecap="round"/>'
    : '<path d="M46 64Q60 80 74 64Z" fill="#111" stroke="' + ink + '" stroke-width="2.4" stroke-linejoin="round"/><path d="M52 65l2 4 2 -4M64 65l2 4 2 -4" fill="' + ink + '"/>';
  else if (mood === "sad") mouth = '<path d="M50 72Q60 64 70 72" fill="none" stroke="' + OUT + '" stroke-width="3.2" stroke-linecap="round"/>';
  else if (mood === "wow") mouth = '<ellipse cx="60" cy="68" rx="6" ry="7.5" fill="' + OUT + '"/>';
  else if (mood === "cheer" || mood === "laugh") mouth = '<path d="M46 62Q60 84 74 62Z" fill="' + OUT + '" stroke="' + OUT + '" stroke-width="2" stroke-linejoin="round"/><ellipse cx="60" cy="72" rx="6" ry="3.4" fill="#ff7b8c"/>';
  else mouth = '<path d="M48 61Q60 78 72 61Q60 66 48 61Z" fill="' + OUT + '"/><ellipse cx="60" cy="69.5" rx="5" ry="2.6" fill="#ff8fa3"/>';
  if (fem && !pirate) mouth += '<path d="M48 61Q60 64 72 61" fill="none" stroke="#c2185b" stroke-width="2" opacity=".7"/>';
  const cheeks = pirate ? "" : '<ellipse cx="30" cy="62" rx="7" ry="4.3" fill="#ff9aa8" opacity=".85"/><ellipse cx="90" cy="62" rx="7" ry="4.3" fill="#ff9aa8" opacity=".85"/>';
  g += cheeks + eyes + mouth;
  // Chapeau de pirate (tricorne + tête de mort)
  if (pirate) {
    g += '<path d="M10 22C26 -6 94 -6 110 22C96 14 80 18 60 14C40 18 24 14 10 22Z" fill="#111" stroke="#000" stroke-width="2"/>' +
      '<path d="M14 21C30 15 44 18 60 15C76 18 90 15 106 21" fill="none" stroke="#e0b02e" stroke-width="2.4"/>' +
      '<circle cx="60" cy="5" r="5" fill="#f1e6d2"/><path d="M57 4h1.6M61.4 4h1.6" stroke="#111" stroke-width="1.8" stroke-linecap="round"/><path d="M53 12l14 -3M53 9l14 3" stroke="#f1e6d2" stroke-width="1.6" stroke-linecap="round"/>';
  }
  // Couronne
  if (o.crown) {
    const y = pirate ? -14 : 0;
    g += '<g transform="translate(0 ' + y + ')"><path d="M36 10L40 -14L50 -2L60 -20L70 -2L80 -14L84 10Z" fill="#ffd43b" stroke="#a86b00" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<circle cx="60" cy="-20" r="3" fill="#ffd43b" stroke="#a86b00" stroke-width="1.6"/><circle cx="60" cy="2" r="3.4" fill="' + (pirate ? "#7048e8" : "#e8335a") + '"/><circle cx="46" cy="5" r="2.4" fill="#4dabf7"/><circle cx="74" cy="5" r="2.4" fill="#4dabf7"/></g>';
  }
  const top = o.crown ? (pirate ? -38 : -24) : pirate ? -10 : (fem ? -10 : -4);
  const bottom = legs ? 130 : 110;
  const left = o.surf ? -22 : -14, w = o.surf ? 164 : 148, hgt = bottom - top;
  return '<svg class="gchar" width="' + s + '" height="' + Math.round(s * hgt / w) + '" viewBox="' + left + " " + top + " " + w + " " + hgt + '" aria-hidden="true">' + g + "</svg>";
}

// Pions des dames : jetons
function token(side, size) {
  const s = size || 40, red = side === "w";
  const c1 = red ? "#ff5d6c" : "#3a3c4a", c2 = red ? "#c81d30" : "#15161c", ring = red ? "#ffd0d6" : "#6b6f80";
  const mark = red
    ? '<path transform="translate(14.5 15) scale(.18)" d="' + HEART + '" fill="#fff" opacity=".9"/>'
    : '<circle cx="25" cy="23" r="6" fill="#e9e0cf"/><rect x="21.5" y="26" width="7" height="5" rx="1" fill="#e9e0cf"/><circle cx="22.8" cy="23" r="1.6" fill="#15161c"/><circle cx="27.2" cy="23" r="1.6" fill="#15161c"/><path d="M17 33l16 4M17 37l16 -4" stroke="#e9e0cf" stroke-width="2" stroke-linecap="round"/>';
  return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 50 50" aria-hidden="true"><circle cx="25" cy="27" r="21" fill="#000" opacity=".22"/><circle cx="25" cy="25" r="21" fill="' + c2 + '"/><circle cx="25" cy="23" r="19" fill="' + c1 + '"/><circle cx="25" cy="23" r="14" fill="none" stroke="' + ring + '" stroke-width="2" opacity=".7"/>' + mark + "</svg>";
}

// Pièces d'échecs : tour, fou, cavalier et pion classiques (blancs / noirs) ; roi et reine = Sovée ou les pirates
// Pièces d'échecs classiques dessinées en vectoriel : volume par dégradé, liseré clair et ombre douce au sol.
// Les rois et les reines sont des Sovée (blancs) et des cœurs pirates (noirs), posés sur le même socle.
function piece(type, side, size, opt) {
  const s = size || 40, w = side === "w", id = w ? "pw" : "pb";
  const line = w ? "#3b3a36" : "#0b0b0e", lw = 1.6;
  const grad = '<defs><linearGradient id="' + id + 'g" x1="0" y1="0" x2="1" y2="0.25">' +
    (w ? '<stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#f4f0e8"/><stop offset="1" stop-color="#c9c1b2"/>'
       : '<stop offset="0" stop-color="#7a7d8a"/><stop offset=".45" stop-color="#3d3f49"/><stop offset="1" stop-color="#141519"/>') +
    '</linearGradient></defs>';
  const F = 'fill="url(#' + id + 'g)" stroke="' + line + '" stroke-width="' + lw + '" stroke-linejoin="round"';
  const hl = (d) => '<path d="' + d + '" fill="none" stroke="' + (w ? "#ffffff" : "#9a9dab") + '" stroke-width="1.4" stroke-linecap="round" opacity="' + (w ? ".9" : ".55") + '"/>';
  const shadow = '<ellipse cx="24" cy="44.2" rx="13.5" ry="2.2" fill="#000" opacity=".22"/>';
  // Socle commun : plateau + bague
  const base = '<path d="M10.5 43h27a1.5 1.5 0 0 0 1.5 -1.5v-1.6a2.4 2.4 0 0 0 -2.4 -2.4H11.4A2.4 2.4 0 0 0 9 39.9v1.6A1.5 1.5 0 0 0 10.5 43z" ' + F + '/>' +
    '<path d="M13 37.5h22l-1 -3H14z" ' + F + '/>' + hl("M12 40h6");
  let body = "";
  if (type === "p") {
    body = '<path d="M15.5 34.5C17.5 30 19.8 26.5 20.6 22h6.8c0.8 4.5 3.1 8 5.1 12.5z" ' + F + '/>' +
      '<ellipse cx="24" cy="21.5" rx="7" ry="2" ' + F + '/>' +
      '<circle cx="24" cy="13.5" r="6.2" ' + F + '/>' + hl("M20.8 11.2a3.6 3.6 0 0 1 2.4 -2.2") + hl("M19.2 31.5c1 -2.5 2 -4.5 2.6 -7");
  } else if (type === "r") {
    body = '<path d="M15.5 34.5l1.8 -14.5h13.4l1.8 14.5z" ' + F + '/>' +
      '<path d="M14.5 20.5h19v-2.6h-19z" ' + F + '/>' +
      '<path d="M13.5 18V9.5h4.3v3h3.6v-3h5.2v3h3.6v-3h4.3V18z" ' + F + '/>' +
      hl("M19.2 31.5l1.1 -9.5") + hl("M15.5 11v5");
  } else if (type === "b") {
    body = '<path d="M16.5 34.5C18.5 30.5 20.7 27.5 21.3 24.5h5.4c0.6 3 2.8 6 4.8 10z" ' + F + '/>' +
      '<ellipse cx="24" cy="24" rx="6.6" ry="1.9" ' + F + '/>' +
      '<path d="M24 6.8C29.5 10 32 15.5 30.4 20.2c-0.6 1.8 -2.8 2.3 -6.4 2.3s-5.8 -0.5 -6.4 -2.3C16 15.5 18.5 10 24 6.8z" ' + F + '/>' +
      '<path d="M26.6 11.5l-4.2 6" stroke="' + line + '" stroke-width="1.8" stroke-linecap="round"/>' +
      '<circle cx="24" cy="5.2" r="2.3" ' + F + '/>' + hl("M19.4 18.5c-0.8 -3 0.4 -6.2 2.8 -8.4") + hl("M19.8 31.5c1 -2 1.8 -4 2.2 -6");
  } else if (type === "n") {
    body = '<path d="M15.5 34.5c-0.3 -5.2 2.2 -8.6 6 -11.6c-2.6 0.9 -5.6 1.9 -7.8 2.5c-1.9 0.5 -3.6 -1 -3.2 -3c0.3 -1.6 1.5 -2.9 3 -4.4c2.6 -2.6 4.4 -5.6 7.4 -7.6l0.3 -3.6l2.8 2.6c6.8 0.2 10.6 6.2 10.6 13.6c0 4.8 -0.9 8.6 -1.6 11.5z" ' + F + '/>' +
      '<path d="M25.8 9.2c3.8 2.6 5.8 7.2 5.6 13.6c-0.1 4 -0.7 7.6 -1.3 11.2" fill="none" stroke="' + line + '" stroke-width="1" opacity=".35"/>' +
      '<ellipse cx="19.6" cy="13.6" rx="1.5" ry="1.1" fill="' + line + '"/>' +
      '<circle cx="12.6" cy="21.6" r="0.9" fill="' + line + '"/>' +
      '<path d="M21.5 22.9c1.2 -0.6 2.2 -1.4 2.8 -2.4" fill="none" stroke="' + line + '" stroke-width="1.2" stroke-linecap="round"/>' +
      hl("M14.2 17.8c1.8 -2 3.6 -4.2 5.6 -6.2") + hl("M18.6 32c0.2 -3 1.4 -5.4 3.4 -7.4");
  } else {
    // Roi / reine : Sovée (ou le pirate) debout sur le socle
    let hr = hero({ pirate: !w, gender: type === "q" ? "f" : "m", crown: true, glasses: w && type === "k", legs: false, arms: "none", size: 38, pink: !!(opt && opt.pink) });
    const hh = +((hr.match(/height="([\d.]+)"/) || [])[1] || 34);
    hr = hr.replace("<svg ", '<svg x="5" y="' + (35.5 - hh).toFixed(1) + '" ');
    body = '<path d="M14.5 34.5h19l-1.6 -3.2H16.1z" ' + F + '/>' + hr;
  }
  return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 48 48" aria-hidden="true">' + grad + shadow + base + body + "</svg>";
}

// Le coffre (fermé / ouvert avec la bouteille d'eau de Sovée)
function chest(open, size) {
  const s = size || 80;
  const lid = open
    ? '<path d="M10 34L18 6H82L90 34Z" fill="#a0632b" stroke="#4a2a0c" stroke-width="3" stroke-linejoin="round" transform="rotate(-18 10 34) translate(-4 -6)"/>'
    : '<path d="M8 40Q8 14 50 14Q92 14 92 40Z" fill="#a0632b" stroke="#4a2a0c" stroke-width="3"/><path d="M8 40Q8 14 50 14Q92 14 92 40" fill="none" stroke="#e0b02e" stroke-width="5" stroke-dasharray="0 22 6 200"/>';
  const bottle = open ? bottleSvg(0, 0, true) : "";
  const glow = open ? '<circle cx="50" cy="36" r="30" fill="#ffe066" opacity=".55"/><path d="M50 2v10M22 12l6 8M78 12l-6 8M12 30h8M80 30h8" stroke="#ffd43b" stroke-width="3" stroke-linecap="round"/>' : "";
  return '<svg width="' + s + '" height="' + Math.round(s * 0.9) + '" viewBox="0 -6 100 96" aria-hidden="true">' + glow + bottle +
    '<rect x="8" y="40" width="84" height="44" rx="4" fill="#b8763a" stroke="#4a2a0c" stroke-width="3"/><path d="M8 54h84" stroke="#4a2a0c" stroke-width="2" opacity=".5"/>' +
    '<rect x="20" y="40" width="7" height="44" fill="#e0b02e" stroke="#8a5f00" stroke-width="1.5"/><rect x="73" y="40" width="7" height="44" fill="#e0b02e" stroke="#8a5f00" stroke-width="1.5"/>' +
    lid + '<rect x="43" y="38" width="14" height="16" rx="3" fill="#ffd43b" stroke="#8a5f00" stroke-width="2"/><circle cx="50" cy="45" r="2.4" fill="#4a2a0c"/></svg>';
}
function bottleSvg(x, y, inChest) {
  const t = inChest ? "translate(36 -6) scale(.9)" : "translate(" + x + " " + y + ")";
  return '<g transform="' + t + '"><rect x="8" y="0" width="14" height="8" rx="2" fill="#2f9e44" stroke="#1b5e20" stroke-width="2"/><path d="M5 10h20l3 8v32a5 5 0 0 1 -5 5H7a5 5 0 0 1 -5 -5V18z" fill="#a9e34b" stroke="#2b6b16" stroke-width="2.4"/>' +
    '<path d="M15 26c-6 4 -6 12 0 15c6 -3 6 -11 0 -15z" fill="#fff" opacity=".85"/><path d="M15 27v13" stroke="#7cc242" stroke-width="1.4"/><path d="M6 20v26" stroke="#fff" stroke-width="2.4" opacity=".5" stroke-linecap="round"/></g>';
}
function bottle(size) { const s = size || 40; return '<svg width="' + Math.round(s * 0.55) + '" height="' + s + '" viewBox="0 0 30 56" aria-hidden="true">' + bottleSvg(0, 0) + "</svg>"; }

// Image (data URL) d'un SVG, pour le dessiner sur un canvas
function toImage(svgStr) {
  const im = new Image();
  const fixed = svgStr.indexOf("xmlns") < 0 ? svgStr.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ') : svgStr;
  im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(fixed);
  return im;
}

window.SoveeGameArt = { hero, token, piece, chest, bottle, toImage, HEART };
})();
