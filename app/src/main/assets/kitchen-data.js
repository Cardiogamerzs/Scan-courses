// Données des modules Recettes, Manger équilibré et Calories.
// Valeurs nutritionnelles : moyennes approximatives pour 100 g (ordre de grandeur de la table Ciqual de l'ANSES).
// Repères : Programme national nutrition santé (PNNS 4, Santé publique France / mangerbouger.fr).
(function (root) {
"use strict";

/* ---------- Rayons du magasin (ordre de la liste de courses) ---------- */
const AISLES = [["fl", "🥦", "Fruits et légumes"], ["vi", "🥩", "Boucherie, volaille"], ["po", "🐟", "Poissonnerie"], ["cr", "🧀", "Crèmerie, œufs, fromages"],
  ["bo", "🥖", "Boulangerie"], ["ep", "🥫", "Épicerie salée"], ["es", "🍫", "Épicerie sucrée"], ["co", "🧂", "Condiments, épices"], ["su", "❄️", "Surgelés"], ["bs", "🥤", "Boissons"], ["hy", "🧴", "Hygiène, beauté"], ["an", "🐾", "Animaux"], ["xx", "🛒", "Autres"]];
/* Rayon d'un produit scanné (catégories Open Food Facts) ou d'un article tapé à la main */
const AISLE_CATS = [
  ["su", /frozen/], ["bs", /beverages|drinks|waters|juices|sodas|wines|beers|coffees|teas(?!-)/], ["po", /fishes|seafood|fish-|crustaceans|smoked-salmon|tunas/],
  ["vi", /meats|poultry|hams|sausages|charcuterie|prepared-meats|chickens/], ["cr", /dairies|cheeses|yogurts|milks|butters|eggs|creams|desserts-lactes|fermented-milk/],
  ["bo", /breads|viennoiseries|brioches|pastries/], ["es", /sweet|biscuits|chocolates|confectioneries|breakfast-cereals|jams|spreads|sugars|honeys|cakes|candies/],
  ["co", /condiments|sauces|spices|oils|vinegars|salts|mustards|mayonnaises|ketchup/], ["fl", /fresh-fruits|fresh-vegetables|^en:fruits$|^en:vegetables$|apples|bananas|salads/],
  ["ep", /pastas|rices|cereals|legumes|canned|soups|meals|snacks|crackers|chips|flours|plant-based/]
];
const AISLE_WORDS = [
  ["su", /surgel|glace|frozen/], ["bs", /\b(eau|jus|soda|coca|vin|bi[eè]re|caf[eé]|th[eé]|sirop|lait d'amande|boisson)/], ["po", /poisson|saumon|thon|cabillaud|crevette|moule|sardine/],
  ["vi", /viande|poulet|b(oe|œ)uf|porc|jambon|steak|saucisse|lardon|dinde|veau|agneau/], ["cr", /lait|yaourt|fromage|beurre|cr[eè]me|[oœ]ufs?\b|comt[eé]|emmental|mozzarella|skyr/],
  ["bo", /pain|baguette|brioche|croissant|viennoiserie/], ["es", /chocolat|biscuit|g[aâ]teau|confiture|sucre|miel|c[eé]r[eé]ales|bonbon|nutella|compote/],
  ["co", /huile|vinaigre|sel\b|poivre|[eé]pice|moutarde|mayonnaise|ketchup|sauce/], ["hy", /dentifrice|savon|shampo|gel douche|d[eé]odorant|papier toilette|couche|lessive|coton/],
  ["an", /croquette|p[aâ]t[eé]e|liti[eè]re|chat|chien/], ["fl", /pomme|banane|tomate|salade|carotte|courgette|fruit|l[eé]gume|oignon|ail\b|citron|poire|orange|fraise|avocat/],
  ["ep", /p[aâ]tes|riz|farine|conserve|lentille|pois|haricot|semoule|quinoa|soupe|chips/]
];
function aisleOfCats(cats, type) {
  if (type === "beauty") return "hy"; if (type === "pet") return "an";
  for (let i = (cats || []).length - 1; i >= 0; i--) for (const [a, re] of AISLE_CATS) if (re.test(cats[i])) return a;
  return "ep";
}
function aisleOfText(txt) {
  const x = String(txt || "").toLowerCase();
  for (const [id, v] of Object.entries(ING)) { const n = v[0].toLowerCase().replace(/s$/, ""); if (n.length > 3 && x.includes(n)) return v[1]; }
  for (const [a, re] of AISLE_WORDS) if (re.test(x)) return a;
  return "xx";
}

/* ---------- Ingrédients ----------
   id: [nom, rayon, kcal, protéines, glucides, lipides, poids d'une pièce en g (0 = au poids, "ml" = liquide), particularités]
   particularités : m viande, f poisson, d lait, e œuf, g gluten, h miel, p à éviter enceinte */
const ING = {
  tomate: ["Tomates", "fl", 18, 0.9, 3.9, 0.2, 120], courgette: ["Courgettes", "fl", 17, 1.2, 3.1, 0.3, 200], aubergine: ["Aubergines", "fl", 25, 1, 5.9, 0.2, 250],
  poivron: ["Poivrons", "fl", 27, 1, 5.5, 0.3, 150], oignon: ["Oignons", "fl", 40, 1.1, 9.3, 0.1, 100], echalote: ["Échalotes", "fl", 72, 2.5, 16.8, 0.1, 30],
  ail: ["Gousses d'ail", "fl", 149, 6.4, 33, 0.5, 5], carotte: ["Carottes", "fl", 41, 0.9, 9.6, 0.2, 100], pdt: ["Pommes de terre", "fl", 77, 2, 17, 0.1, 150],
  patate: ["Patates douces", "fl", 86, 1.6, 20, 0.1, 250], brocoli: ["Brocoli", "fl", 34, 2.8, 6.6, 0.4, 0], choufleur: ["Chou-fleur", "fl", 25, 1.9, 5, 0.3, 0],
  epinard: ["Épinards frais", "fl", 23, 2.9, 3.6, 0.4, 0], salade: ["Salade verte", "fl", 15, 1.4, 2.9, 0.2, 0], concombre: ["Concombres", "fl", 15, 0.7, 3.6, 0.1, 300],
  champi: ["Champignons de Paris", "fl", 22, 3.1, 3.3, 0.3, 0], poireau: ["Poireaux", "fl", 61, 1.5, 14, 0.3, 200], hv: ["Haricots verts", "fl", 31, 1.8, 7, 0.2, 0],
  avocat: ["Avocats", "fl", 160, 2, 8.5, 14.7, 150], citron: ["Citrons", "fl", 29, 1.1, 9.3, 0.3, 100], pomme: ["Pommes", "fl", 52, 0.3, 14, 0.2, 150],
  banane: ["Bananes", "fl", 89, 1.1, 23, 0.3, 120], poire: ["Poires", "fl", 57, 0.4, 15, 0.1, 160], fraise: ["Fraises", "fl", 32, 0.7, 7.7, 0.3, 0],
  orange: ["Oranges", "fl", 47, 0.9, 12, 0.1, 200], mangue: ["Mangues", "fl", 60, 0.8, 15, 0.4, 300], kiwi: ["Kiwis", "fl", 61, 1.1, 15, 0.5, 75],
  herbes: ["Herbes fraîches (persil, basilic, coriandre…)", "fl", 36, 3, 6, 0.8, 0], menthe: ["Menthe fraîche", "fl", 44, 3.3, 8, 0.7, 0],
  gingembre: ["Gingembre frais", "fl", 80, 1.8, 18, 0.8, 0], butternut: ["Courge butternut", "fl", 45, 1, 12, 0.1, 1000], betterave: ["Betteraves cuites", "fl", 44, 1.7, 10, 0.2, 150],
  fenouil: ["Fenouil", "fl", 31, 1.2, 7.3, 0.2, 250], celeri: ["Céleri branche", "fl", 16, 0.7, 3, 0.2, 0], raisin: ["Raisin", "fl", 70, 0.7, 17, 0.2, 0],
  poulet: ["Filets de poulet", "vi", 121, 23, 0, 2.6, 150, "m"], cuisse: ["Cuisses de poulet (avec os)", "vi", 145, 13, 0, 10, 250, "m"], dinde: ["Escalopes de dinde", "vi", 110, 24, 0, 1.5, 120, "m"],
  boeufhache: ["Bœuf haché 5 %", "vi", 125, 21, 0, 5, 0, "m"], boeuf: ["Bœuf à mijoter", "vi", 150, 21, 0, 7, 0, "m"], porc: ["Filet mignon de porc", "vi", 120, 21, 0, 4, 0, "m"],
  lardons: ["Lardons", "vi", 220, 15, 0.5, 18, 0, "m"], jambon: ["Jambon blanc", "vi", 115, 20, 1, 3.5, 45, "m"], jamboncru: ["Jambon cru", "vi", 240, 26, 0.5, 15, 0, "mp"],
  steakv: ["Steaks végétaux", "ep", 220, 15, 12, 12, 100],
  saumon: ["Pavés de saumon", "po", 200, 20, 0, 13, 130, "f"], saumonfume: ["Saumon fumé", "po", 180, 23, 0, 10, 0, "fp"], cabillaud: ["Dos de cabillaud", "po", 82, 18, 0, 0.7, 150, "f"],
  thon: ["Thon au naturel (boîte)", "ep", 115, 26, 0, 1, 0, "f"], sardine: ["Sardines (boîte)", "ep", 210, 24, 0, 13, 0, "f"], crevette: ["Crevettes cuites décortiquées", "po", 95, 21, 0, 1, 0, "f"],
  moule: ["Moules (avec coquilles)", "po", 25, 3.4, 1, 0.7, 0, "f"],
  oeuf: ["Œufs", "cr", 140, 12.5, 0.7, 10, 55, "e"], oeufcru: ["Œufs très frais (crus dans la recette)", "cr", 140, 12.5, 0.7, 10, 55, "ep"],
  lait: ["Lait demi-écrémé", "cr", 46, 3.2, 4.8, 1.6, "ml", "d"], creme: ["Crème fraîche épaisse", "cr", 300, 2.4, 3, 30, 0, "d"], cremel: ["Crème légère 15 %", "cr", 155, 2.7, 3.6, 15, "ml", "d"],
  beurre: ["Beurre", "cr", 745, 0.7, 0.6, 82, 0, "d"], yaourt: ["Yaourts nature", "cr", 60, 4, 4.5, 3, 125, "d"], fblanc: ["Fromage blanc", "cr", 75, 7.5, 4, 3.2, 0, "d"],
  emmental: ["Emmental râpé", "cr", 380, 28, 0, 30, 0, "d"], parmesan: ["Parmesan", "cr", 390, 35, 0, 28, 0, "d"], mozza: ["Mozzarella", "cr", 250, 18, 2, 19, 125, "d"],
  feta: ["Feta", "cr", 260, 15, 1.5, 21, 0, "d"], ricotta: ["Ricotta", "cr", 150, 9, 3, 11, 0, "d"], reblochon: ["Reblochon (lait cru)", "cr", 330, 21, 0, 28, 450, "dp"],
  chevre: ["Fromage de chèvre frais pasteurisé", "cr", 220, 12, 3, 18, 0, "d"], tofu: ["Tofu ferme", "cr", 120, 13, 1.5, 7, 0], soja: ["Boisson soja", "cr", 40, 3.3, 2, 1.8, "ml"],
  riz: ["Riz", "ep", 350, 7, 77, 0.6, 0], rizc: ["Riz complet", "ep", 350, 7.5, 73, 2.7, 0], rizrond: ["Riz rond", "ep", 350, 7, 78, 0.6, 0],
  pates: ["Pâtes", "ep", 355, 12.5, 71, 1.5, 0, "g"], patesc: ["Pâtes complètes", "ep", 345, 13, 64, 2.5, 0, "g"], lasagne: ["Feuilles de lasagne", "ep", 355, 12.5, 71, 1.5, 0, "g"],
  semoule: ["Semoule de blé", "ep", 360, 12, 73, 1, 0, "g"], quinoa: ["Quinoa", "ep", 370, 14, 64, 6, 0], boulgour: ["Boulgour", "ep", 350, 12, 70, 1.5, 0, "g"],
  lentille: ["Lentilles vertes", "ep", 315, 24, 48, 1.5, 0], corail: ["Lentilles corail", "ep", 330, 25, 52, 2, 0], pchiche: ["Pois chiches (boîte, égouttés)", "ep", 120, 7, 15, 2.5, 0],
  hrouge: ["Haricots rouges (boîte, égouttés)", "ep", 100, 7, 13, 0.5, 0], mais: ["Maïs (boîte)", "ep", 90, 3, 17, 1.5, 0], nouille: ["Nouilles de riz", "ep", 360, 6, 80, 0.5, 0],
  avoine: ["Flocons d'avoine", "ep", 370, 13, 60, 7, 0, "g"], farine: ["Farine", "ep", 340, 10, 72, 1.2, 0, "g"], chapelure: ["Chapelure", "ep", 380, 12, 73, 4, 0, "g"],
  concasse: ["Tomates concassées (boîte)", "ep", 25, 1.2, 4, 0.2, 0], concentre: ["Concentré de tomate", "ep", 80, 4, 14, 0.5, 0], bouillon: ["Cubes de bouillon", "co", 250, 10, 25, 13, 10],
  coco: ["Lait de coco", "ep", 190, 2, 3, 19, "ml"], pbrisee: ["Pâte brisée", "cr", 420, 6, 45, 24, 230, "gd"], pizza: ["Pâte à pizza", "cr", 270, 7, 50, 4, 260, "g"],
  tortilla: ["Tortillas de blé", "bo", 300, 8, 52, 7, 60, "g"], painc: ["Pain complet (tranches)", "bo", 240, 9, 42, 3, 40, "g"], baguette: ["Baguette", "bo", 270, 9, 56, 1.5, 250, "g"],
  painburger: ["Pains à burger", "bo", 280, 9, 50, 4.5, 60, "g"], pesto: ["Pesto", "ep", 480, 5, 6, 48, 0, "d"], soja_s: ["Sauce soja", "co", 60, 8, 5, 0.1, "ml", "g"],
  huile: ["Huile d'olive", "co", 900, 0, 0, 100, "ml"], colza: ["Huile de colza", "co", 900, 0, 0, 100, "ml"], vinaigre: ["Vinaigre", "co", 20, 0, 0.5, 0, "ml"],
  moutarde: ["Moutarde", "co", 150, 7, 5, 11, 0], epices: ["Épices (cumin, curry, paprika…)", "co", 300, 12, 40, 12, 0], sel: ["Sel, poivre", "co", 0, 0, 0, 0, 0],
  noix: ["Noix", "es", 700, 15, 7, 65, 0], amande: ["Amandes", "es", 600, 21, 9, 50, 0], choco: ["Chocolat noir", "es", 540, 7, 40, 40, 0],
  sucre: ["Sucre", "es", 400, 0, 100, 0, 0], miel: ["Miel", "es", 320, 0.4, 80, 0, 0, "h"], levure: ["Levure chimique", "es", 100, 0, 25, 0, 0],
  vanille: ["Sucre vanillé", "es", 400, 0, 100, 0, 7], fruitsrouges: ["Fruits rouges surgelés", "su", 45, 1, 10, 0.3, 0], petitspois: ["Petits pois surgelés", "su", 81, 5.4, 14, 0.4, 0]
};

/* ---------- Recettes ----------
   c : matin | entree | soupe | plat | dessert ; t : minutes ; s : personnes
   tg : eq (équilibrée), rapide, budget, enfant
   i : [ingrédient, grammes (ou ml)] ; e : étapes */
const RECIPES = [
  { id: "poulet-soleil", n: "Poulet aux légumes du soleil et riz complet", c: "plat", t: 40, s: 4, tg: ["eq", "enfant"],
    i: [["poulet", 500], ["courgette", 400], ["poivron", 300], ["tomate", 360], ["oignon", 100], ["ail", 10], ["huile", 20], ["herbes", 10], ["rizc", 240], ["sel", 0]],
    e: ["Fais cuire le riz complet dans un grand volume d'eau salée (environ 25 min).", "Coupe le poulet en morceaux et les légumes en dés.", "Fais revenir l'oignon et l'ail émincés dans l'huile d'olive, puis ajoute le poulet et laisse dorer 5 min.", "Ajoute poivrons et courgettes, puis les tomates. Sale, poivre et laisse mijoter 15 min à couvert.", "Parsème d'herbes fraîches et sers avec le riz."] },
  { id: "saumon-brocoli", n: "Saumon au four, brocoli et quinoa", c: "plat", t: 30, s: 4, tg: ["eq", "rapide"],
    i: [["saumon", 520], ["brocoli", 600], ["quinoa", 240], ["citron", 100], ["huile", 15], ["herbes", 5], ["sel", 0]],
    e: ["Préchauffe le four à 200 °C.", "Rince le quinoa et fais-le cuire 12 min dans deux fois son volume d'eau salée.", "Dépose les pavés de saumon sur une plaque, arrose d'un filet d'huile et de jus de citron, sale et poivre. Enfourne 12 à 15 min : le cœur doit être bien cuit.", "Fais cuire le brocoli en fleurettes 6 min à la vapeur.", "Sers le saumon avec le brocoli, le quinoa et un peu d'herbes."] },
  { id: "dahl", n: "Dahl de lentilles corail au lait de coco", c: "plat", t: 30, s: 4, tg: ["eq", "budget"],
    i: [["corail", 250], ["coco", 200], ["concasse", 400], ["oignon", 100], ["ail", 10], ["gingembre", 10], ["epices", 8], ["colza", 10], ["epinard", 150], ["riz", 200], ["sel", 0]],
    e: ["Fais revenir l'oignon, l'ail et le gingembre hachés dans l'huile.", "Ajoute les épices (curry, curcuma, cumin) et remue 1 min.", "Ajoute les lentilles rincées, les tomates, le lait de coco et 50 cl d'eau. Laisse cuire 20 min en remuant.", "Ajoute les épinards en fin de cuisson. Sers avec le riz."] },
  { id: "chili-sin", n: "Chili sin carne", c: "plat", t: 35, s: 4, tg: ["eq", "budget"],
    i: [["hrouge", 500], ["mais", 150], ["concasse", 400], ["poivron", 300], ["oignon", 100], ["ail", 10], ["epices", 6], ["huile", 15], ["riz", 240], ["sel", 0]],
    e: ["Fais revenir l'oignon, l'ail et le poivron en dés dans l'huile 5 min.", "Ajoute les épices (cumin, paprika, piment doux) puis les tomates concassées.", "Ajoute les haricots rouges rincés et le maïs. Laisse mijoter 20 min.", "Sers avec le riz et, si tu veux, un peu de coriandre."] },
  { id: "curry-pchiche", n: "Curry de pois chiches et épinards", c: "plat", t: 25, s: 4, tg: ["eq", "rapide", "budget"],
    i: [["pchiche", 500], ["epinard", 300], ["coco", 200], ["concasse", 400], ["oignon", 100], ["ail", 10], ["epices", 8], ["colza", 10], ["riz", 240], ["sel", 0]],
    e: ["Fais cuire le riz.", "Fais revenir oignon et ail dans l'huile, ajoute le curry et remue 1 min.", "Ajoute les tomates, le lait de coco et les pois chiches. Laisse mijoter 10 min.", "Ajoute les épinards et laisse-les fondre 2 min. Sers avec le riz."] },
  { id: "bolo", n: "Spaghetti bolognaise maison", c: "plat", t: 45, s: 4, tg: ["enfant"],
    i: [["boeufhache", 400], ["concasse", 800], ["carotte", 150], ["oignon", 100], ["ail", 10], ["huile", 15], ["pates", 320], ["parmesan", 30], ["herbes", 5], ["sel", 0]],
    e: ["Hache l'oignon, l'ail et la carotte, fais-les revenir 5 min dans l'huile.", "Ajoute la viande et fais-la bien cuire en l'émiettant.", "Ajoute les tomates et les herbes, sale, poivre et laisse mijoter 25 min à feu doux.", "Fais cuire les pâtes, égoutte-les et sers avec la sauce et un peu de parmesan."] },
  { id: "papillote", n: "Cabillaud en papillote, citron et légumes", c: "plat", t: 35, s: 4, tg: ["eq"],
    i: [["cabillaud", 600], ["courgette", 300], ["carotte", 200], ["citron", 100], ["huile", 15], ["herbes", 10], ["pdt", 600], ["sel", 0]],
    e: ["Préchauffe le four à 200 °C et fais cuire les pommes de terre à la vapeur (20 min).", "Taille courgettes et carottes en fines lamelles.", "Sur 4 feuilles de papier cuisson, dépose les légumes, le poisson, une rondelle de citron, des herbes, un filet d'huile, sel et poivre.", "Ferme les papillotes et enfourne 18 à 20 min. Sers avec les pommes de terre."] },
  { id: "wok-poulet", n: "Wok de poulet aux légumes et nouilles de riz", c: "plat", t: 25, s: 4, tg: ["eq", "rapide"],
    i: [["poulet", 400], ["nouille", 240], ["poivron", 300], ["carotte", 200], ["courgette", 200], ["gingembre", 10], ["ail", 10], ["soja_s", 40], ["colza", 15]],
    e: ["Plonge les nouilles dans l'eau bouillante selon le paquet, puis égoutte.", "Taille le poulet et les légumes en lanières.", "Saisis le poulet à feu vif dans l'huile 5 min, ajoute ail et gingembre.", "Ajoute les légumes et fais sauter 5 min : ils doivent rester croquants.", "Ajoute les nouilles et la sauce soja, mélange 1 min et sers."] },
  { id: "omelette-champi", n: "Omelette aux champignons et salade verte", c: "plat", t: 15, s: 2, tg: ["eq", "rapide", "budget"],
    i: [["oeuf", 220], ["champi", 200], ["herbes", 5], ["beurre", 10], ["salade", 100], ["huile", 10], ["vinaigre", 5], ["painc", 80], ["sel", 0]],
    e: ["Émince les champignons et fais-les revenir 5 min dans le beurre.", "Bats les œufs avec sel, poivre et herbes.", "Verse sur les champignons et laisse cuire à feu moyen en ramenant les bords vers le centre ; l'omelette doit être bien prise.", "Sers avec la salade assaisonnée et le pain complet."] },
  { id: "quiche-poireaux", n: "Quiche aux poireaux", c: "plat", t: 50, s: 6, tg: ["enfant"],
    i: [["pbrisee", 230], ["poireau", 600], ["oeuf", 165], ["cremel", 200], ["lait", 100], ["emmental", 60], ["beurre", 10], ["sel", 0]],
    e: ["Préchauffe le four à 190 °C. Étale la pâte dans un moule et pique-la.", "Émince les poireaux et fais-les fondre 10 min dans le beurre.", "Bats les œufs avec la crème, le lait, sel et poivre.", "Répartis les poireaux sur la pâte, verse l'appareil et parsème d'emmental.", "Enfourne 35 min. Sers avec une salade verte."] },
  { id: "gratin-courgette", n: "Gratin de courgettes à la feta", c: "plat", t: 40, s: 4, tg: ["eq"],
    i: [["courgette", 1000], ["feta", 150], ["oeuf", 110], ["cremel", 100], ["ail", 5], ["herbes", 5], ["huile", 10], ["boulgour", 200], ["sel", 0]],
    e: ["Préchauffe le four à 200 °C.", "Coupe les courgettes en rondelles et fais-les revenir 8 min dans l'huile avec l'ail.", "Mets-les dans un plat, émiette la feta par-dessus.", "Bats œufs et crème, verse sur les courgettes et enfourne 20 min.", "Sers avec le boulgour cuit."] },
  { id: "ratatouille", n: "Ratatouille", c: "plat", t: 60, s: 4, tg: ["eq", "budget"],
    i: [["aubergine", 500], ["courgette", 500], ["poivron", 300], ["tomate", 600], ["oignon", 150], ["ail", 15], ["huile", 30], ["herbes", 5], ["sel", 0]],
    e: ["Coupe tous les légumes en dés.", "Fais revenir séparément l'aubergine, puis les courgettes, dans un peu d'huile.", "Dans une cocotte, fais fondre oignon, ail et poivrons, ajoute les tomates.", "Remets tous les légumes, ajoute les herbes, sale, poivre et laisse mijoter 40 min à feu doux.", "Délicieuse chaude ou froide, avec du riz, des pâtes ou un œuf."] },
  { id: "salade-lentilles", n: "Salade tiède de lentilles", c: "entree", t: 30, s: 4, tg: ["eq", "budget"],
    i: [["lentille", 200], ["carotte", 200], ["echalote", 30], ["herbes", 10], ["colza", 20], ["vinaigre", 15], ["moutarde", 5], ["sel", 0]],
    e: ["Rince les lentilles et fais-les cuire 20 à 25 min dans l'eau non salée avec les carottes en dés.", "Prépare la vinaigrette : moutarde, vinaigre, huile de colza, sel, poivre.", "Égoutte, mélange encore tiède avec l'échalote hachée, la vinaigrette et les herbes."] },
  { id: "parmentier", n: "Hachis parmentier", c: "plat", t: 60, s: 6, tg: ["enfant"],
    i: [["boeufhache", 500], ["pdt", 1200], ["oignon", 100], ["lait", 200], ["beurre", 30], ["emmental", 60], ["concentre", 30], ["sel", 0]],
    e: ["Fais cuire les pommes de terre épluchées 20 min dans l'eau salée.", "Fais revenir l'oignon, ajoute la viande et le concentré de tomate, laisse cuire 10 min.", "Écrase les pommes de terre avec le lait chaud et le beurre.", "Dans un plat, alterne viande et purée, parsème d'emmental.", "Gratine 20 min à 200 °C."] },
  { id: "bourguignon", n: "Bœuf bourguignon (sans vin)", c: "plat", t: 180, s: 6, tg: [],
    i: [["boeuf", 1000], ["carotte", 400], ["champi", 250], ["oignon", 200], ["lardons", 100], ["farine", 20], ["bouillon", 20], ["concentre", 30], ["huile", 20], ["pdt", 900], ["sel", 0]],
    e: ["Coupe la viande en gros cubes et fais-la dorer dans l'huile, puis réserve.", "Fais revenir les lardons et les oignons, saupoudre de farine.", "Remets la viande, ajoute carottes, concentré et 1 litre de bouillon. Laisse mijoter 2 h 30 à feu doux.", "Ajoute les champignons 20 min avant la fin. Sers avec les pommes de terre vapeur."] },
  { id: "dinde-champi", n: "Escalopes de dinde aux champignons et riz", c: "plat", t: 25, s: 4, tg: ["eq", "rapide"],
    i: [["dinde", 480], ["champi", 300], ["cremel", 150], ["echalote", 30], ["huile", 10], ["riz", 240], ["hv", 400], ["sel", 0]],
    e: ["Fais cuire le riz et les haricots verts (vapeur 10 min).", "Saisis les escalopes dans l'huile 4 min de chaque côté, réserve.", "Dans la même poêle, fais revenir l'échalote et les champignons émincés.", "Ajoute la crème, sale, poivre, remets la dinde 2 min. Sers avec le riz et les haricots."] },
  { id: "tajine", n: "Tajine de poulet aux légumes et semoule", c: "plat", t: 60, s: 4, tg: ["eq"],
    i: [["cuisse", 900], ["carotte", 300], ["courgette", 400], ["pchiche", 250], ["oignon", 150], ["epices", 10], ["huile", 15], ["citron", 50], ["semoule", 240], ["herbes", 10], ["sel", 0]],
    e: ["Fais dorer les cuisses dans l'huile, ajoute l'oignon et les épices (ras-el-hanout, cumin).", "Ajoute les carottes et 40 cl d'eau, laisse mijoter 30 min à couvert.", "Ajoute courgettes et pois chiches, poursuis 15 min.", "Prépare la semoule avec la même quantité d'eau bouillante salée. Sers avec la coriandre et un filet de citron."] },
  { id: "couscous-vege", n: "Couscous végétarien", c: "plat", t: 50, s: 4, tg: ["eq", "budget"],
    i: [["semoule", 280], ["pchiche", 400], ["carotte", 300], ["courgette", 400], ["poivron", 150], ["oignon", 100], ["concasse", 400], ["epices", 10], ["huile", 20], ["sel", 0]],
    e: ["Fais revenir l'oignon dans l'huile avec les épices.", "Ajoute les carottes, les tomates et 60 cl d'eau, laisse cuire 20 min.", "Ajoute courgettes, poivron et pois chiches, poursuis 15 min.", "Prépare la semoule à l'eau bouillante, égrène-la à la fourchette et sers avec le bouillon de légumes."] },
  { id: "crevettes-ail", n: "Crevettes à l'ail, riz et petits pois", c: "plat", t: 20, s: 4, tg: ["eq", "rapide"],
    i: [["crevette", 400], ["ail", 15], ["herbes", 10], ["huile", 15], ["citron", 50], ["riz", 240], ["petitspois", 300], ["sel", 0]],
    e: ["Fais cuire le riz et les petits pois.", "Fais chauffer l'huile avec l'ail haché, ajoute les crevettes et fais-les sauter 3 min.", "Arrose de citron, parsème d'herbes et sers avec le riz et les petits pois."] },
  { id: "risotto", n: "Risotto aux champignons", c: "plat", t: 35, s: 4, tg: [],
    i: [["rizrond", 300], ["champi", 400], ["oignon", 100], ["bouillon", 20], ["parmesan", 50], ["beurre", 20], ["huile", 10], ["sel", 0]],
    e: ["Prépare 1 litre de bouillon chaud.", "Fais revenir l'oignon dans l'huile, ajoute le riz et remue jusqu'à ce qu'il devienne nacré.", "Ajoute le bouillon louche par louche en remuant, en attendant qu'il soit absorbé (18 min).", "Fais sauter les champignons à part et ajoute-les.", "Hors du feu, ajoute le beurre et le parmesan."] },
  { id: "pizza-legumes", n: "Pizza maison aux légumes et mozzarella", c: "plat", t: 35, s: 4, tg: ["enfant"],
    i: [["pizza", 260], ["concasse", 200], ["mozza", 125], ["poivron", 150], ["champi", 150], ["courgette", 150], ["huile", 10], ["herbes", 5]],
    e: ["Préchauffe le four à 240 °C.", "Étale la pâte, recouvre de tomates concassées assaisonnées.", "Ajoute les légumes émincés et la mozzarella en morceaux.", "Arrose d'un filet d'huile et enfourne 12 à 15 min. Parsème de basilic."] },
  { id: "lasagnes-epinards", n: "Lasagnes épinards et ricotta", c: "plat", t: 60, s: 6, tg: ["eq"],
    i: [["lasagne", 250], ["epinard", 800], ["ricotta", 250], ["concasse", 800], ["mozza", 125], ["parmesan", 40], ["ail", 10], ["oignon", 100], ["huile", 15], ["sel", 0]],
    e: ["Prépare une sauce tomate : oignon, ail, huile et tomates concassées, 15 min.", "Fais tomber les épinards dans une poêle, égoutte-les et mélange avec la ricotta.", "Dans un plat, alterne sauce, feuilles de lasagne et épinards-ricotta.", "Termine par la sauce, la mozzarella et le parmesan. Enfourne 35 min à 180 °C."] },
  { id: "buddha", n: "Buddha bowl quinoa, avocat et pois chiches", c: "plat", t: 25, s: 2, tg: ["eq", "rapide"],
    i: [["quinoa", 120], ["pchiche", 200], ["avocat", 150], ["carotte", 100], ["concombre", 150], ["tomate", 120], ["citron", 50], ["huile", 15], ["epices", 3], ["sel", 0]],
    e: ["Fais cuire le quinoa 12 min.", "Fais rôtir les pois chiches à la poêle avec les épices 5 min.", "Râpe la carotte, coupe le concombre, la tomate et l'avocat.", "Dispose tout dans deux bols et arrose d'huile d'olive et de citron."] },
  { id: "bowl-saumon", n: "Bowl de saumon cuit, riz et légumes croquants", c: "plat", t: 25, s: 2, tg: ["eq"],
    i: [["saumon", 260], ["riz", 120], ["avocat", 150], ["concombre", 150], ["carotte", 100], ["mangue", 150], ["soja_s", 20], ["sel", 0]],
    e: ["Fais cuire le riz.", "Fais cuire le saumon à la poêle 4 min de chaque côté et effeuille-le.", "Coupe l'avocat, le concombre, la mangue et râpe la carotte.", "Compose les bols et ajoute un trait de sauce soja."] },
  { id: "porc-moutarde", n: "Filet mignon à la moutarde et haricots verts", c: "plat", t: 35, s: 4, tg: ["eq"],
    i: [["porc", 600], ["moutarde", 30], ["cremel", 150], ["hv", 600], ["pdt", 600], ["huile", 10], ["sel", 0]],
    e: ["Fais cuire les pommes de terre et les haricots verts à la vapeur.", "Coupe le filet mignon en médaillons et fais-les dorer 3 min de chaque côté.", "Ajoute la crème et la moutarde, laisse cuire 8 min à feu doux : la viande doit être bien cuite.", "Sers avec les légumes."] },
  { id: "gratin-choufleur", n: "Gratin de chou-fleur", c: "plat", t: 45, s: 4, tg: ["enfant"],
    i: [["choufleur", 1000], ["lait", 500], ["farine", 40], ["beurre", 40], ["emmental", 80], ["sel", 0]],
    e: ["Fais cuire le chou-fleur en bouquets 10 min à l'eau salée, égoutte.", "Béchamel : fais fondre le beurre, ajoute la farine, puis le lait petit à petit en fouettant jusqu'à épaississement.", "Mets le chou-fleur dans un plat, nappe de béchamel et d'emmental.", "Gratine 20 min à 200 °C."] },
  { id: "tofu-saute", n: "Tofu sauté aux légumes et riz", c: "plat", t: 25, s: 4, tg: ["eq", "rapide"],
    i: [["tofu", 400], ["brocoli", 400], ["poivron", 200], ["carotte", 200], ["soja_s", 40], ["gingembre", 10], ["ail", 10], ["colza", 20], ["riz", 240]],
    e: ["Fais cuire le riz.", "Coupe le tofu en cubes et fais-le dorer dans l'huile 8 min.", "Ajoute ail, gingembre et légumes, fais sauter 6 min.", "Ajoute la sauce soja et sers avec le riz."] },
  { id: "veloute-butternut", n: "Velouté de butternut au lait de coco", c: "soupe", t: 35, s: 4, tg: ["eq", "budget"],
    i: [["butternut", 1000], ["oignon", 100], ["coco", 150], ["bouillon", 10], ["epices", 3], ["huile", 10], ["sel", 0]],
    e: ["Épluche la courge et coupe-la en cubes.", "Fais revenir l'oignon dans l'huile, ajoute la courge et 80 cl de bouillon.", "Laisse cuire 25 min puis mixe avec le lait de coco.", "Ajoute une pincée de muscade ou de curry."] },
  { id: "soupe-legumes", n: "Soupe de légumes maison", c: "soupe", t: 40, s: 4, tg: ["eq", "budget", "enfant"],
    i: [["poireau", 400], ["carotte", 300], ["pdt", 300], ["oignon", 100], ["bouillon", 10], ["huile", 10], ["sel", 0]],
    e: ["Lave et coupe tous les légumes.", "Fais revenir l'oignon et le poireau dans l'huile 5 min.", "Ajoute carottes, pommes de terre et 1 litre d'eau avec le bouillon.", "Laisse cuire 30 min et mixe."] },
  { id: "gaspacho", n: "Gaspacho", c: "soupe", t: 15, s: 4, tg: ["eq", "rapide"],
    i: [["tomate", 1000], ["concombre", 300], ["poivron", 150], ["oignon", 50], ["ail", 5], ["huile", 20], ["vinaigre", 15], ["sel", 0]],
    e: ["Lave et coupe grossièrement les légumes.", "Mixe-les finement avec l'huile, le vinaigre, sel et poivre.", "Mets au frais au moins 1 h et sers bien froid."] },
  { id: "soupe-corail", n: "Soupe de lentilles corail et carottes", c: "soupe", t: 30, s: 4, tg: ["eq", "budget"],
    i: [["corail", 200], ["carotte", 300], ["oignon", 100], ["epices", 5], ["bouillon", 10], ["citron", 50], ["huile", 10], ["sel", 0]],
    e: ["Fais revenir l'oignon et les carottes en rondelles dans l'huile avec le cumin.", "Ajoute les lentilles rincées et 1 litre de bouillon.", "Laisse cuire 20 min, mixe et ajoute un filet de citron."] },
  { id: "veloute-brocoli", n: "Velouté de brocoli", c: "soupe", t: 25, s: 4, tg: ["eq", "rapide"],
    i: [["brocoli", 700], ["pdt", 200], ["oignon", 100], ["cremel", 100], ["bouillon", 10], ["sel", 0]],
    e: ["Coupe le brocoli et la pomme de terre en morceaux.", "Fais cuire 20 min dans 80 cl de bouillon avec l'oignon.", "Mixe avec la crème légère."] },
  { id: "taboule", n: "Taboulé aux herbes", c: "entree", t: 20, s: 4, tg: ["eq", "rapide", "budget"],
    i: [["boulgour", 150], ["herbes", 80], ["menthe", 20], ["tomate", 360], ["concombre", 150], ["oignon", 50], ["citron", 100], ["huile", 30], ["sel", 0]],
    e: ["Fais gonfler le boulgour dans l'eau bouillante salée 10 min, égoutte et laisse refroidir.", "Hache finement le persil, la menthe et l'oignon ; coupe tomates et concombre en petits dés.", "Mélange tout avec le jus de citron et l'huile d'olive. Garde au frais."] },
  { id: "nicoise", n: "Salade niçoise", c: "entree", t: 25, s: 4, tg: ["eq"],
    i: [["thon", 280], ["oeuf", 220], ["tomate", 480], ["hv", 200], ["pdt", 300], ["salade", 150], ["huile", 30], ["vinaigre", 10], ["sel", 0]],
    e: ["Fais cuire les œufs 10 min (bien durs), les pommes de terre 20 min et les haricots verts 8 min.", "Coupe les tomates et les pommes de terre en quartiers.", "Dispose la salade, les légumes, le thon émietté et les œufs.", "Arrose de vinaigrette."] },
  { id: "grecque", n: "Salade grecque", c: "entree", t: 15, s: 4, tg: ["eq", "rapide"],
    i: [["tomate", 480], ["concombre", 300], ["feta", 150], ["oignon", 50], ["poivron", 150], ["huile", 30], ["herbes", 5], ["sel", 0]],
    e: ["Coupe les tomates, le concombre et le poivron en morceaux, l'oignon en fines lamelles.", "Ajoute la feta en cubes, l'origan, l'huile d'olive, sel et poivre."] },
  { id: "carottes-rapees", n: "Carottes râpées au citron", c: "entree", t: 10, s: 4, tg: ["eq", "rapide", "budget", "enfant"],
    i: [["carotte", 500], ["citron", 100], ["colza", 20], ["herbes", 5], ["sel", 0]],
    e: ["Épluche et râpe les carottes.", "Assaisonne avec le jus de citron, l'huile de colza, sel, poivre et persil."] },
  { id: "salade-quinoa", n: "Salade de quinoa, feta et concombre", c: "entree", t: 20, s: 4, tg: ["eq", "rapide"],
    i: [["quinoa", 160], ["feta", 120], ["concombre", 300], ["tomate", 240], ["menthe", 10], ["citron", 50], ["huile", 20], ["sel", 0]],
    e: ["Fais cuire le quinoa 12 min et laisse refroidir.", "Coupe concombre et tomates en dés, émiette la feta.", "Mélange avec la menthe, le citron et l'huile."] },
  { id: "houmous", n: "Houmous maison et bâtonnets de légumes", c: "entree", t: 10, s: 4, tg: ["eq", "rapide", "budget"],
    i: [["pchiche", 400], ["citron", 50], ["ail", 5], ["huile", 30], ["epices", 2], ["carotte", 200], ["concombre", 200], ["sel", 0]],
    e: ["Mixe les pois chiches avec le jus de citron, l'ail, l'huile, le cumin et 3 à 4 cuillères d'eau jusqu'à obtenir une crème lisse.", "Sers avec des bâtonnets de carotte et de concombre."] },
  { id: "pates-thon", n: "Salade de pâtes au thon", c: "entree", t: 20, s: 4, tg: ["rapide", "budget", "enfant"],
    i: [["pates", 250], ["thon", 280], ["tomate", 240], ["mais", 150], ["poivron", 150], ["huile", 30], ["vinaigre", 10], ["sel", 0]],
    e: ["Fais cuire les pâtes, rafraîchis-les sous l'eau froide.", "Ajoute le thon émietté, les tomates, le poivron et le maïs.", "Assaisonne de vinaigrette."] },
  { id: "avocado-toast", n: "Tartines avocat et œuf", c: "matin", t: 15, s: 2, tg: ["eq", "rapide"],
    i: [["painc", 160], ["avocat", 150], ["oeuf", 110], ["citron", 20], ["epices", 1], ["sel", 0]],
    e: ["Fais cuire les œufs 10 min (durs) ou au plat bien cuits.", "Fais griller le pain, écrase l'avocat avec le citron, sel et poivre.", "Tartine et ajoute l'œuf en tranches et une pincée de paprika."] },
  { id: "porridge", n: "Porridge aux fruits rouges", c: "matin", t: 10, s: 2, tg: ["eq", "rapide", "budget"],
    i: [["avoine", 80], ["lait", 400], ["fruitsrouges", 150], ["miel", 15], ["amande", 20]],
    e: ["Fais chauffer les flocons d'avoine avec le lait 5 min en remuant.", "Verse dans deux bols, ajoute les fruits rouges, le miel et les amandes concassées."] },
  { id: "bowl-fblanc", n: "Bol de fromage blanc, fruits et noix", c: "matin", t: 5, s: 1, tg: ["eq", "rapide"],
    i: [["fblanc", 150], ["kiwi", 75], ["banane", 60], ["noix", 15], ["avoine", 20]],
    e: ["Verse le fromage blanc dans un bol.", "Ajoute les fruits coupés, les noix et les flocons d'avoine."] },
  { id: "pancakes-banane", n: "Pancakes à la banane", c: "matin", t: 20, s: 2, tg: ["rapide", "enfant"],
    i: [["banane", 240], ["oeuf", 110], ["avoine", 60], ["lait", 50], ["colza", 5]],
    e: ["Écrase les bananes, ajoute les œufs, les flocons et le lait, mélange.", "Fais cuire de petites louches dans une poêle huilée 2 min de chaque côté."] },
  { id: "smoothie", n: "Smoothie banane-fraise", c: "matin", t: 5, s: 2, tg: ["rapide", "enfant"],
    i: [["banane", 120], ["fraise", 200], ["yaourt", 125], ["lait", 150]],
    e: ["Mets tous les ingrédients dans le blender.", "Mixe jusqu'à ce que ce soit bien lisse et sers frais."] },
  { id: "tartines-ricotta", n: "Tartines complètes ricotta, miel et poire", c: "matin", t: 5, s: 2, tg: ["rapide"],
    i: [["painc", 160], ["ricotta", 100], ["poire", 160], ["miel", 15]],
    e: ["Fais griller le pain complet.", "Tartine de ricotta, ajoute des lamelles de poire et un filet de miel."] },
  { id: "crumble", n: "Crumble pommes-poires", c: "dessert", t: 45, s: 6, tg: ["enfant"],
    i: [["pomme", 600], ["poire", 320], ["farine", 100], ["avoine", 50], ["beurre", 80], ["sucre", 70]],
    e: ["Préchauffe le four à 180 °C.", "Coupe les fruits en dés et mets-les dans un plat.", "Mélange du bout des doigts la farine, les flocons, le sucre et le beurre froid pour faire un sable.", "Parsème sur les fruits et enfourne 30 min."] },
  { id: "salade-fruits", n: "Salade de fruits frais à la menthe", c: "dessert", t: 15, s: 4, tg: ["eq", "rapide"],
    i: [["orange", 400], ["kiwi", 150], ["pomme", 150], ["fraise", 200], ["banane", 120], ["menthe", 5], ["citron", 30]],
    e: ["Épluche et coupe tous les fruits en morceaux.", "Arrose de jus de citron, ajoute la menthe ciselée et garde au frais."] },
  { id: "mousse-choco", n: "Mousse au chocolat", c: "dessert", t: 20, s: 6, tg: [],
    i: [["choco", 200], ["oeufcru", 330], ["sucre", 20]],
    e: ["Fais fondre le chocolat au bain-marie.", "Sépare les blancs des jaunes. Mélange les jaunes au chocolat tiède.", "Monte les blancs en neige avec le sucre et incorpore-les délicatement.", "Laisse prendre au frais au moins 4 h. (Contient des œufs crus.)"] },
  { id: "gateau-yaourt", n: "Gâteau au yaourt", c: "dessert", t: 45, s: 8, tg: ["budget", "enfant"],
    i: [["yaourt", 125], ["farine", 250], ["sucre", 150], ["oeuf", 165], ["colza", 80], ["levure", 11], ["vanille", 7]],
    e: ["Préchauffe le four à 180 °C.", "Mélange le yaourt, le sucre et les œufs.", "Ajoute la farine, la levure, puis l'huile.", "Verse dans un moule beurré et enfourne 35 min."] },
  { id: "compote", n: "Compote de pommes maison", c: "dessert", t: 25, s: 4, tg: ["eq", "budget", "enfant"],
    i: [["pomme", 900], ["citron", 20], ["epices", 1]],
    e: ["Épluche et coupe les pommes.", "Fais-les cuire 20 min à feu doux avec 5 cl d'eau, le citron et un peu de cannelle.", "Écrase à la fourchette ou mixe. Pas besoin de sucre !"] },
  { id: "riz-lait", n: "Riz au lait", c: "dessert", t: 45, s: 6, tg: ["budget", "enfant"],
    i: [["rizrond", 120], ["lait", 1000], ["sucre", 70], ["vanille", 7]],
    e: ["Porte le lait à frémissement avec le sucre vanillé.", "Ajoute le riz rond et laisse cuire 35 à 40 min à feu très doux en remuant souvent.", "Ajoute le sucre en fin de cuisson et laisse refroidir."] },
  { id: "clafoutis", n: "Clafoutis aux fruits rouges", c: "dessert", t: 45, s: 6, tg: ["enfant"],
    i: [["fruitsrouges", 400], ["oeuf", 165], ["lait", 300], ["farine", 80], ["sucre", 70], ["beurre", 10]],
    e: ["Préchauffe le four à 180 °C et beurre un plat.", "Fouette les œufs et le sucre, ajoute la farine puis le lait.", "Répartis les fruits dans le plat, verse la pâte.", "Enfourne 35 min."] },
  { id: "croque", n: "Croque-monsieur au four et salade", c: "plat", t: 20, s: 2, tg: ["rapide", "enfant"],
    i: [["painc", 160], ["jambon", 90], ["emmental", 50], ["fblanc", 60], ["salade", 100], ["huile", 10], ["sel", 0]],
    e: ["Préchauffe le four à 220 °C.", "Tartine le pain de fromage blanc, ajoute le jambon et l'emmental, referme.", "Enfourne 10 min jusqu'à ce que ce soit doré. Sers avec la salade."] },
  { id: "wraps", n: "Wraps de poulet et crudités", c: "plat", t: 20, s: 4, tg: ["eq", "rapide", "enfant"],
    i: [["tortilla", 240], ["poulet", 400], ["salade", 100], ["tomate", 240], ["carotte", 100], ["fblanc", 100], ["epices", 3], ["huile", 10], ["sel", 0]],
    e: ["Coupe le poulet en lanières et fais-le bien cuire à la poêle avec les épices.", "Mélange le fromage blanc avec sel, poivre et herbes.", "Garnis chaque tortilla de sauce, salade, tomate, carotte râpée et poulet. Roule."] },
  { id: "burger", n: "Burger maison", c: "plat", t: 25, s: 4, tg: ["enfant"],
    i: [["painburger", 240], ["boeufhache", 500], ["tomate", 120], ["salade", 50], ["oignon", 50], ["emmental", 60], ["moutarde", 20], ["pdt", 800], ["huile", 20], ["sel", 0]],
    e: ["Coupe les pommes de terre en frites, mélange avec l'huile et fais-les cuire 30 min au four à 220 °C.", "Façonne 4 steaks et fais-les bien cuire à la poêle.", "Garnis les pains de moutarde, salade, tomate, oignon, steak et fromage."] },
  { id: "rillettes-sardines", n: "Rillettes de sardines", c: "entree", t: 10, s: 4, tg: ["eq", "rapide", "budget"],
    i: [["sardine", 200], ["fblanc", 100], ["citron", 30], ["herbes", 5], ["painc", 160], ["sel", 0]],
    e: ["Retire l'arête centrale des sardines.", "Écrase-les à la fourchette avec le fromage blanc, le citron et la ciboulette.", "Sers sur du pain complet grillé."] },
  { id: "pates-pesto", n: "Pâtes complètes au pesto et légumes grillés", c: "plat", t: 25, s: 4, tg: ["eq", "rapide"],
    i: [["patesc", 320], ["pesto", 80], ["courgette", 300], ["poivron", 300], ["tomate", 240], ["huile", 15], ["parmesan", 20], ["sel", 0]],
    e: ["Fais cuire les pâtes.", "Fais griller les légumes en lamelles à la poêle avec l'huile.", "Mélange les pâtes égouttées avec le pesto et les légumes, ajoute un peu de parmesan."] },
  { id: "tartiflette", n: "Tartiflette", c: "plat", t: 60, s: 6, tg: [],
    i: [["pdt", 1500], ["reblochon", 450], ["lardons", 200], ["oignon", 200], ["creme", 150], ["sel", 0]],
    e: ["Fais cuire les pommes de terre 20 min à l'eau, puis coupe-les en rondelles.", "Fais revenir les oignons et les lardons.", "Dans un plat, alterne pommes de terre, lardons-oignons et crème.", "Pose le reblochon coupé en deux sur le dessus et enfourne 25 min à 200 °C. Sers avec une grande salade verte."] },
  { id: "moules", n: "Moules marinières", c: "plat", t: 25, s: 4, tg: [],
    i: [["moule", 2000], ["echalote", 60], ["beurre", 30], ["herbes", 15], ["cremel", 100], ["baguette", 250], ["sel", 0]],
    e: ["Gratte et rince les moules, jette celles qui restent ouvertes.", "Fais fondre les échalotes dans le beurre, ajoute les moules et couvre.", "Laisse cuire à feu vif 8 min en secouant : toutes les moules doivent être ouvertes.", "Ajoute la crème et le persil. Sers avec du pain."] },
  { id: "patate-four", n: "Patates douces rôties, pois chiches et sauce yaourt", c: "plat", t: 40, s: 4, tg: ["eq"],
    i: [["patate", 750], ["pchiche", 400], ["epinard", 200], ["yaourt", 250], ["citron", 30], ["ail", 5], ["huile", 20], ["epices", 6], ["sel", 0]],
    e: ["Préchauffe le four à 210 °C.", "Coupe les patates douces en cubes, mélange avec les pois chiches, l'huile et les épices. Enfourne 30 min.", "Mélange le yaourt avec le citron, l'ail râpé, sel et poivre.", "Sers sur un lit d'épinards avec la sauce."] },
  { id: "saumon-poireaux", n: "Saumon à la fondue de poireaux et riz", c: "plat", t: 35, s: 4, tg: ["eq"],
    i: [["saumon", 520], ["poireau", 600], ["cremel", 100], ["beurre", 10], ["riz", 240], ["sel", 0]],
    e: ["Émince les poireaux et fais-les fondre 15 min dans le beurre avec un peu d'eau.", "Ajoute la crème, sale, poivre.", "Fais cuire le saumon à la poêle 5 min de chaque côté et le riz à part.", "Sers le saumon sur la fondue de poireaux."] },
  { id: "lentilles-saucisse", n: "Petit salé aux lentilles (version légère)", c: "plat", t: 50, s: 4, tg: ["budget"],
    i: [["lentille", 300], ["jambon", 200], ["carotte", 300], ["oignon", 100], ["bouillon", 10], ["herbes", 5], ["sel", 0]],
    e: ["Fais revenir l'oignon et les carottes en rondelles.", "Ajoute les lentilles rincées, couvre de 3 fois leur volume d'eau avec le bouillon.", "Laisse cuire 30 min, ajoute le jambon en dés 5 min avant la fin."] }
];

/* ---------- Aliments pour estimer une assiette (pour 100 g) ----------
   [nom, groupe, kcal, protéines, glucides, lipides, portions petite/moyenne/grande en g] */
const PLATE = [
  ["Salade verte", "leg", 15, 1.4, 2.9, 0.2, [40, 80, 120]], ["Crudités (carottes râpées…)", "leg", 35, 0.9, 7, 0.3, [60, 100, 150]], ["Tomates", "leg", 18, 0.9, 3.9, 0.2, [80, 120, 200]],
  ["Concombre", "leg", 12, 0.7, 2.5, 0.1, [60, 100, 150]], ["Haricots verts", "leg", 30, 1.8, 6, 0.2, [100, 150, 200]], ["Brocoli", "leg", 35, 2.8, 6.6, 0.4, [100, 150, 200]],
  ["Carottes cuites", "leg", 30, 0.8, 6.5, 0.2, [80, 120, 180]], ["Courgettes", "leg", 20, 1.2, 3, 0.3, [100, 150, 200]], ["Ratatouille", "leg", 65, 1.2, 6, 4, [100, 150, 250]],
  ["Épinards", "leg", 25, 2.9, 3.6, 0.4, [80, 120, 180]], ["Poêlée de légumes", "leg", 60, 1.5, 7, 3, [100, 150, 250]], ["Soupe de légumes", "leg", 35, 1, 5, 1.2, [200, 300, 400]],
  ["Petits pois carottes", "leg", 60, 3.5, 9, 0.8, [80, 120, 180]], ["Champignons poêlés", "leg", 60, 3, 3, 4, [60, 100, 150]],
  ["Riz blanc cuit", "fec", 130, 2.7, 28, 0.3, [100, 150, 250]], ["Riz complet cuit", "fec", 125, 2.8, 26, 1, [100, 150, 250]], ["Pâtes cuites", "fec", 150, 5, 30, 0.9, [120, 200, 300]],
  ["Pâtes complètes cuites", "fec", 145, 5.5, 27, 1.3, [120, 200, 300]], ["Semoule cuite", "fec", 112, 3.8, 23, 0.2, [100, 150, 250]], ["Quinoa cuit", "fec", 120, 4.4, 21, 1.9, [100, 150, 250]],
  ["Boulgour cuit", "fec", 85, 3, 18, 0.2, [100, 150, 250]], ["Pommes de terre vapeur", "fec", 80, 2, 17, 0.1, [100, 200, 300]], ["Purée de pommes de terre", "fec", 95, 2, 14, 3.5, [100, 200, 300]],
  ["Frites", "fec", 290, 3.5, 36, 14, [80, 120, 180]], ["Pommes de terre sautées", "fec", 150, 2.5, 22, 6, [100, 180, 250]], ["Gratin dauphinois", "fec", 140, 3, 13, 8.5, [150, 250, 350]],
  ["Pain (baguette)", "fec", 270, 9, 56, 1.5, [30, 60, 100]], ["Pain complet", "fec", 240, 9, 42, 3, [30, 60, 100]], ["Lentilles cuites", "fec", 115, 9, 17, 0.5, [100, 150, 250]],
  ["Pois chiches cuits", "fec", 140, 7.5, 18, 2.5, [100, 150, 250]], ["Haricots rouges cuits", "fec", 115, 8, 15, 0.5, [100, 150, 250]], ["Céréales du petit-déjeuner", "fec", 380, 8, 75, 4, [30, 40, 60]],
  ["Porridge au lait", "fec", 90, 4, 12, 2.5, [150, 250, 350]],
  ["Poulet rôti", "pro", 190, 27, 0, 9, [80, 120, 180]], ["Blanc de poulet grillé", "pro", 150, 31, 0, 3, [80, 120, 180]], ["Steak haché 5 %", "pro", 165, 26, 0, 7, [100, 125, 180]],
  ["Steak haché 15 %", "pro", 250, 24, 0, 17, [100, 125, 180]], ["Entrecôte, bavette", "pro", 200, 27, 0, 10, [120, 180, 250]], ["Rôti de porc", "pro", 175, 28, 0, 7, [80, 120, 180]],
  ["Côte de porc", "pro", 220, 26, 0, 13, [120, 160, 220]], ["Saucisse grillée", "pro", 300, 15, 1, 26, [60, 100, 150]], ["Jambon blanc", "pro", 115, 20, 1, 3.5, [30, 45, 90]],
  ["Escalope de dinde", "pro", 135, 29, 0, 2, [100, 130, 180]], ["Saumon cuit", "pro", 200, 22, 0, 12, [100, 130, 180]], ["Poisson blanc cuit", "pro", 100, 21, 0, 1.5, [100, 150, 200]],
  ["Poisson pané", "pro", 210, 13, 18, 10, [80, 120, 180]], ["Thon en boîte", "pro", 115, 26, 0, 1, [50, 80, 140]], ["Crevettes", "pro", 95, 21, 0, 1, [60, 100, 150]],
  ["Œuf dur ou au plat", "pro", 140, 12.5, 0.7, 10, [55, 110, 165]], ["Omelette", "pro", 155, 11, 1, 12, [100, 130, 180]], ["Tofu", "pro", 120, 13, 1.5, 7, [80, 120, 180]],
  ["Steak végétal", "pro", 220, 15, 12, 12, [80, 100, 150]],
  ["Pizza", "plat", 250, 10, 30, 10, [150, 250, 400]], ["Lasagnes", "plat", 150, 8, 13, 7, [200, 300, 400]], ["Quiche", "plat", 270, 9, 18, 18, [100, 150, 200]],
  ["Hamburger", "plat", 250, 13, 25, 11, [150, 220, 300]], ["Sandwich jambon-beurre", "plat", 280, 12, 35, 10, [150, 200, 250]], ["Couscous garni", "plat", 160, 9, 17, 6, [250, 350, 500]],
  ["Hachis parmentier", "plat", 130, 7, 11, 6.5, [200, 300, 400]], ["Pâtes bolognaise", "plat", 140, 7, 18, 4.5, [250, 350, 450]], ["Chili con carne", "plat", 120, 8, 10, 5, [200, 300, 400]],
  ["Blanquette, bourguignon", "plat", 140, 13, 4, 8, [200, 300, 400]], ["Paella", "plat", 150, 9, 18, 4.5, [250, 350, 450]], ["Sushis, makis", "plat", 150, 6, 28, 2, [100, 200, 300]],
  ["Tartiflette", "plat", 200, 8, 14, 13, [200, 300, 400]], ["Croque-monsieur", "plat", 250, 13, 22, 12, [100, 150, 200]], ["Salade composée", "plat", 110, 6, 8, 6, [200, 300, 400]],
  ["Curry de poulet", "plat", 130, 12, 5, 7, [150, 250, 350]], ["Kebab", "plat", 230, 12, 22, 10, [250, 350, 450]], ["Taboulé", "plat", 150, 3.5, 22, 5.5, [100, 150, 250]],
  ["Crêpe salée complète", "plat", 200, 10, 18, 10, [150, 200, 250]], ["Nuggets", "plat", 250, 15, 16, 14, [80, 120, 180]], ["Wok de nouilles", "plat", 150, 7, 22, 4, [250, 350, 450]],
  ["Yaourt nature", "lai", 60, 4, 4.5, 3, [125, 125, 250]], ["Yaourt aux fruits", "lai", 95, 3.5, 14, 2.5, [125, 125, 250]], ["Fromage blanc", "lai", 75, 7.5, 4, 3.2, [100, 150, 200]],
  ["Fromage à pâte dure (comté…)", "lai", 400, 27, 0, 32, [20, 30, 50]], ["Fromage à pâte molle (camembert…)", "lai", 300, 20, 0, 24, [20, 30, 50]], ["Lait", "lai", 46, 3.2, 4.8, 1.6, [150, 250, 300]],
  ["Pomme", "fru", 52, 0.3, 14, 0.2, [100, 150, 200]], ["Banane", "fru", 89, 1.1, 23, 0.3, [90, 120, 150]], ["Orange, clémentines", "fru", 47, 0.9, 12, 0.1, [100, 150, 200]],
  ["Fraises, fruits rouges", "fru", 32, 0.7, 7.7, 0.3, [80, 125, 200]], ["Raisin", "fru", 70, 0.7, 17, 0.2, [80, 125, 200]], ["Compote sans sucre ajouté", "fru", 55, 0.3, 13, 0.1, [100, 100, 200]],
  ["Salade de fruits", "fru", 55, 0.6, 13, 0.2, [100, 150, 200]], ["Fruits secs (abricots, dattes)", "fru", 240, 3, 55, 0.5, [20, 30, 50]], ["Noix, amandes", "fru", 620, 18, 8, 55, [15, 30, 45]],
  ["Vinaigrette", "gra", 450, 0.5, 3, 48, [10, 15, 30]], ["Mayonnaise", "gra", 700, 1.5, 1, 77, [10, 20, 30]], ["Ketchup", "gra", 110, 1.5, 25, 0.2, [10, 20, 30]],
  ["Beurre", "gra", 745, 0.7, 0.6, 82, [5, 10, 20]], ["Huile", "gra", 900, 0, 0, 100, [5, 10, 15]], ["Crème fraîche", "gra", 300, 2.4, 3, 30, [15, 30, 50]],
  ["Pesto", "gra", 480, 5, 6, 48, [15, 25, 40]],
  ["Gâteau, moelleux", "suc", 400, 5.5, 50, 20, [50, 80, 120]], ["Tarte aux fruits", "suc", 260, 3.5, 35, 12, [80, 120, 150]], ["Chocolat", "suc", 540, 7, 50, 33, [10, 20, 40]],
  ["Glace", "suc", 200, 3.5, 25, 10, [50, 80, 120]], ["Biscuits", "suc", 470, 6, 68, 19, [15, 30, 50]], ["Croissant", "suc", 410, 8, 45, 21, [40, 55, 70]],
  ["Pain au chocolat", "suc", 410, 7.5, 47, 21, [50, 65, 80]], ["Crème dessert", "suc", 130, 3.5, 20, 3.5, [100, 125, 150]], ["Mousse au chocolat", "suc", 230, 5, 25, 12, [60, 90, 120]],
  ["Crêpe sucrée", "suc", 220, 6, 32, 7, [50, 80, 120]], ["Confiture", "suc", 250, 0.4, 62, 0.1, [10, 20, 30]], ["Pâte à tartiner", "suc", 540, 6, 57, 31, [10, 20, 30]],
  ["Soda", "boi", 42, 0, 10.5, 0, [250, 330, 500]], ["Jus de fruits", "boi", 45, 0.6, 10, 0.1, [150, 200, 300]], ["Vin", "boi", 85, 0.1, 2.5, 0, [100, 150, 250]],
  ["Bière", "boi", 43, 0.4, 3.5, 0, [250, 330, 500]], ["Café ou thé sans sucre", "boi", 2, 0.2, 0.3, 0, [100, 200, 300]]
];
const PLATE_GROUPS = [["leg", "🥦", "Légumes"], ["fec", "🍚", "Féculents"], ["pro", "🍗", "Viandes, poissons, œufs"], ["plat", "🍲", "Plats complets"], ["lai", "🥛", "Produits laitiers"],
  ["fru", "🍎", "Fruits"], ["gra", "🧈", "Matières grasses, sauces"], ["suc", "🍰", "Produits sucrés"], ["boi", "🥤", "Boissons"]];

/* ---------- Repères PNNS 4 (adultes) ---------- */
const PNNS = [
  { k: "up", items: [
    ["🥕", "Fruits et légumes", "Au moins 5 par jour (une portion = 80 à 100 g, la taille d'un poing), frais, surgelés ou en conserve."],
    ["🫘", "Légumes secs", "Lentilles, pois chiches, haricots : au moins 2 fois par semaine. Ils peuvent remplacer la viande."],
    ["🌰", "Fruits à coque", "Une petite poignée par jour de noix, amandes, noisettes, non salées."],
    ["🏃", "Activité physique", "Au moins 30 minutes d'activité dynamique par jour, et moins de temps assis."],
    ["🍳", "Fait maison", "Privilégier les plats faits maison pour maîtriser le sel, le sucre et le gras."]] },
  { k: "go", items: [
    ["🌾", "Féculents complets", "Pain, pâtes, riz complets ou aux céréales : au moins 1 fois par jour."],
    ["🐟", "Poissons", "2 fois par semaine, dont 1 poisson gras (sardine, maquereau, saumon)."],
    ["🫒", "Huiles", "Colza, noix et olive au quotidien."],
    ["🥛", "Produits laitiers", "2 par jour (lait, yaourt, fromage) pour un adulte."],
    ["🌿", "Bio et de saison", "Privilégier les aliments de saison, produits localement et si possible bio."]] },
  { k: "down", items: [
    ["🥩", "Viande", "Privilégier la volaille ; limiter les autres viandes (porc, bœuf, veau, agneau) à 500 g par semaine."],
    ["🥓", "Charcuterie", "Pas plus de 150 g par semaine, en privilégiant le jambon blanc."],
    ["🍬", "Produits sucrés", "Limiter les boissons sucrées (pas plus d'un verre par jour, jus de fruits compris), les gâteaux et les céréales sucrées."],
    ["🧂", "Sel", "Réduire le sel : goûter avant de saler, limiter les produits très salés."],
    ["🏭", "Ultra-transformés", "Limiter les produits avec un Nutri-Score D ou E et les produits ultra-transformés."],
    ["🍷", "Alcool", "Pas plus de 2 verres par jour et pas tous les jours, et jamais pendant la grossesse."]] }
];
const PREGNANCY_TIPS = [
  ["🚫", "Zéro alcool", "Aucune consommation d'alcool pendant toute la grossesse, ni pendant l'allaitement."],
  ["🧀", "Fromages", "Éviter les fromages au lait cru (sauf pâtes pressées cuites comme le comté ou l'emmental) et les fromages à pâte molle à croûte fleurie ou lavée (camembert, brie, munster…), même pasteurisés, sauf bien cuits. Retirer la croûte des fromages."],
  ["🍣", "Poissons et fruits de mer", "Pas de poisson cru ou fumé, ni de coquillages crus. Limiter les grands poissons prédateurs (espadon, requin, thon frais)."],
  ["🥩", "Viandes et charcuterie", "Viande bien cuite, pas de charcuterie crue (jambon cru, saucisson, rillettes), pas de foie."],
  ["🥚", "Œufs", "Pas d'œufs crus ni de préparations à base d'œufs crus (mousse, mayonnaise maison, tiramisu)."],
  ["🥬", "Hygiène", "Bien laver fruits, légumes et herbes ; se laver les mains ; nettoyer le réfrigérateur régulièrement (listériose, toxoplasmose)."],
  ["💊", "Folates", "Une supplémentation en acide folique (vitamine B9) est recommandée dès le projet de grossesse. Demander l'avis du médecin ou de la sage-femme."],
  ["☕", "Caféine", "Limiter le café, le thé et les boissons énergisantes."]
];

/* ---------- Calculs ---------- */
function ingInfo(id) { const r = ING[id]; return r ? { id, name: r[0], aisle: r[1], kcal: r[2], p: r[3], g: r[4], l: r[5], unit: r[6], flags: r[7] || "" } : null; }
function recipeNutrition(r) {
  const tot = { kcal: 0, p: 0, g: 0, l: 0 };
  for (const [id, q] of r.i) { const f = ingInfo(id); if (!f) continue; tot.kcal += f.kcal * q / 100; tot.p += f.p * q / 100; tot.g += f.g * q / 100; tot.l += f.l * q / 100; }
  const per = {}; for (const k in tot) per[k] = Math.round(tot[k] / r.s);
  return per;
}
function recipeDiet(r) {
  const fl = r.i.map(([id]) => (ING[id] || [])[7] || "").join("");
  return { vege: !/[mf]/.test(fl), vegan: !/[mfdeh]/.test(fl), glutenFree: !/g/.test(fl), preg: /p/.test(fl) };
}
function qtyText(id, q, factor) {
  const f = ingInfo(id); if (!f) return "";
  const v = q * factor;
  if (id === "sel") return "";
  if (f.unit === "ml") return v >= 1000 ? fmt(v / 1000) + " l" : Math.round(v / 5) * 5 + " ml";
  if (f.unit && f.unit > 0) {
    const n = v / f.unit;
    if (n >= 0.75 || f.unit <= 60) { const r = Math.max(0.5, Math.round(n * 2) / 2); return fmt(r) + " (" + Math.round(v) + " g)"; }
  }
  return v >= 1000 ? fmt(v / 1000) + " kg" : Math.round(v) + " g";
}
function fmt(x) { return (Math.round(x * 10) / 10).toString().replace(".", ","); }

root.KitchenData = { aisleOfCats, aisleOfText, AISLES, ING, RECIPES, PLATE, PLATE_GROUPS, PNNS, PREGNANCY_TIPS, ingInfo, recipeNutrition, recipeDiet, qtyText };
})(typeof window !== "undefined" ? window : globalThis);
