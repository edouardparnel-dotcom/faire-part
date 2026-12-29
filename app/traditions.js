// « Nos traditions » (option guide) et « Notre portrait » (option portrait), dans l'espace des mariés.
// Règle (demande, 26/12/2026) : on ne prétend jamais connaître les traditions d'un couple. Aucun texte tout prêt : des questions,
// leurs mots, et rien n'est montré aux invités sans leur validation. Même règle pour le portrait.
import { esc } from './commun.js?v=7';
// Texte gardé : un bloc par moment (ligne vide entre deux), le nom d'abord, puis l'explication ; « Conseil : » = bon à savoir.
export const moments = texte => (texte || '').split(/\n{2,}/).map(b => b.split('\n').filter(x => x.trim())).filter(b => b.length)
  .map(([nom, ...l]) => ({ nom, texte: l.filter(x => !/^\s*conseil\s*:/i.test(x)).join('\n'), conseil: l.filter(x => /^\s*conseil\s*:/i.test(x)).map(x => x.replace(/^[^:]*:\s*/, '')).join(' ') }));
const ligne = (m, k) => `<fieldset class="moment"><legend>Moment ${k + 1}</legend>
  <label>Comment l’appelez-vous dans votre famille ?<input name="m-nom" maxlength="90" value="${esc(m.nom || '')}"></label>
  <label>Que se passe-t-il, et qu’est-ce que cela représente pour vous ?<textarea name="m-texte" rows="3" maxlength="900">${esc(m.texte || '')}</textarea></label>
  <label>Que doivent faire vos invités ? <small class="aide">Facultatif : se lever, applaudir, rester assis, se couvrir la tête…</small><input name="m-conseil" maxlength="240" value="${esc(m.conseil || '')}"></label></fieldset>`;
export const momentVide = k => ligne({}, k);

export function pageTraditions(evt, { note = '', langues = {} } = {}) {
  const G = evt.guide || {}, M = moments(G.texte), autres = (evt.design?.langues || []).filter(l => l !== 'fr');
  while (M.length < 2) M.push({});
  return `<form class="app-carte" id="f-traditions"><h2>Vos traditions, avec vos mots</h2>${note}
    <p class="app-note" style="margin-bottom:14px">Personne ne les connaît mieux que vous et vos aînés. Écrivez ce que vous voulez partager ; nous n’ajoutons et ne changeons rien.</p>
    <p class="etat-valide ${G.valide ? 'oui' : ''}" role="status">${G.valide ? 'Validé par vous : vos invités le voient sur leur page.' : G.texte ? 'Brouillon : vos invités ne voient rien.' : 'Rien d’écrit pour l’instant : vos invités ne voient rien.'}</p>
    <label>Une phrase pour commencer <small class="aide">Facultatif</small><textarea name="intro" rows="2" maxlength="400">${esc(G.intro || '')}</textarea></label>
    <div id="moments">${M.map(ligne).join('')}</div>
    <button type="button" class="btn petit clair" data-moment-plus="1">Ajouter un moment</button>
    ${autres.map(l => `<details class="plus-loin" data-cle="trad-${l}"><summary>Version ${esc(langues[l] || l)}</summary><p class="app-note">Laissée vide, la version française s’affiche. Un moment par paragraphe, le nom sur la première ligne.</p>
      <label>La phrase du début<textarea name="intro@${l}" rows="2" maxlength="400">${esc(G['intro@' + l] || '')}</textarea></label><label>Les moments<textarea name="texte@${l}" rows="8" maxlength="6000">${esc(G['texte@' + l] || '')}</textarea></label></details>`).join('')}
    <label class="coche" style="margin-top:18px"><input type="checkbox" name="relu"> Nous avons relu ce texte ensemble, et il est juste pour nos familles.</label>
    <div class="puces" style="margin-top:12px"><button class="btn" value="valider">Valider et montrer à nos invités</button><button class="btn clair" value="brouillon">Garder en brouillon</button></div>
    <p class="ok-msg" id="m-traditions"></p></form>`;
}
// Lit le formulaire. Rend { guide } à enregistrer, ou { erreur } à afficher.
export function lireTraditions(form, action) {
  const D = new FormData(form), noms = D.getAll('m-nom'), textes = D.getAll('m-texte'), conseils = D.getAll('m-conseil'), net = x => (x || '').trim().replace(/\n{2,}/g, '\n');
  if (noms.some((n, k) => !n.trim() && (textes[k].trim() || conseils[k].trim()))) return { erreur: 'Donnez un nom à chaque moment.' };
  const texte = noms.map((n, k) => n.trim() && [n.trim(), net(textes[k]), conseils[k].trim() && `Conseil : ${net(conseils[k])}`].filter(Boolean).join('\n')).filter(Boolean).join('\n\n');
  if (action === 'valider' && !texte) return { erreur: 'Écrivez au moins un moment avant de valider.' };
  if (action === 'valider' && !D.get('relu')) return { erreur: 'Cochez la case de relecture : c’est votre accord.' };
  const guide = { titre: 'Nos traditions', intro: (D.get('intro') || '').trim(), texte, valide: action === 'valider' };
  for (const [k, v] of D) if (k.includes('@') && v.trim()) guide[k] = v.trim();
  return { guide };
}

