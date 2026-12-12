// Règles santé du Scan alimentaire : additifs, nutriments, grossesse, bébés, régimes, cosmétiques, notes.
// Sources principales : classement du CIRC (monographies), avis EFSA et ANSES, Programme national nutrition santé (PNNS),
// seuils « feux tricolores » de l'étiquetage nutritionnel (UK FSA, repris par l'OMS Europe).
// Ce sont des repères d'information, pas un avis médical.
(function (root) {
"use strict";

/* ---------- Additifs alimentaires ----------
   risk : high (à éviter), mod (modéré), low (faible)
   tags : cancer1 / cancer2A / cancer2B (CIRC), ed (perturbateur endocrinien suspecté), child (effets sur l'attention des enfants),
          allergen, gut (microbiote / inflammation), heart (charge en phosphates…) */
const ADDITIVES = {
  "e102": { n: "Tartrazine", r: "mod", t: ["child", "allergen"] },
  "e104": { n: "Jaune de quinoléine", r: "mod", t: ["child"] },
  "e110": { n: "Jaune orangé S", r: "mod", t: ["child"] },
  "e120": { n: "Carmin (cochenille)", r: "low", t: ["allergen"] },
  "e122": { n: "Azorubine", r: "mod", t: ["child"] },
  "e123": { n: "Amarante", r: "high", t: ["child"] },
  "e124": { n: "Ponceau 4R", r: "mod", t: ["child"] },
  "e127": { n: "Érythrosine", r: "mod", t: ["ed"] },
  "e129": { n: "Rouge allura AC", r: "mod", t: ["child"] },
  "e131": { n: "Bleu patenté V", r: "mod", t: ["allergen"] },
  "e133": { n: "Bleu brillant FCF", r: "low", t: [] },
  "e150c": { n: "Caramel ammoniacal", r: "mod", t: ["cancer2B"] },
  "e150d": { n: "Caramel au sulfite d'ammonium", r: "mod", t: ["cancer2B"] },
  "e151": { n: "Noir brillant BN", r: "mod", t: [] },
  "e155": { n: "Brun HT", r: "mod", t: ["child"] },
  "e171": { n: "Dioxyde de titane", r: "high", t: ["cancer2B"], note: "Interdit dans l'alimentation en France depuis 2020 et dans l'UE depuis 2022 : l'EFSA ne peut plus exclure un effet génotoxique." },
  "e173": { n: "Aluminium", r: "mod", t: [] },
  "e200": { n: "Acide sorbique", r: "low", t: [] },
  "e202": { n: "Sorbate de potassium", r: "low", t: [] },
  "e210": { n: "Acide benzoïque", r: "mod", t: ["allergen"] },
  "e211": { n: "Benzoate de sodium", r: "mod", t: ["child"], note: "Peut former du benzène (cancérogène) en présence de vitamine C." },
  "e212": { n: "Benzoate de potassium", r: "mod", t: [] },
  "e213": { n: "Benzoate de calcium", r: "mod", t: [] },
  "e220": { n: "Anhydride sulfureux", r: "mod", t: ["allergen"] },
  "e221": { n: "Sulfite de sodium", r: "mod", t: ["allergen"] },
  "e222": { n: "Sulfite acide de sodium", r: "mod", t: ["allergen"] },
  "e223": { n: "Disulfite de sodium", r: "mod", t: ["allergen"] },
  "e224": { n: "Disulfite de potassium", r: "mod", t: ["allergen"] },
  "e226": { n: "Sulfite de calcium", r: "mod", t: ["allergen"] },
  "e228": { n: "Sulfite acide de potassium", r: "mod", t: ["allergen"] },
  "e249": { n: "Nitrite de potassium", r: "high", t: ["cancer2A"], note: "Les viandes transformées nitritées sont classées « probablement cancérogènes » (CIRC 2A). L'ANSES (2022) confirme le lien avec le cancer colorectal." },
  "e250": { n: "Nitrite de sodium", r: "high", t: ["cancer2A"], note: "Les viandes transformées nitritées sont classées « probablement cancérogènes » (CIRC 2A). L'ANSES (2022) confirme le lien avec le cancer colorectal." },
  "e251": { n: "Nitrate de sodium", r: "high", t: ["cancer2A"], note: "Se transforme en nitrites : mêmes réserves que E250 (CIRC 2A)." },
  "e252": { n: "Nitrate de potassium", r: "high", t: ["cancer2A"], note: "Se transforme en nitrites : mêmes réserves que E250 (CIRC 2A)." },
  "e310": { n: "Gallate de propyle", r: "mod", t: ["ed", "allergen"] },
  "e319": { n: "TBHQ", r: "mod", t: [] },
  "e320": { n: "BHA", r: "high", t: ["cancer2B", "ed"], note: "Cancérogène possible (CIRC 2B) et perturbateur endocrinien suspecté." },
  "e321": { n: "BHT", r: "mod", t: ["ed"] },
  "e338": { n: "Acide phosphorique", r: "mod", t: ["heart"] },
  "e339": { n: "Phosphates de sodium", r: "mod", t: ["heart"] },
  "e340": { n: "Phosphates de potassium", r: "mod", t: ["heart"] },
  "e341": { n: "Phosphates de calcium", r: "low", t: ["heart"] },
  "e407": { n: "Carraghénanes", r: "mod", t: ["gut"] },
  "e407a": { n: "Algues Eucheuma transformées", r: "mod", t: ["gut"] },
  "e433": { n: "Polysorbate 80", r: "mod", t: ["gut"] },
  "e450": { n: "Diphosphates", r: "mod", t: ["heart"] },
  "e451": { n: "Triphosphates", r: "mod", t: ["heart"] },
  "e452": { n: "Polyphosphates", r: "mod", t: ["heart"] },
  "e466": { n: "Carboxyméthylcellulose", r: "mod", t: ["gut"] },
  "e471": { n: "Mono- et diglycérides d'acides gras", r: "low", t: ["gut"] },
  "e472e": { n: "Esters DATEM", r: "low", t: [] },
  "e473": { n: "Sucroesters d'acides gras", r: "low", t: [] },
  "e476": { n: "Polyricinoléate de polyglycérol", r: "low", t: [] },
  "e481": { n: "Stéaroyl-2-lactylate de sodium", r: "low", t: [] },
  "e621": { n: "Glutamate monosodique", r: "low", t: [] },
  "e627": { n: "Guanylate disodique", r: "low", t: [] },
  "e631": { n: "Inosinate disodique", r: "low", t: [] },
  "e900": { n: "Diméthylpolysiloxane", r: "low", t: [] },
  "e950": { n: "Acésulfame K", r: "mod", t: [] },
  "e951": { n: "Aspartame", r: "mod", t: ["cancer2B"], note: "Classé cancérogène possible (CIRC 2B) en 2023 ; dose journalière admissible maintenue par l'OMS/JECFA." },
  "e952": { n: "Cyclamates", r: "mod", t: [] },
  "e954": { n: "Saccharine", r: "mod", t: [] },
  "e955": { n: "Sucralose", r: "mod", t: ["gut"] },
  "e960": { n: "Glycosides de stéviol", r: "low", t: [] },
  "e961": { n: "Néotame", r: "mod", t: [] },
  "e962": { n: "Sel d'aspartame-acésulfame", r: "mod", t: ["cancer2B"] }
};
// Additifs courants sans risque connu aux doses autorisées (pour afficher leur nom)
const SAFE = { e100: "Curcumine", e101: "Riboflavine", e140: "Chlorophylles", e141: "Complexes cuivre-chlorophylles", e150a: "Caramel ordinaire", e160a: "Caroténoïdes", e160b: "Rocou", e160c: "Extrait de paprika", e162: "Rouge de betterave", e163: "Anthocyanes",
  e170: "Carbonate de calcium", e260: "Acide acétique", e262: "Acétates de sodium", e270: "Acide lactique", e290: "Dioxyde de carbone", e296: "Acide malique", e300: "Acide ascorbique (vitamine C)", e301: "Ascorbate de sodium", e302: "Ascorbate de calcium",
  e306: "Tocophérols (vitamine E)", e307: "Alpha-tocophérol", e322: "Lécithines", e325: "Lactate de sodium", e326: "Lactate de potassium", e327: "Lactate de calcium", e330: "Acide citrique", e331: "Citrates de sodium", e332: "Citrates de potassium", e333: "Citrates de calcium",
  e334: "Acide tartrique", e335: "Tartrates de sodium", e336: "Tartrates de potassium", e392: "Extraits de romarin", e400: "Acide alginique", e401: "Alginate de sodium", e406: "Agar-agar", e410: "Farine de graines de caroube", e412: "Gomme de guar", e414: "Gomme arabique",
  e415: "Gomme xanthane", e418: "Gomme gellane", e420: "Sorbitol", e422: "Glycérol", e440: "Pectines", e460: "Cellulose", e461: "Méthylcellulose", e464: "Hydroxypropylméthylcellulose", e500: "Carbonates de sodium", e501: "Carbonates de potassium", e503: "Carbonates d'ammonium",
  e504: "Carbonates de magnésium", e509: "Chlorure de calcium", e516: "Sulfate de calcium", e524: "Hydroxyde de sodium", e551: "Dioxyde de silicium", e575: "Glucono-delta-lactone", e938: "Argon", e941: "Azote", e948: "Oxygène", e965: "Maltitol", e967: "Xylitol",
  e1404: "Amidon oxydé", e1412: "Phosphate de diamidon", e1414: "Phosphate de diamidon acétylé", e1420: "Amidon acétylé", e1422: "Adipate de diamidon acétylé", e1442: "Phosphate de diamidon hydroxypropylé", e1450: "Octényl succinate d'amidon sodique" };
const SWEETENERS = ["e950", "e951", "e952", "e954", "e955", "e960", "e961", "e962"];

/* ---------- Nutriments pour 100 g (feux tricolores) ---------- */
const NUTRI_LIMITS = {
  food:  { fat: [3, 17.5], sat: [1.5, 5], sug: [5, 22.5], salt: [0.3, 1.5] },
  drink: { fat: [1.5, 8.75], sat: [0.75, 2.5], sug: [2.5, 11.25], salt: [0.3, 0.75] }
};
function isDrink(p) { return p.drink != null ? !!p.drink : (p.cats || []).some(c => /beverages|drinks|waters|juices|sodas/.test(c)); }
function level(p, key) {
  const v = p.n && p.n[key]; if (v == null || isNaN(v)) return null;
  const lim = NUTRI_LIMITS[isDrink(p) ? "drink" : "food"][key];
  return v <= lim[0] ? "low" : v <= lim[1] ? "mid" : "high";
}
// Énergie : repères Yuka-like, pour situer l'apport (kcal/100 g)
function kcalLevel(p) { const v = p.n && p.n.kcal; if (v == null) return null; const d = isDrink(p); return v <= (d ? 20 : 160) ? "low" : v <= (d ? 60 : 400) ? "mid" : "high"; }
function protLevel(p) { const v = p.n && p.n.prot; if (v == null) return null; return v >= 8 ? "good" : v >= 4 ? "ok" : "none"; }
function fibLevel(p) { const v = p.n && p.n.fib; if (v == null) return null; return v >= 6 ? "good" : v >= 3 ? "ok" : "none"; }

/* ---------- Additifs du produit ---------- */
function additivesOf(p) {
  const codes = [...new Set((p.add || []).map(c => c.replace(/^en:/, "").toLowerCase()))];
  // OFF liste à la fois « e322 » et « e322i » : on garde le code principal
  const kept = codes.filter(k => { const b = k.replace(/(i{1,3}|iv|vi?)$/, ""); return b === k || !codes.includes(b); });
  return kept.map(k => {
    const base = ADDITIVES[k] || ADDITIVES[k.replace(/(i{1,3}|iv|vi?)$/, "")] || ADDITIVES[k.replace(/[a-z]$/, "")];
    const safe = SAFE[k] || SAFE[k.replace(/(i{1,3}|iv|vi?)$/, "")] || SAFE[k.replace(/[a-z]$/, "")];
    return { code: k.toUpperCase(), name: base ? base.n : safe || "", risk: base ? base.r : "none", tags: base ? base.t : [], note: base && base.note };
  });
}

/* ---------- Mots-clés dans les ingrédients et catégories ---------- */
// Sans les faux amis de l'alcool (levure de bière, vinaigre de vin, « sans alcool ») : même règle que AdditiveDB.harmless
function harmless(x) {
  return x.replace(/levures? de bi[eè]re/g, "levure").replace(/vinaigres?( balsamique)?( de| d'| à base de)? ?(vin|cidre|x[ée]r[eè]s|riz|malt)( blanc| rouge)?/g, "vinaigre")
    .replace(/(sans|0 ?%|z[ée]ro) ?(d'|d’)?alcool/g, "").replace(/d[ée]salcoolis[ée]e?s?/g, "").replace(/sucres? d'alcool|alcools? de sucre/g, "polyols")
    // lécithine et huile de soja : pas de phyto-œstrogènes en quantité notable
    .replace(/l[ée]cithines?\s*(de|d'|:)?\s*[\[(]?\s*(de )?soja\s*[\])]?/g, "lécithines").replace(/huiles? de soja/g, "huile végétale");
}
function text(p) { return harmless(((p.ing || "") + " " + (p.name || "") + " " + (p.cats || []).join(" ")).toLowerCase()); }
function has(p, re) { return re.test(text(p)); }
function cat(p, re) { return (p.cats || []).some(c => re.test(c)); }

/* ---------- Fromages à pâte molle (listériose) ----------
   ANSES et Santé publique France : éviter pendant la grossesse les fromages à pâte molle
   à croûte fleurie ou lavée, même au lait pasteurisé, sauf bien cuits. Les plats cuisinés
   (pizza, quiche, gratin…) ne sont pas visés : ils se mangent cuits. */
const SOFT_CATS = /soft-cheeses|bloomy-rind|washed-rind|fromages?-a-pate-molle|croute-fleurie|croute-lavee|camemberts?$|bries?$|brie-de|coulommiers|munsters?$|maroilles|livarots?$|pont-l-eveque|reblochons?$|mont-d-or|vacherin|chaource|langres|epoisses|saint-marcellin|saint-felicien|neufchatel|carre-de-l-est|brillat-savarin|cancoillotte|taleggio|vieux-lille|rollot|tomme-fraiche/;
const SOFT_NAMES = /p[aâ]te molle|cro[uû]te (fleurie|lav[ée]e)|\bcamembert|\bbrie\b|coulommiers|\bmunster|maroilles|livarot|pont[- ]l'[ée]v[eê]que|reblochon|mont[- ]d'or|vacherin|chaource|\blangres|[ée]poisses|saint[- ]marcellin|saint[- ]f[ée]licien|neufch[aâ]tel|carr[ée] de l'est|brillat[- ]savarin|taleggio|vieux[- ]lille|\brollot|\bsoft cheese/;
const COOKED = /pizzas?|quiches?|tartes?|tartiflettes?|gratins?|feuillet[ée]s?|croques?|burgers?|sandwich|plats?-prepares|prepared-meals|meals|frozen|biscuits|crackers|chips|snacks|soups?|sauces?|\bcuit\b|r[oô]ti au four|[àa] cuire|pan[ée]s?\b|beignets?/;
function softCheese(p) {
  const name = (p.name || "").toLowerCase(), cats = (p.cats || []).join(" ");
  if (COOKED.test(name) || COOKED.test(cats)) return false;
  if (cat(p, SOFT_CATS)) return true;
  const isCheese = cat(p, /cheeses?$|fromages?$/) || /^(le |la |l')?(fromage|camembert|brie|coulommiers|munster|maroilles|livarot|pont|reblochon|mont|vacherin|chaource|langres|[ée]poisses|saint|neufch|carr[ée]|brillat|taleggio|vieux|rollot)/.test(name);
  return isCheese && SOFT_NAMES.test(name + " " + (p.ing || "").toLowerCase().slice(0, 200));
}

/* ---------- Grossesse et moins de 2 ans ----------
   verdict : ok (conseillé, sans risque), mod (avec modération), no (déconseillé) */
function pregnancy(p) {
  const why = [], adds = additivesOf(p).map(a => a.code.toLowerCase());
  let v = "ok";
  const no = r => { v = "no"; why.push(r); }, mod = r => { if (v === "ok") v = "mod"; why.push(r); };
  if (cat(p, /alcoholic|wines|beers|spirits|liqueurs|ciders/) || has(p, /\balcool\b|\bvin\b|\brhum\b|\bbière\b/)) no("Contient de l'alcool : zéro alcool pendant la grossesse.");
  if (has(p, /lait cru|raw milk|au lait cru/)) no("Fromage ou produit au lait cru : risque de listériose.");
  if (softCheese(p)) no("Fromage à pâte molle (croûte fleurie ou lavée, type camembert, brie, munster), même pasteurisé : risque de listériose. Possible seulement bien cuit, servi chaud (ANSES, Santé publique France).");
  if (cat(p, /smoked-salmons|smoked-fish|sushi|raw-fish|tarama|surimi-raw/) || has(p, /saumon fumé|truite fumée|poisson cru|sushi/)) no("Poisson cru ou fumé : risque de listériose.");
  if (cat(p, /dry-sausages|dried-hams|raw-hams|saucissons|rillettes|pates-de-campagne|foie-gras|terrines/) || has(p, /jambon cru|saucisson|chorizo|viande crue|carpaccio|rillettes|foie gras/)) no("Charcuterie crue, pâté ou foie gras : risques de listériose ou de toxoplasmose.");
  if (has(p, /\bfoie\b|liver/) && v !== "no") no("Contient du foie : excès de vitamine A, à éviter pendant la grossesse.");
  if (has(p, /réglisse|reglisse|liquorice|licorice/)) no("Réglisse : la glycyrrhizine est déconseillée pendant la grossesse.");
  if (cat(p, /energy-drinks/) || has(p, /taurine|guarana/)) no("Boisson énergisante : trop de caféine et de stimulants.");
  if (cat(p, /coffees|teas/) || has(p, /caféine|caffeine|\bcafé\b/)) mod("Contient de la caféine : 200 mg par jour maximum (environ 2 tasses de café).");
  if (cat(p, /tunas|swordfish|sharks/) || has(p, /\bthon\b|espadon|requin/)) mod("Poisson prédateur (thon…) : mercure, à limiter.");
  if (cat(p, /soy|tofu/) || has(p, /\bsoja\b|\bsoy\b/)) mod("Soja : phyto-œstrogènes, une portion par jour au plus selon l'ANSES.");
  if (adds.some(a => SWEETENERS.includes(a))) mod("Édulcorants : à limiter.");
  if (adds.some(a => /^e25[0-2]$|^e249$/.test(a))) mod("Nitrites : à limiter.");
  if (level(p, "salt") === "high" || level(p, "sug") === "high") mod("Très salé ou très sucré : à consommer avec modération.");
  if (!why.length) why.push("Rien de particulier à signaler pour la grossesse.");
  return { v, why };
}
function baby(p) {
  const why = [], adds = additivesOf(p);
  let v = "ok";
  const no = r => { v = "no"; why.push(r); }, mod = r => { if (v === "ok") v = "mod"; why.push(r); };
  if (cat(p, /alcoholic|wines|beers|spirits/) || has(p, /\balcool\b/)) no("Alcool : interdit aux enfants.");
  if (cat(p, /honeys/) || has(p, /\bmiel\b|\bhoney\b/)) no("Miel : interdit avant 1 an (risque de botulisme infantile).");
  if (has(p, /lait cru|raw milk/)) no("Lait cru : déconseillé avant 5 ans.");
  if (cat(p, /energy-drinks|sodas|colas/) || has(p, /caféine|caffeine|taurine/)) no("Sodas, caféine et boissons énergisantes : à éviter chez les tout-petits.");
  if (adds.some(a => SWEETENERS.includes(a.code.toLowerCase()))) no("Édulcorants : déconseillés chez l'enfant de moins de 3 ans.");
  if (adds.some(a => a.tags.includes("child"))) no("Colorants pouvant nuire à l'attention des enfants (mention obligatoire en Europe).");
  if (cat(p, /plant-based-milks|milk-substitutes|plant-based-beverages/) && !cat(p, /baby|infant/)) no("Boisson végétale : ne remplace pas le lait infantile avant 3 ans.");
  if (cat(p, /nuts$|peanuts|whole-nuts/) && !has(p, /purée|beurre|poudre/)) no("Fruits à coque entiers : risque de fausse route avant 5 ans.");
  if (has(p, /saumon fumé|poisson cru|sushi|jambon cru|saucisson|viande crue/)) no("Viande, charcuterie ou poisson crus : à éviter chez le jeune enfant.");
  if (level(p, "salt") === "high" || (p.n && p.n.salt > 0.3 && !cat(p, /baby/))) mod("Salé : pas de sel ajouté avant 1 an, très peu ensuite.");
  if (level(p, "sug") === "high") mod("Très sucré : sucres ajoutés à éviter avant 2 ans.");
  if (p.nova === 4) mod("Aliment ultra-transformé : à limiter chez le tout-petit.");
  if (adds.some(a => a.risk === "high")) no("Contient un additif à risque.");
  if (!why.length) why.push(cat(p, /baby/) ? "Produit conçu pour les bébés." : "Rien de particulier à signaler, en respectant la diversification selon l'âge.");
  return { v, why };
}

/* ---------- Régimes et préférences ---------- */
const DIETS = ["vegetarian", "vegan", "glutenfree", "lactosefree", "palmfree", "porkfree", "soyfree", "sulfitefree", "nutfree", "peanutfree"];
// Allergènes repérés dans le texte quand la base n'en fournit pas (composition tapée, lue en photo, relevée sur un site)
const ALLERGEN_WORDS = [
  ["gluten", /\b(ble|froment|seigle|orge|avoine|epeautre|kamut|gluten|wheat|rye|barley|oats?|spelt|malt)\b/],
  ["milk", /\b(lait|laitiers?|lactose|lactoserum|beurre|creme|fromages?|yaourts?|caseinates?|caseine|milk|butter|cream|cheese|whey)\b/],
  ["eggs", /\b(oeufs?|egg|eggs|albumine)\b/],
  ["nuts", /\b(amandes?|noisettes?|noix|pistaches?|cajou|pecan|macadamia|almonds?|hazelnuts?|walnuts?|cashews?|pistachios?)\b/],
  ["peanuts", /\b(arachides?|cacahuetes?|peanuts?)\b/],
  ["soybeans", /\b(soja|soy|soya)\b/],
  ["fish", /\b(poissons?|thon|saumon|cabillaud|anchois|sardines?|maquereau|fish|tuna|salmon)\b/],
  ["crustaceans", /\b(crevettes?|crabes?|homard|langoustines?|crustaces|shrimps?|prawns?)\b/],
  ["molluscs", /\b(moules?|huitres?|calamars?|seiches?|poulpe|escargots?|mollusques)\b/],
  ["celery", /\b(celeri|celery)\b/], ["mustard", /\b(moutarde|mustard)\b/], ["sesame-seeds", /\b(sesame)\b/],
  ["sulphur-dioxide-and-sulphites", /\b(sulfites?|sulphites?|anhydride sulfureux|disulfite|metabisulfite)\b/], ["lupin", /\b(lupin)\b/]
];
function allergensInText(ing) {
  const x = String(ing || "").toLowerCase().replace(/œ/g, "oe").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/sans (gluten|lactose|lait|oeufs?)/g, " ").replace(/peut contenir.*$|traces? (eventuelles? )?de.*$|may contain.*$/g, " ");
  return ALLERGEN_WORDS.filter(([, re]) => re.test(x)).map(([k]) => "en:" + k);
}
function allergensOf(p) { return (p.all || []).length || !p.ing || p.ing === "x" ? p.all || [] : allergensInText(p.ing); }
function dietChecks(p) {
  const ana = (p.ana || []).length || !p.ing ? p.ana || [] : (/palme|palmiste|\bpalm\b/i.test(p.ing) ? ["en:palm-oil"] : ["en:palm-oil-free"]);
  const all = allergensOf(p).concat(p.tr || []).join(" "), txt = text(p);
  const yes = "yes", no = "no", unk = "unknown";
  const from = (pos, neg) => ana.includes(pos) ? yes : ana.includes(neg) ? no : unk;
  return {
    vegetarian: from("en:vegetarian", "en:non-vegetarian"),
    vegan: from("en:vegan", "en:non-vegan"),
    glutenfree: /en:gluten/.test(all) ? no : (p.lab || []).some(l => /gluten-free|sans-gluten/.test(l)) ? yes : (p.ing ? yes : unk),
    lactosefree: /en:milk/.test(all) ? no : (p.lab || []).some(l => /lactose-free|sans-lactose/.test(l)) ? yes : (p.ing ? yes : unk),
    palmfree: ana.includes("en:palm-oil") ? no : ana.includes("en:palm-oil-free") ? yes : unk,
    porkfree: /porc|pork|lard|jambon|lardons|saindoux|gélatine de porc/.test(txt) ? no : (p.ing ? yes : unk),
    soyfree: /en:soybeans/.test(all) ? no : (p.ing ? yes : unk),
    sulfitefree: /en:sulphur-dioxide-and-sulphites/.test(all) || additivesOf(p).some(a => /^E22[0-8]$/.test(a.code)) ? no : (p.ing ? yes : unk),
    nutfree: /en:nuts/.test(all) ? no : (p.ing ? yes : unk),
    peanutfree: /en:peanuts/.test(all) ? no : (p.ing ? yes : unk)
  };
}

/* ---------- Notes /100 ---------- */
const GRADE = { a: 1, b: 0.8, c: 0.55, d: 0.3, e: 0.1, f: 0 };
function nutritionSub(p) {
  if (p.nss != null && !isNaN(p.nss)) {
    // Score Nutri-Score (≤ -5 excellent … ≥ 19 classe E) ramené entre 0 et 1
    const x = p.nss;
    if (x <= -5) return 1;
    if (x <= 19) return 1 - (x + 5) / 24 * 0.85;
    return Math.max(0, 0.15 - (x - 19) / 11 * 0.15);
  }
  if (p.ns && GRADE[p.ns] != null) return GRADE[p.ns];
  // Sans Nutri-Score : estimation à partir des feux tricolores
  const lv = ["fat", "sat", "sug", "salt"].map(k => level(p, k)).filter(Boolean);
  if (!lv.length) return null;
  const pts = lv.reduce((s, l) => s + (l === "low" ? 1 : l === "mid" ? 0.55 : 0.1), 0) / lv.length;
  return pts;
}
function additivesSub(p) {
  const a = additivesOf(p);
  const high = a.filter(x => x.risk === "high").length, mod = a.filter(x => x.risk === "mod").length, low = a.filter(x => x.risk === "low").length;
  return { s: Math.max(0, 1 - high * 0.6 - mod * 0.2 - low * 0.05), high, mod, low };
}
const NOVA = { 1: 1, 2: 0.85, 3: 0.6, 4: 0.25 };
// Profil du scan : 3 critères. « Santé » regroupe qualité nutritionnelle, additifs et ultra-transformation.
// Par défaut tout est « Très important » (3/3).
const DEFAULT_WEIGHTS = { health: 3, environment: 3, organic: 3 };
const PRESETS = {
  balanced: { health: 3, environment: 3, organic: 3 },
  health: { health: 3, environment: 0, organic: 0 },
  planet: { health: 2, environment: 3, organic: 3 },
  natural: { health: 3, environment: 1, organic: 3 }
};
// Poids internes du critère Santé (la nutrition compte le plus, puis les additifs, puis la transformation)
const HEALTH_PARTS = { nutrition: 3, additives: 2, processing: 1 };
// Anciens réglages (5 critères) → nouveau profil à 3 critères
function normWeights(w) {
  if (!w) return DEFAULT_WEIGHTS;
  if (w.health != null) return w;
  return { health: Math.max(w.nutrition || 0, w.additives || 0, w.processing || 0), environment: w.environment || 0, organic: w.organic || 0 };
}
function isOrganic(p) { return (p.lab || []).some(l => /organic|bio\b|en:eu-organic|ab-agriculture-biologique/.test(l)); }
function healthSub(p) {
  const sub = [];
  const nut = nutritionSub(p); if (nut != null) sub.push(["nutrition", nut, HEALTH_PARTS.nutrition]);
  const ad = additivesSub(p); if (p.add || p.ing) sub.push(["additives", ad.s, HEALTH_PARTS.additives]);
  if (NOVA[p.nova]) sub.push(["processing", NOVA[p.nova], HEALTH_PARTS.processing]);
  const s = sub.length ? sub.reduce((a, x) => a + x[1] * x[2], 0) / sub.reduce((a, x) => a + x[2], 0) : null;
  return { s, sub, nut, ad };
}
function scoreFood(p, w) {
  w = normWeights(w);
  const parts = [];
  const hs = healthSub(p), nut = hs.nut, ad = hs.ad;
  if (w.health && hs.s != null) parts.push(["health", hs.s, w.health, hs.sub]);
  const eco = p.eco && GRADE[p.eco]; if (w.environment && eco != null) parts.push(["environment", eco, w.environment]);
  if (w.organic) parts.push(["organic", isOrganic(p) ? 1 : 0, w.organic]);
  if (!parts.length || nut == null) return { score: null, parts };
  let score = Math.round(100 * parts.reduce((s, x) => s + x[1] * x[2], 0) / parts.reduce((s, x) => s + x[2], 0));
  // Un additif à risque élevé plafonne la note à 49 (si la santé compte pour l'utilisateur)
  if (w.health && ad.high) score = Math.min(score, 49);
  const health = healthAdjust(p);
  if (health.length) score = Math.max(0, Math.min(score, ...health.filter(x => x.cap != null).map(x => x.cap), 100) - health.reduce((s, x) => s + (x.pen || 0), 0));
  return { score, parts, health };
}
/* ---------- Profil santé (options) : sel, sucre, graisses saturées, allergies ----------
   Repères : feux tricolores de l'étiquetage (FSA), recommandations HAS / Société française de cardiologie
   (moins de 5 g de sel par jour en cas d'hypertension), ANSES. */
let HEALTH = null;
function setHealth(h) { HEALTH = h && (h.salt || h.diabetes || h.chol || (h.allergens || []).length) ? h : null; }
function healthAdjust(p) {
  if (!HEALTH) return [];
  const out = [];
  const pen = { mid: 8, high: 22 };
  if (HEALTH.salt) { const l = level(p, "salt"); if (pen[l]) out.push({ key: "salt", lv: l, pen: pen[l] }); }
  if (HEALTH.diabetes) { const l = level(p, "sug"); if (pen[l]) out.push({ key: "sugar", lv: l, pen: pen[l] }); }
  if (HEALTH.chol) {
    const l = level(p, "sat"); if (pen[l]) out.push({ key: "sat", lv: l, pen: pen[l] });
    if (/partiellement hydrog|partially hydrogenated/i.test(p.ing || "")) out.push({ key: "trans", lv: "high", pen: 15 });
  }
  const mine = new Set((HEALTH.allergens || []).map(a => "en:" + a));
  const has = allergensOf(p).filter(a => mine.has(a));
  if (has.length) out.push({ key: "allergen", lv: "high", cap: 0, list: has.map(a => a.slice(3)) });
  const tr = (p.tr || []).filter(a => mine.has(a) && !has.includes(a));
  if (tr.length) out.push({ key: "traces", lv: "mid", pen: 0, list: tr.map(a => a.slice(3)) });
  return out;
}
/* ---------- Nourriture pour chats et chiens ----------
   Repères généraux (FEDIAF, besoins du chat carnivore strict, avis vétérinaires courants) : pas un avis vétérinaire. */
function scorePet(p) {
  const x = (p.ing || "").toLowerCase(), good = [], bad = [];
  if (!x.trim()) return { score: null, good, bad };
  let s = 55;
  const first = x.split(/[,;]/).slice(0, 3).join(",");
  const ANIMAL = /(viande|poulet|dinde|b(o|œ)euf|agneau|canard|saumon|thon|poisson|lapin|porc|volaille|gibier|caille|truite|sardine|chicken|turkey|beef|lamb|duck|salmon|tuna|fish|rabbit|meat)/;
  const VAGUE = /sous[- ]produits|by-products|viandes et sous|produits de boulangerie|substances minérales/;
  const f1 = x.split(/[,;]/)[0];
  if (ANIMAL.test(f1) && !VAGUE.test(f1)) { s += 15; good.push(["🥩", "Viande ou poisson en premier ingrédient"]); }
  else if (VAGUE.test(first)) { s -= 6; bad.push(["❓", "Viandes et sous-produits non précisés"]); }
  else { s -= 10; bad.push(["🌾", "Le premier ingrédient n'est pas une viande ni un poisson"]); }
  const pct = [...x.matchAll(/(\d+(?:[.,]\d+)?)\s?%\s?(?:de\s)?(?:viande|poulet|dinde|b(?:o|œ)euf|agneau|canard|saumon|poisson|lapin|chicken|meat|fish|salmon)/g)].map(m => parseFloat(m[1].replace(",", ".")));
  for (const m of x.matchAll(/(?:viande|poulet|dinde|b(?:o|œ)euf|agneau|canard|saumon|poisson|lapin|chicken|meat|fish|salmon)[^,(]{0,25}\((\d+(?:[.,]\d+)?)\s?%/g)) pct.push(parseFloat(m[1].replace(",", ".")));
  if (pct.length && Math.max(...pct) >= 40) { s += 10; good.push(["💪", "Au moins " + Math.round(Math.max(...pct)) + " % de viande ou poisson"]); }
  if (/(c[ée]r[ée]ales|bl[ée]|ma[iï]s|riz|cereals|wheat|maize|corn|rice)/.test(first)) { s -= p.animal === "cat" ? 12 : 6; bad.push(["🌽", "Céréales dans les premiers ingrédients" + (p.animal === "cat" ? " (le chat est carnivore strict)" : "")]); }
  if (/sucre|caramel|sugar|sirop|m[ée]lasse/.test(x)) { s -= 10; bad.push(["🍬", "Sucres ajoutés"]); }
  if (/colorant|colourant|\be1[0-9]{2}\b/.test(x)) { s -= 8; bad.push(["🎨", "Colorants (inutiles pour l'animal)"]); }
  if (/\be32[014]\b|bha|bht|[ée]thoxyquine|ethoxyquin/.test(x)) { s -= 12; bad.push(["⚠️", "Antioxydants de synthèse controversés (BHA, BHT, éthoxyquine)"]); }
  if (/extraits? de prot[ée]ines v[ée]g[ée]tales|vegetable protein extract/.test(x)) { s -= 5; bad.push(["🌱", "Protéines végétales ajoutées pour gonfler le taux de protéines"]); }
  if (p.animal === "cat" && /taurine/.test(x)) { s += 3; good.push(["✅", "Taurine ajoutée (indispensable au chat)"]); }
  const pr = p.n && p.n.prot;
  if (pr != null) {
    const dry = pr >= 18;
    if (dry ? pr >= 32 : pr >= 9) { s += 8; good.push(["🍗", "Riche en protéines (" + pr + " %)"]); }
    else if (dry ? pr < 26 : pr < 7) { s -= 6; bad.push(["🍗", "Peu de protéines (" + pr + " %)"]); }
  }
  return { score: Math.max(0, Math.min(100, Math.round(s))), good, bad };
}
function scoreClass(s) { return s == null ? "unk" : s >= 75 ? "excellent" : s >= 50 ? "good" : s >= 25 ? "poor" : "bad"; }

/* ---------- Cosmétiques ---------- */
const COSMETIC = [
  // [motif dans la liste INCI, risque, étiquettes, nom affiché]
  [/butylparaben/, "high", ["ed"], "Butylparabène"],
  [/propylparaben/, "high", ["ed"], "Propylparabène"],
  [/isobutylparaben|isopropylparaben/, "high", ["ed"], "Parabène interdit"],
  [/\bbha\b|butylated hydroxyanisole/, "high", ["ed", "cancer2B"], "BHA"],
  [/triclosan/, "high", ["ed"], "Triclosan"],
  [/triclocarban/, "high", ["ed"], "Triclocarban"],
  [/benzophenone-3|oxybenzone/, "high", ["ed"], "Benzophénone-3 (filtre UV)"],
  [/ethylhexyl methoxycinnamate|octinoxate/, "high", ["ed"], "Octinoxate (filtre UV)"],
  [/homosalate/, "high", ["ed"], "Homosalate (filtre UV)"],
  [/4-methylbenzylidene camphor/, "high", ["ed"], "4-MBC (filtre UV)"],
  [/cyclotetrasiloxane/, "high", ["ed"], "Cyclotétrasiloxane (D4)"],
  [/cyclopentasiloxane/, "mod", ["ed"], "Cyclopentasiloxane (D5)"],
  [/butylphenyl methylpropional|lilial/, "high", ["repro"], "Lilial (interdit, reprotoxique)"],
  [/dmdm hydantoin|quaternium-15|imidazolidinyl urea|diazolidinyl urea|bronopol|2-bromo-2-nitropropane/, "high", ["cancer1"], "Libérateur de formaldéhyde"],
  [/\bformaldehyde\b/, "high", ["cancer1"], "Formaldéhyde"],
  [/resorcinol/, "high", ["ed"], "Résorcinol"],
  [/\btalc\b/, "mod", ["cancer2A"], "Talc"],
  [/methylisothiazolinone|methylchloroisothiazolinone/, "mod", ["allergen"], "Isothiazolinone (allergène)"],
  [/\bbht\b|butylated hydroxytoluene/, "mod", ["ed"], "BHT"],
  [/octocrylene/, "mod", ["ed"], "Octocrylène (filtre UV)"],
  [/ethylparaben|methylparaben/, "low", [], "Parabène court"],
  [/sodium lauryl sulfate/, "mod", ["irritant"], "Sodium lauryl sulfate (irritant)"],
  [/sodium laureth sulfate/, "low", ["irritant"], "Sodium laureth sulfate"],
  [/\bpeg-\d+/, "low", [], "PEG"],
  [/aluminum chlorohydrate|aluminium chlorohydrate|aluminum zirconium/, "mod", [], "Sel d'aluminium"],
  [/paraffinum liquidum|mineral oil|petrolatum/, "low", [], "Huile minérale"],
  [/phenoxyethanol/, "low", [], "Phénoxyéthanol"],
  [/\bparfum\b|\bfragrance\b/, "low", ["allergen"], "Parfum"],
  [/titanium dioxide.*nano|\[nano\]/, "mod", [], "Nanoparticules"],
  [/\bbenzyl salicylate|limonene|linalool|citral|geraniol|eugenol|coumarin|cinnamal/, "low", ["allergen"], "Allergène de parfum"]
];
function cosmeticIngredients(p) {
  const C = root.CosmeticDB;
  if (C) {
    // Base détaillée : un résultat par ingrédient à risque (faible, modéré, fort), sans doublon
    const seen = new Set(), found = [];
    for (const x of C.composition(p.inci || "")) {
      if (!x.entry || x.entry.lv === "none" || seen.has(x.entry.name)) continue;
      seen.add(x.entry.name); found.push({ name: x.entry.name, risk: x.entry.lv, tags: x.entry.tags });
    }
    return found;
  }
  const list = (p.inci || "").toLowerCase();
  const found = [];
  for (const [re, r, tags, name] of COSMETIC) if (re.test(list)) found.push({ name, risk: r, tags });
  return found;
}
function scoreCosmetic(p) {
  const f = cosmeticIngredients(p);
  if (!p.inci) return { score: null, found: f };
  let s = 100 - f.filter(x => x.risk === "mod").length * 12 - f.filter(x => x.risk === "low").length * 4;
  if (f.some(x => x.risk === "high")) s = Math.min(s, 25 - Math.max(0, f.filter(x => x.risk === "high").length - 1) * 8);
  return { score: Math.max(0, Math.round(s)), found: f };
}

root.FoodRules = { scorePet, setHealth, healthAdjust, ADDITIVES, NUTRI_LIMITS, isDrink, level, kcalLevel, protLevel, fibLevel, additivesOf, pregnancy, baby, softCheese, DIETS, dietChecks, allergensOf, allergensInText,
  scoreFood, scoreClass, DEFAULT_WEIGHTS, PRESETS, normWeights, healthSub, isOrganic, nutritionSub, additivesSub, scoreCosmetic, cosmeticIngredients };
})(typeof window !== "undefined" ? window : globalThis);
