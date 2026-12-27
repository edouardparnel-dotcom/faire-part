"""Les formules mariage dites avec les mots des mariés (demande, 26/12/2026 : « des termes qui parlent aux mariés, qui correspondent à leur besoin »).
Une seule source pour l'accueil, la page Créer, l'espace des mariés, les CGV et l'anglais. La clé « Faire-part » ne change pas (paiements déjà faits),
mais elle s'affiche « Sérénité » : le besoin comblé, pas l'objet (demande, 26/12). Toujours passer par nom(). N'écrire ici que ce que l'espace fait vraiment. Prix et options incluses : sites.py."""

# formule : titre (le besoin), phrase, groupes (moment vécu, lignes), résumé court pour Créer et l'espace
FR = {
  'Faire-part': dict(nom='Sérénité', besoin='Inviter, et savoir qui vient', phrase='Vous avez déjà votre organisation. Il vous manque une belle façon d’inviter.', groupes=[
      ('Votre invitation', ['Un lieu en 3D à parcourir, à vos prénoms', 'Votre photo et votre musique', 'Le save-the-date en 3D, offert dès maintenant']),
      ('Vos invités', ['Un message personnel pour chacun : WhatsApp, SMS ou courriel', 'Qui vient, avec qui, et les allergies à signaler au traiteur', 'Ceux qui n’ont pas répondu, relancés d’un geste', 'Qui arrive, quand, et qui a besoin d’aide', 'Le jour J, le programme de la journée sur leur téléphone']),
      ('Vous deux', ['Un accès partagé avec votre moitié, un témoin ou votre wedding planner', 'Toutes les photos de la fête au même endroit, en haute définition'])],
      resume=['Votre invitation en 3D, à vos prénoms', 'Qui vient, avec qui, les allergies', 'Le programme du jour sur leur téléphone', 'Toutes les photos de la fête au même endroit']),
  'Signature': dict(nom='Signature', comprend='Toute la formule Sérénité est incluse', besoin='Tout préparer au même endroit', phrase='Plusieurs cérémonies, deux familles, cent choses à penser : tout est réuni.', groupes=[
      ('Et en plus, pour vos invités', ['Le faire-part papier : 14 modèles de cartes à imprimer, avec le nom de chacun et son QR code', 'Chacun ne voit que les cérémonies où il est attendu', 'Un site avec le programme, l’accès et l’hébergement', 'Deux langues et vos traditions, avec vos mots, pour que les deux familles comprennent']),
      ('Le jour J', ['Les photos de vos invités sur grand écran pendant la fête', 'Le covoiturage entre invités']),
      ('Pour vous', ['Le plan de table', 'Le budget : ce qui est prévu, ce qui est payé', 'Les tâches dans l’ordre, jusqu’au grand jour', 'Vos prestataires, leurs devis et leurs contacts', 'Votre liste de cadeaux et votre cagnotte', 'Un merci avec photo pour chaque invité', 'Le livre d’or audio : leurs voix, à réécouter'])],
      resume=['14 modèles de cartes papier, au nom de chacun', 'Plan de table, budget, tâches, prestataires', 'Le site, la cagnotte, deux langues', 'Les photos sur grand écran, les mercis, le livre d’or audio']),
  'Prestige': dict(nom='Prestige', comprend='Les formules Sérénité et Signature sont incluses', besoin='Vivre ce jour avec tous ceux que vous aimez', phrase='Même ceux qui sont loin. Et tout garder après.', groupes=[
      ('Et en plus, le jour J', ['La cérémonie en direct pour la famille au loin (2 heures, 100 connexions), à revoir pendant 30 jours', 'Des entrées fluides : chaque invité montre son QR code', 'Un escape game sur votre histoire : chaque table cherche à ouvrir le coffre', 'Les défis photo, « Qui a dit ça ? » et le quiz sur vous deux']),
      ('Vos souvenirs', ['Le livre d’or vidéo : leurs voix, leurs visages, leurs mots']),
      ('Votre tranquillité', ['Un code : seuls vos proches ouvrent l’invitation', 'Trois langues incluses, pour que chacun lise dans la sienne'])],
      resume=['Le direct pour ceux qui sont loin', 'Le livre d’or vidéo', 'Trois langues, le QR code à l’entrée, l’escape game']),
}
EN = {
  'Faire-part': dict(nom='Serenity', besoin='Invite, and know who’s coming', phrase='You already have a plan. You just need a beautiful way to invite.', groupes=[
      ('Your invitation', ['A 3D venue to explore, with your names', 'Your photo and your music', 'The 3D save-the-date, free right now']),
      ('Your guests', ['A personal message for each: WhatsApp, text or email', 'Who’s coming, with whom, and allergies for the caterer', 'A gentle reminder in one tap for those who haven’t replied', 'Who arrives, when, and who needs help', 'On the day, the schedule on their phones']),
      ('The two of you', ['Shared access with your partner, a witness or your planner', 'All the photos of the day in one place, in high definition'])]),
  'Signature': dict(nom='Signature', comprend='Everything in Serenity is included', besoin='Plan everything in one place', phrase='Several ceremonies, two families, a hundred things to think of: all together.', groupes=[
      ('Plus, for your guests', ['Paper invitations: 14 card designs to print, with each guest’s name and QR code', 'Each guest sees only the ceremonies they are invited to', 'A website with schedule, directions and places to stay', 'Two languages, and your traditions in your own words, so both families understand']),
      ('On the day', ['Your guests’ photos on the big screen during the party', 'Carpooling between guests']),
      ('For you', ['The seating plan', 'The budget: what is planned, what is paid', 'Your tasks in order, up to the big day', 'Your suppliers, their quotes and contacts', 'Your gift list and cash fund', 'A thank-you with a photo for each guest', 'The audio guest book: their voices, to hear again'])]),
  'Prestige': dict(nom='Prestige', comprend='Everything in Serenity and Signature is included', besoin='Share the day with everyone you love', phrase='Even those far away. And keep it all afterwards.', groupes=[
      ('Plus, on the day', ['The ceremony live for family far away (2 hours, 100 connections), to watch again for 30 days', 'A smooth entrance: each guest shows a QR code', 'Games between guests: a quiz about the two of you and predictions, with the ranking']),
      ('Your memories', ['The video guest book: their voices, their faces, their words']),
      ('Your peace of mind', ['A code: only your loved ones open the invitation', 'Three languages included, so everyone reads in their own'])]),
}

