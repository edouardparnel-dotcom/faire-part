// Une scène 3D pour une autre fête que le mariage (demande, 27/12) : anniversaire, baptême, baby shower, gender reveal, naissance.
// Chargé seulement pour ces fêtes (?fete=… en démonstration, evt.type dans une vraie invitation). Branchement : animations-3d/objets/fete3d.py.
const FETES = {
  anniversaire: { nom: "Anniversaire", mot: "compte sur vous", aux: "aux organisateurs", des: "des organisateurs", les: "les organisateurs", la: "la fête",
    demo: { titre: "Les 50 ans de Nadia", photo: "anniversaire.jpg", surprise: "anniversaire-surprise.jpg", heure: "20 h 00", jour: "Samedi 15 mai 2027", date: "15 · 05 · 2027", iso: "2027-05-15T20:00:00+02:00", repondre: "avant le 15 avril 2027", merci: "La fête commence avec vous",
      prog: [["20 h 00", "Tout le monde est là"], ["20 h 30", "Surprise !"], ["21 h 00", "Dîner"], ["22 h 30", "Les bougies"], ["23 h 00", "La piste est à vous"]] } },
  bapteme: { nom: "Baptême", mot: "son grand jour", aux: "aux parents", des: "des parents", les: "les parents", la: "la journée",
    demo: { titre: "Baptême d’Alma", photo: "bapteme.jpg", surprise: "bapteme-surprise.jpg", heure: "11 h 00", jour: "Dimanche 6 juin 2027", date: "06 · 06 · 2027", iso: "2027-06-06T11:00:00+02:00", repondre: "avant le 10 mai 2027", merci: "Merci de veiller sur elle",
      prog: [["11 h 00", "La cérémonie"], ["12 h 00", "Photos de famille"], ["12 h 30", "Déjeuner"], ["15 h 00", "Le gâteau et les dragées"], ["16 h 00", "Les mots pour Alma"]],
      tenue: ["Tenue claire", "Des couleurs douces, et des chaussures pour jouer dans le jardin."] } },
  baby: { nom: "Baby shower", mot: "un petit cœur arrive", aux: "aux organisateurs", des: "des organisateurs", les: "les organisateurs", la: "la fête",
    demo: { titre: "Baby shower de Clara", photo: "baby.jpg", surprise: "baby-surprise.jpg", heure: "15 h 00", jour: "Samedi 10 avril 2027", date: "10 · 04 · 2027", iso: "2027-04-10T15:00:00+02:00", repondre: "avant le 25 mars 2027", merci: "Merci d’entourer Clara",
      prog: [["15 h 00", "Clara arrive, chut"], ["15 h 30", "Les jeux"], ["16 h 30", "Le goûter"], ["17 h 30", "Les cadeaux"]],
      tenue: ["Tout en douceur", "Une touche de blanc ou de pastel, et de quoi être à l’aise."] } },
  gender: { nom: "Fille ou garçon ?", aux: "aux futurs parents", des: "des futurs parents", les: "les futurs parents", la: "la fête",
    demo: { titre: "Inès & Karim", photo: "gender.jpg", surprise: "gender-surprise.jpg", heure: "16 h 00", jour: "Samedi 5 juin 2027", date: "05 · 06 · 2027", iso: "2027-06-05T16:00:00+02:00", repondre: "avant le 20 mai 2027", merci: "Votre pronostic compte",
      prog: [["16 h 00", "Accueil et derniers votes"], ["17 h 00", "La révélation"], ["17 h 15", "Le gâteau"], ["18 h 00", "Les jeux"]],
      tenue: ["Votre camp, votre couleur", "Rose, bleu, ou les deux si vous hésitez encore."] } },
  naissance: { nom: "Naissance", mot: "a hâte de vous voir", aux: "aux parents", des: "des parents", les: "les parents", la: "la rencontre",
    demo: { titre: "Bienvenue à Lila", photo: "bapteme.jpg", surprise: "bapteme-surprise.jpg", heure: "15 h 00", jour: "Dimanche 2 mai 2027", date: "02 · 05 · 2027", iso: "2027-05-02T15:00:00+02:00", repondre: "avant le 20 avril 2027", merci: "Merci d’être là pour elle",
      prog: [["15 h 00", "Lila vous reçoit"], ["16 h 00", "Le goûter"]], tenue: ["Comme vous êtes", "Tenue simple et confortable."] } },
};
// Une personne différente dans chaque lieu (demande, 27/12). Photo : _commun/fetes/<fête>-<lieu>.jpg (marketing/photos_fetes.py). 1 = un garçon ; ensuite, ce que ce lieu dit autrement.
const LIEUX = {
  anniversaire: { "piscine-3d": ["Naomi", 0, { heure: "16 h 00", iso: "2027-07-17T16:00:00+02:00", merci: "On garde votre place au soleil", prog: [["16 h 00", "Tout le monde à l’eau"], ["18 h 00", "Les cocktails sans alcool"], ["20 h 00", "Le grand barbecue"], ["22 h 00", "Le gâteau, puis on danse"]], tenue: ["Maillot et couleurs vives", "Pensez à la serviette et à une tenue sèche pour le soir."] }], "patinoire-3d": ["Les 30 ans de Victoire", 0, { heure: "17 h 00", iso: "2027-12-04T17:00:00+01:00", merci: "Il ne manque que vous sur la glace", prog: [["17 h 00", "On chausse les patins"], ["18 h 30", "La raclette au chalet"], ["20 h 30", "Le gâteau et les bougies"], ["21 h 00", "Tous sur la glace, en musique"]], tenue: ["Chaud et coloré", "Un gros pull, deux paires de chaussettes, et des gants."] }], "toits-3d": ["Les 25 ans de Naomi", 0, { heure: "19 h 00", iso: "2027-06-12T19:00:00+02:00", merci: "Il ne manque que vous là-haut", prog: [["19 h 00", "On se retrouve là-haut"], ["20 h 30", "Les grillades et les salades"], ["21 h 20", "Le soleil se couche, on chante"], ["22 h 00", "La musique, jusqu’à minuit"]], tenue: ["Chic décontracté", "Des couleurs chaudes, des chaussures pour danser, une veste pour la nuit."] }], "guinguette-3d": ["Les 30 ans de Samuel", 0, { heure: "17 h 00", iso: "2027-06-26T17:00:00+02:00", merci: "Votre place est au bord de l’eau", prog: [["17 h 00", "Pétanque et limonade"], ["19 h 30", "La grande tablée au bord de l’eau"], ["21 h 30", "Les bougies"], ["22 h 00", "On danse sur le ponton"]], tenue: ["Air de vacances", "Du lin, des couleurs franches, et des chaussures pour danser."] }], "foraine-3d": ["Les 20 ans de Léonie", 0, { heure: "19 h 00", iso: "2027-06-12T19:00:00+02:00", merci: "Votre ticket vous attend", prog: [["19 h 00", "Les stands ouvrent"], ["20 h 30", "Dîner sous les ampoules"], ["22 h 00", "Le gâteau et les bougies"], ["22 h 30", "On danse"]], tenue: ["Des couleurs vives", "Des chaussures qui courent, et une veste pour la nuit."] }], "grande-tablee-3d": ["Les 45 ans de Fatou"], "cabane-3d": ["Les 6 ans de Malo", 1, { heure: "14 h 30", iso: "2027-05-15T14:30:00+02:00", merci: "On vous garde du gâteau", prog: [["14 h 30", "On découvre la cabane"], ["15 h 30", "La chasse au trésor"], ["16 h 30", "Le gâteau et les bougies"], ["17 h 30", "Les parents reviennent"]], tenue: ["Bottes et vieux jeans", "Des habits qui ne craignent ni l’herbe, ni la peinture, ni le chocolat."] }], "gatsby-3d": ["Les 30 ans d’Elias"], "opera-3d": ["Les 80 ans de Jeanne"], "paris-3d": ["Les 25 ans de Léa"], "plage-3d": ["Les 50 ans de Nadia"], "grand-hotel-3d": ["Les 60 ans d’Hélène"], "kanaval-3d": ["Les 20 ans de Samuel"], "chalet-3d": ["Les 55 ans de Marc"], "bali-3d": ["Les 35 ans de Mai"] },
  bapteme: { "alpage-3d": ["Romane", 0, { heure: "11 h 00", iso: "2027-07-04T11:00:00+02:00", merci: "Le grand air est meilleur avec vous", prog: [["11 h 00", "La cérémonie à la chapelle"], ["12 h 15", "La montée au chalet"], ["13 h 00", "La grande table au soleil"], ["16 h 00", "La tarte aux myrtilles"]], tenue: ["Vert, bleu et blanc", "De bonnes chaussures, et une petite laine pour le soir."] }], "lin-3d": ["Anouk", 0, { heure: "11 h 00", iso: "2027-06-13T11:00:00+02:00", merci: "Votre place est auprès de cette enfant", prog: [["11 h 00", "La cérémonie"], ["12 h 15", "Les photos dans le champ de lin"], ["13 h 00", "Le déjeuner, sous les draps blancs"], ["16 h 00", "Les dragées et le café"]], tenue: ["Blanc, lin et bleu", "Une matière légère, et de quoi marcher dans un champ."] }], "bouleaux-3d": ["Astrid", 0, { heure: "10 h 30", iso: "2027-05-16T10:30:00+02:00", merci: "Votre présence l’accompagne", prog: [["10 h 30", "La cérémonie, dans la petite chapelle"], ["11 h 30", "Les photos sous les bouleaux"], ["12 h 30", "Le déjeuner en lisière"], ["15 h 00", "Les dragées et la promenade"]], tenue: ["Tenue claire", "Des tons de forêt et de crème, et des souliers pour l’herbe."] }], "lac-3d": ["Apolline", 0, { heure: "11 h 00", iso: "2027-05-23T11:00:00+02:00", merci: "Votre place est face aux sommets", prog: [["11 h 00", "La cérémonie"], ["12 h 30", "Le verre sur le ponton"], ["13 h 30", "Le déjeuner au bord du lac"], ["16 h 00", "Les dragées d’Apolline"]], tenue: ["Couleurs de mai", "Du lin, des tons doux, et de bonnes chaussures pour la prairie."] }], "cloitre-3d": ["Elio", 0, { heure: "11 h 00", iso: "2027-06-20T11:00:00+02:00", merci: "Votre place est à l’ombre", prog: [["11 h 00", "La cérémonie"], ["12 h 30", "Le verre sous les arcades"], ["13 h 30", "Le grand déjeuner"], ["16 h 30", "Le gâteau et les mots pour Elio"]], tenue: ["Tenue d’été", "Des couleurs du jardin, et un chapeau pour le soleil de l’après-midi."] }], "rideau-d-eau-3d": ["Baptême de Noé", 1], "chapelle-3d": ["Baptême de Rose"], "orangerie-3d": ["Baptême d’Alma"], "champetre-3d": ["Baptême de Louise"], "provence-3d": ["Baptême de Nathan", 1], "celeste-3d": ["Baptême de Gabriel", 1], "verriere-3d": ["Baptême d’Élise"] },
  baby: { "cabines-3d": ["Bébé de Camille", 0, { heure: "16 h 30", iso: "2027-06-05T16:30:00+02:00", merci: "On vous garde un transat", prog: [["16 h 30", "On installe les parasols"], ["17 h 00", "Le goûter les pieds dans le sable"], ["18 h 00", "Les jeux, et les paris"], ["19 h 30", "Une photo au soleil couchant"]], tenue: ["Rayures et pieds nus", "Prenez un pull doux : le soir, la brise se lève."] }], "montgolfieres-3d": ["Bébé Lopez", 0, { heure: "15 h 00", iso: "2027-05-15T15:00:00+02:00", merci: "On vous garde une place à bord", prog: [["15 h 00", "L’arrivée au pré"], ["15 h 30", "Les petits jeux des tantes"], ["16 h 30", "Le goûter sur l’herbe"], ["18 h 00", "Le lâcher de vœux"]], tenue: ["Couleurs du matin", "Des tissus légers, des chaussures pour l’herbe."] }], "citrouilles-3d": ["Inès", 0, { heure: "15 h 00", iso: "2027-10-16T15:00:00+02:00", merci: "Il ne manque que vous au goûter", prog: [["15 h 00", "Un chocolat chaud pour commencer"], ["15 h 45", "Chacun peint sa petite citrouille"], ["16 h 30", "Le goûter dans la grange"], ["17 h 15", "Un vœu pour le bébé"]], tenue: ["Couleurs d’automne", "Un gros pull, des bottes, et la couleur d’une feuille."] }], "pelotes-3d": ["Aïssa", 0, { heure: "15 h 00", iso: "2027-04-24T15:00:00+02:00", merci: "Un fil suffit pour commencer", prog: [["15 h 00", "Le thé et les pelotes"], ["15 h 45", "Chacun choisit son carré"], ["16 h 30", "Le gâteau et les paris"], ["17 h 30", "La couverture de bébé"]], tenue: ["Douillette et colorée", "Votre plus beau gilet, et une pelote de la couleur que vous aimez."] }], "potager-3d": ["Salomé", 0, { heure: "15 h 00", iso: "2027-05-29T15:00:00+02:00", merci: "Un petit pois vous attend", prog: [["15 h 00", "On se retrouve au potager"], ["15 h 30", "Les paris sur le prénom"], ["16 h 30", "Le goûter sous les pommiers"], ["17 h 30", "Les cadeaux et les fous rires"]], tenue: ["Jolie, et les pieds dans l’herbe", "Du vert, du blanc, une touche de soleil. Les bottes sont les bienvenues."] }], "petit-matin-3d": ["Baby shower de Lina"], "provence-3d": ["Baby shower de Camille"], "verriere-3d": ["Baby shower de Naomi"], "lanternes-celestes": ["Baby shower de Manon"], "champetre-3d": ["Baby shower de Julie"], "orangerie-3d": ["Baby shower de Clara"], "plage-3d": ["Baby shower de Maya"] },
  gender: { "parapluies-3d": ["Inès & Gabriel", 0, { heure: "15 h 30", iso: "2027-04-24T15:30:00+02:00", merci: "Et vous, rose ou bleu ?", prog: [["15 h 30", "Chacun choisit son parapluie"], ["16 h 00", "Les jeux sur la place"], ["17 h 00", "Rose ou bleu : on lève la tête"], ["17 h 30", "Le goûter, et les câlins"]], tenue: ["Rose ou bleu", "Une touche de votre pronostic, et rien à craindre de la pluie."] }], "nympheas-3d": ["Lina & Rafael", 0, { heure: "16 h 00", iso: "2027-06-19T16:00:00+02:00", merci: "Et vous, rose ou bleu ?", prog: [["16 h 00", "Un nymphéa rose ou bleu à poser sur l’eau"], ["16 h 45", "Le goûter sous les saules"], ["17 h 30", "Rose ou bleu : la réponse"], ["18 h 00", "Les embrassades et le gâteau"]], tenue: ["Rose ou bleu", "La couleur de votre pronostic, douce comme un pétale."] }], "berlingots-3d": ["Louise & Mathias", 0, { heure: "15 h 00", iso: "2027-05-29T15:00:00+02:00", merci: "Et vous, rose ou bleu ?", prog: [["15 h 00", "Vous choisissez votre couleur"], ["15 h 45", "Le bar à bonbons ouvre"], ["16 h 30", "Rose ou bleu : la réponse"], ["17 h 00", "Le gâteau, et les embrassades"]], tenue: ["Rose ou bleu", "Portez la couleur de votre pronostic, du plus pâle au plus vif."] }], "hortensias-3d": ["Nora & Julien", 0, { heure: "15 h 30", iso: "2027-06-05T15:30:00+02:00", merci: "La réponse est dans la fleur", prog: [["15 h 30", "Chacun fait son pari"], ["16 h 00", "Le goûter face à la mer"], ["17 h 00", "Rose ou bleu ?"], ["17 h 30", "On trinque à la nouvelle"]], tenue: ["Rose ou bleu", "Portez la couleur de votre pari, et des chaussures pour le chemin."] }], "teinturiers-3d": ["Maëlle & Idriss"], "grand-secret-3d": ["Salomé & Yanis"], "lanternes-celestes": ["Inès & Karim"], "celeste-3d": ["Grâce & David"], "paris-3d": ["Sofia & Lucas"], "plage-3d": ["Marina & Hugo"], "verriere-3d": ["Emma & Paul"], "provence-3d": ["Chloé & Simon"] },
  naissance: { "tulipes-3d": ["Naël", 0, { heure: "15 h 00", iso: "2027-04-18T15:00:00+02:00", merci: "Il a hâte de vous rencontrer", prog: [["15 h 00", "On découvre Naël"], ["15 h 30", "Le goûter au jardin"], ["16 h 30", "La photo parmi les tulipes"], ["17 h 30", "On le laisse dormir"]], tenue: ["Couleurs de printemps", "Venez comme vous êtes, avec un pull pour le vent."] }], "phare-3d": ["Malo", 0, { heure: "11 h 30", iso: "2027-08-08T11:30:00+02:00", merci: "Il a hâte de vous montrer la mer", prog: [["11 h 30", "Malo rencontre la mer"], ["12 h 30", "Le pique-nique sur la plage"], ["15 h 00", "Un galet signé par chacun"], ["16 h 30", "Les crêpes du goûter"]], tenue: ["Tenue de plage", "Des rayures, un gilet pour le vent, et les pieds nus."] }], "tournesols-3d": ["Marceau", 0, { heure: "11 h 00", iso: "2027-07-18T11:00:00+02:00", merci: "Il se tourne déjà vers vous", prog: [["11 h 00", "Marceau fait ses présentations"], ["12 h 00", "Le déjeuner sur l’herbe"], ["14 h 30", "Un tournesol planté par famille"], ["16 h 00", "Le goûter au pied du moulin"]], tenue: ["Tenue d’été", "Des couleurs de soleil, un chapeau, et des chaussures pour le chemin."] }], "fournil-3d": ["Gabin", 0, { heure: "11 h 00", iso: "2027-07-04T11:00:00+02:00", merci: "Une part vous attend", prog: [["11 h 00", "Gabin vous ouvre la porte"], ["11 h 30", "Le pain sort du four"], ["12 h 30", "La grande tartine à partager"], ["15 h 00", "Un mot dans son livre"]], tenue: ["Comme un dimanche", "Une tenue légère, des chaussures pour le chemin, et de l’appétit."] }], "berceau-3d": ["Bienvenue à Apolline"], "petit-matin-3d": ["Bienvenue à Agathe"], "provence-3d": ["Bienvenue à Noé", 1], "celeste-3d": ["Bienvenue à Lila"], "lanternes-celestes": ["Bienvenue à Isaac", 1], "orangerie-3d": ["Bienvenue à Jules", 1] },
};
// en es pt ht it de nl tr ar zh vi sw yo
const COL = ["en", "es", "pt", "ht", "it", "de", "nl", "tr", "ar", "zh", "vi", "sw", "yo"];
const NOMS = {
  anniversaire: ["Birthday", "Cumpleaños", "Aniversário", "Anivèsè", "Compleanno", "Geburtstag", "Verjaardag", "Doğum günü", "عيد ميلاد", "生日", "Sinh nhật", "Siku ya kuzaliwa", "Ọjọ́ ìbí"],
  bapteme: ["Baptism", "Bautizo", "Batizado", "Batèm", "Battesimo", "Taufe", "Doop", "Vaftiz", "معمودية", "洗礼", "Lễ rửa tội", "Ubatizo", "Ìrìbọmi"],
  baby: ["Baby shower", "Baby shower", "Chá de bebé", "Baby shower", "Baby shower", "Babyparty", "Babyshower", "Baby shower", "حفل استقبال المولود", "迎婴派对", "Tiệc mừng em bé", "Baby shower", "Baby shower"],
  gender: ["Girl or boy?", "¿Niña o niño?", "Menina ou menino?", "Fi oswa gason?", "Femmina o maschio?", "Mädchen oder Junge?", "Meisje of jongen?", "Kız mı erkek mi?", "بنت أم ولد؟", "女孩还是男孩？", "Bé gái hay bé trai?", "Msichana au mvulana?", "Obìnrin tàbí ọkùnrin?"],
  naissance: ["Birth", "Nacimiento", "Nascimento", "Nesans", "Nascita", "Geburt", "Geboorte", "Doğum", "ولادة", "新生儿", "Chào bé yêu", "Kuzaliwa", "Ìbí ọmọ"],
};
const T = { baby_shower: "baby", babyshower: "baby" };
let F = null, type = "", surtitre = "", seul = false, grand = "", panneau = null;

