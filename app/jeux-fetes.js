// Les jeux proposés d'avance, selon la fête. L'organisateur change ce qu'il veut ; rien n'est ouvert aux invités sans son geste.
// Mariage : les textes d'origine restent dans organisateur.js et jeux-espace.js.
const seul = titre => { const t = String(titre || "").trim(), m = t.match(/(?:\s(?:de la|de|du|des|à|pour)\s|[dl][’'])(.{1,40})$/i); return (m ? m[1] : t.split(/\s+(?:&|et)\s+/i)[0]).trim(); };
const chiffres = d => { const s = String(d || ""); return s.length >= 10 ? s.slice(8, 10) + s.slice(5, 7) : ""; };
export const JEUX = {
  anniversaire: evt => { const p = seul(evt.titre) || "la star du jour"; return {
    quiz: `Quel métier ${p} voulait faire, enfant ?\nVétérinaire\n*Pilote d’avion\nChanteur\n\nQuel est son plat préféré ?\n*Le gratin de sa mère\nLes lasagnes\nLes sushis\n\nQuelle chanson fait lever ${p} à tous les coups ?\nUn slow\n*Un tube des années 90\nLa chenille`,
    pronos: `À quelle heure ${p} versera sa première larme ?\nAvant 21 h\nPendant les discours\nJamais\n\nQui dansera en dernier ?\nLa famille\nLes amis d’enfance\nLes collègues`,
    defis: [`${p} sans que rien ne se voie`, "Trois générations sur la même photo", "Quelqu’un qui connaît " + p + " depuis plus de vingt ans", "Le plus beau pas de danse", "Un fou rire", "Une photo de toute votre table"],
    dits: [p, "Sa famille", "Ses amis"], roles: ["Sa phrase fétiche", "Ce qu’on lui répète", "Son excuse préférée"],
    escape: [{ type: "lettres", q: "Remettez les lettres en ordre : c’est pour cette personne que vous êtes là.", r: p.split(" ")[0], indice: "" }, { type: "cadenas", q: "Son année de naissance", r: "", indice: "Comptez les bougies." },
      { type: "photo", q: "Remettez la photo en ordre. En quelle année a-t-elle été prise ?", r: "", photo: "" }, { type: "mot", q: "Dans quelle ville est passée son enfance ?", r: "", indice: "" }, { type: "code", q: "Un message à déchiffrer", r: "Et maintenant, le gâteau", indice: "Partagez-vous les mots." }],
    bingo: ["connaît " + p + " depuis l’école", "a déjà voyagé avec " + p, "a une photo de " + p + " à 20 ans", "est venu de loin", "a le même signe astro", "sait imiter " + p, "a déjà partagé un appartement avec " + p, "connaît son plat préféré", "a dansé avec " + p, "a un secret sur " + p, "travaille avec " + p, "fait partie de la famille", "a pleuré de rire ce soir", "porte une touche dorée", "a déjà été en retard à cause de " + p, "connaît son premier métier"],
    bingoTitre: "Trouvez quelqu’un qui…", mots: ["BOUGIES", "GATEAU", "SURPRISE", "CADEAU", "MUSIQUE", "DANSE", "AMIS", "FAMILLE", "SOUVENIR", "SANTE"],
    bulletin: ["L’heure de la première larme", "La chanson qui videra la piste", "La chanson qui la remplira", "Qui partira en dernier"], bulletinTitre: "Mes pronostics de la soirée" }; },
  bapteme: evt => { const p = seul(evt.titre) || "l’enfant"; return {
    quiz: `Combien pesait ${p} à la naissance ?\nMoins de 3 kg\n*Entre 3 et 3,5 kg\nPlus de 3,5 kg\n\nQuel est son jouet préféré ?\n*Son doudou\nUn livre\nLes clés de la maison\n\nQui se lève la nuit ?\nMaman\nPapa\n*Cela dépend des nuits`,
    pronos: `Quel sera le premier métier rêvé de ${p} ?\nPompier\nMaîtresse ou maître\nAstronaute\n\nÀ qui ${p} ressemblera le plus à dix ans ?\nÀ sa mère\nÀ son père\nÀ un grand-parent`,
    defis: [`${p} dans les bras de quatre personnes différentes`, "Le parrain et la marraine ensemble", "Trois générations sur la même photo", "Les plus petites mains de la journée", "Un cousin qui rit aux éclats", "Toute votre table"],
    dits: ["Sa maman", "Son papa", "Ses grands-parents"], roles: ["La première phrase dite en le voyant", "Le surnom à la maison", "Ce qu’on lui chuchote le soir"],
    escape: [{ type: "lettres", q: "Remettez les lettres en ordre : c’est sa journée.", r: p.split(" ")[0], indice: "" }, { type: "cadenas", q: "Le jour et le mois de cette fête", r: chiffres(evt.date), indice: "Regardez votre invitation." },
      { type: "photo", q: "Remettez la photo en ordre.", r: "", photo: "" }, { type: "mot", q: "Le prénom de la marraine", r: "", indice: "" }, { type: "code", q: "Un message à déchiffrer", r: "Merci de veiller sur moi", indice: "Partagez-vous les mots." }],
    bingo: ["a fait un long voyage", "est déjà parrain ou marraine", "connaît une berceuse", "a changé une couche ce mois-ci", "porte du blanc", "a plus de trois enfants", "a gardé son doudou", "parle deux langues", "a pleuré à l’église", "a moins de dix ans", "a plus de soixante-dix ans", "sait faire rire " + p, "a une photo de famille ancienne", "est né le même mois", "a repris du dessert", "a tenu " + p + " dans ses bras"],
    bingoTitre: "Trouvez quelqu’un qui…", mots: ["BAPTEME", "DRAGEES", "PARRAIN", "MARRAINE", "FAMILLE", "BOUGIE", "DOUDOU", "LUMIERE", "GATEAU", "CALIN"],
    bulletin: ["Un conseil pour ses dix ans", "Un conseil pour ses vingt ans", "Le métier que je lui imagine", "Ce que je lui promets"], bulletinTitre: `Un mot pour ${p}, à lire plus tard` }; },
  baby: evt => { const p = seul(evt.titre) || "la future maman"; return {
    quiz: `Quelle a été la première envie de ${p} ?\nDes cornichons\n*Du chocolat\nDes fraises\n\nCombien de bodys sont déjà dans l’armoire ?\nMoins de dix\n*Entre dix et trente\nOn ne compte plus\n\nQui a su la nouvelle en premier ?\n*Sa mère\nSa meilleure amie\nUne collègue`,
    pronos: `Le bébé arrivera…\nEn avance\nLe jour prévu\nEn retard\n\nIl aura les yeux de…\nSa mère\nSon père\nUn grand-parent\n\nIl fera ses nuits…\nTrès vite\nÀ six mois\nMieux vaut ne pas en parler`,
    defis: [`${p} et toutes ses amies`, "Les plus petits chaussons", "La tête de quelqu’un qui change une poupée les yeux bandés", "Un câlin au ventre rond", "Le cadeau le plus mignon", "Un fou rire"],
    dits: [p, "Le futur papa", "Une future mamie"], roles: ["La phrase entendue tous les jours", "La réaction à la nouvelle", "Le conseil donné sans qu’on le demande"],
    escape: [{ type: "cadenas", q: "Le nombre de semaines avant l’arrivée du bébé", r: "", indice: "Demandez doucement à la future maman." }, { type: "lettres", q: "Remettez les lettres en ordre : on en change dix par jour.", r: "COUCHES", indice: "" },
      { type: "mot", q: "Une chanson pour s’endormir, en huit lettres", r: "BERCEUSE", indice: "Elle se chante tout bas." }, { type: "photo", q: "Remettez la photo en ordre.", r: "", photo: "" }, { type: "code", q: "Un message à déchiffrer", r: "Bientôt dans nos bras", indice: "Partagez-vous les mots." }],
    bingo: ["Des bodys", "Un doudou", "Un livre", "Des chaussons", "Un bavoir", "Une couverture", "Quelque chose de jaune", "Un hochet", "Un pyjama", "Des couches", "Un bonnet", "Un jouet en bois", "Quelque chose fait main", "Une gigoteuse", "Un cadre photo", "Quelque chose avec des étoiles"],
    bingoTitre: "Le bingo des cadeaux", mots: ["BIBERON", "DOUDOU", "BERCEAU", "COUCHES", "PYJAMA", "TETINE", "CALIN", "BODY", "SIESTE", "CHAUSSON"],
    bulletin: ["Le jour de sa naissance", "Son heure", "Son poids", "Le prénom que je devine"], bulletinTitre: "Mes pronostics pour le bébé" }; },
  gender: () => ({
    quiz: `Qui a deviné la grossesse en premier ?\nUne grand-mère\n*Une amie\nPersonne\n\nQuel est le prénom provisoire du bébé ?\n*Haricot\nCrevette\nBidou`,
    pronos: `Fille ou garçon ?\nUne fille\nUn garçon\n\nQui criera le plus fort à la révélation ?\nLa future maman\nLe futur papa\nUne grand-mère`,
    defis: ["L’équipe fille au complet", "L’équipe garçon au complet", "La tête des futurs parents à la révélation", "Une grand-mère qui sait déjà tout", "Quelqu’un qui a changé d’avis", "Un fou rire"],
    dits: ["La future maman", "Le futur papa", "Les grands-parents"], roles: ["La réaction au test", "Le prénom proposé en premier", "La théorie infaillible"],
    escape: [{ type: "lettres", q: "Remettez les lettres en ordre : tout le monde l’attend.", r: "SURPRISE", indice: "" }, { type: "cadenas", q: "Le jour et le mois de la première échographie", r: "", indice: "" },
      { type: "mot", q: "Rose et bleu mélangés donnent quelle couleur ?", r: "VIOLET / MAUVE / LILAS", indice: "Essayez avec de la peinture." }, { type: "photo", q: "Remettez la photo en ordre.", r: "", photo: "" }, { type: "code", q: "Un message à déchiffrer", r: "La réponse est dans la boîte", indice: "Partagez-vous les mots." }],
    bingo: ["porte du rose", "porte du bleu", "a déjà deviné juste", "a une fille", "a un garçon", "a des jumeaux dans la famille", "croit à la forme du ventre", "a changé d’avis", "a apporté un cadeau neutre", "connaît le prénom", "a crié en premier", "a filmé la révélation", "a un avis sur les envies de sucré", "est venu de loin", "a pleuré", "a déjà repris du gâteau"],
    bingoTitre: "Trouvez quelqu’un qui…", mots: ["FILLE", "GARCON", "SURPRISE", "SECRET", "BALLON", "PRENOM", "FAMILLE", "BEBE", "ROSE", "BLEU"],
    bulletin: ["Fille ou garçon", "Le jour de sa naissance", "Son poids", "Le prénom que je devine"], bulletinTitre: "Mon pronostic" }),
};
JEUX.naissance = evt => { const b = JEUX.bapteme(evt), p = seul(evt.titre) || "le bébé"; return { ...b, defis: [`${p} dans les bras de quatre personnes différentes`, "Trois générations sur la même photo", "Les plus petites mains de la journée", "Un bâillement", "Un câlin de cousins"], escape: b.escape.map(e => e.type === "mot" ? { ...e, q: "Le deuxième prénom du bébé" } : e), mots: ["BIBERON", "DOUDOU", "BERCEAU", "NAISSANCE", "PYJAMA", "FAMILLE", "CALIN", "SOURIRE", "SIESTE", "PRENOM"] }; };
JEUX.mariage = evt => { const [a, b] = String(evt.titre || "").split(/\s+(?:&|et)\s+/i); return {
  defis: ["Une photo de toute votre table", "Un fou rire", "Trois générations sur la même photo", "Quelqu’un que vous ne connaissiez pas ce matin", "Les mariés sans qu’ils vous voient", "Le plus beau pas de danse"], dits: [a || "La mariée", b || "Le marié", "Tous les deux"], roles: [], escape: [], quiz: "", pronos: "",
  bingo: ["a pleuré pendant la cérémonie", "connaît les mariés depuis plus de dix ans", "est venu d’un autre pays", "a déjà attrapé un bouquet", "est marié depuis plus de vingt ans", "parle trois langues", "a dansé en premier", "porte du vert", "a présenté les mariés", "a fait plus de 300 km", "sait faire un discours", "a repris du dessert", "a moins de dix ans", "a plus de soixante-dix ans", "connaît le lieu du voyage", "a retiré ses chaussures"],
  bingoTitre: "Trouvez quelqu’un qui…", mots: ["ALLIANCE", "BOUQUET", "TEMOIN", "CHAMPAGNE", "MUSIQUE", "DANSE", "FAMILLE", "AMOUR", "GATEAU", "VOYAGE"],
  bulletin: ["L’heure de la première larme", "La durée du premier discours", "Qui dansera en dernier", "Où ils seront dans dix ans"], bulletinTitre: "Mes pronostics" }; };
export const jeuxPour = evt => (JEUX[evt?.type] || JEUX.mariage)(evt || {});
export const prenomFete = evt => seul(evt?.titre);