# Tout comparer, besoin par besoin. Règle : 0, 1, 2 = compris dès cette formule ; une clé = l'option (comprise ou à ajouter, au prix du tarif).
COMPARER = [
  (('Inviter', 'Inviting'), [
    ('L’invitation en 3D, votre photo, votre musique', 'The 3D invitation, your photo, your music', 0), ('Le faire-part papier : 14 modèles de cartes à imprimer', 'Paper invitations: 14 card designs to print', 1),
    ('Le save-the-date en 3D, offert', 'The 3D save-the-date, free', 0), ('Une invitation par cérémonie', 'One invitation per ceremony', 'ceremonies'),
    ('Le site du mariage', 'The wedding website', 1), ('Une langue de plus', 'One more language', 'langue'),
    ('Vos traditions, écrites et validées par vous', 'Your traditions, written and approved by you', 'guide'), ('Votre portrait à l’aquarelle, d’après votre photo', 'Your watercolour portrait, from your photo', 'portrait'),
    ('Un code pour ouvrir l’invitation', 'A code to open the invitation', 'code')]),
  (('Organiser', 'Planning'), [
    ('Réponses, accompagnants et allergies', 'Replies, plus-ones and allergies', 0), ('Envois et relances personnels', 'Personal messages and reminders', 0),
    ('Accès partagé avec vos proches', 'Shared access for your helpers', 0), ('Plan de table', 'Seating plan', 1), ('Budget et prestataires', 'Budget and suppliers', 1),
    ('Tâches jusqu’au jour J', 'Tasks up to the big day', 1), ('Liste de cadeaux et cagnotte', 'Gift list and cash fund', 1),
    ('Savoir qui arrive, quand, et qui a besoin d’aide', 'Know who arrives, when, and who needs help', 0),
    ('Covoiturage entre invités', 'Carpooling between guests', 'covoiturage')]),
  (('Le jour J', 'On the day'), [
    ('Le direct pour ceux qui sont loin (2 heures)', 'Live stream for those far away (2 hours)', 'direct'), ('Le direct toute la journée (3 heures de plus)', 'Live all day (3 more hours)', 'directplus'),
    ('Le QR code à l’entrée', 'QR code at the door', 'qr'), ('Les photos des invités sur grand écran', 'Guests’ photos on the big screen', 'murphoto'),
    ('Le programme du jour sur leur téléphone', 'The day’s schedule on their phones', 0), ('Les jeux : escape game, défis photo, « Qui a dit ça ? », quiz', 'Games: escape game, photo challenges, “Who said that?”, quiz', 'jeux')]),
  (('Après la fête', 'Afterwards'), [
    ('Le livre d’or audio : leurs mots, leurs voix', 'The audio guest book: their words, their voices', 1), ('Le livre d’or vidéo', 'The video guest book', 'livredor'), ('Toutes les photos au même endroit', 'All the photos in one place', 0),
    ('Un merci avec photo pour chacun', 'A thank-you with a photo for each guest', 'merci'), ('Le film souvenir de 5 minutes', 'The five-minute keepsake film', 'montage'),
    ('Vos souvenirs en ligne une année de plus', 'Your memories online one more year', 'conservation')]),
]