// « Les 50 ans de Nadia » : au-dessus « LES 50 ANS DE », puis « Nadia » en grand. « Inès & Karim » : deux prénoms, comme au mariage.
export function decouper(titre, nom) {
  const t = String(titre || "").trim(), m = t.match(/^(.{2,40}?\s(?:de la|de|du|des|à|pour)\s|.{2,40}?\s(?:d|l)[’'])(.{1,40})$/i);
  if (m) return { surtitre: m[1].trim(), a: m[2].trim(), b: "" };
  const [a, b] = t.split(/\s+(?:&|et)\s+/i); return { surtitre: nom, a: a || t, b: b || "" };
}
export const connue = t => !!FETES[T[t] || t];
export function choisir(t) { type = T[t] || t; F = FETES[type]; return F; }
// Les prénoms et le mot du dessus, pour une vraie invitation
export function noms(evt) {
  const n = decouper(evt.titre, F.nom); surtitre = n.surtitre; seul = !n.b; grand = n.a;
  return { a: n.a, b: n.b };
}
// Ces scènes ont leur propre photo surprise
const SURPRISES = ["cabines-3d", "parapluies-3d", "piscine-3d", "tulipes-3d", "montgolfieres-3d", "alpage-3d", "lin-3d", "nympheas-3d", "patinoire-3d", "phare-3d", "citrouilles-3d", "bouleaux-3d", "berlingots-3d", "toits-3d", "tournesols-3d", "pelotes-3d", "lac-3d", "hortensias-3d", "guinguette-3d", "fournil-3d", "potager-3d", "cloitre-3d", "teinturiers-3d", "foraine-3d", "berceau-3d", "cabane-3d", "rideau-d-eau-3d", "grande-tablee-3d", "grand-secret-3d"];
// La démonstration : la même scène, avec une fête d’exemple
export function demo(P, dossier = "../_commun/fetes/") {
  const lieu = location.pathname.split("/").at(-2), [autre, lui, plus] = (LIEUX[type] || {})[lieu] || [], { surprise, ...base } = F.demo;
  const avant = decouper(base.titre, F.nom).a, apres = autre ? decouper(autre, F.nom).a : avant;
  const dire = x => Array.isArray(x) ? x.map(dire) : typeof x !== "string" ? x : lui ? x.replaceAll(avant, apres).replace("sur elle", "sur lui").replace("pour elle", "pour lui") : x.replaceAll(avant, apres);
  const { titre, photo, ...d } = Object.fromEntries(Object.entries({ ...base, ...plus, ...(autre ? { titre: autre, photo: `${type}-${lieu}.jpg` } : {}) }).map(([k, x]) => [k, k === "titre" || k === "photo" ? x : dire(x)])), n = decouper(titre, F.nom); surtitre = n.surtitre; seul = !n.b; grand = n.a;
  // La date affichée suit celle de la scène, comme l'heure et le compte à rebours ; la réponse est attendue quinze jours avant
  if (plus?.iso && plus.iso !== base.iso) {
    const [y, m, j] = plus.iso.slice(0, 10).split("-").map(Number), jour = new Date(Date.UTC(y, m - 1, j)), avantLe = new Date(Date.UTC(y, m - 1, j - 14));
    const ecrire = (q, o) => { const t = new Intl.DateTimeFormat("fr-FR", { timeZone: "UTC", day: "numeric", month: "long", year: "numeric", ...o }).format(q).replace(/(^|\s)1 /, "$11er "); return t; }, long = ecrire(jour, { weekday: "long" });
    d.jour = long[0].toUpperCase() + long.slice(1); d.date = [String(j).padStart(2, "0"), String(m).padStart(2, "0"), y].join(" · "); d.repondre = "avant le " + ecrire(avantLe);
  }
  Object.assign(P, d, { a: n.a, b: n.b, photo: dossier + photo }); delete P.photoY; P.surpriseFete = dossier + (SURPRISES.includes(lieu) ? `${type}-${lieu}-surprise.jpg` : surprise); document.title = `${titre} · Maison Vivat`;
}
const casse = (t, modele) => modele === modele.toLocaleUpperCase("fr") ? t.toLocaleUpperCase("fr") : t;
export function adapter(texte) {
  if (typeof texte !== "string" || !F) return texte;
  const s = texte.trim();
  if (/^mariage( de)?$/i.test(s)) return casse(surtitre, s);
  if (seul && s === "&") return "";
  let t = texte;
  if (/mari/i.test(t)) t = t
    .replace(/^Mariage (?=\S)/, surtitre + " ").replace(/Votre mariage/g, "Votre fête").replace(/^Le secret des mariés$/, "Le secret du coffre").replace(/notre mariage/g, "cette fête").replace(/votre mariage/g, "votre fête").replace(/ce mariage/g, "cette fête")
    .replace(/site du mariage/g, "site de la fête").replace(/site de mariage/g, "site").replace(/après le mariage/g, "après la fête").replace(/[Ll]iste de mariage/g, "liste de cadeaux").replace(/Un quiz sur vous /g, "Un quiz ").replace(/Entrée des mariés/g, "Arrivée surprise").replace(/, photos des mariés/g, "").replace(/par mariage/g, "par fête").replace(/au mariage de/g, `à ${F.la} de`).replace(/du mariage/g, `de ${F.la}`)
    .replace(/Gâteau des mariés/g, "Le gâteau").replace(/aux mariés/g, F.aux).replace(/des mariés/g, F.des).replace(/[Ll]es mariés/g, F.les);
  if (/couple/i.test(t)) t = t.replace(/Photo du couple/g, "Votre photo").replace(/photo de couple/g, "photo").replace(/d’un autre couple/g, "d’une autre famille").replace(/le couple/g, F.les);
  if (/vous deux/.test(t)) t = t.replace(/sur vous deux/g, "sur la vedette du jour").replace(/de vous deux/g, "de vous");
  if (/alliances/i.test(t)) t = "Le grand moment";
  if (seul) t = t.replace(/ & (?=\s|!|✓|$)/g, " ").replace(/ &$/, "");
  return t;
}
// Grave les mots de la fête sur les objets et dans la page. Dans une autre langue, langues3d.js reçoit ces mots par « traductions ».
export function installer(objets = true) {
  const pr = CanvasRenderingContext2D.prototype;
  if (objets) for (const n of ["fillText", "strokeText", "measureText"]) { const f = pr[n]; pr[n] = function (x, ...r) { return f.call(this, adapter(x), ...r); }; }
  // Un seul prénom : la place du second reçoit une courte phrase, à la même encre
  const ecrire = pr.fillText;
  if (objets) pr.fillText = function (x, X, Y, ...r) {
    const v = ecrire.call(this, x, X, Y, ...r), k = parseFloat(/([\d.]+)px/.exec(this.font)?.[1]);
    if (typeof x === "string" && /^mariage( de)?$/i.test(x.trim())) panneau = this.canvas;   // le petit mot ne va que sur le panneau de l’invitation, jamais sur l’objet de la réponse
    if (seul && F.mot && x === grand && k >= 100 && this.canvas.height >= 1200 && (!panneau || panneau === this.canvas)) {
      const mots = F.mot.split(" "), L = [""], large = this.canvas.width * .62; this.save(); this.letterSpacing = "0px";
      this.font = this.font.replace(/[\d.]+px/, "84px"); for (const m of mots) { const l = (L.at(-1) + " " + m).trim(); if (this.measureText(l).width > large && L.at(-1)) L.push(m); else L[L.length - 1] = l; }
      L.forEach((l, i) => ecrire.call(this, l, X, Y + this.canvas.height * .222 + (i - (L.length - 1) / 2) * 98, large)); this.restore();
    }
    return v;
  };
  const noeud = n => { const b = adapter(n.nodeValue); if (b !== n.nodeValue) n.nodeValue = b; };
  const visiter = r => { if (r.nodeType === 3) return noeud(r); if (r.nodeType !== 1 || /^(SCRIPT|STYLE)$/.test(r.tagName)) return; const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT), L = []; while (w.nextNode()) if (!/^(SCRIPT|STYLE)$/.test(w.currentNode.parentNode.tagName)) L.push(w.currentNode); L.forEach(noeud); };
  visiter(document.body);
  new MutationObserver(l => { for (const m of l) { if (m.type === "characterData") noeud(m.target); else m.addedNodes.forEach(visiter); } }).observe(document.body, { childList: true, characterData: true, subtree: true });
}
export function traductions(lg) {
  const c = COL.indexOf(lg), t = NOMS[type]?.[c]; if (!t) return [];
  return ["Mariage", "Mariage de"].map(f => ({ f, t }));
}
// Les pages (espace, invité, site) : les mêmes mots, sans toucher aux dessins
let posee = false;
export function parlerDe(t) { if (posee || !connue(t)) return; posee = true; choisir(t); surtitre = F.nom; installer(false); }
