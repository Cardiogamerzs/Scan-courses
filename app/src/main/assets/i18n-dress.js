// Textes du module « Personnalise Sovée » (FR / EN / ES)
(function () {
const add = (lang, o) => Object.assign(window.I18N[lang], o);
const pl = (n, s, p) => n + " " + (n > 1 ? p : s);
add("fr", {
  hw_newDay: "Nouvelle journée : coche tes repères !", hw_challenges: "défis réussis cette semaine", hw_phone: "Sur l'écran d'accueil du téléphone : appui long sur le fond d'écran, puis « Widgets », puis Sovée.",
  hw_edit: "Modifier", hw_arrange: "Modifier l'accueil (ordre et taille des modules)", hw_home: "Accueil", hw_done: "Terminé", hw_help: "Glisse une case pour la déplacer. Touche le bouton du bas pour changer sa taille.",
  hw_size: "Taille", hw_sz_s: "Petit", hw_sz_m: "Moyen", hw_sz_l: "Grand", hw_remove: "Retirer le widget",
  hw_addWidget: "Ajouter un widget", hw_addHelp: "Un widget montre un aperçu du module directement sur l'accueil.", hw_reset: "Disposition d'origine", hw_resetDone: "Accueil remis comme au début",
  hw_points: "points aujourd'hui", hw_shop: "Liste de courses", hw_shopEmpty: "Ta liste est vide 🎉", hw_fridgeEmpty: "Rien à surveiller dans le frigo.",
  hw_late: "dépassé", hw_today: "aujourd'hui", hw_tomorrow: "demain", hw_inDays: d => "dans " + d + " j", hw_cardsEmpty: "Ajoute tes cartes de fidélité.",
  hw_scan: "Scanner un produit", hw_ingredients: "ingrédients", hw_healthEmpty: "Note ton poids ou ta tension.", hw_pregEmpty: "Indique la date du terme.",
  hw_born: "Bébé est là !", hw_sa: "SA", hw_daysLeft: d => "J-" + d + " avant le terme", hw_tri: n => n + (n === 1 ? "er" : "e") + " trimestre", hw_play: "Une petite partie ?",
  dr_title: "Boutique", dr_sub: "Habille Sovée et Sovéa avec tes récompenses", dr_open: "Boutique",
  dr_random: "Au hasard", dr_reset: "Tenue de sport", dr_cat_hand: "En main", dr_cat_pose: "Poses", dr_new: "Nouveau !", dr_won: "Sovée a gagné :",
  dr_st_streak: "jours d'affilée", dr_st_days: "jours avec Sovée", dr_st_eq: "journées 17/17", dr_st_items: "objets",
  dr_cat_sex: "Sovée", dr_cat_hat: "Chapeaux", dr_cat_glasses: "Lunettes", dr_cat_mous: "Moustaches", dr_cat_top: "Hauts",
  dr_cat_pants: "Bas", dr_cat_shoes: "Chaussures", dr_cat_badge: "Badges", dr_cat_color: "Couleur",
  dr_male: "Sovée", dr_female: "Sovéa", dr_sexHelp: "",
  dr_catCount: (a, b) => a + " sur " + b + " gagnés. Touche un objet pour le mettre ou l'enlever.",
  dr_next: "Prochaines récompenses",
  dr_how: "Ouvre Sovée tous les jours, remplis Manger équilibré, scanne, cuisine et réussis les défis : chaque récompense débloque un nouvel objet pour Sovée.",
  dr_nd_free: () => "Offert", dr_nd_days: n => pl(n, "jour", "jours") + " d'utilisation", dr_nd_streak: n => n + " jours d'affilée",
  dr_nd_eq: n => pl(n, "journée", "journées") + " à 17/17 (Manger équilibré)", dr_nd_eqhalf: n => pl(n, "journée", "journées") + " à 9 points ou plus",
  dr_nd_scan: n => pl(n, "produit scanné", "produits scannés"), dr_nd_recipe: n => pl(n, "recette ouverte", "recettes ouvertes"),
  dr_nd_veg: n => pl(n, "recette végétarienne", "recettes végétariennes"), dr_nd_wins: n => pl(n, "semaine de défis réussie", "semaines de défis réussies"),
  dr_nd_shop: n => n + " articles cochés dans la liste de courses", dr_nd_water: n => pl(n, "journée", "journées") + " à 8 verres d'eau",
  dr_nd_move: n => pl(n, "journée", "journées") + " avec une activité physique", dr_nd_fl: n => pl(n, "journée", "journées") + " à 5 fruits et légumes",
  dr_nd_contrib: n => pl(n, "aliment ou composition ajouté", "aliments ou compositions ajoutés"),
  dr_nd_xmas: () => "Ouvrir Sovée pendant les fêtes (1er décembre → 6 janvier)",
  dr_nd_level: (n, name) => "Niveau " + n + (name ? " (" + name + ")" : ""), dr_nd_badge: b => "Badge « " + b + " »", dr_nd_ach: a => "Succès « " + a + " »"
});
add("en", {
  hw_newDay: "New day: tick your goals!", hw_challenges: "challenges won this week", hw_phone: "On your phone's home screen: long-press the wallpaper, then “Widgets”, then Sovée.",
  hw_edit: "Edit", hw_arrange: "Edit the home screen (order and size of modules)", hw_home: "Home screen", hw_done: "Done", hw_help: "Drag a tile to move it. Tap the button at the bottom to change its size.",
  hw_size: "Size", hw_sz_s: "Small", hw_sz_m: "Medium", hw_sz_l: "Large", hw_remove: "Remove widget",
  hw_addWidget: "Add a widget", hw_addHelp: "A widget shows a preview of the module right on the home screen.", hw_reset: "Original layout", hw_resetDone: "Home screen reset",
  hw_points: "points today", hw_shop: "Shopping list", hw_shopEmpty: "Your list is empty 🎉", hw_fridgeEmpty: "Nothing to watch in the fridge.",
  hw_late: "expired", hw_today: "today", hw_tomorrow: "tomorrow", hw_inDays: d => "in " + d + " d", hw_cardsEmpty: "Add your loyalty cards.",
  hw_scan: "Scan a product", hw_ingredients: "ingredients", hw_healthEmpty: "Log your weight or blood pressure.", hw_pregEmpty: "Enter your due date.",
  hw_born: "Baby is here!", hw_sa: "weeks", hw_daysLeft: d => d + " days to go", hw_tri: n => "Trimester " + n, hw_play: "Fancy a game?",
  dr_title: "Shop", dr_sub: "Dress Sovée and Sovéa with your rewards", dr_open: "Shop",
  dr_random: "Random", dr_reset: "Sports outfit", dr_cat_hand: "In hand", dr_cat_pose: "Poses", dr_new: "New!", dr_won: "Sovée won:",
  dr_st_streak: "days in a row", dr_st_days: "days with Sovée", dr_st_eq: "17/17 days", dr_st_items: "items",
  dr_cat_sex: "Sovée", dr_cat_hat: "Hats", dr_cat_glasses: "Glasses", dr_cat_mous: "Moustaches", dr_cat_top: "Tops",
  dr_cat_pants: "Bottoms", dr_cat_shoes: "Shoes", dr_cat_badge: "Badges", dr_cat_color: "Colour",
  dr_male: "Sovée", dr_female: "Sovéa", dr_sexHelp: "",
  dr_catCount: (a, b) => a + " of " + b + " won. Tap an item to put it on or take it off.",
  dr_next: "Next rewards",
  dr_how: "Open Sovée every day, fill in Balanced eating, scan, cook and win the challenges: every reward unlocks a new item for Sovée.",
  dr_nd_free: () => "Free", dr_nd_days: n => n + " day" + (n > 1 ? "s" : "") + " of use", dr_nd_streak: n => n + " days in a row",
  dr_nd_eq: n => n + " day" + (n > 1 ? "s" : "") + " at 17/17 (Balanced eating)", dr_nd_eqhalf: n => n + " day" + (n > 1 ? "s" : "") + " at 9 points or more",
  dr_nd_scan: n => n + " product" + (n > 1 ? "s" : "") + " scanned", dr_nd_recipe: n => n + " recipe" + (n > 1 ? "s" : "") + " opened",
  dr_nd_veg: n => n + " vegetarian recipes", dr_nd_wins: n => n + " challenge week" + (n > 1 ? "s" : "") + " won",
  dr_nd_shop: n => n + " items ticked in the shopping list", dr_nd_water: n => n + " day" + (n > 1 ? "s" : "") + " with 8 glasses of water",
  dr_nd_move: n => n + " day" + (n > 1 ? "s" : "") + " with physical activity", dr_nd_fl: n => n + " day" + (n > 1 ? "s" : "") + " with 5 fruit and veg",
  dr_nd_contrib: n => n + " food or ingredient list added", dr_nd_xmas: () => "Open Sovée during the holidays (1 December → 6 January)",
  dr_nd_level: (n, name) => "Level " + n, dr_nd_badge: b => "Badge “" + b + "”", dr_nd_ach: a => "Achievement “" + a + "”"
});
add("es", {
  hw_edit: "Editar", hw_arrange: "Editar la pantalla de inicio (orden y tamaño de los módulos)", hw_home: "Inicio", hw_done: "Listo", hw_addWidget: "Añadir un widget", hw_sz_s: "Pequeño", hw_sz_m: "Mediano", hw_sz_l: "Grande",
  dr_title: "Tienda", dr_sub: "Viste a Sovée y Sovéa con tus recompensas", dr_open: "Tienda",
  dr_random: "Al azar", dr_reset: "Ropa de deporte", dr_cat_hand: "En la mano", dr_cat_pose: "Poses", dr_new: "¡Nuevo!", dr_won: "Sovée ha ganado:",
  dr_st_streak: "días seguidos", dr_st_days: "días con Sovée", dr_st_eq: "días 17/17", dr_st_items: "objetos",
  dr_cat_hat: "Sombreros", dr_cat_glasses: "Gafas", dr_cat_mous: "Bigotes", dr_cat_top: "Camisetas", dr_cat_pants: "Pantalones",
  dr_cat_shoes: "Zapatos", dr_cat_badge: "Insignias", dr_cat_color: "Color", dr_male: "Sovée", dr_female: "Sovéa",
  dr_next: "Próximas recompensas", dr_nd_streak: n => n + " días seguidos", dr_nd_days: n => n + " días de uso"
});
})();