# Les options dites en besoin : nom affiché (Créer, espace, facture, assistante), clé inchangée
NOMS = {
  'savethedate': 'La date annoncée à l’avance (save-the-date)', 'ceremonies': 'Une invitation par cérémonie', 'guide': 'Vos traditions, avec vos mots', 'covoiturage': 'Covoiturage entre invités',
  'etranger': 'Savoir qui arrive, quand, et qui a besoin d’aide', 'portrait': 'Votre portrait à l’aquarelle', 'tenues': 'Les tenues de la famille', 'code': 'Un code pour ouvrir l’invitation',
  'langue': 'Une langue de plus', 'qr': 'Le QR code à l’entrée', 'direct': 'La fête en direct pour ceux qui sont loin', 'directplus': 'Le direct toute la journée (5 h, 200 connexions)',
  'deroule': 'Le programme du jour sur leur téléphone', 'murphoto': 'Les photos des invités sur grand écran', 'livredor': 'Le livre d’or vidéo', 'livreaudio': 'Le livre d’or audio', 'jeux': 'Les jeux : escape game, défis photo, « Qui a dit ça ? », quiz',
  'album': 'Toutes les photos au même endroit', 'montage': 'Le film souvenir de 5 minutes', 'conservation': 'Vos souvenirs une année de plus', 'merci': 'Un merci avec photo pour chacun', 'livre': 'Le livre souvenir imprimé',
}

def nom(n):
    """Le nom affiché d'une formule, à partir de sa clé."""
    return FR.get(n, {}).get('nom', n)

def lignes(nom):
    """Toutes les lignes d'une formule, à plat (CGV, données)."""
    return [x for _, l in FR[nom]['groupes'] for x in l]

def carte_html(t, e, etiquette):
    """Le contenu d'une carte de formule : besoin, phrase, puis les groupes."""
    g = f'<p class="comprend">{e(t["comprend"])}</p>' if t.get('comprend') else ''
    g += ''.join(f'<p class="gr">{e(a)}</p><ul>{"".join(f"<li>{e(x)}</li>" for x in l)}</ul>' for a, l in t['groupes'])
    return f'<p class="nomf">{e(etiquette)}</p><h3>{e(t["besoin"])}</h3><p class="acc">{e(t["phrase"])}</p>', g

