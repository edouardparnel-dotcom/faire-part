// Démonstration publique de l'escape game (escape-game-mariage/) : couple fictif, rien n'est enregistré.
import { sceller, jouer } from '../app/escape.js?v=2';
import { decorJeux, varsJeux, ecritures } from '../app/decor-jeux.js?v=1';
const habit = decorJeux({ modele: 'riad-3d' }); ecritures(habit); document.getElementById('escape-demo').style.cssText = varsJeux(habit);
const el = document.getElementById('escape-demo'), trouves = {}; let debut = null, fin = null;
const jeu = await sceller({ secret: 'Bravo ! Dans le vôtre, vous écrirez ce que vous voulez : une surprise, un souvenir, un rendez-vous à minuit.', enigmes: [
  { type: 'cadenas', q: 'Le jour et le mois de leur mariage', r: '1906', indice: 'Le 19 juin. Quatre chiffres.' },
  { type: 'lettres', q: 'Remettez les lettres en ordre : c’est lui, le marié.', r: 'Mehdi', indice: 'Son prénom est écrit juste au-dessus.' },
  { type: 'photo', q: 'Remettez la photo en ordre.', photo: '../riad-3d/couple-web.jpg' },
  { type: 'mot', q: 'Dans quelle ville se marient-ils ?', r: 'Fès / Fez', indice: 'Au Maroc, en trois lettres.' },
  { type: 'code', q: 'Que vous disent-ils ?', r: 'Que la fête commence', indice: 'Chaque symbole remplace une lettre.' }] }, { titre: 'Salma & Mehdi' });
el.addEventListener('click', () => { debut ??= Date.now(); }, true);
jouer(el, jeu, { lieu: habit.img, noms: 'Salma & Mehdi', equipe: 'Votre table', base: '../app/', etat: () => ({ trouves, debut, fin }), trouver: (i, x) => { trouves[i] = x; }, finir: () => { fin = Date.now(); } });
