# Fabrique le modèle de Chaud'mot à partir de vecteurs de mots français libres :
#  - fastText Common Crawl français (cc.fr.300, licence CC BY-SA 3.0, Facebook AI Research) : on lit seulement les 250 000 mots les plus fréquents
#  - Lexique 3.83 (lexique.org, licence CC BY-SA 4.0) : dictionnaire des formes françaises et de leurs lemmes
# Sortie : app/src/main/assets/games-heat-model.bin (vecteurs int8) et games-heat-model.js (mots, formes, mots mystères)
import csv, gzip, io, json, math, random, re, sys, unicodedata, urllib.request
import numpy as np

DIM, TOP_FT = 128, 250000
OUT = "app/src/main/assets/"

def get(url):
    print("Téléchargement", url, flush=True)
    return urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"}), timeout=600)

# 1) Lexique
lex = None
for u in ["http://www.lexique.org/databases/Lexique383/Lexique383.tsv", "https://www.lexique.org/databases/Lexique383/Lexique383.tsv",
          "https://raw.githubusercontent.com/chrplr/openlexicon/master/datasets/Lexique383/Lexique383.tsv"]:
    try:
        lex = get(u).read().decode("utf-8"); break
    except Exception as e:
        print("  échec :", e)
if not lex: sys.exit("Lexique introuvable")
rows = list(csv.DictReader(io.StringIO(lex), delimiter="\t"))
print("Lexique :", len(rows), "lignes")
ok_word = re.compile(r"^[a-zàâäçéèêëîïôöùûüÿœæ'-]+$")
lemfreq, forms, formcat = {}, {}, {}
for r in rows:
    o, l, c = r["ortho"].strip(), r["lemme"].strip(), r["cgram"].strip()
    if not ok_word.match(o) or not ok_word.match(l) or " " in o: continue
    f = float(r["freqlemlivres"] or 0) + float(r["freqlemfilms2"] or 0)
    ff = float(r["freqlivres"] or 0) + float(r["freqfilms2"] or 0)
    if c in ("NOM", "VER", "ADJ", "ADV", "ONO"):
        if f > lemfreq.get(l, (0, ""))[0]: lemfreq[l] = (f, c)
    if o not in forms or ff > forms[o][1]: forms[o] = (l, ff)
    if ff > formcat.get(o, ("", -1))[1]: formcat[o] = (c, ff)

# 2) Vecteurs fastText (seulement le début du fichier : les mots les plus fréquents)
want = set(lemfreq)
alt = {l.replace("œ", "oe").replace("æ", "ae"): l for l in want if "œ" in l or "æ" in l}
vecs = {}
resp = get("https://dl.fbaipublicfiles.com/fasttext/vectors-crawl/cc.fr.300.vec.gz")
with gzip.GzipFile(fileobj=resp) as gz:
    for i, line in enumerate(io.TextIOWrapper(gz, encoding="utf-8", errors="ignore")):
        if i == 0: continue
        if i > TOP_FT: break
        w, rest = line.split(" ", 1)
        if w in want and w not in vecs:
            vecs[w] = np.array(rest.split(), dtype=np.float32)
        elif w in alt and alt[w] not in vecs:
            vecs[alt[w]] = np.array(rest.split(), dtype=np.float32)