def valeur_html(val, prix, e, en=False):
    """Signature : ce que vaudraient ses options prises une à une, au prix du moment."""
    return f'<p class="vaut">{e(f"{prix(val)} of extras included" if en else f"{prix(val)} d’options comprises")}</p>' if val else ''

def film_html(pre, creer, prix, e, en=False):
    """Sous les trois formules : le film souvenir, à ajouter à n'importe laquelle (demande, 26/12)."""
    return f"""<a class="film-plus" href="{creer}&amp;options=montage"><video data-src="{pre}accueil/diapo-film.mp4" poster="{pre}accueil/diapo-film.jpg" muted loop playsinline preload="none" aria-label="{'The keepsake film on a phone' if en else 'Le film souvenir sur un téléphone'}"></video>
    <span class="t"><small>{'With any plan' if en else 'Avec chaque formule, si vous le souhaitez'}</small><strong>{'The keepsake film' if en else 'Le film souvenir'}</strong><span>{'Five minutes of your day, edited and set to music. Delivered within 15 days of the wedding.' if en else 'Cinq minutes de votre journée, montées et mises en musique. Livré sous 15 jours après le mariage.'}</span></span>
    <span class="p"><b>{e(prix)}</b><i>{'Add the film' if en else 'Ajouter le film'} →</i></span></a>"""

def comparer_html(formules, prix_de, e, en=False):
    """Le tableau dépliable. prix_de(clé) -> prix affiché de l'option."""
    n = 1 if en else 0
    oui = f'<td class="oui"><span aria-label="{"Included" if en else "Compris"}">✓</span></td>'; non = f'<td class="non"><span aria-label="{"Not included" if en else "Non compris"}">·</span></td>'
    corps = ''
    for titre, L in COMPARER:
        corps += f'<tr class="tg"><th colspan="4" scope="colgroup">{e(titre[n])}</th></tr>'
        for x in L:
            r = x[2]
            corps += f'<tr><th scope="row">{e(x[n])}</th>' + ''.join((oui if (k >= r if isinstance(r, int) else r in f[2]) else non if isinstance(r, int) else f'<td>+ {prix_de(r)}</td>') for k, f in enumerate(formules)) + '</tr>'
    noms = [EN[f[0]]['nom'] if en else nom(f[0]) for f in formules]
    return f"""<details class="comparer"><summary>{'Compare everything, need by need' if en else 'Tout comparer, besoin par besoin'}</summary>
  <table><thead><tr><th></th>{''.join(f'<th scope="col">{e(x)}</th>' for x in noms)}</tr></thead><tbody>{corps}</tbody></table>
  <p class="note">{'✓ included · a price means you can add it to that plan (current price). You can move up a plan later and only pay the difference.' if en else '✓ compris · un prix : à ajouter si vous en avez besoin (prix du moment). Vous pouvez changer de formule plus tard : vous ne payez que la différence.'}</p></details>"""

