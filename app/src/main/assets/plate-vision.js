// Scan d'assiette : correspondance entre les plats reconnus par le modèle du téléphone
// (« AIY food V1 », noms anglais) et les aliments du calcul de calories (KitchenData.PLATE).
// Chaque règle : [expression, nom(s) d'aliment PLATE]. La première règle qui correspond gagne.
(function (root) {
"use strict";
const RULES = [
  // Plats complets
  [/pizza|calzone|pissaladi|flammkuchen|tarte flamb/i, "Pizza"],
  [/lasagn|moussaka|cannelloni/i, "Lasagnes"],
  [/quiche|savory pie|tourte/i, "Quiche"],
  [/burger|cheeseburger|sloppy joe/i, "Hamburger"],
  [/croque|monte cristo|grilled cheese|cheese sandwich|melt sandwich/i, "Croque-monsieur"],
  [/sandwich|sub\b|hoagie|baguette|panini|bocadillo|wrap$|bánh mì|banh mi/i, "Sandwich jambon-beurre"],
  [/couscous|tagine|tajine/i, "Couscous garni"],
  [/shepherd|cottage pie|parmentier|hachis/i, "Hachis parmentier"],
  [/bolognese|spaghetti and meatball|carbonara|amatriciana|spaghetti|penne|fettuccine|tagliatelle|linguine|rigatoni|macaroni|mac and cheese|pasta|gnocchi|ravioli|tortellini/i, "Pâtes bolognaise"],
  [/chili/i, "Chili con carne"],
  [/bourguignon|blanquette|stew|ragout|ragoût|goulash|daube|pot-au-feu|coq au vin|navarin|stroganoff|cassoulet|choucroute/i, "Blanquette, bourguignon"],
  [/paella|jambalaya|risotto|pilaf|biryani|fried rice|jollof/i, "Paella"],
  [/sushi|maki|sashimi|onigiri|poke|chirashi|california roll/i, "Sushis, makis"],
  [/tartiflette|raclette|aligot|gratin/i, "Tartiflette"],
  [/curry|masala|korma|tikka|vindaloo|butter chicken|rogan|dal\b|dhal/i, "Curry de poulet"],
  [/kebab|döner|doner|gyro|shawarma|souvlaki|falafel|tacos? ?fran/i, "Kebab"],
  [/tabbouleh|taboul/i, "Taboulé"],
  [/galette|crêpe|crepe|buckwheat pancake/i, "Crêpe salée complète"],
  [/nugget|chicken finger|chicken tender|popcorn chicken/i, "Nuggets"],
  [/noodle|ramen|pho\b|chow mein|lo mein|pad thai|udon|soba|yakisoba|wok|stir.fr/i, "Wok de nouilles"],
  [/garden salad|green salad|side salad|lettuce|mesclun/i, "Salade verte"],
  [/salade niçoise|nicoise|cobb salad|caesar|chef salad|greek salad|taco salad|pasta salad|potato salad|rice salad|salad/i, "Salade composée"],
  [/burrito|taco|enchilada|quesadilla|fajita|nachos/i, "Kebab"],
  [/hot dog|chili dog|corn dog/i, "Hamburger"],
  // Accompagnements et féculents
  [/fries|frites|chips|potato wedges|home fries|potatoes o'brien/i, "Frites"],
  [/mashed potato|purée|puree|colcannon|champ$/i, "Purée de pommes de terre"],
  [/dauphinois|scalloped potato/i, "Gratin dauphinois"],
  [/baked potato|jacket potato|salt potatoes|boiled potato|potato/i, "Pommes de terre vapeur"],
  [/hash brown|rösti|rosti|sautéed potato|roast potato|patatas bravas/i, "Pommes de terre sautées"],
  [/white rice|steamed rice|rice\b|rice and/i, "Riz blanc cuit"],
  [/lentil/i, "Lentilles cuites"],
  [/hummus|chickpea|chana/i, "Pois chiches cuits"],
  [/bean/i, "Haricots rouges cuits"],
  [/quinoa/i, "Quinoa cuit"],
  [/bread|toast|focaccia|ciabatta|pita|naan|bagel/i, "Pain (baguette)"],
  [/porridge|oatmeal|congee|muesli|granola|cereal/i, "Porridge au lait"],
  // Viandes, poissons, œufs
  [/steak|entrecôte|ribeye|sirloin|bavette|beef|carpaccio|tartare|roast beef|tournedos/i, "Entrecôte, bavette"],
  [/meatball|meatloaf|hamburg steak|salisbury|kofta|kefta|cevapi|ćevapi/i, "Steak haché 15 %"],
  [/fried chicken|chicken wing|buffalo wing|katsu|karaage|schnitzel|escalope|cordon bleu|cutlet|milanese/i, "Escalope de dinde"],
  [/roast chicken|rotisserie|tandoori|chicken/i, "Poulet rôti"],
  [/pork|ham\b|porchetta|spare ?rib|ribs/i, "Rôti de porc"],
  [/sausage|bratwurst|merguez|chorizo|andouillette|boudin/i, "Saucisse grillée"],
  [/salmon|saumon|gravlax/i, "Saumon cuit"],
  [/fish and chips|fish finger|fish stick|fried fish|fish cake/i, "Poisson pané"],
  [/fish|cod|tuna steak|trout|sea bass|sole|hake|halibut|tilapia|mackerel|sardine/i, "Poisson blanc cuit"],
  [/shrimp|prawn|scampi|crab|lobster|mussel|moules|clam|oyster|calamari|squid|seafood/i, "Crevettes"],
  [/omelet|omelette|frittata|tortilla de patatas|spanish omelette|scrambled egg/i, "Omelette"],
  [/egg|oeuf|œuf|shakshuka/i, "Œuf dur ou au plat"],
  [/tofu|tempeh/i, "Tofu"],
  // Légumes
  [/ratatouille|caponata|piperade|lecso/i, "Ratatouille"],
  [/soup|velouté|veloute|gazpacho|minestrone|bisque|chowder|borscht|potage/i, "Soupe de légumes"],
  [/green bean|haricot/i, "Haricots verts"],
  [/broccoli|brocoli/i, "Brocoli"],
  [/spinach|épinard/i, "Épinards"],
  [/mushroom|champignon/i, "Champignons poêlés"],
  [/carrot/i, "Carottes cuites"],
  [/zucchini|courgette/i, "Courgettes"],
  [/tomato/i, "Tomates"],
  [/sea cucumber/i, "Crevettes"],
  [/cucumber|tzatziki/i, "Concombre"],
  [/vegetable|eggplant|aubergine|cabbage|leek|cauliflower|asparagus|pepper|brussels/i, "Poêlée de légumes"],
  [/coleslaw|slaw|crudit/i, "Crudités (carottes râpées…)"],
  // Desserts, fruits, produits laitiers
  [/croissant/i, "Croissant"], [/pain au chocolat|chocolatine/i, "Pain au chocolat"],
  [/pancake|waffle|french toast|crêpe suzette|sweet crêpe/i, "Crêpe sucrée"],
  [/ice cream|gelato|sorbet|sundae|banana split|frozen yogurt|affogato/i, "Glace"],
  [/mousse au chocolat|chocolate mousse/i, "Mousse au chocolat"],
  [/pudding|crème brûlée|creme brulee|flan|custard|panna cotta|crème caramel|tiramisu/i, "Crème dessert"],
  [/tart|pie|clafoutis|crumble|cobbler|strudel/i, "Tarte aux fruits"],
  [/cake|brownie|muffin|cupcake|madeleine|financier|gâteau|gateau|cheesecake|éclair|eclair|profiterole|macaron|donut|doughnut|churro|beignet|baklava/i, "Gâteau, moelleux"],
  [/cookie|biscuit|shortbread/i, "Biscuits"],
  [/chocolate|praline|truffle|fudge/i, "Chocolat"],
  [/yogurt|yoghurt|skyr/i, "Yaourt nature"],
  [/cheese|fromage|camembert|brie|comté|cheddar/i, "Fromage à pâte dure (comté…)"],
  [/fruit salad|macedoine/i, "Salade de fruits"],
  [/banana/i, "Banane"], [/apple|pomme/i, "Pomme"], [/strawberr|raspberr|berr/i, "Fraises, fruits rouges"],
  [/orange|clementine|mandarin/i, "Orange, clémentines"], [/grape/i, "Raisin"],
  // Boissons
  [/coffee|latte|cappuccino|espresso|tea\b/i, "Café ou thé sans sucre"],
  [/juice|smoothie/i, "Jus de fruits"], [/wine/i, "Vin"], [/beer/i, "Bière"], [/soda|cola|lemonade/i, "Soda"]
];

// Trouve l'aliment PLATE (index) pour un nom de plat anglais du modèle, ou -1
function plateIndexFor(label, PLATE) {
  for (const [re, name] of RULES) if (re.test(label)) { const i = PLATE.findIndex(f => f[0] === name); if (i >= 0) return i; }
  return -1;
}

/* À partir des résultats du téléphone ([{crop, labels:[[nom, confiance]…]}…]), propose les aliments de l'assiette.
   Score d'un aliment = meilleure confiance (photo entière comptée plein pot, morceaux un peu moins) ;
   le nombre de morceaux où il apparaît donne la portion (petite / moyenne / grande). */
function guessPlate(results, PLATE) {
  const acc = new Map(), raw = [];
  for (const r of results || []) {
    const w = r.crop === "full" ? 1 : r.crop === "center" ? 0.95 : 0.85;
    (r.labels || []).forEach(([label, conf], rank) => {
      if (r.crop === "full" && rank < 3) raw.push([label, conf]);
      const i = plateIndexFor(label, PLATE); if (i < 0) return;
      const a = acc.get(i) || { i, score: 0, tiles: new Set(), labels: new Set() };
      a.score = Math.max(a.score, conf * w);
      if (conf >= 0.12 && r.crop.startsWith("r")) a.tiles.add(r.crop);
      a.labels.add(label);
      acc.set(i, a);
    });
  }
  const list = [...acc.values()].filter(a => a.score >= 0.12).sort((a, b) => b.score - a.score).slice(0, 5);
  return {
    raw,
    items: list.map(a => {
      const f = PLATE[a.i], n = a.tiles.size;
      const size = n >= 5 ? 2 : n >= 2 ? 1 : n === 1 ? 0 : 1;
      return { i: a.i, g: f[6][size], ai: Math.round(a.score * 100), seen: [...a.labels].slice(0, 2) };
    })
  };
}

root.PlateVision = { RULES, plateIndexFor, guessPlate };
})(window);

// Textes du Scan d'assiette (FR / EN / ES)
(function () {
const add = (lang, o) => window.I18N && window.I18N[lang] && Object.assign(window.I18N[lang], o);
add("fr", {
  pv_module: "Le moteur d'analyse de Google s'installe encore sur ton téléphone (services Google Play). Réessaie dans une minute avec 🔄 Réanalyser.",
  k_plateHonest: "📸 Sovée reconnaît les plats sur la photo et estime les portions et les kcal. Vérifie toujours le résultat : tu peux corriger une portion, retirer ou ajouter un aliment en un geste.",
  pv_looking: "🔎 Sovée regarde ton assiette…", pv_lookingAi: "✨ Analyse précise de ton assiette par l'IA…",
  pv_found: "🤖 Reconnu sur la photo", pv_foundAi: "✨ Reconnu par l'IA", pv_none: "🤔 Je n'ai pas reconnu de plat avec certitude. Ajoute les aliments ci-dessous, ou essaie une photo prise bien au-dessus de l'assiette, avec de la lumière.",
  pv_maybe: "Ça ressemble aussi à :", pv_retry: "🔄 Réanalyser", pv_precise: "✨ Analyse précise (IA)",
  pv_needModel: "Pour reconnaître les plats sans connexion, Sovée a besoin de son « œil » : un fichier de 21 Mo à télécharger une seule fois (de préférence en Wi-Fi).",
  pv_download: "⬇️ Télécharger (21 Mo, une seule fois)", pv_downloading: p => "Téléchargement… " + (p >= 0 ? p + " %" : ""), pv_dlFail: e => "Téléchargement impossible (" + e + "). Vérifie ta connexion et réessaie.",
  pv_fail: "L'analyse de la photo n'a pas marché. Ajoute les aliments ci-dessous.", pv_aiFail: e => "L'analyse par l'IA n'a pas marché (" + e + "). Résultat du téléphone à la place.",
  pv_ai: "IA", pv_auto: "auto", pv_noNative: "La reconnaissance automatique marche dans l'appli Android. Ajoute les aliments ci-dessous.",
  pv_optTitle: "Scan d'assiette", pv_optModelOk: "✅ Reconnaissance sur le téléphone installée (fonctionne sans connexion).", pv_optModelNo: "La reconnaissance sur le téléphone n'est pas encore téléchargée (21 Mo, une seule fois).",
  pv_optAi: "Analyse précise par IA (facultatif)", pv_optAiHelp: "Avec une clé gratuite Google Gemini, chaque photo est analysée par une IA bien plus précise : chaque aliment de l'assiette, son poids estimé et ses kcal. La photo est alors envoyée à Google. Crée ta clé sur aistudio.google.com (bouton « Get API key »), puis colle-la ici.",
  pv_optAiKey: "Clé Gemini", pv_optAiLink: "🔑 Créer ma clé gratuite", pv_optAiOn: "✅ Analyse précise activée", pv_saved: "Enregistré ✓",
  pv_aiPrompt: "Tu es un nutritionniste. Regarde cette photo de repas. Liste chaque aliment visible séparément (par exemple steak, frites, salade, sauce) avec son poids estimé en grammes d'après la taille de l'assiette et des couverts, et ses valeurs nutritionnelles pour 100 g. Réponds en français, uniquement en JSON : {\"plat\":\"nom court du repas\",\"aliments\":[{\"nom\":\"…\",\"grammes\":0,\"kcal_100g\":0,\"proteines_100g\":0,\"glucides_100g\":0,\"lipides_100g\":0,\"groupe\":\"leg|fec|pro|plat|lai|fru|gra|suc|boi\"}],\"remarque\":\"une phrase courte et bienveillante sur l'équilibre du repas\"}. Si ce n'est pas de la nourriture, renvoie {\"aliments\":[]}."
});
add("en", {
  pv_module: "Google's analysis engine is still installing on your phone (Google Play services). Try again in a minute with 🔄 Analyse again.",
  k_plateHonest: "📸 Sovée recognises the dishes in the photo and estimates portions and kcal. Always check the result: you can fix a portion, remove or add a food in one tap.",
  pv_looking: "🔎 Sovée is looking at your plate…", pv_lookingAi: "✨ Precise AI analysis of your plate…",
  pv_found: "🤖 Recognised in the photo", pv_foundAi: "✨ Recognised by AI", pv_none: "🤔 I couldn't recognise a dish for sure. Add the foods below, or try a photo taken from right above the plate, in good light.",
  pv_maybe: "It also looks like:", pv_retry: "🔄 Analyse again", pv_precise: "✨ Precise analysis (AI)",
  pv_needModel: "To recognise dishes offline, Sovée needs its \"eye\": a 21 MB file to download only once (Wi-Fi recommended).",
  pv_download: "⬇️ Download (21 MB, once)", pv_downloading: p => "Downloading… " + (p >= 0 ? p + " %" : ""), pv_dlFail: e => "Download failed (" + e + "). Check your connection and try again.",
  pv_fail: "Photo analysis failed. Add the foods below.", pv_aiFail: e => "AI analysis failed (" + e + "). Using the phone's result instead.",
  pv_ai: "AI", pv_auto: "auto", pv_noNative: "Automatic recognition works in the Android app. Add the foods below.",
  pv_optTitle: "Plate scan", pv_optModelOk: "✅ On-phone recognition installed (works offline).", pv_optModelNo: "On-phone recognition isn't downloaded yet (21 MB, once).",
  pv_optAi: "Precise AI analysis (optional)", pv_optAiHelp: "With a free Google Gemini key, each photo is analysed by a much more precise AI: every food on the plate, its estimated weight and kcal. The photo is then sent to Google. Create your key on aistudio.google.com (\"Get API key\"), then paste it here.",
  pv_optAiKey: "Gemini key", pv_optAiLink: "🔑 Create my free key", pv_optAiOn: "✅ Precise analysis on", pv_saved: "Saved ✓",
  pv_aiPrompt: "You are a nutritionist. Look at this meal photo. List each visible food separately (e.g. steak, fries, salad, sauce) with its estimated weight in grams based on the size of the plate and cutlery, and its nutrition values per 100 g. Answer in English, JSON only: {\"plat\":\"short meal name\",\"aliments\":[{\"nom\":\"…\",\"grammes\":0,\"kcal_100g\":0,\"proteines_100g\":0,\"glucides_100g\":0,\"lipides_100g\":0,\"groupe\":\"leg|fec|pro|plat|lai|fru|gra|suc|boi\"}],\"remarque\":\"one short, kind sentence about the balance of the meal\"}. If it is not food, return {\"aliments\":[]}."
});
add("es", {
  pv_module: "El motor de análisis de Google aún se está instalando en tu teléfono (servicios de Google Play). Vuelve a intentarlo en un minuto con 🔄 Analizar de nuevo.",
  k_plateHonest: "📸 Sovée reconoce los platos de la foto y estima las raciones y las kcal. Revisa siempre el resultado: puedes corregir una ración, quitar o añadir un alimento con un toque.",
  pv_looking: "🔎 Sovée mira tu plato…", pv_lookingAi: "✨ Análisis preciso de tu plato con IA…",
  pv_found: "🤖 Reconocido en la foto", pv_foundAi: "✨ Reconocido por la IA", pv_none: "🤔 No he reconocido ningún plato con seguridad. Añade los alimentos abajo, o prueba una foto tomada justo encima del plato, con buena luz.",
  pv_maybe: "También se parece a:", pv_retry: "🔄 Analizar de nuevo", pv_precise: "✨ Análisis preciso (IA)",
  pv_needModel: "Para reconocer platos sin conexión, Sovée necesita su «ojo»: un archivo de 21 MB que se descarga una sola vez (mejor con Wi-Fi).",
  pv_download: "⬇️ Descargar (21 MB, una vez)", pv_downloading: p => "Descargando… " + (p >= 0 ? p + " %" : ""), pv_dlFail: e => "No se pudo descargar (" + e + "). Revisa tu conexión y vuelve a intentarlo.",
  pv_fail: "El análisis de la foto no funcionó. Añade los alimentos abajo.", pv_aiFail: e => "El análisis con IA no funcionó (" + e + "). Se usa el resultado del teléfono.",
  pv_ai: "IA", pv_auto: "auto", pv_noNative: "El reconocimiento automático funciona en la app Android. Añade los alimentos abajo.",
  pv_optTitle: "Escaneo de plato", pv_optModelOk: "✅ Reconocimiento en el teléfono instalado (funciona sin conexión).", pv_optModelNo: "El reconocimiento en el teléfono aún no está descargado (21 MB, una vez).",
  pv_optAi: "Análisis preciso con IA (opcional)", pv_optAiHelp: "Con una clave gratuita de Google Gemini, cada foto la analiza una IA mucho más precisa: cada alimento del plato, su peso estimado y sus kcal. La foto se envía entonces a Google. Crea tu clave en aistudio.google.com («Get API key») y pégala aquí.",
  pv_optAiKey: "Clave Gemini", pv_optAiLink: "🔑 Crear mi clave gratuita", pv_optAiOn: "✅ Análisis preciso activado", pv_saved: "Guardado ✓",
  pv_aiPrompt: "Eres nutricionista. Mira esta foto de comida. Enumera cada alimento visible por separado (por ejemplo filete, patatas fritas, ensalada, salsa) con su peso estimado en gramos según el tamaño del plato y los cubiertos, y sus valores nutricionales por 100 g. Responde en español, solo en JSON: {\"plat\":\"nombre corto de la comida\",\"aliments\":[{\"nom\":\"…\",\"grammes\":0,\"kcal_100g\":0,\"proteines_100g\":0,\"glucides_100g\":0,\"lipides_100g\":0,\"groupe\":\"leg|fec|pro|plat|lai|fru|gra|suc|boi\"}],\"remarque\":\"una frase corta y amable sobre el equilibrio de la comida\"}. Si no es comida, devuelve {\"aliments\":[]}."
});
})();