print("Lemmes avec vecteur :", len(vecs))
words = sorted(vecs, key=lambda w: -lemfreq[w][0])
words = [w for w in words if lemfreq[w][0] >= 0.3][:32000]
M = np.stack([vecs[w] for w in words])
M -= M.mean(0)
# ACP : on garde les DIM directions principales
U, S, Vt = np.linalg.svd(M[:20000], full_matrices=False)
P = M @ Vt[:DIM].T
P /= np.linalg.norm(P, axis=1, keepdims=True) + 1e-9
q = np.clip(np.round(P * 127 / np.abs(P).max() * 1.0), -127, 127).astype(np.int8)
q.tofile(OUT + "games-heat-model.bin")
idx = {w: i for i, w in enumerate(words)}
# Formes fléchies -> lemme (seulement quand le lemme a un vecteur), et formes sans accents
strip = lambda s: "".join(c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn")
fmap, plain = {}, {}
for o, (l, ff) in forms.items():
    if l in idx and o != l: fmap[o] = idx[l]
for w in list(words) + list(fmap):
    s = strip(w)
    if s != w and s not in idx and s not in fmap:
        best = plain.get(s)
        f = lemfreq.get(w, (0,))[0] if w in idx else forms.get(w, ("", 0))[1]
        if not best or f > best[1]: plain[s] = (w, f)
for s, (w, f) in plain.items(): fmap[s] = idx[w] if w in idx else fmap[w]
BLOCK = set()
# Mots mystères : des noms courants de tous les thèmes, du plus simple au plus difficile
CURATED = """pomme chat soleil plage pain voiture neige chien fleur gâteau mer eau lit football piano lion pluie café école noël
avion fromage forêt médecin montagne chocolat bateau lune cuisine trésor abeille hiver cœur pirate musique dragon volcan vacances fusée château
anniversaire robot baleine désert surf boulanger orage cinéma pompier arc-en-ciel livre jardin téléphone chaussure guitare train vélo maison étoile cheval
fraise citron tomate carotte soupe bonbon glace lait œuf poisson pizza crêpe bière vin miel sucre sel beurre confiture salade
oiseau papillon serpent tortue requin dauphin singe éléphant girafe loup renard ours lapin souris cochon vache mouton poule canard grenouille
hôpital maladie vaccin cerveau sang dent oreille main pied œil nez bouche ventre sommeil rêve fatigue santé sport course natation
ordinateur écran internet clavier caméra photo radio télévision lampe électricité moteur machine outil marteau clé porte fenêtre toit escalier
roi reine prince princesse chevalier épée bouclier guerre paix armée soldat bataille trésor carte boussole île océan tempête vague phare
ami famille bébé mariage amour colère joie peur tristesse rire larme cadeau fête danse chanson concert théâtre peinture dessin sculpture
école professeur cahier crayon examen bibliothèque histoire géographie mathématiques science laboratoire planète galaxie comète astronaute
argent banque marché magasin prix travail bureau usine ferme tracteur blé farine moulin vigne village ville pays frontière voyage valise
horloge temps minute matin soir nuit printemps été automne calendrier
""".split()
myst, seen = [], set()
for w in CURATED:
    if w not in idx and w.replace("œ", "oe") in idx: w = w.replace("œ", "oe")
    if w not in idx and w in fmap: w = words[fmap[w]]
    if w in BLOCK: continue
    if w in idx and w not in seen: myst.append(w); seen.add(w)
print("Mystères absents du vocabulaire :", [w for w in CURATED if w not in idx])
# Puis des noms du dictionnaire, du plus courant au plus rare, jusqu'à 5000 : seulement des mots qui sont
# d'abord des noms (pas « marche » ou « joue »), sans trait d'union ni apostrophe
# Mots à ne jamais faire deviner (grossiers, sexuels, violents ou blessants) : c'est un jeu pour toute la famille
BLOCK = set("""mort putain merde flic sein pute salaud connerie bordel meurtre sexe fusil cadavre bombe salope fesse assassin imbécile drogue
esclave ordure connard pistolet couille nègre arabe suicide enfoiré crétin pédé cancer bite abruti massacre torture meurtrier chiotte gonzesse
capote bâtard viol assassinat terroriste esclavage sexualité sida pénis tumeur orgasme prostitution drogué violeur tapette avortement pédale
terrorisme cocaïne branleur vagin tuerie préservatif inceste islam clebs bikini racisme crachat lèpre pédophile pédophilie prostituée héroïne
nazi nazisme juif youpin bougnoule négro gouine tarlouze enculé nichon baise baiseur cul con conne idiot débile vomi morve pisse caca
testicule strip stripteaseuse raciste génocide catin garce poufiasse pétasse grognasse pouffiasse trou-du-cul couilles foutre sperme
érection masturbation pornographie porno lesbienne homo homosexuel tantouze travelo bimbo maîtresse amant amante adultère cocu
overdose shit joint cannabis haschisch héroïnomane camé junkie seringue bourreau guillotine pendaison pendu noyade noyé décapitation
fusillade carnage tueur sadique sadisme psychopathe agonie cercueil enterrement funérailles cimetière deuil veuve veuf orphelin
""".split())
for w in words:
    if len(myst) >= 5000: break
    if w in BLOCK: continue
    if w in seen or lemfreq[w][1] != "NOM" or len(w) < 4 or "-" in w or "'" in w: continue
    if formcat.get(w, ("NOM",))[0] != "NOM": continue
    if idx[w] < 40: continue
    myst.append(w); seen.add(w)
js = "// Modèle de Chaud'mot (généré par tools/heat-model/build.py).\n// Vecteurs : fastText cc.fr.300 (CC BY-SA 3.0, Facebook AI Research), réduits par ACP. Dictionnaire : Lexique 3.83 (CC BY-SA 4.0).\n"
js += "window.SoveeHeatModel = " + json.dumps({"dim": DIM, "words": "|".join(words), "forms": "|".join(k + ":" + str(v) for k, v in fmap.items()), "mystery": myst}, ensure_ascii=False, separators=(",", ":")) + ";\n"
open(OUT + "games-heat-model.js", "w", encoding="utf-8").write(js)
print("Mots :", len(words), "formes :", len(fmap), "mystères :", len(myst))
print("Exemples mystères :", myst[:30])
