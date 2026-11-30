// Pause WC : Chaud'mot. Trouve le mot mystère : plus ta proposition en est proche, plus Sovée a chaud.
// 🥶 Glacial, ❄ Froid, 🌡 Tiède, 🔥 Chaud, 🎯 trouvé : Sovée boit enfin sa bouteille d'eau !
(function () {
"use strict";
const SG = window.SoveeGames;
SG.text({
  ht_title: "Chaud'mot", ht_sub: "Plus tu approches du mot, plus Sovée a chaud", ht_ph: "Propose un mot…", ht_go: "Proposer",
  ht_help: "Trouve le mot mystère ! Propose des mots : plus tu t'approches, plus j'ai chaud 🥵 Quand tu le trouves, je bois ma bouteille d'eau 💧",
  ht_tiers: ["Glacial", "Froid", "Tiède", "Chaud", "100 %"], ht_icons: ["🥶", "❄️", "🌡️", "🔥", "🎯"],
  ht_say: [["Brrr, je gèle 🥶", "Aucun rapport, je grelotte…", "Glacial ! Mets-moi une écharpe 🧣"], ["Il fait frais par ici ❄️", "C'est encore loin…", "Un peu froid tout ça"], ["Ça se réchauffe 🌡️", "Tu te rapproches !", "Tiède, continue !"], ["Je transpire ! 🔥", "Très chaud, tu y es presque 🥵", "Brûlant !"]],
  ht_unknown: "Ce mot n'est pas dans mon dictionnaire 🤔 Vérifie l'orthographe.", ht_dup: "Tu l'as déjà proposé 😉", ht_win: (w, n) => "Bravo ! Le mot était « " + w + " », trouvé en " + n + " essais 💧",
  ht_hint: "Indice", ht_hintSay: x => "Ça a un rapport avec : « " + x + " » 💡", ht_noHint: "Plus d'indice pour ce mot !", ht_give: "Abandonner", ht_gave: w => "Le mot était « " + w + " ». On passe au suivant ?",
  ht_tries: n => n + (n > 1 ? " essais" : " essai"), ht_best: "Meilleur", ht_found: n => n + (n > 1 ? " mots trouvés" : " mot trouvé"), ht_lib: n => "Bibliothèque de " + n + " mots", ht_nextW: "Mot suivant", ht_newW: "Nouveau mot", ht_fr: "", ht_loading: "Sovée ouvre son dictionnaire…", ht_fail: "Le dictionnaire n'a pas pu s'ouvrir 😕"
}, {
  ht_title: "Chaud'mot", ht_sub: "The closer you get, the hotter Sovée feels", ht_ph: "Type a French word…", ht_go: "Guess",
  ht_help: "Find the mystery word (in French)! The closer you get, the hotter I feel 🥵 When you find it, I drink my water bottle 💧",
  ht_tiers: ["Freezing", "Cold", "Warm", "Hot", "100 %"], ht_icons: ["🥶", "❄️", "🌡️", "🔥", "🎯"],
  ht_say: [["Brrr, I'm freezing 🥶", "Nothing to do with it…", "Freezing! Get me a scarf 🧣"], ["Chilly around here ❄️", "Still far away…", "A bit cold"], ["Warming up 🌡️", "Getting closer!", "Warm, keep going!"], ["I'm sweating! 🔥", "Very hot, almost there 🥵", "Burning!"]],
  ht_unknown: "I don't know that word 🤔 Try a more common one.", ht_dup: "Already tried 😉", ht_win: (w, n) => "Well done! The word was “" + w + "”, found in " + n + " tries 💧",
  ht_hint: "Hint", ht_hintSay: x => "It's related to: “" + x + "” 💡", ht_noHint: "No more hints for this word!", ht_give: "Give up", ht_gave: w => "The word was “" + w + "”. Next one?",
  ht_tries: n => n + (n > 1 ? " tries" : " try"), ht_best: "Best", ht_found: n => n + (n > 1 ? " words found" : " word found"), ht_lib: n => "Library of " + n + " words", ht_nextW: "Next word", ht_newW: "New word", ht_fr: "Words are in French for now.", ht_loading: "Sovée is opening his dictionary…", ht_fail: "The dictionary couldn't be opened 😕"
});
const H = () => window.SoveeHeat;
const LIST = () => H() ? H().mystery() : [];
const maxL = () => LIST().length || 5000;
// Bibliothèque de mots : on tire un mot pas encore trouvé, d'abord parmi les plus courants
const found = () => SG.get("heat:found", []);
function pickNext() {
  const N = LIST().length; if (!N) return 1;
  let F = found(); if (F.length >= N) { F = []; SG.set("heat:found", F); }
  const seen = new Set(F), win = Math.min(N, F.length + 300), cand = [];
  for (let i = 1; i <= win; i++) if (!seen.has(i)) cand.push(i);
  if (!cand.length) for (let i = 1; i <= N; i++) if (!seen.has(i)) cand.push(i);
  return cand[Math.floor(Math.random() * cand.length)];
}
const deg = s => s >= 100 ? 100 : Math.round(-30 + s * 1.25);
let g = null;
const save = () => SG.set("heat:game", g);
const fresh = n => { g = { v: 3, lvl: n || pickNext(), guesses: [], hints: 0, won: false, gave: false }; save(); };

// Sovée selon la température : bleu et gelé, frileux, normal, rouge et en sueur, ou en train de boire
function heatSovee(art, tr, size) {
  const mood = ["sad", "wow", "happy", "laugh", "cheer"][tr], arms = ["down", "down", "wave", "up", "thumb"][tr];
  let deco = "";
  if (tr === 0) deco = '<i class="hsf a">❄</i><i class="hsf b">❄</i><i class="hsf c">❄</i><i class="hsice">🧣</i>';
  else if (tr === 1) deco = '<i class="hsf a">❄</i><i class="hsf c">❄</i>';
  else if (tr === 3) deco = '<i class="hsd a">💦</i><i class="hsd b">💧</i><i class="hsw"></i>';
  else if (tr === 4) deco = '<i class="hsbot">' + art.bottle(Math.round(size * 0.5)) + '</i><i class="hsd a">💧</i>';
  return '<span class="hs t' + tr + '" style="--hs:' + size + 'px">' + art.hero({ size, mood, arms, glasses: tr >= 2 && tr < 4, legs: false }) + deco + "</span>";
}

SG.add({
  key: "heat", color: "linear-gradient(135deg,#4dabf7,#ff922b 60%,#e8333a)", title: () => SG.t("ht_title"), sub: () => SG.t("ht_sub"),
  info: () => found().length ? "🏆 " + SG.t("ht_found", found().length) : "",
  render(S, G) {
    const { h, t, art, sfx } = G;
    if (!H()) return;
    // Le dictionnaire se charge une fois (quelques dixièmes de seconde)
    if (!H().ready()) {
      S.main.append(h("div", { className: "htload" }, h("span", { innerHTML: art.hero({ size: 80, mood: "wink", arms: "wave" }) }), h("p", { textContent: t("ht_loading") })));
      H().load().then(() => G.rerender(), e => { console.error(e); S.main.textContent = t("ht_fail"); });
      return;
    }
    if (!g) g = SG.get("heat:game", null);
    if (!g || g.v !== 3 || !g.lvl || g.lvl > maxL()) fresh();
    const mystery = () => LIST()[g.lvl - 1];
    const talk = S.talk;
    // En-tête : Sovée qui a chaud (ou froid), le niveau et le meilleur essai
    const hero = h("div", { className: "htsov" });
    const info = h("div", { className: "htinfo" });
    const top = h("div", { className: "httop" }, hero, info);
    const form = h("form", { className: "htform" });
    const input = h("input", { type: "text", className: "htin", placeholder: t("ht_ph"), autocomplete: "off", autocapitalize: "none", spellcheck: false });
    input.setAttribute("autocorrect", "off");
    const go = h("button", { type: "submit", className: "btn primary htgo", textContent: t("ht_go") });
    form.append(input, go);
    const last = h("div", { className: "htlast" });
    const list = h("div", { className: "htlist" });
    const best = () => g.guesses.reduce((m, x) => Math.max(m, x.s), 0);
    function row(x, isLast) {
      const tr = H().tier(x.s);
      const r = h("div", { className: "htrow t" + tr + (isLast ? " new" : "") });
      r.innerHTML = '<span class="htico">' + heatSovee(art, tr, 30) + '</span><b class="htw"></b><span class="htdeg">' + deg(x.s) + '°</span><span class="htbar"><i style="width:' + Math.max(3, x.s) + '%"></i></span><span class="httier">' + t("ht_icons")[tr] + " " + t("ht_tiers")[tr] + "</span>";
      r.querySelector(".htw").textContent = H().pretty(x.w);
      return r;
    }
    function draw(newW) {
      const b = best(), tr = g.won ? 4 : H().tier(b);
      hero.innerHTML = heatSovee(art, tr, 92);
      info.innerHTML = "";
      info.append(h("span", { className: "gpill", textContent: "🏆 " + t("ht_found", found().length) }),
        h("div", { className: "htbig t" + tr, textContent: (g.guesses.length ? deg(g.won ? 100 : b) + "°" : "?") }),
        h("small", { textContent: t("ht_best") + " : " + t("ht_icons")[tr] + " " + t("ht_tiers")[tr] + " · " + t("ht_tries", g.guesses.length) }));
      last.innerHTML = ""; list.innerHTML = "";
      const lastG = newW ? g.guesses.find(x => x.w === newW) : null;
      if (lastG) last.append(row(lastG, true));
      g.guesses.slice().sort((a, b2) => b2.s - a.s).forEach(x => list.append(row(x, x === lastG)));
      input.disabled = go.disabled = g.won;
    }
    function propose(raw) {
      if (g.won) return;
      const r = H().score(raw, mystery());
      if (!r) { sfx("bad"); talk.say(t("ht_unknown"), "wow", "down"); shake(); return; }
      if (g.guesses.some(x => x.w === r.w)) { sfx("tap"); talk.say(t("ht_dup"), "wink", "thumb"); draw(r.w); return; }
      g.guesses.push(r); input.value = "";
      const tr = H().tier(r.s);
      if (r.s >= 100) return win();
      sfx(tr >= 3 ? "good" : tr === 2 ? "letter" : "bad");
      talk.say(SG.pick(t("ht_say")[tr]), ["sad", "wow", "happy", "laugh"][tr], tr >= 2 ? "up" : "down");
      save(); draw(r.w);
    }
    function shake() { form.classList.remove("shake"); void form.offsetWidth; form.classList.add("shake"); }
    form.onsubmit = e => { e.preventDefault(); propose(input.value); };
    function win() {
      g.won = true; save(); draw(mystery());
      SG.win("heat"); sfx("win");
      const n = g.guesses.length, st = Math.max(1, (n <= 8 ? 3 : n <= 20 ? 2 : 1) - g.hints);
      const F = found(); if (!F.includes(g.lvl)) { F.push(g.lvl); SG.set("heat:found", F); }
      talk.say(t("ht_win", H().pretty(mystery()), n) + " " + "⭐".repeat(st), "cheer", "thumb");
      hero.classList.add("drink"); G.confetti(S.scr);
      // Pas de niveaux : un nouveau mot de la bibliothèque arrive tout seul
      setTimeout(() => G.finish({ won: true, title: "🎯 " + H().pretty(mystery()), text: t("ht_win", H().pretty(mystery()), n) + " " + "⭐".repeat(st), auto: 2600,
        art: heatSovee(art, 4, 96), again: () => { fresh(); G.rerender(); } }), 1600);
    }
    const hint = G.btn("💡 " + t("ht_hint"), () => {
      if (g.won) return;
      const cl = H().clues(mystery());
      if (g.hints >= Math.min(3, cl.length)) { talk.say(t("ht_noHint"), "wow", "down"); return; }
      const x = cl[g.hints]; g.hints++; save(); sfx("good");
      talk.say(t("ht_hintSay", x), "wink", "thumb");
    });
    const give = G.btn("🏳️ " + t("ht_give"), () => {
      if (g.won || g.gave) return;
      g.gave = true; save(); sfx("lose");
      talk.say(t("ht_gave", H().pretty(mystery())), "sad", "down");
      setTimeout(() => G.finish({ won: false, title: "🏳️ " + H().pretty(mystery()), text: t("ht_gave", H().pretty(mystery())), againLabel: t("ht_nextW"),
        art: heatSovee(art, 0, 96), again: () => { fresh(); G.rerender(); } }), 900);
    });
    S.options = sh => {
      sh.append(h("p", { className: "sub", textContent: "📚 " + t("ht_lib", maxL()) + " · 🏆 " + t("ht_found", found().length) }));
      if (t("ht_fr")) sh.append(h("p", { className: "sub", textContent: t("ht_fr") }));
    };
    S.fresh = () => { fresh(); G.rerender(); };
    S.main.append(top, form, last, list);
    S.bar.append(hint, give);
    draw();
    talk.say(g.won ? t("ht_win", H().pretty(mystery()), g.guesses.length) : t("ht_help"), g.won ? "cheer" : "happy", "wave");
  }
});
})();