CSS = """
.formules3 .nomf{font-size:13px;letter-spacing:.2em;text-transform:uppercase;font-weight:600;color:#8A6A36;margin:0}.formules3 .sombre .nomf{color:#C9A86A}
.formules3 h3{line-height:1.12}.formules3 .prix{font-family:'Karla',sans-serif;font-weight:600;font-size:36px}
.formules3 .gr{font-weight:600;font-size:16px;margin:10px 0 0;padding-top:16px;border-top:1px solid #E5DCCB;color:#2A241C}.formules3 .sombre .gr{color:#F3EDE2;border-color:#4A4034}
.formules3 ul{list-style:none;padding:0;margin:0;font-size:16px;line-height:1.45;display:grid;gap:9px}.formules3 li{padding-left:24px;position:relative}.formules3 li::before{content:"✓";position:absolute;left:0;color:#A8834A;font-weight:700}
.formules3 .vaut{font-weight:600;color:#5E4520;font-size:17px;margin:0}
.formules3 .comprend{margin:8px 0 0;padding:13px 16px 13px 40px;position:relative;border-radius:14px;background:#F3EADA;color:#5E4520;font-weight:600;font-size:16px;line-height:1.35}.formules3 .comprend::before{content:"✓";position:absolute;left:16px}.formules3 .sombre .comprend{background:#3A3026;color:#E9D3A4}.formules3 .comprend+.gr{border-top:0;padding-top:4px}
.formules3 .choisir{margin-top:auto}.formules3 ul:last-of-type{margin-bottom:14px}
.film-plus{display:flex;align-items:center;gap:34px;margin-top:24px;padding:24px 34px 24px 24px;background:#FFFDF8;border:1px solid #E5DCCB;border-radius:20px;color:#2A241C;text-decoration:none}.film-plus:hover{border-color:#A8834A}
.film-plus video{flex:none;width:118px;aspect-ratio:9/16;object-fit:cover;border-radius:16px;background:#221C16}.film-plus .t{flex:1;display:flex;flex-direction:column;gap:8px;font-size:17px;line-height:1.5;color:#4E453A}
.film-plus small{font-size:14px;color:#8A6A36;font-weight:600}.film-plus strong{font-family:'Vivat Trait','Italiana',serif;font-weight:400;font-size:34px;line-height:1.1;color:#2A241C}
.film-plus .p{display:flex;flex-direction:column;gap:10px;align-items:flex-end;text-align:right}.mv .film-plus .p b{font-size:22px;font-weight:600;color:#5E4520}.film-plus .p i{font-style:normal;font-weight:600;color:#5E4520}
@media (max-width:760px){.film-plus{flex-wrap:wrap;gap:20px;padding:22px}.film-plus video{width:92px}.film-plus .t{flex:1 1 170px;font-size:16px}.film-plus strong{font-size:28px}.film-plus .p{flex:1 1 100%;flex-direction:row;flex-wrap:wrap;justify-content:space-between;align-items:baseline}.mv .film-plus .p b{font-size:19px}}
.comparer{margin-top:32px;border:1px solid #E5DCCB;border-radius:20px;background:#FFFDF8;overflow:hidden}.comparer summary{cursor:pointer;padding:22px 26px;font-weight:600;font-size:18px;color:#5E4520;list-style:none;display:flex;justify-content:space-between;gap:16px}.comparer summary::-webkit-details-marker{display:none}.comparer summary::after{content:"+";font-size:26px;line-height:1}.comparer[open] summary::after{content:"–"}
.comparer table{width:100%;border-collapse:collapse;font-size:16px;line-height:1.4}.comparer th,.comparer td{padding:12px 14px;border-top:1px solid #EFE7D8;text-align:center;font-weight:400;color:#4E453A}.comparer th[scope=row]{text-align:left;padding-left:26px;color:#2A241C}.comparer thead th{font-weight:600;color:#2A241C;border-top:0}.comparer .tg th{text-align:left;padding:22px 26px 10px;font-weight:600;font-size:18px;color:#8A6A36;background:#FBF6EC}
.comparer .oui{color:#8A6A36;font-weight:700;font-size:18px}.comparer .non{color:#6B6052}.comparer td{white-space:nowrap;width:17%}.comparer .note{padding:0 26px 22px;margin-top:18px!important}
@media (max-width:760px){.formules3>div{padding:28px 24px}.comparer table{font-size:14.5px}.comparer th,.comparer td{padding:11px 4px}.comparer th[scope=row]{padding-left:16px}.comparer .tg th{padding-left:16px}.comparer thead th{font-size:12px}.comparer td{width:19%;font-size:14px}.comparer summary{padding:20px 18px}}
"""