export function pagePortrait(evt, { note = '' } = {}) {
  const P = evt.portrait || {}, vu = P.url && P.choix === 'valide';
  const etat = vu ? 'Validé par vous : il est sur votre invitation et sur votre site.' : P.url && P.choix === 'retouche' ? 'Retouche demandée : nous revenons vers vous ici.' : P.url ? 'Votre portrait est prêt. Lui seul attend votre accord : vos invités ne le voient pas encore.' : P.photo ? 'Photo bien reçue : nous peignons votre portrait. Vous le verrez ici, avant tout le monde.' : 'Tout commence par une photo de vous deux.';
  return `<div class="app-carte" id="portrait"><h2>Votre portrait à l’aquarelle</h2>${note}<p class="etat-valide ${vu ? 'oui' : ''}" role="status">${etat}</p>
    <div class="portrait-duo">${P.photo ? `<figure><img src="${esc(P.photo)}" alt="Votre photo"><figcaption>Votre photo</figcaption></figure>` : ''}${P.url ? `<figure><img src="${esc(P.url)}" alt="Votre portrait à l’aquarelle"><figcaption>Votre portrait</figcaption></figure>` : ''}</div>
    ${P.url ? '' : `<label>${P.photo ? 'Changer de photo' : 'Choisir la photo'}<input type="file" accept="image/*" data-portrait-photo="1"><small class="aide">Les deux visages bien visibles, de près, à la lumière du jour.</small></label>`}
    ${P.url && !vu ? `<div class="puces" style="margin:16px 0"><button type="button" class="btn" data-portrait-valider="1">Il nous plaît : le montrer</button></div>` : ''}
    ${vu ? '<div class="puces" style="margin:16px 0"><button type="button" class="btn clair" data-portrait-retirer="1">Remettre notre photo</button></div>' : ''}
    ${P.url && !vu && !P.choix ? `<form id="f-retouche"><label>Quelque chose à reprendre ? <small class="aide">Une retouche est comprise.</small><textarea name="mot" rows="3" maxlength="500" required></textarea></label><button class="btn clair petit">Demander la retouche</button></form>` : ''}
    <p class="ok-msg" id="m-portrait"></p></div>`;
}
// Ce qui change quand le couple valide ou retire le portrait : sa photo d'avant est toujours gardée.
export const validerPortrait = evt => ({ 'portrait.choix': 'valide', 'portrait.avant': { photo: evt.perso?.photo || '', photoInvitation: evt.perso?.photoInvitation || '' }, 'perso.photo': evt.portrait.url, 'perso.photoInvitation': evt.portrait.url, 'perso.photoInvitationPos': {} });
export const retirerPortrait = evt => ({ 'portrait.choix': '', 'perso.photo': evt.portrait?.avant?.photo || '', 'perso.photoInvitation': evt.portrait?.avant?.photoInvitation || '', 'perso.photoInvitationPos': {} });
