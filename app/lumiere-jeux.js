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
