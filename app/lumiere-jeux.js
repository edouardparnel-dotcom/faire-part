// Les jeux de groupe du QR code : « Qui des deux ? » et « Chaud, froid ». Les mariés sont au centre, la salle répond par ses écrans, sa voix et ses mains.
import { nomsFete } from "./jeux-fetes.js?v=2";
export const JAUGE = [["Glacé", "#1F5BFF", "Silence complet"], ["Froid", "#35B8FF", "Claquez des doigts"], ["Tiède", "#FFC145", "Applaudissez doucement"], ["Chaud", "#FF7A2B", "Plus fort"], ["Brûlant", "#E5322D", "Tout le monde debout"], ["Trouvé !", "#FFE2A0", "Un tonnerre d’applaudissements"]];
// Deux camps : les prénoms du couple, fille ou garçon pour une révélation, vrai ou faux pour une seule personne
export function camps(evt) {
  const n = String(nomsFete(evt) || "").split(/\s+(?:&|et)\s+/i).map(x => x.trim()).filter(Boolean);
  if (evt.type === "gender") return { a: "Fille", b: "Garçon", ca: "#FF5FA2", cb: "#3E8BFF", nom: "Fille ou garçon ?" };
  if (evt.type === "mariage" && n.length === 2) return { a: n[0].slice(0, 30), b: n[1].slice(0, 30), ca: "#FFC145", cb: "#8B5CFF", nom: "Qui des deux ?", couple: true };
  return { a: "Vrai", b: "Faux", ca: "#FFC145", cb: "#8B5CFF", nom: "Vrai ou faux ?" };
}
export function questionsPour(evt) {
  const c = camps(evt), n = nomsFete(evt) || "Notre vedette";
  if (c.couple) return ["Qui a fait le premier pas ?", "Qui a dit « je t’aime » en premier ?", "Qui met le plus de temps à se préparer ?", "Qui cuisine le mieux ?", "Qui a toujours raison ?", "Qui s’endort devant les films ?", "Qui finit l’assiette de l’autre ?", "Qui perd toujours ses clés ?", "Qui chante sous la douche ?", "Qui conduit le mieux ?", "Qui s’excuse en premier après une dispute ?", "Qui danse le mieux ?", "Qui a eu le coup de foudre ?", "Qui pleurera en premier ce soir ?"];
  if (evt.type === "gender") return ["Alors, fille ou garçon ?", "D’après la forme du ventre ?", "D’après les envies de la future maman ?", "D’après les rêves de la famille ?"];
  if (evt.type === "anniversaire") return [`${n} chante sous la douche.`, `${n} pleure devant les films.`, `${n} a déjà raté un train.`, `${n} arrive toujours en avance.`, `${n} connaît une chorégraphie entière par cœur.`, `${n} a déjà oublié un anniversaire.`, `${n} sera sur la piste jusqu’à la fin.`];
  return ["Le premier mot sera « maman ».", "Bébé marchera avant un an.", "Bébé aimera les légumes.", "Bébé aura le sourire de son papa.", "Bébé fera ses nuits avant tout le monde."];
}
export const pourcent = I => { const s = (I.pa || 0) + (I.pb || 0); return s ? Math.round(100 * I.pa / s) : 50; };
export const rvbHex = h => { const n = parseInt(h.slice(1), 16); return `${n >> 16},${n >> 8 & 255},${n & 255}`; };

