// Pause WC : vocabulaire de Chaud'mot. Chaque mot est décrit par des idées (étiquettes) ;
// deux mots sont « proches » quand ils partagent beaucoup d'idées rares. Une étiquette qui est aussi un mot crée un lien direct.
// Format : mot|étiquettes séparées par des espaces (sans accents, en minuscules).
window.SoveeHeatWords = `
pomme|fruit nourriture arbre rouge vert sucre verger dessert tarte
poire|fruit nourriture arbre vert sucre verger dessert
banane|fruit nourriture jaune sucre tropical singe dessert
fraise|fruit nourriture rouge sucre ete jardin dessert
cerise|fruit nourriture rouge sucre arbre ete noyau
orange|fruit nourriture couleur agrume vitamine jus hiver
citron|fruit nourriture jaune agrume acide jus vitamine
raisin|fruit nourriture vigne vin grappe sucre automne
ananas|fruit nourriture tropical sucre jaune jus
mangue|fruit nourriture tropical sucre noyau
melon|fruit nourriture ete sucre jardin
pasteque|fruit nourriture ete eau rouge vert jardin
kiwi|fruit nourriture vert vitamine oiseau
peche|fruit nourriture ete noyau sucre arbre poisson mer
abricot|fruit nourriture ete noyau orange arbre
carotte|legume nourriture orange jardin lapin racine soupe
tomate|legume fruit nourriture rouge jardin salade ete sauce
salade|legume nourriture vert jardin repas feuille
pomme_de_terre|legume nourriture terre frite puree racine
patate|legume nourriture terre frite puree racine
frite|nourriture pomme_de_terre huile sale repas fastfood
puree|nourriture pomme_de_terre repas enfant
courgette|legume nourriture vert jardin ete ratatouille
aubergine|legume nourriture violet jardin ete ratatouille
oignon|legume nourriture cuisine larme soupe
ail|legume nourriture cuisine odeur sauce vampire
chou|legume nourriture vert jardin soupe hiver
poireau|legume nourriture vert soupe hiver jardin
haricot|legume nourriture vert jardin graine
petit_pois|legume nourriture vert jardin graine
champignon|nourriture foret automne cueillette
soupe|nourriture repas chaud legume cuisine hiver bol
pain|nourriture boulangerie cereale ble matin repas
croissant|nourriture boulangerie matin beurre france petit_dejeuner
baguette|nourriture boulangerie pain france ble
gateau|nourriture dessert sucre anniversaire fete four chocolat
chocolat|nourriture sucre dessert cacao gourmandise paques
bonbon|nourriture sucre gourmandise enfant
glace|nourriture dessert froid sucre ete eau
miel|nourriture sucre abeille jaune
confiture|nourriture sucre fruit petit_dejeuner tartine
sucre|nourriture blanc dessert gourmandise
sel|nourriture blanc cuisine mer sale
poivre|nourriture cuisine epice noir
fromage|nourriture laitage vache france lait repas
lait|boisson laitage vache blanc petit_dejeuner enfant
yaourt|nourriture laitage lait dessert
beurre|nourriture laitage lait cuisine tartine
oeuf|nourriture poule cuisine paques petit_dejeuner
viande|nourriture repas boucher animal proteine
poulet|nourriture viande poule ferme repas oiseau
steak|nourriture viande boeuf repas grill
jambon|nourriture viande cochon sandwich
saucisse|nourriture viande cochon grill barbecue
poisson|nourriture mer animal eau peche
pates|nourriture italie cereale repas sauce
riz|nourriture cereale asie repas grain
pizza|nourriture italie four fromage fastfood repas
hamburger|nourriture fastfood viande pain repas
sandwich|nourriture pain repas pique_nique
crepe|nourriture dessert bretagne sucre chandeleur
cafe|boisson chaud matin tasse energie
the|boisson chaud tasse feuille angleterre
eau|boisson liquide riviere mer pluie vie soif bouteille
bouteille|objet eau boisson verre plastique soif
jus|boisson fruit orange matin
vin|boisson alcool raisin vigne rouge france
biere|boisson alcool cereale mousse fete
soda|boisson sucre bulle fastfood
soif|eau boisson besoin chaleur bouteille
faim|nourriture besoin repas ventre
repas|nourriture table famille midi soir cuisine
petit_dejeuner|repas matin pain cafe croissant
cuisine|maison piece repas four casserole cuisinier
four|cuisine chaud gateau pain pizza appareil
frigo|cuisine froid appareil nourriture
casserole|cuisine objet chaud ustensile
fourchette|cuisine objet couvert repas table
couteau|cuisine objet couvert couper lame
assiette|cuisine objet repas table vaisselle
verre|objet boisson table transparent vaisselle
table|meuble maison repas bois
chaise|meuble maison bois assis
canape|meuble maison salon assis confort
lit|meuble maison chambre dormir nuit
maison|habitation famille toit porte ville
appartement|habitation ville immeuble
chateau|habitation roi histoire pierre tour princesse
cabane|habitation bois foret enfant
porte|maison entree cle ouvrir
fenetre|maison verre lumiere ouvrir
toit|maison haut pluie tuile
cle|objet porte ouvrir serrure
lampe|objet lumiere electricite maison nuit
bougie|objet lumiere feu flamme anniversaire
miroir|objet reflet verre maison
telephone|objet technologie appel ecran
ordinateur|technologie ecran clavier internet travail jeu_video
ecran|technologie television ordinateur image
television|technologie ecran film maison salon
internet|technologie ordinateur reseau
robot|technologie machine science metal
voiture|transport route moteur roue conduire
velo|transport roue sport pedale route
moto|transport roue moteur vitesse route
camion|transport route moteur roue livraison
bus|transport route ville passager
train|transport rail gare voyage vitesse
metro|transport ville souterrain rail
avion|transport ciel voyage aeroport vacances pilote
bateau|transport mer eau voyage port voile
fusee|transport espace ciel science vitesse
route|transport voiture voyage
gare|train voyage ville batiment
aeroport|avion voyage vacances batiment
voyage|vacances transport pays valise aventure
vacances|repos ete plage voyage soleil liberte
valise|objet voyage vacances bagage
passeport|papier voyage pays frontiere
carte|papier voyage chemin jeu
plage|mer sable ete vacances soleil baignade
mer|eau sel bleu poisson plage bateau vague ocean
ocean|eau sel bleu mer poisson immense vague
vague|mer eau surf plage ocean
riviere|eau nature poisson courant pont
lac|eau nature calme poisson
pluie|meteo eau nuage ciel parapluie mouille
neige|meteo hiver froid blanc montagne ski flocon
nuage|meteo ciel blanc pluie
soleil|meteo ciel chaud lumiere jaune ete etoile jour
orage|meteo ciel eclair tonnerre pluie
vent|meteo air souffle tempete
arc_en_ciel|meteo ciel couleur pluie soleil
ciel|haut bleu nuage oiseau etoile air
etoile|ciel nuit espace lumiere briller
lune|ciel nuit espace astre
planete|espace astre terre science
terre|planete monde sol nature
espace|science astronaute fusee etoile planete univers
astronaute|metier espace fusee science
montagne|nature haut neige ski randonnee sommet
foret|nature arbre bois animal randonnee
arbre|nature plante bois feuille foret
fleur|nature plante jardin couleur printemps parfum abeille
rose|fleur rouge amour epine parfum couleur
herbe|nature plante vert jardin pre
jardin|nature plante fleur legume maison
feuille|arbre plante vert automne papier
printemps|saison fleur nature mars
ete|saison chaud soleil vacances plage
automne|saison feuille pluie champignon
hiver|saison froid neige noel
froid|temperature hiver glace neige frisson
chaud|temperature ete soleil feu chaleur
chaleur|temperature chaud soleil ete transpiration
glacon|froid eau glace boisson
feu|chaud flamme lumiere danger pompier bois
volcan|montagne feu lave nature danger
desert|sable chaud sec chameau soleil
sable|plage desert grain chateau
chat|animal mammifere domestique maison poil griffe souris miauler
chien|animal mammifere domestique maison poil aboyer os fidele
lapin|animal mammifere domestique carotte oreille paques
souris|animal mammifere petit fromage chat rongeur ordinateur
cheval|animal mammifere ferme galop course selle
vache|animal mammifere ferme lait herbe
cochon|animal mammifere ferme rose boue jambon
mouton|animal mammifere ferme laine blanc
poule|animal oiseau ferme oeuf
canard|animal oiseau ferme eau mare
oiseau|animal plume voler ciel nid aile
aigle|animal oiseau rapace montagne voler
hibou|animal oiseau nuit foret
lion|animal mammifere sauvage afrique savane roi felin crinière
tigre|animal mammifere sauvage felin rayure asie
elephant|animal mammifere sauvage afrique trompe gros
girafe|animal mammifere sauvage afrique cou grand
singe|animal mammifere sauvage banane arbre jungle
ours|animal mammifere sauvage foret miel montagne hiberner
loup|animal mammifere sauvage foret meute hurler
renard|animal mammifere sauvage foret roux ruse
dauphin|animal mammifere mer intelligent nager
baleine|animal mammifere mer ocean gros
requin|animal poisson mer dent danger
tortue|animal reptile carapace lent mer
serpent|animal reptile danger venin
crocodile|animal reptile riviere dent danger afrique
grenouille|animal amphibien mare sauter vert
abeille|animal insecte miel fleur piquer jaune
fourmi|animal insecte petit travail colonie
papillon|animal insecte aile couleur fleur
araignee|animal insecte toile peur
dinosaure|animal prehistoire disparu reptile fossile
corps|humain sante tete coeur bras jambe
tete|corps cerveau visage cheveux
coeur|corps organe sang amour vie battement cardiologue sante
cerveau|corps organe tete pensee intelligence
sang|corps rouge coeur veine vie
main|corps doigt bras toucher
pied|corps jambe marcher chaussure
oeil|corps visage voir regarder
bouche|corps visage manger parler dent
dent|corps bouche manger dentiste blanc
ventre|corps faim estomac repas
sante|corps medecin forme hopital sport
medecin|metier sante hopital soigner maladie
cardiologue|metier medecin coeur sante hopital
infirmier|metier sante hopital soigner
hopital|sante medecin maladie batiment soigner
maladie|sante medecin fievre virus
fievre|maladie chaud temperature sante
medicament|sante pharmacie maladie soigner
vaccin|sante medecin piqure maladie science
sport|activite effort ballon match equipe sante
football|sport ballon equipe match but stade
tennis|sport balle raquette match filet
rugby|sport ballon equipe match ovale
natation|sport eau piscine nager
piscine|eau nager natation ete baignade
ski|sport neige montagne hiver glisser
surf|sport vague mer planche plage glisser
course|sport courir vitesse effort
match|sport equipe victoire stade
ballon|sport jeu rond football enfant
jeu|amusement loisir enfant gagner regle
jeu_video|jeu ecran console manette loisir ordinateur
echecs|jeu plateau roi reine strategie reflexion
puzzle|jeu piece reflexion image
carte_a_jouer|jeu as roi reine
musique|art son chanson instrument concert
chanson|musique voix chanteur paroles
piano|musique instrument touche clavier
guitare|musique instrument corde concert
tambour|musique instrument rythme bruit
concert|musique scene spectacle public
danse|art musique mouvement fete
cinema|art film ecran spectacle salle
film|cinema ecran histoire acteur television
livre|lecture papier histoire page ecole
histoire|livre recit passe conte
conte|histoire enfant livre princesse dragon
dragon|monstre feu legende conte aile
princesse|roi chateau conte couronne
roi|chef couronne chateau reine pouvoir echecs
reine|chef couronne chateau roi echecs
couronne|roi reine tete or
pirate|bateau mer tresor sabre aventure one_piece
tresor|or richesse pirate coffre cache
coffre|objet tresor boite cache
or|metal richesse jaune tresor bijou
argent|metal richesse banque payer piece
banque|argent travail batiment
magasin|commerce acheter vendeur ville
marche|commerce acheter fruit legume ville
travail|metier bureau argent effort
bureau|travail meuble ordinateur
ecole|enfant apprendre classe maitresse livre
professeur|metier ecole apprendre classe
cahier|ecole papier ecrire
crayon|ecole ecrire dessin objet
dessin|art crayon image enfant
peinture|art couleur tableau pinceau mur
couleur|rouge bleu vert jaune peinture arc_en_ciel
rouge|couleur sang feu coeur amour fraise
bleu|couleur ciel mer
vert|couleur nature herbe feuille
jaune|couleur soleil citron banane
noir|couleur nuit ombre
blanc|couleur neige lait nuage
nuit|sombre lune etoile dormir noir
jour|lumiere soleil matin
matin|jour reveil petit_dejeuner cafe
dormir|nuit lit repos reve fatigue
reve|dormir nuit imagination
famille|parent enfant maison amour
enfant|famille jeune ecole jeu bebe
bebe|enfant famille naissance petit biberon
naissance|bebe famille vie joie
maman|famille parent amour bebe
papa|famille parent amour bebe
amour|coeur emotion couple mariage tendresse
mariage|amour couple fete bague
ami|amitie relation fidele
fete|joie musique danse anniversaire celebration
anniversaire|fete gateau bougie cadeau age
cadeau|fete surprise noel anniversaire paquet
noel|fete hiver cadeau sapin decembre neige
joie|emotion bonheur rire sourire fete
rire|emotion joie humour sourire
peur|emotion danger frisson nuit
colere|emotion rouge cri
tristesse|emotion larme pleurer
larme|oeil tristesse pleurer eau
police|metier loi securite voleur
voleur|police loi crime cache
pompier|metier feu secours camion
cuisinier|metier cuisine repas restaurant
restaurant|repas cuisinier table commerce
boulanger|metier pain boulangerie matin
pilote|metier avion voiture vitesse
marin|metier mer bateau voile
agriculteur|metier ferme champ legume tracteur
ferme|campagne animal agriculteur vache champ
champ|campagne ferme herbe ble
ble|cereale champ pain farine
farine|cereale ble pain gateau blanc
ville|habitation rue immeuble voiture monde
paris|ville france capitale tour
france|pays europe paris baguette
pays|nation frontiere monde carte
monde|terre pays planete
temps|horloge heure passe futur
horloge|objet temps heure aiguille
heure|temps horloge minute
science|recherche laboratoire experience savoir
laboratoire|science experience recherche
electricite|energie courant lumiere lampe
energie|force electricite soleil effort
lumiere|soleil lampe jour briller
musee|art tableau culture visite
photo|image souvenir appareil
telephone_portable|technologie telephone ecran appel
`;
// Mots mystères, du plus simple au plus difficile (60 niveaux)
window.SoveeHeatMystery = ["pomme", "chat", "soleil", "plage", "pain", "voiture", "neige", "chien", "fleur", "gateau",
  "mer", "eau", "lit", "football", "piano", "lion", "pluie", "cafe", "ecole", "noel",
  "avion", "fromage", "foret", "medecin", "montagne", "chocolat", "bateau", "lune", "cuisine", "tresor",
  "abeille", "hiver", "coeur", "pirate", "musique", "dragon", "volcan", "vacances", "fusee", "chateau",
  "anniversaire", "robot", "baleine", "desert", "surf", "boulanger", "orage", "cinema", "pompier", "arc_en_ciel",
  "echecs", "bebe", "cardiologue", "horloge", "dinosaure", "papillon", "glace", "amour", "jeu_video", "sport"];