// ---------- « Tous ensemble » : les jeux de groupe de chaque fête, étape par étape. L'animateur avance, le grand écran parle, la salle bouge.
// qui : "tous", ou "camps" (la salle est coupée en deux, un camp à la fois, puis les deux)
const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
export function ensemblePour(evt) {
  const n = nomsFete(evt) || "la vedette", c = camps(evt), mois = (regle, phrase) => ({ nom: "Les douze mois", regle, etapes: [...MOIS.map(m => phrase(m)), "Toute la salle danse !"] });
  const debout = (l, regle = "Lisez chaque phrase au micro. Ceux qu’elle concerne se lèvent, puis se rassoient.") => ({ nom: "Debout si…", regle, etapes: [...l, "Tout le monde debout, applaudissez-vous !"] });
  const chant = (nom, regle, l) => ({ nom, regle, qui: "camps", etapes: l }), voeux = q => ({ nom: "La chaîne des vœux", regle: `Un objet passe de table en table pendant que la musique joue. Quand elle s’arrête, celui qui le tient fait un vœu pour ${q}.`, etapes: ["Musique… l’objet passe", "Stop ! Un vœu à voix haute", "Musique… l’objet repart", "Stop ! Un vœu en un seul mot", "Musique… plus vite", "Stop ! Un vœu chanté", "Toute la salle : « Bienvenue ! »"] });
  const generations = q => ({ nom: "La photo des générations", regle: `Placez ${q} au centre. Chaque groupe rejoint la photo quand il est appelé.`, etapes: ["Les grands-parents", "Les parents", "Les parrains et marraines", "Les oncles et tantes", "Les cousins", "Les amis", "Souriez tous : trois, deux, un !"] });
  if (evt.type === "mariage") return [mois("Les mariés ouvrent la piste. Appelez les mois de naissance un par un, ils les rejoignent.", m => `Nés en ${m} : rejoignez les mariés !`),
    debout(["Debout si vous connaissez les mariés depuis plus de dix ans", "Debout si vous avez fait plus de 300 kilomètres", "Debout si vous étiez là le jour de leur rencontre", "Debout si vous avez déjà pleuré aujourd’hui", "Debout si vous vous êtes rencontrés grâce à eux", "Debout si vous resterez jusqu’à la dernière chanson"]),
    chant("Le défi des mariés", `${c.a} mène une moitié de la salle, ${c.b} l’autre. Les applaudissements désignent le vainqueur.`, ["La plus belle ola", "La plus belle ola", "Le plus long silence", "Le plus long silence", "Le refrain le plus fort", "Le refrain le plus fort", "Les deux camps ensemble !"])];
  if (evt.type === "anniversaire") return [debout([`Debout si vous connaissez ${n} depuis l’enfance`, `Debout si ${n} vous a déjà fait pleurer de rire`, `Debout si vous avez déjà voyagé avec ${n}`, `Debout si vous avez une photo compromettante de ${n}`, "Debout si vous êtes nés le même mois", "Debout si vous resterez jusqu’au bout"]),
    mois(`${n} ouvre la piste. Appelez les mois de naissance un par un.`, m => `Nés en ${m} : sur la piste !`),
    chant("La chanson en canon", `Une moitié de la salle commence « Joyeux anniversaire », l’autre la rejoint.`, ["Vous commencez tout bas", "Vous répondez tout bas", "Un peu plus fort", "Un peu plus fort", `Tous ensemble pour ${n} !`])];
  if (evt.type === "gender") return [chant("Le duel des camps", "Une moitié de la salle défend les filles, l’autre les garçons. Le plus bruyant gagne, sans rien prouver du tout.", ["Un murmure", "Un murmure", "Des applaudissements", "Des applaudissements", "Le plus grand cri", "Le plus grand cri", "Les deux camps ensemble !"]),
    { nom: "Le souffle retenu", regle: "Juste avant la révélation. Toute la salle compte avec vous, puis se tait.", etapes: ["Tout le monde debout", "On se prend la main", "On ferme les yeux", "Comptez tous : cinq, quatre, trois, deux, un…", "Ouvrez les yeux !"] },
    debout(["Debout si vous pensez que c’est une fille", "Debout si vous pensez que c’est un garçon", "Debout si vous avez déjà changé d’avis", "Debout si vous avez un prénom en tête", "Debout si vous savez déjà… et taisez-vous !"])];
  if (evt.type === "baby") return [{ nom: "Mimez bébé", regle: "Tout le monde mime en même temps, la future maman désigne le meilleur acteur.", etapes: ["Bébé goûte un citron", "Bébé refuse la sieste", "Bébé découvre ses pieds", "Bébé fait ses premiers pas", "Papa change une couche à trois heures du matin", "Bébé fait enfin ses nuits"] },
    chant("La berceuse", "Choisissez une berceuse que tout le monde connaît. Les deux moitiés se répondent, de plus en plus doucement.", ["Vous chantez la première phrase", "Vous répondez", "Encore plus doucement", "Encore plus doucement", "Tous ensemble, en chuchotant"]), voeux("le bébé"),
    debout(["Debout si vous avez déjà gardé un bébé toute une nuit", "Debout si vous avez un prénom à proposer", "Debout si vous savez tricoter", "Debout si vous êtes volontaire pour le premier baby-sitting", "Debout si vous avez pleuré à l’annonce"])];
  return [generations("l’enfant et ses parents"), voeux("l’enfant"), chant("La berceuse", "Choisissez une berceuse que tout le monde connaît. Les deux moitiés se répondent, de plus en plus doucement.", ["Vous chantez la première phrase", "Vous répondez", "Encore plus doucement", "Encore plus doucement", "Tous ensemble, en chuchotant"]),
    debout(["Debout si vous avez porté l’enfant dans vos bras", "Debout si vous avez fait un long voyage pour être là", "Debout si vous connaissiez ses parents enfants", "Debout si l’enfant vous a déjà souri", "Debout si vous serez là pour ses dix ans"])];
}
// Le camp appelé à cette étape : 0, 1, ou 2 pour toute la salle (la dernière étape)
export const appel = (qui, i, total) => qui !== "camps" || i === total - 1 ? 2 : i % 2;
