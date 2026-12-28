"""Les quatre sites de la maison : mariage (racine), anniversaires, baptêmes, gender reveal.
Offre 100 % en ligne : le client compose son espace (formule + options), voit l'aperçu, paie, valide ;
contact écrit seulement en cas de besoin. Le faire-part est une option de l'espace, pas le produit.
Chaque site tient seul et le pied de page les relie. Appelé par construire.py après les aperçus."""
import os
RACINE_MINI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
import json
import math
from html import escape
from emotions import EMOTIONS

MARQUE = 'Maison Vivat'   # domaine maisonvivat.com (acheté le 08/11/2026)
CHARTE_V = 6          # augmenter à chaque modification de _commun/charte.css
import besoins
import mots_lieux
CSS_V = 28            # augmenter à chaque modification de _commun/maison.css (cache GitHub Pages)
# Package : la vidéo de chaque option s'ouvre au survol (souris), chargée seulement à la demande ; au clic, la page de l'option
JS_VIDEOS_PACKAGE = """document.querySelectorAll('.a-video').forEach(a => {
    const v = a.querySelector('video');
    // à côté de la carte (à droite, sinon à gauche), centrée sur elle et toujours entière dans l'écran ; sur téléphone, sous le texte (CSS)
    const placer = b => { if (matchMedia('(max-width: 560px)').matches) return; const p = b.querySelector('.apercu-video'), r = b.getBoundingClientRect(), w = p.offsetWidth, h = p.offsetHeight;
      p.style.left = Math.max(16, Math.min(innerWidth - w - 16, r.right + 16 + w < innerWidth ? r.right + 16 : r.left - 16 - w)) + 'px'; p.style.top = Math.max(80, Math.min(innerHeight - h - 16, r.top + r.height / 2 - h / 2)) + 'px'; };
    const fermer = b => { b.classList.remove('ouvert'); b.querySelector('video').pause(); };
    const ouvrir = () => { document.querySelectorAll('.a-video.ouvert').forEach(b => b !== a && fermer(b)); placer(a); a.classList.add('ouvert'); if (!v.getAttribute('src')) v.src = v.dataset.src; v.play().catch(() => {}); };
    if (matchMedia('(hover: hover)').matches) { a.addEventListener('mouseenter', ouvrir); a.addEventListener('mouseleave', () => fermer(a)); }
    addEventListener('scroll', () => a.classList.contains('ouvert') && placer(a), { passive: true });
  });"""
# La page de chaque option du package (pages par besoin de recherches.py), ouverte au clic sur sa carte
PAGE_OPTION = {'langue': 'faire-part-mariage-multilingue', 'whatsapp': 'faire-part-mariage-whatsapp', 'ceremonies': 'invitations-par-ceremonie',
               'direct': 'mariage-en-direct', 'qr': 'qr-code-entree-mariage', 'mur': 'mur-photo-mariage', 'jeux': 'escape-game-mariage'}

ORN = '<svg class="orn" viewBox="0 0 120 14" aria-hidden="true"><path d="M0 7h50M70 7h50" stroke="currentColor" stroke-width=".8"/><path d="M60 1l6 6-6 6-6-6z" fill="none" stroke="currentColor" stroke-width=".8"/></svg>'

# Options : clé, moment, nom, description, prix (None = inclus, 'devis' = sur devis), pensé pour la diaspora
OPTIONS_MARIAGE = [
  ('fairepart', 'Avant', "L'invitation", "Cinquante collections réalistes, chacune avec son ouverture, sa mise en page et sa musique : invitation, save-the-date et site, à vos couleurs.", None, False),
  ('savethedate', 'Avant', 'Save-the-date en 3D', "L'annonce envoyée des mois avant, pour que chacun bloque la date. Offerte dès maintenant, sans rien payer.", None, False),
  ('musique', 'Avant', 'Musique au choix', "Incluse dans toutes les formules : la musique de la collection, une autre de notre bibliothèque, ou votre propre morceau (composition, enregistrement de famille, musique libre de droits). Vos invités l'activent d'un geste.", None, False),
  ('ceremonies', 'Avant', 'Invitations par cérémonie', "Coutumier ou dot, mairie, église, soirée : chaque invité ne reçoit que ce à quoi il est convié.", 40, True),
  ('guide', 'Avant', 'Vos traditions, avec vos mots', "Vous expliquez vos rites à ceux qui les découvrent. Nous n'écrivons rien à votre place, et vos invités ne voient que ce que vous avez validé.", 30, True),
  ('covoiturage', 'Avant', 'Covoiturage entre invités', "Qui a de la place, qui en cherche : chaque invité indique son point de départ et voit d'abord les trajets qui partent près de chez lui.", 15, False),
  ('etranger', 'Avant', "Invités venus de l'étranger", "Chaque invité indique sa date d'arrivée, son vol ou son train, et s'il a besoin d'aide, avec un mot. Vous êtes prévenus par courriel, et vous vous arrangez directement avec lui.", 40, True),
  ('portrait', 'Avant', 'Portrait illustré du couple', "D'après votre photo, vous deux peints à l'aquarelle. Vous validez le portrait avant qu'il apparaisse sur l'invitation et le site. Une retouche incluse.", 60, True),
  # en pause (demande, 26/12 : « trop compliqué ») ; tout le code reste, remettre cette ligne pour rouvrir
  # ('tenues', 'Avant', 'Tenues coordonnées', "Aso ebi, pagne de famille : qui porte quel tissu, les tailles, qui a réglé.", 40, True),
  ('code', 'Avant', 'Un code pour ouvrir l’invitation', "Le faire-part, le site, le mur photo et le livre d'or ne s'ouvrent qu'avec le code que vous donnez à vos invités : rien ne circule hors de votre cercle.", 15, False),
  ('langue', 'Avant', 'Langue supplémentaire', "Quatorze langues, de l'anglais à l'arabe, au chinois ou au swahili : chaque invité répond dans la sienne.", 20, False),
  ('qr', 'Le jour J', "Contrôle d'entrée par QR code", "Chaque invité a son code. Seuls les invités entrent, même à trois cents.", 50, True),
  ('direct', 'Le jour J', 'Direct privé pour les proches qui ne peuvent pas venir', "Jusqu'à trois proches filment avec leur téléphone, sans application ; vos invités suivent la fête en direct sur leur page, avec les sous-titres, puis la rediffusion pendant 30 jours. 2 heures de direct et 100 connexions incluses.", 150, True),
  ('directplus', 'Le jour J', 'Direct étendu : 5 heures et 200 connexions', "Pour filmer toute la journée, de la cérémonie à la soirée, et pour une famille nombreuse : le direct passe à 5 heures et 200 connexions. S'ajoute au direct privé (300 € les deux).", 150, True),
  ('deroule', 'Le jour J', 'Déroulé en direct', "Le programme de la journée sur le téléphone de chacun, avec des rappels.", 20, False),
  ('murphoto', 'Le jour J', 'Mur photo en direct', "Les invités ajoutent leurs photos sans application, elles s'affichent pendant la fête.", 30, False),
  ('livredor', 'Le jour J', "Livre d'or vidéo", "Des messages filmés pendant la fête, à revoir des années plus tard. Le livre d'or audio est déjà compris dans Signature.", 30, False),
  ('jeux', 'Le jour J', 'Jeux des invités', "Un QR code, et tous les téléphones de la salle s'allument en rythme ou votent en couleur, pilotés par le DJ. Et l'escape game sur votre histoire, les défis photo, le quiz.", 20, False),
  ('album', 'Après', 'Album partagé', "Les photos des invités et du photographe, réunies en haute définition.", 30, False),
  ('montage', 'Après', 'Film souvenir de 5 minutes', "Un film monté de votre journée. Avec le direct : les plus beaux plans filmés par vos proches, mis en musique. Sans le direct : vos photos et celles de vos invités prennent vie, avec un effet de profondeur. Livré sous 15 jours après le mariage.", 300, True),
  ('conservation', 'Après', 'Une année de plus en ligne', "Vos photos, vidéos et votre album restent en ligne 12 mois après la date. Gardez-les une année de plus, autant de fois que vous le souhaitez.", 29, False),
  ('merci', 'Après', 'Remerciements personnalisés', "Une carte pour chaque invité, avec une photo où il apparaît.", 30, False),
  ('livre', 'Après', 'Livre souvenir imprimé', "Les photos et les mots de vos invités, imprimés et reliés.", 'devis', False),
]
OPTIONS_MARIAGE = [(k, mo, besoins.NOMS.get(k, n), t, p, d) for k, mo, n, t, p, d in OPTIONS_MARIAGE]
# Les autres fêtes (demande, 27/12) : tout est automatique, aucun travail à la main de notre part. ⛔ pas de film, de portrait, ni d'ouverture sur mesure ici.
OPTIONS_EVENEMENT = [
  ('fairepart', 'Avant', "L'invitation en 3D", "Un lieu à parcourir, au prénom de la personne fêtée, avec sa photo et votre musique.", None, False),
  ('deroule', 'Avant', 'Le programme sur leur téléphone', "L'heure, le lieu et les moments forts, à jour pour tout le monde.", 20, False),
  ('code', 'Avant', "Un code pour ouvrir l'invitation", "Seules les personnes qui ont votre code ouvrent l'invitation. Pratique pour une surprise.", 15, False),
  ('langue', 'Avant', 'Une langue de plus', "Quatorze langues : chaque invité lit et répond dans la sienne.", 20, False),
  ('direct', 'Le jour J', 'La fête en direct pour ceux qui sont loin', "Un proche filme avec son téléphone, les autres regardent depuis chez eux. 2 heures et 100 connexions, à revoir pendant 30 jours.", 40, True),
  ('murphoto', 'Le jour J', 'Les photos des invités sur écran', "Chacun ajoute ses photos sans application, elles s'affichent pendant la fête.", 30, False),
  ('livredor', 'Le jour J', "Le livre d'or, en voix et en vidéo", "Des messages à enregistrer depuis son téléphone, avant ou pendant la fête.", 30, False),
  ('jeux', 'Le jour J', 'Les jeux qui rassemblent', "Un QR code, et tous les téléphones de la salle s'allument en rythme ou votent en couleur, pilotés par le DJ. Et l'escape game, le quiz, les défis photo, le bingo.", 20, False),
  ('album', 'Après', 'Toutes les photos au même endroit', "Les photos de tout le monde, réunies en haute définition.", 30, False),
  ('merci', 'Après', 'Un merci avec photo pour chacun', "Une carte pour chaque invité, avec une photo où il apparaît.", 30, False),
  ('conservation', 'Après', 'Vos souvenirs une année de plus', "Tout reste en ligne 12 mois après la date. Gardez-les une année de plus, autant de fois que vous le souhaitez.", 29, False),
]

# Les lieux 3D proposés pour chaque fête : la même scène que le mariage, adaptée par _commun/fete3d.js (?fete=…). Vérifiés à l'écran le 27/12.
LIEUX_FETE = {'anniversaire': ['piscine-3d', 'patinoire-3d', 'toits-3d', 'guinguette-3d', 'foraine-3d', 'grande-tablee-3d', 'cabane-3d', 'gatsby-3d', 'opera-3d', 'paris-3d', 'plage-3d', 'grand-hotel-3d', 'kanaval-3d', 'chalet-3d', 'bali-3d'],
  'bapteme': ['alpage-3d', 'lin-3d', 'bouleaux-3d', 'lac-3d', 'cloitre-3d', 'rideau-d-eau-3d', 'chapelle-3d', 'orangerie-3d', 'champetre-3d', 'provence-3d', 'celeste-3d', 'verriere-3d'],
  'baby': ['cabines-3d', 'montgolfieres-3d', 'citrouilles-3d', 'pelotes-3d', 'potager-3d', 'petit-matin-3d', 'provence-3d', 'verriere-3d', 'lanternes-celestes', 'champetre-3d', 'orangerie-3d', 'plage-3d'],
  'gender': ['parapluies-3d', 'nympheas-3d', 'berlingots-3d', 'hortensias-3d', 'teinturiers-3d', 'grand-secret-3d', 'lanternes-celestes', 'celeste-3d', 'paris-3d', 'plage-3d', 'verriere-3d', 'provence-3d'],
  'naissance': ['tulipes-3d', 'phare-3d', 'tournesols-3d', 'fournil-3d', 'berceau-3d', 'petit-matin-3d', 'provence-3d', 'celeste-3d', 'lanternes-celestes', 'orangerie-3d']}

# Formules : nom, prix, options incluses, lignes affichées
# Lancement (demande 14/11) : les 50 premiers couples, par paliers pour garder une date proche pendant toute la saison d'achat
# (les couples achètent surtout de janvier à avril) : -30 % jusqu'au 31 décembre 2026, puis -15 % jusqu'au 31 mars 2027 inclus.
# Formules ET options payées avec la formule (premier paiement), arrondi à l'euro supérieur. Le serveur choisit le palier à la date du paiement.
# On annonce le prix qui suivra (« puis 199 € »), jamais un faux prix barré : ces prix n'ont encore jamais été pratiqués.
# ⚠️ Le 01/01/2027 puis le 01/04/2027 : relancer construire.py pour mettre à jour les textes et prix des pages statiques.
LANCEMENT = dict(places=50, paliers=[dict(jusqu='2027-01-01T00:00:00+01:00', remise=30, fin='31 décembre'),
                                      dict(jusqu='2027-04-01T00:00:00+02:00', remise=15, fin='31 mars')])
def palier():
    """Le palier en cours au moment de la construction des pages (None une fois le lancement fini)."""
    import datetime
    maintenant = datetime.datetime.now(datetime.timezone.utc)
    return next((x for x in LANCEMENT['paliers'] if maintenant < datetime.datetime.fromisoformat(x['jusqu'])), None)
def avec_remise(p, remise):
    return math.ceil(p * (100 - remise) / 100 - 1e-9)
def opt_lancement(p):
    pl = palier()
    return avec_remise(p, pl['remise']) if pl else p
def texte_lancement():
    pl = palier()
    if not pl:
        return ''
    suite = [x for x in LANCEMENT['paliers'] if x['jusqu'] > pl['jusqu']]
    return f"-{pl['remise']} % jusqu’au {pl['fin']}" + (f", puis -{suite[0]['remise']} % jusqu’au {suite[0]['fin']}" if suite else '')
def lancement(n, p):
    pl = palier()
    if not pl or n not in ('Faire-part', 'Signature', 'Prestige'):
        return None
    return dict(prix=avec_remise(p, pl['remise']), jusqu=pl['jusqu'], places=LANCEMENT['places'], options=(100 - pl['remise']) / 100,
                paliers=[dict(jusqu=x['jusqu'], prix=avec_remise(p, x['remise']), options=(100 - x['remise']) / 100) for x in LANCEMENT['paliers']],
                texte=f"{avec_remise(p, pl['remise'])} € pour les 50 premiers couples, jusqu’au {pl['fin']}, puis {p} €")
FORMULES_MARIAGE = [
  # contenu dit avec les mots des mariés : besoins.py
  ('Faire-part', 125, ['etranger', 'savethedate', 'deroule', 'album'], besoins.lignes('Faire-part')),
  # Signature : la plus avantageuse (demande, 26/12) ; elle prend tout ce qui coûte peu, la vidéo et le direct restent à Prestige (26/12 : mur photo dans Signature ; album et programme du jour partout)
  ('Signature', 199, ['etranger', 'ceremonies', 'savethedate', 'guide', 'covoiturage', 'deroule', 'murphoto', 'album', 'merci', 'livreaudio'], [besoins.FR["Signature"]["comprend"]] + besoins.lignes('Signature')),
  ('Prestige', 449, ['etranger', 'ceremonies', 'savethedate', 'qr', 'murphoto', 'livredor', 'album', 'jeux', 'langue', 'direct', 'covoiturage', 'musique', 'code', 'guide', 'deroule', 'merci', 'livreaudio'], [besoins.FR["Prestige"]["comprend"]] + besoins.lignes('Prestige')),
]
FORMULES_EVENEMENT = [
  ('Essentiel', 49, ['deroule', 'album'], ["L'invitation en 3D, à son prénom, avec sa photo", "Qui vient, avec qui, et les rappels en un geste", "Le programme sur leur téléphone", "Toutes les photos au même endroit"]),
  ('Signature', 99, ['deroule', 'album', 'murphoto', 'livredor', 'jeux', 'langue', 'merci'], ["Tout l'Essentiel", "Les jeux qui rassemblent, en salle", "Les photos des invités sur écran", "Le livre d'or, en voix et en vidéo", "Un merci avec photo pour chacun", "Jusqu'à trois langues"]),
  ('Prestige', 190, ['deroule', 'album', 'murphoto', 'livredor', 'jeux', 'langue', 'direct', 'merci', 'code', 'conservation'], ["Toute la Signature", "La fête en direct pour ceux qui sont loin", "Un code pour ouvrir l'invitation", "Vos souvenirs en ligne une année de plus"]),
]

SITES = [
  dict(cle='mariage', dossier='', nom='Mariage', accent='#A8834A', evenements=('mariage',),
    image='kreyol/photo.jpg', video='kreyol/ouverture.mp4', image2='orangerie/photo.jpg',
    titre_page="L'espace de votre mariage",
    h1="Vos invités vivent votre mariage, <em>du premier message au dernier souvenir</em>",
    sous="Une invitation qu'on vit en 3D, des réponses sans relance, la cérémonie en direct pour ceux qui sont loin, et un film pour s'en souvenir.",
    cta='Créer mon espace', essai=('espace/#tableau', "Essayer l'espace"),
    manifeste="Recevoir, c'est penser à chacun, qu'il vienne de la rue d'à côté ou de l'autre bout du monde. Votre espace s'occupe d'eux ; vous profitez de votre journée.",
    titre_espace="Pensé pour les mariages qui rassemblent",
    espace=[('Une invitation qui s\'ouvre', "Enveloppe, portes, rideau qui se lève : l'ouverture, la musique et la direction artistique de votre collection, à vos prénoms."),
            ('Chaque cérémonie, ses invités', "Dot, coutumier, mairie, église, soirée : chacun ne reçoit que ce à quoi il est convié, et répond pour chaque moment."),
            ('Dans la langue de chacun', "Français, anglais, espagnol, portugais, italien, allemand, néerlandais, turc, arabe, chinois, vietnamien, swahili, yoruba, créole haïtien : chaque invité répond dans sa langue, jusqu'à trois par mariage."),
            ('Les invités venus de loin', "Qui arrive, quand, et qui a besoin d'aide ; covoiturage depuis chez eux, et un direct privé pour ceux qui ne peuvent pas venir."),
            ('Le jour J, fluide', "Contrôle d'entrée par QR code, mur photo et livre d'or vidéo, sans application à installer."),
            ('Envoyé par vous, au prénom de chacun', "Chaque invitation et chaque relance part de votre WhatsApp, de vos SMS ou de votre messagerie. Aucune publicité, ni pour vous ni pour vos invités."),
            ('Et l\'organisation, en prime', "Réponses, plan de table, budget, planning, liste et cagnotte sont inclus, sans supplément. Maison Vivat ne touche jamais l'argent.")],
    options=OPTIONS_MARIAGE, formules=FORMULES_MARIAGE,
    intro_collections="Un domaine, une habitation, un riad, un château : l'ambiance vient du lieu. Votre touche (une fleur, une langue, une couleur) s'ajoute en option.",
    titre_collections="Votre invitation se passe là où vous vous mariez",
    # le package de la niche (demande 14/11) : ce qu'un mariage entre plusieurs cultures demande, tout compris dans Prestige
    package=('Le package Héritage', "Tout ce qu'un mariage entre deux cultures demande",
             "Pour les familles qui viennent de plusieurs pays et les mariages en plusieurs cérémonies.",
             [('Dans la langue de chacun', "Chaque invité répond dans sa langue : jusqu'à trois par mariage parmi quatorze, dont l'arabe, le créole haïtien, le yoruba, le swahili et le vietnamien.", 'langue'),
              ('Envoyé sur WhatsApp', "Chaque invité reçoit son lien à son prénom et ouvre l'enveloppe sur son téléphone, sans rien installer.", 'whatsapp'),
              ('Chaque cérémonie, ses invités', "Dot, coutumier, henné, mairie, église, soirée : chacun ne reçoit que ce à quoi il est convié.", 'ceremonies'),
              # le direct à la place du plan de table (demande 18/11) ; le plan de table reste dans « l'organisation, en prime »
              ('Le mariage en direct', "La famille restée au pays suit la cérémonie en direct sur son téléphone : jusqu'à trois proches filment, sans application, et la rediffusion reste 30 jours.", 'direct'),
              ("Le QR code à l'entrée", "Le jour J, votre équipe scanne les invitations : vous savez qui est arrivé, sans liste papier.", 'qr'),
              ('Le mur photo', "Les photos de vos invités s'affichent en direct sur grand écran, puis restent dans votre album.", 'mur')],
             'Prestige'),
    # ordre alterné : deux collections voisines ne s'ouvrent pas de la même façon (livre, enveloppe, portes, papillon…)
    # la niche à la une (demande 14/11) : les Héritages d'abord, les signatures intemporelles ensuite
    groupes=[('À la une', "Une case sur la baie à Sainte-Luce, un riad à Fès, les hauts plateaux du Cameroun : trois lieux où vos invités se promènent, en 3D.", ['kreyol', 'takchita', 'ndop']),
             ('Héritages', "Les codes des cultures d'Afrique, d'Orient, des Antilles et des Amériques, travaillés avec finesse.",
              ['karakou', 'karakou-3d', 'kente-3d', 'kente', 'teranga', 'teranga-3d', 'kanaval-3d', 'kanaval', 'keswa-3d', 'keswa', 'segou-3d', 'riad-3d', 'owambe-3d', 'owambe', 'huipil-3d', 'huipil', 'bindalli-3d', 'bindalli', 'lakay', 'kreyol-3d', 'lakou-3d', 'bazin-3d', 'bazin', 'heritage-3d', 'heritage', 'karabela-3d', 'karabela', 'madras-3d', 'madras', 'toghu-3d', 'toghu', 'sape-3d', 'sape', 'kita-3d', 'kita', 'tibeb-3d', 'tibeb', 'ndop-3d', 'imbali-3d', 'imbali', 'liputa-3d', 'liputa', 'adinkra-3d', 'adinkra']),
             ('Asie', "Les tenues de mariage d'Asie, leurs couleurs et leurs gestes, vérifiés avec soin.", ['lehenga-3d', 'qunkwa-3d', 'qunkwa', 'aodai', 'aodai-3d', 'lehenga', 'hanbok-3d', 'hanbok', 'kanchipuram-3d', 'kanchipuram', 'shiromuku', 'shiromuku-3d']),
             ('Intemporels', "Des lignes classiques, pour un mariage hors du temps.", ['express-3d', 'palais-de-givre-3d', 'cinema-3d', 'grand-hotel-3d', 'grand-hotel', 'gatsby-3d', 'opera-3d', 'paris-3d', 'verriere-3d', 'chalet-3d', 'plage-3d', 'lanternes', 'provence-3d', 'orangerie-3d', 'lanternes-celestes', 'celeste-3d', 'chateau', 'marine-3d', 'marine', 'fond-marin', 'gatsby', 'porcelaine-3d', 'porcelaine', 'bali-3d', 'come-3d', 'cyclades-3d', 'chapelle-3d', 'chapelle', 'versailles-3d', 'versailles', 'faubourg-3d', 'faubourg', 'opera', 'orangerie', 'classique', 'emeraude-3d', 'emeraude', 'bordeaux-3d', 'bordeaux', 'ivoire-3d', 'ivoire', 'soie-3d', 'soie', 'classique-3d', 'monogramme-3d', 'monogramme', 'boheme', 'champetre-3d', 'champetre']),
             ('Univers', "Pour les passionnés : une saga au château, une nuit gothique, un mariage sous les étoiles.", ['citadelle', 'citadelle-3d', 'nocturne-3d', 'nocturne', 'celeste'])]),
  dict(cle='anniversaire', dossier='anniversaires', nom='Anniversaires', accent='#8E4A52', evenements=('anniversaire',),
    image='anniversaire-gala/decor-detail.jpg', image2='anniversaire-disco/decor-detail.jpg',
    titre_page="Invitations d'anniversaire",
    h1="Une soirée qui commence <em>dès l'invitation</em>",
    sous="Trente, cinquante, soixante-dix ans : une invitation qui donne le ton, une page pour vos invités, et leurs souvenirs après la fête.",
    cta='Créer mon invitation', essai=None,
    manifeste="Un anniversaire se reçoit comme une soirée privée : on soigne l'entrée, la lumière, le premier regard. Votre invitation en est le seuil.",
    titre_espace="Votre page de soirée, incluse dans chaque formule",
    espace=[('La page de la soirée', "Lieu, programme, tenue, carte des cocktails : tout tient dans un lien."),
            ('Les réponses', "Qui vient, avec qui, et les mots de ceux qui ne pourront pas."),
            ('Les rappels', "Qui n'a pas répondu, d'un coup d'œil, et un rappel personnel en un geste.")],
    options=OPTIONS_EVENEMENT, formules=FORMULES_EVENEMENT,
    intro_collections="Trois univers, trois façons d'ouvrir la soirée, repris à votre âge, vos prénoms, vos couleurs.",
    titre_collections="L'invitation, en treize collections",
    groupes=[('En 3D', 'Un lieu à parcourir.', LIEUX_FETE['anniversaire']), ('Faites main', "Trois invitations dessinées une à une.", ['anniversaire-gala', 'anniversaire-disco', 'anniversaire-tropical'])]),
  dict(cle='bapteme', dossier='baptemes', nom='Baptêmes', accent='#6E7B4F', evenements=('bapteme',),
    image='bapteme-lumiere/photo.jpg', image2='bapteme-lumiere/decor-ensemble.jpg',
    titre_page='Invitations de baptême',
    h1="Accueillir vos proches autour d'un <em>premier grand jour</em>",
    sous="Une invitation douce, une page pour la famille avec la cérémonie et le déjeuner, et les mots de chacun pour l'enfant.",
    cta='Créer mon invitation', essai=None,
    manifeste="Un baptême réunit souvent plusieurs générations et plusieurs pays. L'invitation doit parler à chacun, de la grand-mère au cousin qui vit loin.",
    titre_espace="Votre page de baptême, incluse dans chaque formule",
    espace=[('La page de la journée', "La cérémonie, le déjeuner, les parrain et marraine, l'adresse et l'heure."),
            ('Les réponses', "La famille répond en un geste, même de l'autre côté de l'océan."),
            ('Les rappels', "Qui n'a pas répondu, d'un coup d'œil, et un rappel personnel en un geste.")],
    options=OPTIONS_EVENEMENT, formules=FORMULES_EVENEMENT,
    intro_collections="Trois atmosphères, de la plus sobre à la plus poétique, reprises au prénom de l'enfant.",
    titre_collections="L'invitation, en treize collections",
    groupes=[('En 3D', 'Un lieu à parcourir.', LIEUX_FETE['bapteme']), ('Faites main', "Trois invitations dessinées une à une.", ['bapteme-lumiere', 'bapteme-nuage', 'bapteme-etoiles'])]),
  dict(cle='gender', dossier='reveal', nom='Gender reveal', accent='#9A6B78', evenements=('gender',),
    image='gender-reveal/decor-detail.jpg', image2='gender-boite/decor-ensemble.jpg',
    titre_page='Invitations de gender reveal',
    h1="Une révélation à partager, <em>même à distance</em>",
    sous="Une invitation qui joue le jeu, les pronostics de vos proches, et la surprise partagée avec ceux qui ne pourront pas venir.",
    cta='Créer mon invitation', essai=None,
    manifeste="Le plus beau d'un gender reveal, ce sont les visages au moment de la surprise. Nous préparons le terrain : le suspense, les pronostics, et une place pour la famille éloignée.",
    titre_espace="Votre page de fête, incluse dans chaque formule",
    espace=[('La page de la fête', "Lieu, heure, tenue de votre camp : tout tient dans un lien."),
            ('Les réponses', "Qui vient, et qui suivra la révélation de loin."),
            ('Les pronostics', "Chacun vote avant la révélation, la jauge monte.")],
    options=OPTIONS_EVENEMENT, formules=FORMULES_EVENEMENT,
    intro_collections="Trois façons de garder le secret jusqu'au bout, reprises à vos prénoms et vos couleurs.",
    titre_collections="L'invitation, en treize collections",
    groupes=[('En 3D', 'Un lieu à parcourir.', LIEUX_FETE['gender']), ('Faites main', "Trois invitations dessinées une à une.", ['gender-reveal', 'gender-boite', 'gender-secret'])]),
  dict(cle='baby', dossier='baby-shower', nom='Baby shower', accent='#8A7A9E', evenements=('baby',),
    image='_commun/fetes/haut-baby.jpg', image2='_commun/fetes/baby-surprise.jpg',
    titre_page='Invitations de baby shower',
    h1="Elle ne se doute <em>de rien</em>", sous="Une invitation qui garde le secret, des jeux prêts sur les téléphones et la liste du bébé au même endroit. Les amies s'amusent, la future maman n'organise rien.",
    cta='Préparer la baby shower', essai=None, manifeste="", titre_espace="", espace=[],
    options=OPTIONS_EVENEMENT, formules=FORMULES_EVENEMENT, intro_collections="", titre_collections="Les lieux",
    groupes=[('En 3D', 'Un lieu à parcourir.', LIEUX_FETE['baby'])]),
  dict(cle='naissance', dossier='naissances', nom='Naissances', accent='#7A86A8', evenements=('naissance',),
    image='bapteme-nuage/photo.jpg', image2='bapteme-etoiles/photo.jpg',
    titre_page='Faire-part de naissance',
    h1="Annoncer une naissance, <em>avec douceur</em>",
    sous="Un faire-part qui présente votre enfant, une page pour la famille d'ici et d'ailleurs, la liste de naissance et les visites, sans répondre cent fois au téléphone.",
    cta='Créer mon faire-part', essai=None,
    manifeste="Une naissance se partage avec ceux qu'on aime, tout près ou très loin. Un seul lien suffit : le prénom, la première photo, et une place pour chacun quand il viendra le rencontrer.",
    titre_espace="Votre page de naissance, incluse dans chaque formule",
    espace=[('Le faire-part', "Le prénom, la date, l'heure, le poids, la taille, et la première photo."),
            ('La liste de naissance', "Un lien vers la liste ou la cagnotte, pour ceux qui demandent."),
            ('Les visites', "Chacun annonce sa visite : vous gardez la main sur votre tranquillité.")],
    options=OPTIONS_EVENEMENT, formules=FORMULES_EVENEMENT,
    intro_collections="Dix directions, de la plus sobre à la plus tendre, reprises au prénom de votre enfant, en faire-part, en annonce et en site.",
    titre_collections="Le faire-part, en dix directions",
    groupes=[('En 3D', 'Un lieu à parcourir.', LIEUX_FETE['naissance'])]),
]

# ── Archives (demande 24/12) : la collection 2D dont la scène 3D existe quitte le catalogue. Ses fichiers restent en ligne
# pour les invitations déjà envoyées (?e=...) et pour ses images ; sa page de démonstration mène à la version 3D
# (archiver.py). Chaque nouvelle scène « x-3d » archive toute seule la collection « x ».
_ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ARCHIVES = {d[:-3]: d for d in os.listdir(_ICI) if d.endswith('-3d') and os.path.isfile(os.path.join(_ICI, d, 'faire-part.html')) and os.path.isdir(os.path.join(_ICI, d[:-3]))}
ARCHIVES.update({'lakay': 'lakou-3d', 'takchita': 'riad-3d', 'boheme': 'provence-3d', 'lanternes': 'lanternes-celestes'})
def actuels(slugs):
    """La même liste, chaque collection archivée remplacée par sa scène 3D, sans doublon."""
    return list(dict.fromkeys(ARCHIVES.get(x, x) for x in slugs))
for _s in SITES:
    _vus = set()   # une scène n'apparaît que dans le premier groupe qui la cite
    _s['groupes'] = [(a, b, [x for x in actuels(c) if not (x in _vus or _vus.add(x))]) for a, b, c in _s['groupes']]

# ── Directions du moteur (app/themes.js), lues ici pour les pages statiques ──
import re
from pathlib import Path
FAMILLE_EVT = {'heritages': 'mariage', 'intemporels': 'mariage', 'nature': 'mariage', 'modernes': 'mariage',
               'anniversaires': 'anniversaire', 'baptemes': 'bapteme', 'reveals': 'gender', 'naissances': 'naissance'}
def themes_moteur():
    js = (Path(__file__).resolve().parent.parent / 'app' / 'themes.js').read_text(encoding='utf-8')
    chaine = r"'((?:[^'\\]|\\.)*)'"
    motif = re.compile(r"\{ id: " + chaine + r", nom: " + chaine + r", famille: " + chaine + r", culture: " + chaine)
    return [dict(id=a, nom=b.replace("\\'", "'"), famille=c, culture=d.replace("\\'", "'"), evt=FAMILLE_EVT[c]) for a, b, c, d in motif.findall(js)]
THEMES = themes_moteur()
# Collection faite main et direction du moteur du même nom : la seconde sert de « site » à la première.
SITE_DU_MODELE = {'lakay': 'lakou', 'madras': 'madras', 'kente': 'kente', 'owambe': 'owambe', 'toghu': 'toghu', 'teranga': 'teranga', 'sape': 'sape',
                  'kita': 'kita', 'bogolan': 'bogolan', 'tibeb': 'tibeb', 'champetre': 'champetre', 'boheme': 'pampa', 'classique': 'ivoire', 'gatsby': 'gatsby', 'versailles': 'versailles', 'orangerie': 'orangerie', 'opera': 'opera', 'lanternes': 'lanternes', 'hanbok': 'hanbok', 'aodai': 'aodai', 'shiromuku': 'shiromuku', 'lehenga': 'lehenga', 'qunkwa': 'qunkwa', 'karabela': 'karabela', 'imbali': 'imbali', 'liputa': 'liputa', 'ndop': 'ndop', 'kreyol': 'kreyol', 'bazin': 'bazin', 'adinkra': 'adinkra', 'kanaval': 'kanaval', 'monogramme': 'monogramme', 'soie': 'soie', 'marine': 'marine', 'fond-marin': 'marine', 'lanternes-celestes': 'lanternes', 'chateau': 'ivoire', 'porcelaine': 'porcelaine', 'ivoire': 'ivoire', 'faubourg': 'faubourg', 'emeraude': 'emeraude', 'bordeaux': 'bordeaux', 'chapelle': 'chapelle',
                  'anniversaire-gala': 'gala', 'anniversaire-disco': 'disco', 'anniversaire-tropical': 'tropicana', 'bapteme-lumiere': 'cierge',
                  'bapteme-nuage': 'nuage', 'bapteme-etoiles': 'aube', 'gender-reveal': 'ballons', 'gender-boite': 'rosebleu', 'gender-secret': 'secret'}


# Avis clients. Un avis ne s'affiche que si « valide » est vrai : passer à True SEULEMENT après l'accord écrit de la
# personne sur le texte exact (sinon c'est un faux avis, interdit par l'article L121-4 du Code de la consommation).
# Brouillons et message de demande : ../../avis-a-valider.md
AVIS = [
    dict(valide=True, site='mariage', signature='Martin et Falencie', lieu='',
         texte="Notre faire-part s'ouvrait comme une vraie enveloppe, et nos proches qui vivent loin ont eu l'impression d'être déjà avec nous. Tout le monde a pu l'ouvrir facilement, même les plus âgés. Après le mariage, Maison Vivat nous a fait un album photo et un film de notre journée : un souvenir qu'on garde précieusement."),
    dict(valide=True, site='mariage', signature='Mirlande et Charlie', lieu='',
         texte="Notre faire-part nous ressemble : nos couleurs, notre photo, notre soirée. Nos invités nous répondent facilement, et on a reçu beaucoup de compliments. Maison Vivat a tout de suite compris ce qu'on voulait."),
]


# Réalisations : des faits, sans citation ni nom (aucun accord nécessaire, rien d'inventé).
REALISATIONS = [
    dict(site='mariage', titre='Un mariage, des invités dans plusieurs pays', quand='2026',
         texte="Faire-part animé qui s'ouvre comme une enveloppe, avec le programme de la journée, le compte à rebours et l'ajout à l'agenda, envoyé par WhatsApp à des invités de plusieurs pays. Après la fête : un album photo privé et un montage vidéo."),
    dict(site='mariage', titre='Un mariage aux couleurs du couple', quand='2026',
         texte="Faire-part aux couleurs choisies par les mariés, avec le programme de la soirée. Les invités répondent en touchant un bouton ; le lien s'affiche sur WhatsApp avec une grande image."),
]


def bloc_realisations(site):
    r = [x for x in REALISATIONS if x['site'] == site['cle']]
    if not r:
        return ''
    e = escape
    return f"""  <section class="realisations"><div class="conteneur">
    <div class="titre-section revele"><span class="etq">Nos réalisations</span><h2>Ils nous ont confié leur invitation</h2>
      <p>Deux mariages accompagnés par Maison Vivat, avant le lancement de l'espace complet.</p></div>
    <div class="avis-liste">
{chr(10).join(f'      <article class="avis revele"><span class="etq">{e(x["quand"])}</span><h3>{e(x["titre"])}</h3><p>{e(x["texte"])}</p></article>' for x in r)}
    </div>
  </div></section>

"""


def decor_paral(pre, elements):
    """Éléments graphiques des collections posés en bord de section, déplacés en parallaxe au défilement (data-v : vitesse,
    négative = sens inverse). elements : (image, style CSS de position et de taille, rotation en degrés, vitesse)."""
    return '<div class="decor-paral" aria-hidden="true">' + ''.join(
        f'<img class="paral" src="{pre}{img}" alt="" loading="lazy" style="{pos};--r:{r}deg" data-v="{v}">' for img, pos, r, v in elements) + '</div>'


def bloc_avis(site):
    avis = [a for a in AVIS if a['valide'] and a['site'] == site['cle']]
    if not avis:
        return ''
    e = escape
    pre = '../' if site['dossier'] else ''
    decor = decor_paral(pre, [('karakou/ouverture.webp', 'left:-70px;top:22%;width:250px', -9, .16), ('citadelle/sceau.webp', 'right:6%;top:9%;width:96px', 14, -.22),
                              ('kanchipuram/sceau.webp', 'left:9%;bottom:6%;width:78px', 0, .3), ('bindalli/sceau.webp', 'right:-10px;bottom:12%;width:120px', -12, .12)])
    return f"""  <section class="avis-clients">{decor}<div class="conteneur">
    <div class="titre-section revele"><span class="etq">Ils nous ont confié leur invitation</span><h2>Leurs mots</h2>
      <p>Des fêtes accompagnées par Maison Vivat, avant le lancement de l'espace complet.</p></div>
    <div class="avis-liste">
{chr(10).join(f'      <figure class="avis revele"><blockquote>«&nbsp;{e(a["texte"])}&nbsp;»</blockquote><figcaption><b>{e(a["signature"])}</b>{' · ' + e(a["lieu"]) if a["lieu"] else ''}</figcaption></figure>' for a in avis)}
    </div>
  </div></section>

"""


def prix(p):
    if p is None:
        return 'Inclus'
    if p == 'devis':
        return 'Sur devis'
    return f'{p:,}'.replace(',', ' ') + ' €'


def tete(site, pre, titre, desc):
    e = escape
    return f"""<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<title>{e(titre)}</title>
<meta name="description" content="{e(desc)}">
<meta property="og:title" content="{e(titre)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:image" content="https://maisonvivat.com/{site['image']}">
<meta name="theme-color" content="#16130F">
<meta name="p:domain_verify" content="e429689e0f4edbe6245b75c5ab73d5c7">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Italiana&family=Karla:wght@400;500;600&family=Cormorant+Garamond:ital,wght@0,500;1,400;1,500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="{pre}_commun/maison.css?v={CSS_V}">
<style>:root{{--accent:{site['accent']}}}</style>
<link rel="stylesheet" href="{pre}_commun/charte.css?v={CHARTE_V}">
<script src="{pre}_commun/partenaire.js?v=1"></script>
</head>
<body>"""


def pied(site, pre):
    e = escape
    maisons = '\n'.join(f'''        <li><a href="{pre}{s['dossier'] + '/' if s['dossier'] else ''}index.html"{' aria-current="page"' if s is site else ''}>{e(s['nom'])}</a></li>''' for s in SITES)
    espace = f'<li><a href="{pre}espace/#tableau">Essayer l\'espace mariage</a></li>' if site['cle'] == 'mariage' else f'<li><a href="{pre}index.html">Nos mariages</a></li>'
    accueil = f"{pre}{site['dossier'] + '/' if site['dossier'] else ''}index.html"
    return f"""<footer class="pied"><div class="conteneur">
  <div><b>{e(MARQUE)}</b><p>L'art de recevoir, dès l'invitation. Tout se fait en ligne ; nous répondons par écrit sous 24 heures.</p></div>
  <div><h4>Nos maisons</h4><ul>
{maisons}
  </ul></div>
  {'<div><h4>Par tradition</h4><ul>' + ''.join(f'<li><a href="{pre}{p["dossier"]}/">{e(p["titre"].replace("Faire-part de mariage ", "Mariage ").replace("Invitation pour la dot et le mariage coutumier", "Dot et coutumier"))}</a></li>' for p in __import__('recherches').PAGES if not p.get('pays') and not p.get('court')) + '</ul></div>' if site['cle'] == 'mariage' else ''}
  {'<div><h4>Pour votre mariage</h4><ul>' + ''.join(f'<li><a href="{pre}{p["dossier"]}/">{e(p["court"])}</a></li>' for p in __import__('recherches').PAGES if p.get('court')) + '</ul></div>' if site['cle'] == 'mariage' else ''}
  <div><h4>Pour vous</h4><ul><li><a href="{pre}creer/?evt={site['cle']}">{e(site['cta'])}</a></li>{espace}<li><a href="{pre}app/organisateur.html">Mon espace (déjà client)</a></li><li><a href="{accueil}#formules">Formules</a></li><li><a href="{accueil}#assistance" data-assistante>Assistance</a></li><li><a href="{pre}partenaires/index.html">Wedding planners</a></li>{f'<li><a href="{pre}journal/">Le Journal</a></li>' if site['cle'] == 'mariage' else ''}</ul></div>
  <p class="mention"><a href="{pre}mentions-legales/index.html">Mentions légales</a> · <a href="{pre}confidentialite/index.html">Confidentialité</a> · <a href="{pre}cgv/index.html">CGV</a> · démonstrations : personnes et lieux fictifs, photos Pexels</p>
</div></footer>
<script>
  // Apparitions au défilement, et boutons de démonstration.
  const vu = new IntersectionObserver(es => es.forEach(x => {{ if (x.isIntersecting) {{ x.target.classList.add('vu'); vu.unobserve(x.target); }} }}), {{ rootMargin: '0px 0px -8% 0px' }});
  document.querySelectorAll('.revele').forEach(el => vu.observe(el));
  document.querySelectorAll('[data-demo]').forEach(b => b.addEventListener('click', () => document.getElementById(b.dataset.demo).style.display = 'block'));
  document.querySelectorAll('video.survol-arche').forEach(v => {{ const a = v.parentElement;
    a.addEventListener('mouseenter', () => v.play().catch(() => {{}})); a.addEventListener('mouseleave', () => v.pause()); }});
  // Décor en parallaxe : chaque élément glisse à sa vitesse quand la section défile (rien si le mouvement réduit est demandé).
  const paral = [...document.querySelectorAll('.paral')];
  if (paral.length && !matchMedia('(prefers-reduced-motion: reduce)').matches) {{
    let attente = false;
    const bouge = () => {{ attente = false; const mi = innerHeight / 2;
      for (const el of paral) {{ const r = el.parentElement.getBoundingClientRect(); if (r.bottom < -200 || r.top > innerHeight + 200) continue;
        el.style.transform = `translate3d(0,${{((r.top + r.height / 2 - mi) * -parseFloat(el.dataset.v)).toFixed(1)}}px,0) rotate(var(--r))`; }} }};
    addEventListener('scroll', () => {{ if (!attente) {{ attente = true; requestAnimationFrame(bouge); }} }}, {{ passive: true }}); bouge();
  }}
  // Survol d'une collection : son ouverture se joue (chargée au premier survol), puis s'arrête en partant.
  document.querySelectorAll('.oeuvre, .vignette-cat.reelle').forEach(o => {{
    const v = o.querySelector('video.survol'); if (!v) return;
    o.addEventListener('mouseenter', () => {{ if (!v.src) v.src = v.dataset.src; v.currentTime = 0; v.play().then(() => o.classList.add('joue')).catch(() => {{}}); }});
    o.addEventListener('mouseleave', () => {{ o.classList.remove('joue'); v.pause(); }});
  }});
</script>
</body>
</html>
"""


def donnees_structurees():
    # Accueil mariage : la marque, le site et le service avec ses trois formules (prix pleins, affichés sur la page).
    # sameAs : les comptes de la marque, mêmes informations partout (Google et les IA relient la marque à ces profils).
    import json
    tarifs = json.loads((Path(__file__).parent.parent / 'app' / 'tarifs.json').read_text(encoding='utf-8'))
    formules = tarifs['mariage']['formules']
    ld = {'@context': 'https://schema.org', '@graph': [
        {'@type': 'Organization', '@id': 'https://maisonvivat.com/#marque', 'name': MARQUE, 'url': 'https://maisonvivat.com/',
         'logo': 'https://maisonvivat.com/apple-touch-icon.png', 'email': 'contact@maisonvivat.com', 'slogan': "L'art de recevoir",
         'sameAs': ['https://www.tiktok.com/@maisonvivat', 'https://fr.pinterest.com/maisonvivat/', 'https://www.linkedin.com/company/maisonvivat/',
                    'https://www.youtube.com/@MaisonVivat',
                    'https://venuivo.com/prestataires/maison-vivat/', 'https://bridebook.com/fr/wedding-stationery/maison-vivat-bagneux-hauts-de-seine-frBXdAKk5g']},
        {'@type': 'WebSite', '@id': 'https://maisonvivat.com/#site', 'url': 'https://maisonvivat.com/', 'name': MARQUE, 'inLanguage': 'fr-FR',
         'publisher': {'@id': 'https://maisonvivat.com/#marque'}},
        {'@type': 'Service', 'name': 'Faire-part et site de mariage numériques', 'serviceType': 'Faire-part de mariage numérique',
         'provider': {'@id': 'https://maisonvivat.com/#marque'}, 'areaServed': 'FR',
         'description': "Faire-part animé et site de mariage envoyés sur WhatsApp, dans la langue de chaque invité : une invitation par cérémonie, "
                        "réponses des invités, QR code à l'entrée, mur photo et mariage en direct pour la famille restée loin.",
         'offers': [{'@type': 'Offer', 'name': f"Formule {f['nom']}", 'price': f['prix'], 'priceCurrency': 'EUR', 'url': 'https://maisonvivat.com/#formules'}
                    for f in formules.values()]},
    ]}
    return f'<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>\n'


def bloc_parcours(pre):
    # Accueil mariage (maquette validée le 21/12) : le faire-part n'est qu'un début ; ce qui distingue, c'est tout le parcours de l'invité.
    e = escape
    etapes = [('1 · Ils reçoivent', "Une invitation qu'ils n'oublient pas", "Un petit monde en 3D à parcourir : on suit la flèche, on trouve trois objets cachés, et vos prénoms apparaissent."),
              ('2 · Ils répondent', 'En un geste, cérémonie par cérémonie', "Mairie, église, réception : chacun dit où il vient. Vous voyez tout dans votre espace, sans tableau à tenir."),
              ('3 · Ils sont là', 'Même ceux qui sont loin', "Le jour J : le QR code à l'entrée, leur place à table, et la cérémonie en direct pour la famille restée au pays."),
              ('4 · Ils gardent', 'Un souvenir à partager', "Les photos de vos invités, leurs mots dans le livre d'or, et le film souvenir de la journée.")]
    cartes = '\n'.join(f'      <article class="revele"><span class="etq">{e(a)}</span><h3>{e(t)}</h3><p>{e(p)}</p></article>' for a, t, p in etapes)
    return f"""  <section id="parcours"><div class="conteneur">
    <div class="titre-section revele"><span class="etq">Le parcours de vos invités</span><h2>Le faire-part <em>n'est que le début</em></h2>
      <p>Maison Vivat accompagne chaque invité, de l'invitation jusqu'au souvenir. Vous, vous ne relancez plus personne.</p></div>
    <div class="fonctions parcours">
{cartes}
    </div>
  </div></section>

  <section id="loin" class="loin"><div class="conteneur">
    <div class="loin-video revele"><video id="video-loin" data-src="{pre}options/accueil-loin.mp4" poster="{pre}options/accueil-loin.jpg" muted loop playsinline preload="none" aria-label="Une grand-mère suit le mariage en direct sur son téléphone"></video></div>
    <div class="revele">
      <span class="etq">Ceux qui sont loin</span>
      <h2>La grand-mère restée au pays voit l'échange des alliances. <em>En direct, sur son téléphone.</em></h2>
      <p>Un lien privé, réservé à la famille. Pas de compte à créer, pas d'application : elle touche le lien, elle est avec vous.</p>
      <p class="loin-fin">Personne ne manque votre mariage.</p>
      <a class="lien-or" href="{pre}{PAGE_OPTION['direct']}/">Voir la démonstration du direct →</a>
    </div>
  </div></section>
  <style>
    .arche.haute{{width:min(330px,100%)}} .arche.haute video{{aspect-ratio:9/16}}
    @media (max-width:860px){{.arche.haute{{order:0;width:min(280px,80%)}}}}
    .fonctions.parcours{{grid-template-columns:repeat(auto-fit,minmax(230px,1fr))}}
    .loin .conteneur{{display:grid;grid-template-columns:1.25fr 1fr;gap:clamp(24px,4vw,56px);align-items:center}}
    .loin-video video{{display:block;width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:18px;background:#16130f;box-shadow:0 30px 70px -30px rgba(0,0,0,.5)}}
    .loin h2{{font-family:var(--serif,'Cormorant Garamond',serif);font-weight:500;font-size:clamp(28px,3.4vw,42px);line-height:1.12;margin:12px 0 14px}}
    .loin-fin{{font-family:var(--serif,'Cormorant Garamond',serif);font-style:italic;font-size:22px;margin:14px 0}}
    @media (max-width:860px){{.loin .conteneur{{grid-template-columns:1fr}}}}
  </style>
  <script>
    (() => {{ const v = document.getElementById("video-loin"); if (!v) return; if (!("IntersectionObserver" in window)) {{ v.src = v.dataset.src; v.autoplay = true; return; }}
      new IntersectionObserver(es => es.forEach(x => {{ if (x.isIntersecting) {{ if (!v.getAttribute("src")) v.src = v.dataset.src; v.play().catch(() => {{}}); }} else v.pause(); }}), {{ threshold: .35 }}).observe(v); }})();
  </script>

"""


def bloc_jour_j(pre):
    # Accueil mariage, juste sous l'ouverture : ce que fait l'espace le jour J (la vidéo du vrai direct), puis ce qui est inclus
    # dans chaque formule. Tableau tiré de app/tarifs.json : il suit les formules sans retouche à la main.
    e = escape
    tarifs = json.loads((Path(__file__).parent.parent / 'app' / 'tarifs.json').read_text(encoding='utf-8'))['mariage']
    formules = list(tarifs['formules'].values())
    promesses = [('ceremonies', 'Une invitation par cérémonie', "Dot, mairie, église, soirée : chaque invité ne voit que ce à quoi il est convié."),
                 ('langue', 'Chaque invité dans sa langue', "Français, créole, arabe, anglais… il lit et répond dans la sienne."),
                 ('qr', "Le QR code à l'entrée", "Un pass personnel par invité : l'équipe scanne, l'entrée est validée."),
                 ('direct', 'La famille au loin, en direct', "Trois proches filment avec leur téléphone ; ceux qui n'ont pas pu venir suivent la cérémonie.")]
    cartes = ''.join(f'<a class="jj-carte" href="{pre}{PAGE_OPTION[k]}/"><h3>{e(t)}</h3><p>{e(p)}</p><span>Voir la démonstration →</span></a>' for k, t, p in promesses)
    lignes = [("Faire-part animé, page des invités et réponses en direct", None), ("Envoi sur WhatsApp, un lien au prénom de chaque invité", None),
              ("Invitations par cérémonie", 'ceremonies'), ("Save-the-date en 3D", 'savethedate'), ("Une langue en plus", 'langue'),
              ("Contrôle d'entrée par QR code", 'qr'), ("Mur photo en direct", 'murphoto'), ("Album partagé", 'album'),
              ("Direct privé pour la famille au loin", 'direct')]
    def case(f, cle):
        return '<td class="oui">Inclus</td>' if cle is None or cle in f.get('inclus', []) else '<td><a href="#options">En option</a></td>'
    corps = ''.join(f'<tr><th scope="row">{e(t)}</th>{"".join(case(f, c) for f in formules)}</tr>' for t, c in lignes)
    return f"""  <section class="jour-j" id="jour-j"><div class="conteneur">
    <div class="titre-section revele"><span class="etq">Le jour J</span><h2>Plus qu'une enveloppe : <em>votre mariage, de l'invitation à la fête</em></h2>
      <p>Ici, la famille restée loin suit la cérémonie en direct sur son téléphone. Rien à installer, ni pour vos proches qui filment, ni pour ceux qui regardent.</p></div>
    <div class="jj-video revele"><video id="video-direct" data-src="{pre}options/direct.mp4" poster="{pre}options/direct.jpg" muted loop playsinline preload="none" aria-label="Démonstration du mariage en direct"></video></div>
    <script>
      // Lecture automatique (demande 22/11), chargée seulement quand la vidéo arrive à l'écran ; pause quand elle en sort
      (() => {{ const v = document.getElementById("video-direct"); if (!v || !("IntersectionObserver" in window)) {{ if (v) {{ v.src = v.dataset.src; v.autoplay = true; }} return; }}
        new IntersectionObserver(es => es.forEach(x => {{ if (x.isIntersecting) {{ if (!v.getAttribute("src")) v.src = v.dataset.src; v.play().catch(() => {{}}); }} else v.pause(); }}), {{ threshold: .35 }}).observe(v); }})();
    </script>
    <div class="jj-cartes revele">{cartes}</div>
    <div class="jj-tableau revele"><h3>Ce qui est inclus</h3><div class="jj-defile"><table>
      <thead><tr><th></th>{''.join(f'<th scope="col">{e(f["nom"])}</th>' for f in formules)}</tr></thead>
      <tbody>{corps}</tbody></table></div>
      <p class="rassure">Toutes les options se prennent à la carte, avec n'importe quelle formule. <a href="#formules">Voir les formules</a></p></div>
  </div></section>
"""


def page(site, modeles):
    pre = '../' if site['dossier'] else ''
    par_slug = {m['slug']: m for m in modeles}
    e = escape
    creer = f"{pre}creer/?evt={site['cle']}"

    def visuel(slug, m, une):
        image = f"{pre}{slug}/{'miniature.jpg' if os.path.exists(os.path.join(RACINE_MINI, slug, 'miniature.jpg')) else 'photo.jpg'}"
        # Au survol, l'ouverture du faire-part se joue sans le son (jamais de lancement automatique) ; « À la une » : format vertical entier.
        en3d = os.path.exists(os.path.join(RACINE_MINI, slug, 'ouverture-3d.mp4'))
        film = 'ouverture-3d.mp4' if en3d else 'ouverture.mp4' if os.path.exists(os.path.join(RACINE_MINI, slug, 'ouverture.mp4')) else None
        if une and en3d:
            image = f'{pre}{slug}/ouverture-3d.jpg'
        html = f'<img src="{image}" alt="Collection {e(m["modele"])}" loading="lazy">'
        if film:
            html += f'<video class="survol" data-src="{pre}{slug}/{film}" muted loop playsinline preload="none" aria-hidden="true"></video>'
        if une and en3d:
            html += '<span class="pastille">Ouverture en 3D</span>'
        return html

    def oeuvre(slug, rang=0, une=False):
        m = par_slug[slug]
        site_m = SITE_DU_MODELE.get(slug)
        # Le vrai site de la collection (décor, photos, programme illustré) quand il existe ; sinon le site du moteur.
        if os.path.exists(os.path.join(RACINE_MINI, slug, 'site.html')):
            lien_site = f'<a class="lien-site" href="{pre}{slug}/site.html">Voir le site de cette collection</a>'
        else:
            lien_site = f'<a class="lien-site" href="{pre}app/fp.html?demo={site_m}&amp;f=site">Voir le site de cette collection</a>' if site_m else ''
        return f"""        <div class="revele{' en-plus' if rang >= 3 and site['cle'] == 'mariage' else ''}"><a class="oeuvre" href="{pre}{slug}/index.html">
          <div class="cadre">{visuel(slug, m, une)}</div>
          <span class="etq">{e(m['culture'])}</span>
          <h4>{e(m['modele'])}</h4>
          <span class="ouvrir">Ouvrir l'invitation</span>
        </a>{lien_site}</div>"""

    groupes = []
    for titre, texte, slugs in site['groupes']:
        slugs = [s for s in slugs if s in par_slug]
        tg = f'<div class="groupe-tete"><h3>{e(titre)}</h3><p>{e(texte)}</p></div>' if titre else ''
        une = titre == 'À la une'
        groupes.append(f'      <div class="groupe{" une" if une else ""}">{tg}\n      <div class="oeuvres">\n' + '\n'.join(oeuvre(s, k, une) for k, s in enumerate(slugs)) + '\n      </div></div>')

    espace = '\n'.join(f'      <article class="revele"><h3>{e(t)}</h3><p>{e(p)}</p></article>' for t, p in site['espace'])

    def bloc_package():
        # le package de la niche, juste après l'ouverture, avec le prix de la formule qui contient tout
        if not site.get('package'):
            return ''
        etq, titre, intro, points, formule = site['package']
        f = next(x for x in site['formules'] if x[0] == formule)
        l = lancement(formule, f[1]) if site['cle'] == 'mariage' else None
        prix_txt = f"{prix(l['prix'])} au lancement, puis {prix(f[1])}" if l else prix(f[1])
        # 3e élément facultatif : la vidéo de démonstration (options/<clé>.mp4), qui s'ouvre au survol ou au toucher
        def carte(t, p, video=None):
            if not video:
                return f'      <article class="revele"><h3>{e(t)}</h3><p>{e(p)}</p></article>'
            # toute la carte mène à la page de l'option (sa vidéo et son contenu) : lien étiré sur la carte en CSS
            return (f'      <article class="revele a-video"><h3>{e(t)}</h3><p>{e(p)}</p><a class="voir-video" href="{pre}{PAGE_OPTION[video]}/">Voir la démonstration</a>'
                    f'<span class="apercu-video"><video data-src="{pre}options/{video}.mp4" poster="{pre}options/{video}.jpg" muted loop playsinline preload="none"></video></span></article>')
        cartes = '\n'.join(carte(*pt) for pt in points)
        return f"""  <section id="package" class="package"><div class="conteneur">
    <div class="titre-section revele"><span class="etq">{e(etq)}</span><h2>{e(titre)}</h2><p>{e(intro)}</p></div>
    <div class="fonctions">
{cartes}
    </div>
    <p class="note revele package-prix">Tout est inclus dans la formule <b>{e(formule)}</b> : {prix_txt}.</p>
    <p class="note revele"><a class="btn" href="{creer}">{e(site['cta'])}</a> <a class="lien-or" href="#formules">Comparer les formules →</a></p>
  </div></section>
  <script>{JS_VIDEOS_PACKAGE}</script>

"""
    # Directions du moteur pour cet événement (le mariage renvoie au catalogue complet, trop long pour cette page).
    miennes = [t for t in THEMES if t['evt'] == site['cle']]
    catalogue = '' if site['cle'] == 'mariage' else f"""      <div class="groupe">{'<div class="groupe-tete"><h3>Directions artistiques</h3><p>Chacune a sa couverture, son programme et son rythme ; toutes existent en invitation, en annonce et en site.</p></div>' if site['groupes'] else ''}
      <div class="catalogue">""" + ''.join(f"""
        <div class="vignette-cat revele"><a href="{pre}app/fp.html?demo={t['id']}"><img src="{pre}collections/apercus/{t['id']}-fp.jpg" alt="{e(t['nom'])}" loading="lazy"></a>
          <span class="etq">{e(t['culture'])}</span><b>{e(t['nom'])}</b>
          <span class="liens-cat"><a href="{pre}app/fp.html?demo={t['id']}">Invitation</a><a href="{pre}app/fp.html?demo={t['id']}&amp;f=std">Annonce</a><a href="{pre}app/fp.html?demo={t['id']}&amp;f=site">Site</a></span></div>""" for t in miennes) + """
      </div></div>"""
    # Mariage, pendant le lancement : l'option à prix de lancement, puis son prix normal (jamais de faux prix barré).
    def tarif(p):
        if site['cle'] == 'mariage' and isinstance(p, int) and palier():
            return f'{prix(opt_lancement(p))}<small class="puis"> puis {prix(p)}</small>'
        return prix(p)
    moments = []
    for moment in ('Avant', 'Le jour J', 'Après'):
        lignes = '\n'.join(f"""        <li class="option"><div><h4>{e(n)}{' <span class="etoile" title="Pensé pour les familles réparties entre plusieurs pays">✦</span>' if d else ''}</h4><p>{e(t)}</p></div><span class="tarif">{tarif(p)}</span></li>"""
                           for k, mo, n, t, p, d in site['options'] if mo == moment)
        if lignes:
            moments.append(f'      <div class="moment revele"><h3>{e(moment)}</h3><ul>\n{lignes}\n      </ul></div>')
    a_etoile = any(o[5] for o in site['options'])
    # L'accueil ne montre que quelques options phares ; la liste complète se déplie, et reste sur la page de commande.
    # Dans cet ordre : le film souvenir puis le direct en tête (demande de demande, 18/11).
    par_cle = {o[0]: o for o in site['options']}
    phares = [par_cle[k] for k in ('montage', 'direct', 'qr', 'murphoto', 'album') if k in par_cle][:4]
    selection = '\n'.join(f"""        <div class="phare-opt revele"><span class="etq">{e(mo)}</span><h4>{e(n)}</h4><p>{e(t)}</p><span class="tarif">{tarif(p)}</span></div>"""
                          for k, mo, n, t, p, d in phares)
    PRINCIPALES = ('Faire-part', 'Signature', 'Prestige')
    prix_opt = {k: p for k, mo, n, t, p, d in site['options'] if isinstance(p, int)}
    def carte(k, n, p, lst, petite=False):
        inc = next(f[2] for f in site['formules'] if f[0] == n)
        val = sum(prix_opt.get(o, 0) for o in inc)
        valeur = f'<p class="valeur-formule">{len(inc)} option{"s" if len(inc) > 1 else ""} incluse{"s" if len(inc) > 1 else ""}, {prix(val)} si prise{"s" if len(inc) > 1 else ""} à l\'unité</p>' if inc else ''
        badge = '<span class="badge-formule">Notre recommandation</span>' if n == 'Signature' else ''
        lc = lancement(n, p) if site['cle'] == 'mariage' else None
        prix_aff = prix(lc['prix']) if lc else prix(p)
        lance = f'<p class="lancement">Prix de lancement : {e(lc["texte"])}</p>' if lc else ''
        return f"""      <div class="formule{' phare' if n == 'Signature' else ''}{' secondaire' if petite else ''} revele">{badge}<h3>{e(n)}</h3><p class="prix">{prix_aff}</p>{lance}{valeur}
        <ul>{''.join(f'<li>{e(x)}</li>' for x in lst)}</ul><a class="btn{'' if n == 'Signature' else ' clair'}" href="{creer}&amp;formule={k}" style="margin-top:auto">Choisir {e(n)}</a></div>"""
    tout = list(enumerate(site['formules']))
    if site['cle'] == 'mariage' and any(n not in PRINCIPALES for n, *_ in site['formules']):
        formules = '\n'.join(carte(k, n, p, lst) for k, (n, p, inc, lst) in tout if n in PRINCIPALES) + \
            '\n    </div>\n    <p class="aussi-formules revele">Aussi, pour aller pas à pas :</p>\n    <div class="formules formules-secondaires">\n' + \
            '\n'.join(carte(k, n, p, lst, True) for k, (n, p, inc, lst) in tout if n not in PRINCIPALES)
    else:
        formules = '\n'.join(carte(k, n, p, lst) for k, (n, p, inc, lst) in tout)
    essai = f'<a class="btn clair" href="{pre}{site["essai"][0]}">{e(site["essai"][1])}</a>' if site['essai'] else f'<a class="btn clair" href="#collections">Voir les collections</a>'
    nav_essai = f'<a href="{pre}espace/#tableau">Démonstration</a>' if site['cle'] == 'mariage' else ''
    mar = site['cle'] == 'mariage'
    if mar:  # maquette validée par demande (21/12) : le parcours des invités d'abord, la démo 3D en premier bouton
        essai = f'<a class="btn clair" href="#parcours">Voir comment ça marche</a>'
    bouton1 = f'<a class="btn" href="{pre}chateau/faire-part.html">Vivre l’invitation en 3D</a>' if mar else f'<a class="btn" href="{creer}">{e(site["cta"])}</a>'

    entete = tete(site, pre, f"{MARQUE} · {site['nom']}", site['sous'])
    if site['cle'] == 'mariage':
        entete = entete.replace('</head>', donnees_structurees() + '</head>', 1)
    if mar:  # maquette validée par demande le 21/12 : toute la page sur fond noir, diaporama de 3 vidéos en haut (accueil_mariage.py)
        import accueil_mariage
        return entete + accueil_mariage.corps(site, pre, creer) + pied(site, pre)
    import accueil_fetes  # même charte et même parcours que le mariage (demande, 27/12)
    return entete + accueil_fetes.corps(site, pre, creer) + pied(site, pre)
    return entete + f"""
<header class="entete"><div class="conteneur">
  <a class="marque" href="#haut"><b>{e(MARQUE)}</b><span>{e(site['nom'])}</span></a>
  <nav class="nav" aria-label="Sections">{'<a href="#parcours">Comment ça marche</a><a href="#collections">Les lieux</a>' if mar else '<a href="#collections">Collections</a>'}{'<a href="#package">Le package</a>' if site.get('package') and not mar else ''}<a href="#espace">L'espace</a><a href="#formules">Formules</a><a href="#options">Options</a>{nav_essai}<a class="espace" href="{pre}app/organisateur.html">Mon espace</a>{'<a class="langue" href="en/" lang="en" aria-label="English version">EN</a>' if site['cle'] == 'mariage' else ''}<a class="rdv" href="{creer}">{e(site['cta'])}</a></nav>
</div></header>

<main id="haut">
  <div class="conteneur ouverture">
    <div class="revele">
      <span class="etq">{"Mariages · invitations vivantes" if mar else "L'art de recevoir · " + e(site['nom'])}</span>
      <h1>{site['h1']}</h1>
      <p>{e(site['sous'])}</p>
      <div class="actions">{bouton1}{essai}</div>
      <p class="rassure">Gratuit jusqu'à la publication : vous préparez tout, vous ne payez qu'au moment d'envoyer le lien à vos invités. <b>Votre save-the-date en 3D est offert</b> : annoncez la date dès maintenant, sans rien payer.</p>
      {f'<p class="lancement-accueil"><a href="#formules">Lancement, pour les 50 premiers couples : {texte_lancement()} sur toutes les formules et les options.</a></p>' if site['cle'] == 'mariage' and palier() else ''}
    </div>
    <div class="arche revele{' haute' if mar else ''}">{f'<video src="{pre}options/accueil-film.mp4" poster="{pre}options/accueil-film.jpg" autoplay muted loop playsinline preload="metadata" aria-label="Le direct pour les proches au loin, puis le film souvenir"></video>' if mar else f'<video src="{pre}{site["video"]}" poster="{pre}{site["image"]}" autoplay muted loop playsinline preload="auto" aria-hidden="true"></video>' if site.get('video') else f'<img src="{pre}{site["image"]}" alt="" fetchpriority="high">'}</div>
  </div>

{bloc_parcours(pre) if mar else bloc_package()}  <section class="manifeste"{' hidden' if mar else ''}>{decor_paral(pre, [('lanternes/ouverture.webp', 'left:-50px;top:14%;width:260px', -12, .18), ('takchita/sceau.webp', 'right:9%;top:16%;width:104px', 10, -.14),
                                    ('kanaval/papillon.webp', 'right:4%;bottom:10%;width:92px', 16, .32), ('grand-hotel/cachet.webp', 'left:12%;bottom:8%;width:74px', -6, -.24)]) if site['cle'] == 'mariage' else ''}<div class="conteneur revele">
    <span class="etq">L'art de recevoir</span>
    <div style="height:22px"></div>
    <blockquote>«&nbsp;{e(site['manifeste'])}&nbsp;»</blockquote>
  </div></section>

{bloc_avis(site)}  <section id="collections"><div class="conteneur">
    <div class="titre-section revele"><span class="etq">{"Choisissez votre lieu" if mar else "Collections"}</span><h2>{e(site['titre_collections'])}</h2><p>{e(site['intro_collections'])}</p></div>
{chr(10).join(groupes)}
{'<p class="note revele voir-plus"><button class="btn clair" type="button" onclick="document.getElementById(\'collections\').classList.add(\'tout\');this.parentNode.remove()">Voir plus de collections</button></p>' if site['cle'] == 'mariage' else ''}
{catalogue}
    <p class="note revele"><a class="btn" href="{pre}collections/index.html{'' if site['cle'] == 'mariage' else '?evt=' + site['cle']}">{"Voir toutes les collections, en faire-part, save-the-date et site" if site['cle'] == 'mariage' else 'Toutes les directions de la maison'}</a></p>
  </div></section>

  <section id="espace" class="avec-decor">{decor_paral(pre, [('qunkwa/suspendu.webp', 'right:5%;top:0;width:70px', 0, 0.2), ('shiromuku/branche.webp', 'left:-40px;top:38%;width:300px', 8, -0.12), ('takchita/icone-4.webp', 'right:-20px;bottom:14%;width:120px', -6, 0.26), ('huipil/sceau.webp', 'left:6%;bottom:4%;width:110px', 10, -0.2)]) if site['cle'] == 'mariage' else ''}<div class="conteneur">
    <div class="titre-section revele"><span class="etq">L'espace</span><h2>{e(site['titre_espace'])}</h2></div>
    <div class="fonctions">
{espace}
    </div>
    {f'<p class="note revele"><a href="{pre}espace/#tableau" class="lien-or">Essayer l’espace de démonstration →</a></p>' if site['essai'] else ''}
  </div></section>

  <section class="tarifs avec-decor" id="formules">{decor_paral(pre, [('marine/ouverture.webp', 'left:-80px;top:10%;width:240px', 10, 0.14), ('keswa/sceau.webp', 'right:4%;top:6%;width:88px', -10, -0.22), ('kanchipuram/icone-1.webp', 'right:-30px;bottom:8%;width:170px', 6, 0.2)]) if site['cle'] == 'mariage' else ''}<div class="conteneur">
    <div class="titre-section revele"><span class="etq">Formules</span><h2>{['Trois', 'Quatre', 'Cinq'][len(site['formules']) - 3]} formules, des options à l'unité</h2><p>Paiement unique au moment de publier · prix indépendant du nombre d'invités · accès jusqu'à 12 mois après la date · droit de rétractation de 14 jours (voir les CGV).</p></div>
    <div class="formules">
{formules}
    </div>
    <p class="note">Paiement en ligne sécurisé. Toutes les options s'ajoutent aussi à l'unité. TVA non applicable, art. 293 B du CGI.</p>
  </div></section>

  <section class="tarifs avec-decor" id="options">{decor_paral(pre, [('gatsby/icone-1.webp', 'left:-30px;top:18%;width:140px', -8, 0.18), ('nocturne/sceau.webp', 'right:6%;top:10%;width:84px', 12, -0.2), ('bindalli/icone-1.webp', 'left:5%;bottom:6%;width:120px', 0, -0.16), ('huipil/icone-2.webp', 'right:-20px;bottom:16%;width:130px', -14, 0.24)]) if site['cle'] == 'mariage' else ''}<div class="conteneur">
    <div class="titre-section revele"><span class="etq">Options</span><h2>Quelques options, pour aller plus loin</h2><p>L'invitation est incluse. Ajoutez seulement ce qui compte pour vous ; plusieurs options sont réunies dans les formules.</p></div>
    <div class="phares-opt">
{selection}
    </div>
    <details class="toutes-opt"><summary>Voir les {len(site['options'])} options</summary>
    <div class="moments">
{chr(10).join(moments)}
    </div>
    {'<p class="note"><span class="etoile">✦</span> Pensé pour les familles réparties entre plusieurs pays.</p>' if a_etoile else ''}
    </details>
  </div></section>

  <section><div class="conteneur mesure">
    <img class="revele" src="{pre}{site['image2']}" alt="" loading="lazy">
    <div class="revele">
      <span class="etq">Comment ça marche</span>
      <h2 class="serif" style="font-weight:500;font-size:clamp(34px,4vw,50px);line-height:1.08;margin:14px 0 18px">En ligne, à votre rythme</h2>
      <ol class="etapes">
        <li><div><h3>Composez, gratuitement</h3><p>Choisissez votre collection et préparez tout : invitation, site, invités, plan de table. Rien n'est à payer à cette étape.</p></div></li>
        <li><div><h3>Renseignez</h3><p>Vos prénoms, vos cérémonies, vos langues, vos invités : un questionnaire guidé, à remplir quand vous voulez.</p></div></li>
        <li><div><h3>Voyez</h3><p>Votre invitation se met à jour sous vos yeux : textes, couleurs, musique. Vous modifiez tout, à tout moment, sans attendre personne.</p></div></li>
        <li><div><h3>Publiez et partagez</h3><p>Vous payez une seule fois, au moment de publier, puis envoyez le lien et suivez tout depuis votre espace jusqu'au dernier souvenir.</p></div></li>
      </ol>
    </div>
  </div></section>

{f'''  <section class="rendezvous" id="essayer"><div class="conteneur revele">
    {ORN}
    <h2>Essayez-la comme vos invités la recevront</h2>
    <p>Ouvrez la démonstration sur votre téléphone : une minute, une flèche à suivre, et vous saurez.</p>
    <a class="btn" href="{pre}chateau/faire-part.html">Vivre l’invitation en 3D</a>
  </div></section>

''' if mar else ''}  <section class="rendezvous avec-decor" id="assistance">{decor_paral(pre, [('lehenga/toran.webp', 'left:50%;top:0;width:520px;margin-left:-260px', 0, 0.1), ('kanaval/papillon.webp', 'left:8%;bottom:14%;width:84px', -18, 0.34), ('takchita/sceau.webp', 'right:9%;bottom:18%;width:92px', 8, -0.18)]) if site['cle'] == 'mariage' else ''}<div class="conteneur revele">
    {ORN}
    <span class="etq">Assistance</span>
    <h2>Une question ? Nous répondons par écrit</h2>
    <p>Tout se fait en ligne. Si quelque chose bloque, écrivez-nous depuis votre espace : réponse sous 24 heures, sept jours sur sept.</p>
    <a class="btn" href="{creer}">{e(site['cta'])}</a>
  </div></section>
</main>

""" + pied(site, pre)


def page_creer(modeles):
    """Le configurateur commun aux quatre sites : collection, informations, formule, options, total, aperçu."""
    site = SITES[0]
    donnees = {}
    for s in SITES:
        slugs = [x for _, _, ls in s['groupes'] for x in ls]
        donnees[s['cle']] = dict(
            nom=s['nom'], accent=s['accent'], cta=s['cta'], retour=('../' + s['dossier'] + '/' if s['dossier'] else '../') + 'index.html',
            modeles=[dict(slug=m['slug'], nom=sans3d(m['modele']), famille=FAMILLE_DE.get(m['slug'], ''), lieu=ENDROITS.get(m['slug'], '') if s['cle'] == 'mariage' else '', mots=mots_lieux.mots(m['slug'], sans3d(m['modele']), ENDROITS.get(m['slug'], ''), m['culture']) if s['cle'] == 'mariage' else '', culture=m['culture'], a='' if s['cle'] != 'mariage' and m['slug'] in LIEUX_FETE[s['cle']] else m['a'], b='' if s['cle'] != 'mariage' else m.get('b', ''), titre=m.get('titre_og', '') if s['cle'] == 'mariage' or m['slug'] not in LIEUX_FETE[s['cle']] else '',
                          img=f"../accueil/fetes/{s['cle']}-{m['slug']}.webp?v=2" if s['cle'] != 'mariage' and m['slug'] in LIEUX_FETE[s['cle']] else f"../{m['slug']}/{'miniature.jpg' if os.path.exists(os.path.join(RACINE_MINI, m['slug'], 'miniature.jpg')) else 'photo.jpg'}", voir=f"../{m['slug']}/faire-part.html?fete={s['cle']}" if s['cle'] != 'mariage' and m['slug'] in LIEUX_FETE[s['cle']] else f"../{m['slug']}/index.html")
                     for sl in slugs for m in modeles if m['slug'] == sl]
                    + [dict(slug=t['id'], nom=t['nom'], culture=t['culture'], a='', b='', titre='', img=f"../collections/apercus/{t['id']}-fp.jpg", voir=f"../app/fp.html?demo={t['id']}", moteur=True)
                       for t in THEMES if t['evt'] == s['cle'] and not any(m['slug'] == sl for sl in slugs for m in modeles)],
            familles=[f[1] for f in FAMILLES_LIEUX] if s['cle'] == 'mariage' else [],
            exemple={'mariage': 'Awa et Thomas', 'anniversaire': 'Les 40 ans de Nadia', 'bapteme': 'Gabriel', 'gender': 'Fille ou garçon ?', 'baby': 'Baby shower de Clara', 'naissance': 'Léo'}[s['cle']],
            formules=[dict(cle=n.lower(), nom=besoins.nom(n), prix=p, inclus=inc, lignes=l, **({k: besoins.FR[n][k] for k in ('besoin', 'comprend', 'resume') if k in besoins.FR[n]} if s['cle'] == 'mariage' else {}), **({'lancement': lancement(n, p)} if s['cle'] == 'mariage' and lancement(n, p) else {})) for n, p, inc, l in s['formules']],
            options=[dict(cle=k, moment=mo, nom=n, texte=t, prix=p if isinstance(p, int) else 0, devis=p == 'devis') for k, mo, n, t, p, d in s['options'] if p is not None])
    js = json.dumps(donnees, ensure_ascii=False)
    return tete(site, '../', f'{MARQUE} · Créer', "Composez votre espace : collection, formule, options, et l'aperçu de votre invitation.") + """
<header class="entete"><div class="conteneur">
  <a class="marque" id="retour" href="../index.html"><b>""" + escape(MARQUE) + """</b><span id="evt-nom">Mariage</span></a>
  <nav class="nav" aria-label="Événement" id="evts"></nav>
</div></header>
<style>.std-offert :is(#formules,#options,.total,h2:has(+ #formules),h2:has(+ #options),.case:has(#c-debut)){display:none}</style>
<main class="conteneur creer">
  <div class="colonne">
    <span class="etq">Composer</span>
    <h1 class="serif">Votre <em id="h-objet">espace</em>, en quelques minutes</h1>
    <p class="doux" id="intro">Le prix s'affiche au fur et à mesure. Vous validerez l'aperçu avant toute mise en ligne.</p>

    <h2 class="etape-titre"><span>I</span> La collection</h2>
""" + mots_lieux.barre() + """    <div class="filtres" id="familles" role="group" aria-label="Familles de lieux"></div>
    <div class="vignettes" id="modeles"></div>
    <button type="button" class="btn clair" id="plus-lieux" hidden>Voir plus</button>

    <h2 class="etape-titre"><span>II</span> Vos informations</h2>
    <div class="champs">
      <label>Prénoms ou titre<input id="f-noms" placeholder="Awa et Thomas"></label>
      <label>Date<input id="f-date" type="date"></label>
      <label class="large">Lieu<input id="f-lieu" placeholder="Domaine des Tilleuls, Montreuil"></label>
    </div>

    <h2 class="etape-titre"><span>III</span> De quoi avez-vous besoin ?</h2>
    <div class="choix-formules" id="formules"></div>

    <h2 class="etape-titre"><span>IV</span> Envie d’un peu plus ?</h2>
    <div id="options"></div>
  </div>

  <aside class="recap">
    <div class="apercu" id="apercu">
      <div class="apercu-img" id="ap-img"></div>
      <iframe class="apercu-direct" id="ap-direct" title="Aperçu de l'invitation" hidden></iframe>
      <div class="apercu-texte">
        <span class="etq" id="ap-coll"></span>
        <p class="ap-noms" id="ap-noms"></p>
        <p class="ap-date" id="ap-date"></p>
        <p class="ap-lieu" id="ap-lieu"></p>
      </div>
    </div>
    <a class="lien-or" id="ap-voir" href="#">Ouvrir la collection en entier →</a>
    <div class="total">
      <div class="ligne-total"><span id="t-formule"></span><b id="t-formule-prix"></b></div>
      <div id="t-options"></div>
      <div class="ligne-total" id="t-remise" hidden><span id="t-remise-nom"></span><b id="t-remise-val"></b></div>
      <div class="ligne-total grand"><span>Total</span><b id="t-total"></b></div>
      <label class="code-partenaire">Votre code<input id="f-partenaire" autocomplete="off" spellcheck="false" placeholder="facultatif"></label>
    </div>
    <label class="case"><input type="checkbox" id="c-cgv"><span>J'accepte les <a href="../cgv/index.html" target="_blank" rel="noopener">conditions générales de vente</a>.</span></label>
    <label class="case"><input type="checkbox" id="c-debut"><span>Je demande que la réalisation commence tout de suite. Je sais que je perdrai mon droit de rétractation une fois l'invitation validée par moi et mise en ligne.</span></label>
    <button class="btn" type="button" id="b-payer" style="width:100%" disabled>Créer mon espace, gratuitement</button>
    <p class="rassure">Gratuit tant que vous préparez, et votre save-the-date en 3D est offert. Vous validez votre formule après avoir vu votre invitation, par carte, sur la page sécurisée de Stripe.</p>
    <p class="rassure">Sans rendez-vous. Assistance écrite sous 24 heures.</p>
    <p class="rassure">Vos données et celles de vos invités restent en France : <a href="../confidentialite/index.html">confidentialité</a>.</p>
  </aside>
</main>
<script src="../_commun/chercher.js?v=2"></script>
<script>
const D = """ + js + """;
const q = new URLSearchParams(location.search);
let famille = '', toutVoir = false; const ouverts = new Set();   // options repliées par moment
let evt = D[q.get('evt')] ? q.get('evt') : 'mariage', choix = { modele: 0, formule: q.has('formule') ? +q.get('formule') : -1, options: new Set() };
const palierF = f => f.lancement ? (f.lancement.paliers || [f.lancement]).find(p => Date.now() < Date.parse(p.jusqu)) : null;
const prixF = f => palierF(f)?.prix ?? f.prix;
// Options : même remise que la formule pendant le lancement (le serveur recalcule le montant).
const prixO = (o, f) => prixF(f) < f.prix && palierF(f)?.options ? Math.ceil(o.prix * palierF(f).options - 1e-9) : o.prix;
// Codes à prix fixe (offre Leboncoin) : une seule formule, une seule fête, jusqu'à une date. Le serveur revérifie tout au paiement.
const FIXES = { MARIAGE95: ['mariage', 95], ANNIV45: ['anniversaire', 45], BAPTEME45: ['bapteme', 45] }, FIN_FIXE = Date.parse('2027-02-15T00:00:00+01:00');
const fixe = f => { const c = window.codePartenaire ? window.codePartenaire() : '', x = FIXES[c]; return x && x[0] === evt && f.cle === 'signature' && Date.now() < FIN_FIXE ? { code: c, prix: x[1] } : null; };
const $ = id => document.getElementById(id), eur = n => n.toLocaleString('fr-FR') + ' €';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

function changerEvt(k) {
  evt = k; const E = D[evt]; choix.modele = 0; famille = ''; toutVoir = false; choix.options.clear();
  if (choix.formule < 0 || choix.formule >= E.formules.length) choix.formule = Math.max(0, E.formules.findIndex(f => f.cle === 'signature'));
  document.documentElement.style.setProperty('--accent', E.accent);
  $('evt-nom').textContent = E.nom; $('retour').href = E.retour; $('h-objet').textContent = evt === 'mariage' ? 'espace' : evt === 'naissance' ? 'faire-part' : 'invitation';
  $('evts').innerHTML = Object.entries(D).map(([c, x]) => `<a href="?evt=${c}" data-evt="${c}" ${c === evt ? 'class="rdv"' : ''}>${esc(x.nom)}</a>`).join('');
  const m0 = E.modeles[0]; $('f-noms').placeholder = m0.b ? `${m0.a} et ${m0.b}` : (m0.titre || m0.a || E.exemple);
  history.replaceState(null, '', `?evt=${evt}`);
  rendre();
}
function rendre() {
  const E = D[evt], F = E.formules[choix.formule], m = E.modeles[choix.modele];
  // Peu de choix à la fois : un lieu par famille pour commencer, puis la famille touchée, le reste derrière « Voir plus »
  const convient = E.familles.length ? window.chercheLieux($('chercher').value) : null, rep = $('chercher-reponse');
  $('lieux').hidden = !E.familles.length; $('chercher-effacer').hidden = !$('chercher').value; rep.textContent = '';
  $('familles').hidden = !E.familles.length || !!convient;
  $('familles').innerHTML = ['', ...E.familles].map(f => `<button type="button" class="${f === famille ? 'actif' : ''}" data-famille="${esc(f)}">${esc(f || 'Un aperçu')}</button>`).join('');
  let liste = E.modeles.map((x, i) => [x, i]);
  if (convient) { liste = liste.filter(([x]) => convient(x.mots)); rep.textContent = liste.length === 0 ? rep.dataset.rien : liste.length === 1 ? rep.dataset.un : rep.dataset.plusieurs.replace('#', liste.length); }
  else if (E.familles.length) { liste = famille ? liste.filter(([x]) => x.famille === famille) : E.familles.map(f => liste.find(([x]) => x.famille === f)).filter(Boolean); }
  $('plus-lieux').hidden = toutVoir || liste.length <= 8;
  if (!toutVoir) { liste = liste.slice(0, 8); }
  if (!convient && !liste.some(([, i]) => i === choix.modele)) { liste.unshift([m, choix.modele]); }
  $('modeles').innerHTML = liste.map(([x, i]) => `<button type="button" class="vignette ${i === choix.modele ? 'choisie' : ''}" data-modele="${i}"><img src="${x.img}" alt="" loading="lazy"><span>${esc(x.nom)}${x.lieu ? `<small>${esc(x.lieu)}</small>` : ''}</span></button>`).join('');
  $('formules').innerHTML = E.formules.map((f, i) => `<button type="button" class="choix-formule ${i === choix.formule ? 'choisie' : ''}" data-formule="${i}">${f.besoin ? `<i class="nomf">${esc(f.nom)}</i>` : ''}<b>${esc(f.besoin || f.nom)}</b><span>${eur(prixF(f))}${prixF(f) < f.prix ? ` <em class="lancement">puis ${eur(f.prix)}</em>` : ''}</span>${f.comprend ? `<small class="comprend">${esc(f.comprend)}</small>` : ''}${(f.resume || f.lignes.slice(0, 3)).map(l => `<small>${esc(l)}</small>`).join('')}</button>`).join('');
  const moments = [...new Set(E.options.map(o => o.moment))];
  $('options').innerHTML = moments.map(mo => { const os = E.options.filter(o => o.moment === mo), pris = os.filter(o => F.inclus.includes(o.cle) || choix.options.has(o.cle)).length;
    return `<details class="bloc-options" data-moment="${esc(mo)}" ${ouverts.has(mo) ? 'open' : ''}><summary>${esc((evt === 'mariage' ? { Avant: 'Pour inviter et accueillir chacun', 'Le jour J': 'Pour vivre la fête, même de loin', 'Après': 'Pour garder les souvenirs' } : { Avant: 'Avant la fête', 'Après': 'Après la fête' })[mo] || mo)}<small>${pris ? pris + (pris > 1 ? ' choisies' : ' choisie') + ' sur ' : ''}${os.length} options</small></summary>` + os.map(o => {
    const inclus = F.inclus.includes(o.cle), coche = inclus || choix.options.has(o.cle);
    return `<label class="choix-option ${inclus ? 'inclus' : ''}"><input type="checkbox" data-option="${o.cle}" ${coche ? 'checked' : ''} ${inclus || o.devis ? 'disabled' : ''}><span><b>${esc(o.nom)}</b><small>${esc(o.texte)}</small></span><em>${inclus ? 'Inclus' : o.devis ? 'Sur devis' : '+ ' + eur(prixO(o, F)) + (prixO(o, F) < o.prix ? `<small class="lancement"> puis ${eur(o.prix)}</small>` : '')}</em></label>`;
  }).join('') + '</details>'; }).join('');
  // Aperçu : la photo de la collection, vos prénoms, votre date, votre lieu
  const noms = $('f-noms').value.trim() || $('f-noms').placeholder, d = $('f-date').value;
  $('ap-img').style.backgroundImage = `url('${m.img}')`;
  $('ap-coll').textContent = 'Collection ' + m.nom;
  $('ap-noms').textContent = noms;
  const longue = d ? new Date(d + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : 'La date de votre événement';
  $('ap-date').textContent = longue.charAt(0).toUpperCase() + longue.slice(1);
  $('ap-lieu').textContent = $('f-lieu').value.trim() || $('f-lieu').placeholder;
  $('ap-voir').href = m.voir;
  // Direction du moteur : l'aperçu est l'invitation elle-même, à vos prénoms, votre date et votre lieu (mise à jour après la frappe).
  $('ap-direct').hidden = !m.moteur; $('ap-img').hidden = !!m.moteur; document.querySelector('.apercu-texte').hidden = !!m.moteur;
  if (m.moteur) {
    const src = `../app/fp.html?demo=${m.slug}&sans-ouverture&titre=${encodeURIComponent($('f-noms').value.trim())}&date=${encodeURIComponent(d)}&lieu=${encodeURIComponent($('f-lieu').value.trim())}`;
    clearTimeout(rendre.minuteur); rendre.minuteur = setTimeout(() => { if ($('ap-direct').getAttribute('src') !== src) $('ap-direct').src = src; }, 350);
  }
  // Total
  const extras = E.options.filter(o => choix.options.has(o.cle) && !F.inclus.includes(o.cle));
  $('t-formule').textContent = 'Formule ' + F.nom + (prixF(F) < F.prix ? ' (prix de lancement)' : ''); $('t-formule-prix').textContent = eur(prixF(F));
  $('t-options').innerHTML = extras.map(o => `<div class="ligne-total"><span>${esc(o.nom)}</span><b>+ ${eur(prixO(o, F))}</b></div>`).join('');
  const fx = fixe(F), brut = (fx ? fx.prix : prixF(F)) + extras.reduce((s, o) => s + prixO(o, F), 0), saisi = window.codePartenaire ? window.codePartenaire() : '', code = FIXES[saisi] ? '' : saisi;
  if (fx) { $('t-formule').textContent = `Formule ${F.nom} (offre ${fx.code})`; $('t-formule-prix').textContent = eur(fx.prix); }
  if ($('f-partenaire') && document.activeElement !== $('f-partenaire')) $('f-partenaire').value = saisi;
  $('t-remise').hidden = !code; $('t-remise-nom').textContent = `Remise partenaire ${code}`; $('t-remise-val').textContent = '− ' + eur(Math.round(brut * 0.1));
  $('t-total').textContent = eur(code ? brut - Math.round(brut * 0.1) : brut);
}
document.addEventListener('click', ev => {
  const e2 = ev.target.closest('[data-evt]'); if (e2) { ev.preventDefault(); return changerEvt(e2.dataset.evt); }
  const mo = ev.target.closest('[data-modele]'); if (mo) { choix.modele = +mo.dataset.modele; return rendre(); }
  const fa = ev.target.closest('[data-famille]'); if (fa) { famille = fa.dataset.famille; toutVoir = false; return rendre(); }
  if (ev.target.closest('#plus-lieux')) { toutVoir = true; return rendre(); }
  const fo = ev.target.closest('[data-formule]'); if (fo) { choix.formule = +fo.dataset.formule; return rendre(); }
  const de = ev.target.closest('[data-demo]'); if (de) $(de.dataset.demo).style.display = 'block';
});
document.addEventListener('change', ev => { const o = ev.target.closest('[data-option]'); if (o) { o.checked ? choix.options.add(o.dataset.option) : choix.options.delete(o.dataset.option); rendre(); } });
document.addEventListener('toggle', ev => { const d = ev.target; if (d.dataset?.moment) { if (d.open) { ouverts.add(d.dataset.moment); } else { ouverts.delete(d.dataset.moment); } } }, true);
['f-noms', 'f-date', 'f-lieu'].forEach(id => $(id).addEventListener('input', rendre));
// La recherche porte sur tous les lieux, toutes familles confondues
$('chercher').addEventListener('input', () => { toutVoir = false; rendre(); });
$('lieux').addEventListener('submit', ev => { ev.preventDefault(); $('chercher').blur(); });
$('chercher-effacer').addEventListener('click', () => { $('chercher').value = ''; toutVoir = false; rendre(); $('chercher').focus(); });
// Le paiement n'est possible qu'après acceptation des CGV (la seconde case est facultative : sans elle, la réalisation attend la fin du délai de rétractation).
$('c-cgv').addEventListener('change', e => $('b-payer').disabled = !e.target.checked);
$('f-partenaire').addEventListener('change', e => { e.target.value = window.retenirPartenaire(e.target.value); rendre(); });
// Vers l'espace : création du compte et de l'événement, puis paiement avec la formule et les options choisies.
$('b-payer').addEventListener('click', () => {
  const E2 = D[evt], F = E2.formules[choix.formule], opts = [...choix.options].filter(o => !F.inclus.includes(o));
  location.href = `../app/organisateur.html?nouveau=${evt}${STD ? '&std=1' : ''}&formule=${encodeURIComponent(F.cle)}&options=${encodeURIComponent(opts.join(','))}&modele=${encodeURIComponent(E2.modeles[choix.modele]?.slug || '')}` + ['noms', 'date', 'lieu'].map(k => `&${k}=${encodeURIComponent($('f-' + k).value.trim())}`).join('');
});
changerEvt(evt);
const ARCHIVES = """ + json.dumps(ARCHIVES) + """;   // une ancienne collection 2D mène à sa scène 3D
const depart = D[evt].modeles.findIndex(x => x.slug === (ARCHIVES[q.get('modele')] || q.get('modele')));
if (depart > 0) { choix.modele = depart; rendre(); }
// Options proposées par l'assistante du site (?options=direct,montage) : cochées d'avance, le couple reste libre.
const proposees = (q.get('options') || '').split(',').filter(o => D[evt].options.some(x => x.cle === o && !x.devis));
if (proposees.length) { proposees.forEach(o => { choix.options.add(o); ouverts.add(D[evt].options.find(x => x.cle === o).moment); }); rendre(); }
// Save-the-date offert (?std=1) : trois choses à dire, ni formule, ni option, ni prix.
const STD = q.has('std') && evt === 'mariage';
if (STD) {
  document.body.classList.add('std-offert');
  document.querySelector('.creer h1').textContent = 'Votre save-the-date en 3D, offert';
  $('intro').textContent = 'Un lieu, vos prénoms, la date. Vous le partagez ensuite sur WhatsApp, sans rien payer.';
  $('b-payer').textContent = 'Créer mon save-the-date gratuit';
  document.querySelector('.recap .rassure').textContent = 'Sans carte bancaire. Vous choisirez une formule plus tard, si vous voulez inviter avec Maison Vivat.';
}
history.replaceState(null, '', `?evt=${evt}` + (STD ? '&std=1' : '') + (choix.formule ? `&formule=${choix.formule}` : ''));
</script>
</body>
</html>
"""



def ouverture_page(pre, etq, titre, texte, image, actions='', classe=''):
    """Haut de page des pages secondaires : même mise en page que l'accueil (demande 22/11 : jamais un bloc étroit
    centré). titre et actions sont du HTML déjà échappé ; image = chemin d'une photo Pexels du site (ex. kente/photo.jpg)."""
    return f"""<div class="conteneur ouverture {classe}">
    <div class="revele">
      <span class="etq">{escape(etq)}</span>
      <h1>{titre}</h1>
      <p>{escape(texte)}</p>
      {actions}
    </div>
    <div class="arche revele"><img src="{pre}{image}" alt="" fetchpriority="high"></div>
  </div>"""

def page_partenaires():
    """Page des wedding planners : vos couples ont 10 % de remise avec votre code, vous touchez 20 % de ce qu'ils paient."""
    site, pre, e = SITES[0], '../', escape
    exemples = [(n, p) for n, p, inc, l in site['formules'] if p]
    lignes = ''.join(f'<tr><td>{e(besoins.nom(n))}</td><td>{prix(p)}</td><td>{prix(p - round(p * .1))}</td><td><b>{prix(round((p - round(p * .1)) * .2))}</b></td></tr>' for n, p in exemples)
    return tete(site, pre, f"{MARQUE} · Partenaires wedding planners", "Wedding planners : vos couples ont 10 % de remise sur leur espace mariage, vous touchez 20 % de ce qu'ils paient.") + f"""
<header class="entete"><div class="conteneur">
  <a class="marque" href="{pre}index.html"><b>{e(MARQUE)}</b><span>Partenaires</span></a>
  <nav class="nav" aria-label="Sections"><a href="#principe">Le principe</a><a href="#exemples">Exemples</a><a href="#referencement">Référencement</a><a href="#rejoindre">Nous rejoindre</a><a class="rdv" href="mailto:contact@maisonvivat.com?subject=Partenariat%20wedding%20planner">Demander mon code</a></nav>
</div></header>
<main id="haut">
  {ouverture_page(pre, 'Wedding planners, lieux de réception', "Offrez à vos couples <em>l'espace de leur mariage</em>",
                   "Invitation animée, site du mariage, réponses par cérémonie, plan de table, entrée des invités, photos : tout se pilote depuis un seul espace, que vous pouvez suivre avec eux. Vos couples ont 10 % de remise avec votre code ; vous recevez 20 % de ce qu'ils paient.",
                   'madras/photo.jpg', f'<div class="actions"><a class="btn" href="#rejoindre">Demander mon code</a><a class="btn clair" href="#referencement">Le référencement gratuit</a></div>')}

  <section id="principe"><div class="conteneur">
    <div class="titre-section revele"><span class="etq">Le principe</span><h2>Simple pour vous, avantageux pour eux</h2></div>
    <div class="fonctions">
      <article class="revele"><h3>Votre code</h3><p>Nous vous remettons un code et un lien personnels. Vous les transmettez à vos couples, rien d'autre à installer.</p></article>
      <article class="revele"><h3>10 % pour vos couples</h3><p>La remise s'applique toute seule au paiement, sur la formule comme sur les options.</p></article>
      <article class="revele"><h3>20 % pour vous</h3><p>Calculés sur ce que le couple a réellement payé, versés chaque mois sur votre facture d'apport d'affaires.</p></article>
      <article class="revele"><h3>Vous gardez la main</h3><p>Le couple peut vous inviter dans son espace au rôle de wedding planner : réponses, plan de table, déroulé du jour J.</p></article>
    </div>
  </div></section>

  <section id="exemples" class="tarifs"><div class="conteneur">
    <div class="titre-section revele"><span class="etq">Exemples</span><h2>Ce que chacun y gagne</h2><p>Montants arrondis à l'euro, pour une formule seule.</p></div>
    <table class="tableau-partenaires revele"><thead><tr><th>Formule</th><th>Prix public</th><th>Le couple paie</th><th>Votre commission</th></tr></thead><tbody>{lignes}</tbody></table>
  </div></section>

  <section id="referencement"><div class="conteneur revele"><div class="mesure-texte">
    <span class="etq">Pour commencer, sans rien signer</span>
    <h2 class="serif" style="font-weight:500;font-size:clamp(28px,3.4vw,40px);margin:12px 0 14px">Un référencement gratuit</h2>
    <p>Avant tout partenariat, nous pouvons simplement vous recommander : votre agence sur notre page <a class="lien-or" href="{pre}planners/">Wedding planners recommandés</a>, avec un lien vers votre site, devant des couples qui préparent un mariage entre plusieurs cultures. Sans code, sans commission, retrait sur simple demande.</p>
  </div></div></section>

  <section class="rendezvous" id="rejoindre"><div class="conteneur revele">
    {ORN}
    <span class="etq">Nous rejoindre</span>
    <h2>Demandez votre code</h2>
    <p>Écrivez-nous avec le nom de votre agence et votre site : nous vous répondons sous 24 heures avec votre code, votre lien et l'accès à l'espace de démonstration.</p>
    <a class="btn" href="mailto:contact@maisonvivat.com?subject=Partenariat%20wedding%20planner">contact@maisonvivat.com</a>
  </div></section>
</main>

""" + pied(site, pre)

TEXTES_PLANNERS = {'fr': {'pre': '../', 'voir_fiche': 'Voir sa fiche', 'voir_site': 'Voir son site', 'tous': 'Tous', 'remise': '-10 % sur votre espace Maison Vivat avec ce planner', 'titre': 'Wedding planners recommandés · Maison Vivat', 'desc': 'Des wedding planners qui connaissent les mariages africains, antillais, haïtiens, maghrébins et asiatiques, sélectionnés par Maison Vivat. Aucune commission sur votre contrat avec eux.', 'nav': '<a href="#selection">La sélection</a><a href="#choix">Comment nous choisissons</a><a href="#planner">Vous êtes planner</a><a class="langue" href="../en/planners/" lang="en" aria-label="English version">EN</a><a class="rdv" href="../creer/?evt=mariage">Créer mon espace</a>', 'etq': 'Wedding planners recommandés', 'h1': 'Des planners qui connaissent <em>vos traditions</em>', 'intro': 'Dot, henné, coutumier, mairie, église : des planners qui connaissent chaque cérémonie. Vous traitez directement avec eux, nous ne prenons rien.', 'actions': '<div class="actions"><a class="btn" href="#selection">Voir la sélection</a><a class="btn clair" href="#planner">Vous êtes planner</a></div>', 'vide_t': 'La sélection est en cours.', 'vide_p': "Nous réunissons des planners qui connaissent les mariages entre plusieurs cultures : dot, coutumier, henné, mairie, église et soirée. Vous cherchez quelqu'un dès maintenant ? Écrivez-nous en indiquant votre ville et vos traditions : nous vous orientons, gratuitement.", 'vide_b': 'Demander une recommandation', 'vide_sujet': 'Je%20cherche%20un%20wedding%20planner', 'transp': 'Transparence', 'choix': 'Comment nous choisissons', 'c1': ('Aucune place payée', "Personne ne paie pour figurer ici. L'ordre est celui des régions, puis l'ordre alphabétique."), 'c2': ('Des spécialistes', 'Nous retenons des planners qui mettent en avant les mariages africains, antillais, haïtiens, maghrébins, asiatiques ou entre deux cultures.'), 'c3': ('Leurs informations', "Nom, ville et site tels qu'ils les publient. Les coordonnées et les tarifs sont sur leur propre site."), 'p_etq': 'Vous êtes wedding planner', 'p_h2': 'Apparaître sur cette page, gratuitement', 'p_txt': 'Sans contrat, sans code et sans commission à nous reverser : un lien vers votre site, devant des couples qui préparent justement un mariage entre plusieurs cultures. Envoyez-nous le nom de votre agence, votre ville et votre site. Une correction ou un retrait se fait sur simple demande, le jour même.', 'p_btn': 'Demander mon référencement', 'p_sujet': 'R%C3%A9f%C3%A9rencement%20wedding%20planner', 'p_part': 'Vous voulez aussi offrir une remise à vos couples ? <a href="../partenaires/index.html" style="color:inherit">Voir le programme partenaires</a>'}, 'en': {'pre': '../../', 'voir_fiche': 'See their listing', 'voir_site': 'Visit their website', 'tous': 'All', 'remise': '-10% on your Maison Vivat space with this planner', 'titre': 'Recommended wedding planners · Maison Vivat', 'desc': 'Wedding planners who know African, Caribbean, Haitian, North African and Asian weddings, selected by Maison Vivat. No commission on your contract with them.', 'nav': '<a href="#selection">The selection</a><a href="#choix">How we choose</a><a href="#planner">For planners</a><a class="langue" href="../../planners/" lang="fr" aria-label="Version française">FR</a><a class="rdv" href="../../creer/?evt=mariage">Start for free</a>', 'etq': 'Recommended wedding planners', 'h1': 'Planners who know <em>your traditions</em>', 'intro': 'Dowry, henna, traditional, civil, church: planners who know every ceremony. You deal with them directly; we take nothing.', 'actions': '<div class="actions"><a class="btn" href="#selection">See the selection</a><a class="btn clair" href="#planner">For planners</a></div>', 'vide_t': 'The selection is under way.', 'vide_p': 'We are gathering planners who know weddings between several cultures. Looking for someone now? Write to us with your city and your traditions and we will point you in the right direction, free of charge.', 'vide_b': 'Ask for a recommendation', 'vide_sujet': 'Looking%20for%20a%20wedding%20planner', 'transp': 'Transparency', 'choix': 'How we choose', 'c1': ('No paid placement', 'Nobody pays to appear here. Planners are listed by region, then alphabetically.'), 'c2': ('Specialists', 'We select planners who highlight African, Caribbean, Haitian, North African, Asian or intercultural weddings.'), 'c3': ('Their own information', 'Name, city and website as they publish them. Contact details and prices are on their own website.'), 'p_etq': 'Are you a wedding planner?', 'p_h2': 'Be listed on this page, for free', 'p_txt': 'No contract, no code and no commission to pay us: a link to your website, in front of couples planning a wedding between several cultures. Send us your agency name, your city and your website. Corrections or removal on request, the same day.', 'p_btn': 'Ask to be listed', 'p_sujet': 'Wedding%20planner%20listing', 'p_part': 'Want to offer your couples a discount too? <a href="../../partenaires/index.html" style="color:inherit" lang="fr">See the partner programme</a> (in French)'}}


def page_planners(lang='fr'):
    """Wedding planners recommandés (données : planners.py), en français (/planners/) et en anglais (/en/planners/).
    Référencement gratuit, sans commission exigée : on donne avant de demander. Moins de planners.MINIMUM fiches : page non indexée."""
    import planners as P
    t = TEXTES_PLANNERS[lang]
    en = lang == 'en'
    site, pre, e = SITES[0], t['pre'], escape
    trad_nom = lambda k: (getattr(P, 'TRADITIONS_EN', {}).get(k) if en else None) or P.TRADITIONS[k][0]
    zone_nom = lambda z: (getattr(P, 'ZONES_EN', {}).get(z) if en else None) or z
    ordre = getattr(P, 'ORDRE_ZONES', [])
    liste = sorted(P.PLANNERS, key=lambda x: (ordre.index(x['zone']) if x['zone'] in ordre else len(ordre), x['zone'], x['nom'].lower()))
    sur = lambda u: u if re.match(r'^https://[^\s"<>]{4,200}$', u or '') else ''
    # sur leur propre site, le lien porte utm_source=maisonvivat : le planner voit dans ses statistiques les visites qu'on lui envoie
    marque = lambda u: u if not u or 'mariages.net' in u else u + ('&' if '?' in u else '?') + 'utm_source=maisonvivat&utm_medium=referral&utm_campaign=planners'
    cartes, zone = '', None
    for x in liste:
        ville, phrase = (getattr(P, 'EN', {}).get(x['nom']) if en else None) or (x['ville'], x['phrase'])
        if x['zone'] != zone:
            zone = x['zone']
            cartes += f'<h3 class="planners-zone revele">{e(zone_nom(zone))}</h3>'
        trad = ''.join(f'<span class="planner-trad">{e(trad_nom(k))}</span>' for k in x.get('traditions', []) if k in P.TRADITIONS)
        code = x.get('code', '')
        remise = (f'<p class="planner-remise"><a href="{pre}index.html?partenaire={e(code)}">{t["remise"]}</a></p>'
                  if re.match(r'^[A-Z0-9-]{3,20}$', code or '') else '')
        lien = f'<a class="lien-or" href="{e(marque(sur(x.get("site"))))}" target="_blank" rel="noopener">{t["voir_fiche"] if "mariages.net" in x.get("site", "") else t["voir_site"]}</a>' if sur(x.get('site')) else ''
        # en tête de carte : leur logo (ou leurs initiales), pour lire d'un coup d'œil plutôt qu'un bloc de texte
        if x.get('logo') and re.match(r'^[a-z0-9-]+\.(png|webp|jpg|svg)$', x['logo']):
            visuel = f'<img src="{pre}planners/logos/{x["logo"]}" alt="{e(x["nom"])}" loading="lazy">'
        else:
            visuel = f'<span class="planner-initiales">{e("".join(m[0] for m in re.findall(r"[A-Za-zÀ-ÿ]+", x["nom"].replace("Les ", "").replace("La ", ""))[:2]).upper())}</span>'
        insta = x.get('instagram', '')
        insta = f'<a class="planner-insta" href="https://www.instagram.com/{e(insta)}/" target="_blank" rel="noopener">@{e(insta)}</a>' if re.match(r'^[A-Za-z0-9._]{2,30}$', insta) else ''
        cartes += (f'<article class="planner revele" data-trad="{e(" ".join(x.get("traditions", [])))}">'
                   f'<div class="planner-logo{" sombre" if x.get("fond_logo") == "sombre" else ""}">{visuel}</div><div class="planner-corps"><h4>{e(x["nom"])}</h4>'
                   f'<p class="planner-ville">{e(ville)}</p><div>{trad}</div><p>{e(phrase)}</p>{remise}<p class="planner-liens">{lien}{insta}</p></div></article>')
    filtres = ''
    if liste:
        presentes = [k for k in P.TRADITIONS if any(k in x.get('traditions', []) for x in liste)]
        filtres = (f'<div class="planners-filtres revele"><button class="actif" data-f="">{t["tous"]}</button>'
                   + ''.join(f'<button data-f="{k}">{e(trad_nom(k))}</button>' for k in presentes) + '</div>')
    vide = '' if liste else f"""<div class="planners-vide revele"><p class="serif" style="font-size:24px;font-style:italic">{t['vide_t']}</p>
      <p>{e(t['vide_p'])}</p>
      <p style="margin-top:18px"><a class="btn clair" href="mailto:contact@maisonvivat.com?subject={t['vide_sujet']}">{t['vide_b']}</a></p></div>"""
    html = tete(site, pre, t['titre'], t['desc']) + f"""
<style>
.planners-filtres{{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 34px}}
.planners-filtres button{{font:inherit;font-size:13px;padding:8px 14px;border:1px solid var(--filet);background:transparent;color:var(--encre);cursor:pointer}}
.planners-filtres button.actif{{background:var(--encre);color:var(--ivoire);border-color:var(--encre)}}
.planners{{display:grid;grid-template-columns:repeat(3,1fr);gap:28px}}
.planners-zone{{grid-column:1/-1;font-family:var(--titre,serif);font-weight:500;font-size:26px;border-bottom:1px solid var(--encre);padding-bottom:8px;margin-top:12px}}
.planner{{border:1px solid var(--filet);display:flex;flex-direction:column}}
.planner-corps{{padding:20px 22px 22px}}
.planner-logo{{height:120px;display:flex;align-items:center;justify-content:center;background:#FFFDF8;border-bottom:1px solid var(--filet);padding:16px}}
.planner-logo.sombre{{background:#1E1B18}}
.planner-logo img{{max-height:88px;max-width:80%;object-fit:contain}}
.planner-initiales{{font-family:var(--titre,serif);font-size:40px;font-style:italic;color:var(--accent);letter-spacing:.04em}}
.planner-liens{{display:flex;gap:18px;flex-wrap:wrap;align-items:baseline}}
.planner-insta{{font-size:14px;color:var(--doux);text-decoration:none}}
.planner h4{{font-family:var(--titre,serif);font-weight:600;font-size:22px}}
.planner p{{color:var(--doux);font-size:15px;margin:8px 0}}
.planner .planner-ville{{font-size:13px;letter-spacing:.08em;text-transform:uppercase;margin-top:2px}}
.planner-trad{{display:inline-block;font-size:12px;border:1px solid var(--accent);color:var(--encre);padding:3px 9px;margin:0 6px 6px 0}}
.planner .planner-remise a{{color:var(--encre);font-weight:500}}
.planners-vide{{max-width:640px}}
@media (max-width:960px){{.planners{{grid-template-columns:1fr 1fr}}}}
@media (max-width:560px){{.planners{{grid-template-columns:1fr}}}}
</style>
<header class="entete"><div class="conteneur">
  <a class="marque" href="{pre}{'en/' if en else 'index.html'}"><b>{e(MARQUE)}</b><span>Planners</span></a>
  <nav class="nav" aria-label="Sections">{t['nav']}</nav>
</div></header>
<main id="haut">
  {ouverture_page(pre, t['etq'], t['h1'], t['intro'], 'kente/photo.jpg', t['actions'])}

  <section id="selection"><div class="conteneur">
    {filtres}{vide}
    <div class="planners">{cartes}</div>
  </div></section>

  <section id="choix" class="tarifs"><div class="conteneur">
    <div class="titre-section revele"><span class="etq">{t['transp']}</span><h2>{t['choix']}</h2></div>
    <div class="fonctions">
      {''.join(f'<article class="revele"><h3>{e(a)}</h3><p>{e(b)}</p></article>' for a, b in (t['c1'], t['c2'], t['c3']))}
    </div>
  </div></section>

  <section class="rendezvous" id="planner"><div class="conteneur revele">
    {ORN}
    <span class="etq">{t['p_etq']}</span>
    <h2>{t['p_h2']}</h2>
    <p>{e(t['p_txt'])}</p>
    <a class="btn" href="mailto:contact@maisonvivat.com?subject={t['p_sujet']}">{t['p_btn']}</a>
    <p style="margin-top:22px;font-size:14px">{t['p_part']}</p>
  </div></section>
</main>
<script>
  document.querySelectorAll(".planners-filtres button").forEach(b => b.addEventListener("click", () => {{
    document.querySelectorAll(".planners-filtres button").forEach(x => x.classList.toggle("actif", x === b));
    document.querySelectorAll(".planner").forEach(c => c.hidden = !!b.dataset.f && !c.dataset.trad.split(" ").includes(b.dataset.f));
    document.querySelectorAll(".planners-zone").forEach(z => {{ let n = z.nextElementSibling, vu = false;
      while (n && n.classList.contains("planner")) {{ vu = vu || !n.hidden; n = n.nextElementSibling; }} z.hidden = !vu; }});
  }}));
  // Arrivée depuis une page par tradition (?f=antillais) : la sélection s'ouvre déjà filtrée
  {{ const f = new URLSearchParams(location.search).get("f"); const b = f && document.querySelector(`.planners-filtres button[data-f="${{CSS.escape(f)}}"]`); if (b) b.click(); }}
  // Clics vers un planner (site, fiche, Instagram) : comptés comme une page « /planners/clic/<planner>/<lien> » par le compteur sans cookie,
  // pour pouvoir dire honnêtement à chacun combien de visiteurs nous lui avons envoyés.
  document.querySelectorAll(".planner-liens a").forEach(a => a.addEventListener("click", () => {{
    if (!/(^|\.)maisonvivat\.com$/.test(location.hostname)) return;
    const nom = a.closest(".planner").querySelector("h4").textContent.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const quoi = a.classList.contains("planner-insta") ? "instagram" : "site";
    const corps = JSON.stringify({{ p: (document.documentElement.lang === "en" ? "/en" : "") + "/planners/clic/" + nom + "/" + quoi, s: "", n: false, m: matchMedia("(max-width: 760px)").matches }});
    navigator.sendBeacon && navigator.sendBeacon("https://europe-west9-maison-vivat.cloudfunctions.net/compter", new Blob([corps], {{ type: "text/plain" }}));
  }}));
</script>
"""
    alternates = '<link rel="alternate" hreflang="fr" href="https://maisonvivat.com/planners/"><link rel="alternate" hreflang="en" href="https://maisonvivat.com/en/planners/">'
    html = html.replace('</head>', alternates + '\n</head>', 1)
    if en:
        html = html.replace('<html lang="fr">', '<html lang="en">', 1)
        html += """<footer class="pied"><div class="conteneur"><p>Maison Vivat · The art of hosting · <a href="../../en/">Weddings</a> · <a href="../../planners/">Version française</a></p></div></footer>
<script>
  const vu = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('vu'); vu.unobserve(x.target); } }), { threshold: .12 });
  document.querySelectorAll('.revele').forEach(el => vu.observe(el));
</script>
<script src="/_commun/compteur.js" defer></script>
</body>
</html>
"""
    else:
        html += pied(site, pre)
    if len(liste) < P.MINIMUM:
        html = html.replace('</head>', '<meta name="robots" content="noindex">\n</head>', 1)
    return html

# Les lieux rangés par famille (demande, 26/12) : quatre à la fois, le reste derrière « Voir tous ».
FAMILLES_LIEUX = [
    ('antilles', 'Antilles', 'Une case sur la baie, un lakou, une terrasse à Jacmel.', ['kreyol-3d', 'lakou-3d', 'madras-3d', 'karabela-3d', 'kanaval-3d']),
    ('afrique', 'Afrique', 'De la lagune de Lagos aux hauts plateaux du Cameroun.', ['ndop-3d', 'teranga-3d', 'kita-3d', 'owambe-3d', 'segou-3d', 'kente-3d', 'tibeb-3d', 'liputa-3d', 'imbali-3d', 'toghu-3d', 'adinkra-3d', 'heritage-3d', 'bazin-3d', 'sape-3d']),
    ('mediterranee', 'Maghreb et Méditerranée', 'Un riad, une villa face à la mer, un balcon des Cyclades.', ['riad-3d', 'come-3d', 'karakou-3d', 'cyclades-3d', 'keswa-3d', 'bindalli-3d', 'chapelle-3d']),
    ('asie', 'Asie', 'Un jardin de Kyoto, un palais sur le lac, des rizières à l’aube.', ['shiromuku-3d', 'lehenga-3d', 'bali-3d', 'aodai-3d', 'hanbok-3d', 'kanchipuram-3d', 'qunkwa-3d']),
    ('chateaux', 'Châteaux et palais', 'Des grilles qui s’ouvrent, un parc, un bal.', ['chateau', 'citadelle-3d', 'versailles-3d', 'grand-hotel-3d', 'bordeaux-3d', 'ivoire-3d', 'monogramme-3d', 'classique-3d', 'faubourg-3d']),
    ('jardins', 'Jardins et campagne', 'Un moulin, la lavande, une verrière au crépuscule.', ['champetre-3d', 'provence-3d', 'verriere-3d', 'orangerie-3d', 'huipil-3d', 'emeraude-3d', 'porcelaine-3d']),
    ('hiver', 'Hiver, bien au chaud', 'Un palais de glace et cent bougies, un train dans la neige, un chalet, un cinéma.', ['palais-de-givre-3d', 'express-3d', 'chalet-3d', 'cinema-3d']),
    ('evasion', 'Mer et étoiles', 'Sous les vagues, les pieds dans le sable, sous les lanternes.', ['fond-marin', 'plage-3d', 'lanternes-celestes', 'celeste-3d', 'marine-3d']),
    ('soirees', 'Villes et grandes soirées', 'Les toits de Paris, un théâtre, les années folles.', ['paris-3d', 'gatsby-3d', 'opera-3d', 'nocturne-3d', 'soie-3d']),
]
sans3d = lambda t: re.sub(r'( ·)? (en|in) 3D$', '', t)
# L'endroit, en quelques mots, quand l'étiquette de la collection ne le dit pas
ENDROITS = {'riad-3d': 'Fès, Maroc', 'come-3d': 'Lac de Côme, Italie', 'lakou-3d': 'Domaine créole', 'provence-3d': 'Un mas et ses lavandes', 'chateau': 'Un parc au coucher du soleil', 'citadelle-3d': 'Une forteresse au clair de lune',
            'fond-marin': 'Sous les vagues', 'lanternes-celestes': 'Un lac, la nuit', 'paris-3d': 'Une terrasse sur les toits', 'plage-3d': 'Les pieds dans le sable', 'chalet-3d': 'La montagne en hiver', 'express-3d': 'Un train dans la neige', 'cinema-3d': 'Une salle et son plateau', 'palais-de-givre-3d': 'Un palais de glace'}
FAMILLE_DE = {x: f[1] for f in FAMILLES_LIEUX for x in f[3]}


def page_collections(modeles=()):
    """Catalogue : d'abord les collections faites main (Grand Hôtel et Héritage en tête), puis toutes les directions
    artistiques du moteur, lues depuis app/themes.js : trois formats, filtres par famille."""
    site = SITES[0]
    n = len(THEMES)
    par_slug = {m['slug']: m for m in modeles}
    e = escape

    def aper(slug, nom):
        f = os.path.join(RACINE_MINI, slug, 'apercus', nom)
        return f'../{slug}/apercus/{nom}' if os.path.exists(f) else f"../{slug}/{'miniature.jpg' if os.path.exists(os.path.join(RACINE_MINI, slug, 'miniature.jpg')) else 'photo.jpg'}"

    def carte(slug, groupe, une):
        # une collection réelle : son aperçu et sa page changent avec la bascule Faire-part / Save-the-date / Site
        m = par_slug[slug]
        badge = '<span class="badge-une">À la une</span>' if une else ''
        site_ok = os.path.exists(os.path.join(RACINE_MINI, slug, 'site.html'))
        film = 'ouverture-3d.mp4' if os.path.exists(os.path.join(RACINE_MINI, slug, 'ouverture-3d.mp4')) else 'ouverture.mp4'
        survol = f'<video class="survol" data-src="../{slug}/{film}" muted loop playsinline preload="none" aria-hidden="true"></video>' if os.path.exists(os.path.join(RACINE_MINI, slug, film)) else ''
        return (f"""      <a class="vignette-cat main reelle" data-groupe="{e(groupe)}"{mots_lieux.attribut(slug, groupe, sans3d(m['modele']), ENDROITS.get(slug, ''), sans3d(m['culture']))} href="../{slug}/faire-part.html" """
                f"""data-fp="../{slug}/faire-part.html" data-std="../{slug}/faire-part.html?f=std" data-site="../{slug}/{'site.html' if site_ok else 'index.html'}" """
                f"""data-img-fp="{aper(slug, 'vignette.webp')}" data-img-std="{aper(slug, 'save-the-date.webp')}" data-img-site="{aper(slug, 'site.webp')}">{badge}
        <span class="cadre-cat"><img src="{aper(slug, 'vignette.webp')}" alt="Collection {e(m['modele'])}" loading="lazy">{survol}</span>
        <b>{e(sans3d(m['modele']))}</b><span class="etq">{e(ENDROITS.get(slug) or sans3d(m['culture']))}</span><small>{e(m['da'])}</small></a>""")

    lieux = [x for _, _, slugs in SITES[0]['groupes'] for x in slugs if x in par_slug]
    lieux = list(dict.fromkeys(lieux)); ranges = {x for f in FAMILLES_LIEUX for x in f[3]}
    oublies = [x for x in lieux if x not in ranges]
    assert not oublies, f'à ranger dans FAMILLES_LIEUX : {oublies}'
    nb_main = len(lieux)
    familles = [(k, t, d, [x for x in l if x in par_slug and x in lieux]) for k, t, d, l in FAMILLES_LIEUX]
    acces = ''.join(f'<a href="#{k}">{e(t)}</a>' for k, t, _, _ in familles)
    blocs = chr(10).join(f"""  <section class="famille" id="{k}"><div class="famille-tete"><h2>{e(t)}</h2><p>{e(d)}</p></div>
  <div class="catalogue">
{chr(10).join(carte(g, k, False) for g in l)}
  </div>{f'<button type="button" class="voir-tout" aria-expanded="false" data-tous="Voir les {len(l)} lieux">Voir les {len(l)} lieux</button>' if len(l) > 4 else ''}</section>""" for k, t, d, l in familles if l)
    faites_main = mots_lieux.barre() + f"""  <nav class="filtres" aria-label="Familles de lieux" style="margin-bottom:22px">{acces}</nav>
  <div class="bascule" id="bascule-main" role="group" aria-label="Aperçu"><button data-fmt="fp" class="actif">Invitation</button><button data-fmt="std">Save-the-date</button><button data-fmt="site">Site</button></div>
  <div id="catalogue-main">
{blocs}
  </div>
"""
    nav = ''.join(f'<a href="../{x["dossier"] + "/" if x["dossier"] else ""}index.html">{escape(x["nom"])}</a>' for x in SITES)
    return tete(site, '../', f'{MARQUE} · Collections', f"{nb_main} collections de mariage, chacune en faire-part, save-the-date et site, et des invitations pour les autres fêtes de la vie.") + f"""
<header class="entete"><div class="conteneur">
  <a class="marque" href="../index.html"><b>{escape(MARQUE)}</b><span>Collections</span></a>
  <nav class="nav" aria-label="Sites">{nav}<a class="rdv" href="../creer/index.html">Créer</a></nav>
</div></header>
<main id="haut">
  {ouverture_page('../', 'Les invitations', 'Dans quel lieu les emmenez-vous&nbsp;?',
                   "Chaque invitation est un lieu où vos invités se promènent, sur leur téléphone. Commencez par une envie : la mer, un château, le pays de vos parents.",
                   'accueil/lieu-lavande.webp', '<div class="actions"><a class="btn" href="#lieux">Parcourir les lieux</a><a class="btn clair" href="../creer/index.html">Créer mon espace</a></div>')}
<div class="conteneur" style="padding-top:56px;padding-bottom:96px">
<style>.banque-groupe{{font-family:var(--titre,serif);font-weight:400;font-size:30px;margin:48px 0 22px}}
.vignette-cat.main{{position:relative}}.vignette-cat.main small{{display:block;margin-top:6px}}
.vignette-cat.reelle img{{aspect-ratio:420/700;object-position:top}}
.cadre-cat{{position:relative;display:block;overflow:hidden}}.cadre-cat video.survol{{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .4s;pointer-events:none}}.reelle.joue video.survol{{opacity:1}}
.autres-fetes.replie .autres-contenu{{display:none}}
.deplier{{margin-top:18px;font:inherit;font-size:13px;letter-spacing:.14em;text-transform:uppercase;padding:12px 22px;border:1px solid currentColor;background:transparent;color:inherit;cursor:pointer}}
.deplier:hover{{background:#1E1B18!important;color:#F7F3EC!important}}
.badge-une{{position:absolute;top:12px;left:12px;z-index:1;background:#A8834A;color:#fff;font-size:11px;letter-spacing:.14em;text-transform:uppercase;padding:6px 10px}}</style>
{faites_main}  <section class="autres-fetes replie" id="autres-fetes"><div class="titre-section"><span class="etq">Les autres fêtes</span><h2>Anniversaires, baptêmes, naissances</h2>
    <p>Des invitations pour les autres grands moments : chacune a sa propre structure et existe en faire-part, en save-the-date et en site ; couleurs, polices, photo et parties se changent ensuite dans votre espace, avec un aperçu en direct.</p>
    <button type="button" class="deplier" id="deplier" aria-expanded="false" aria-controls="autres-contenu">Voir les invitations des autres fêtes</button></div>
  <div class="autres-contenu" id="autres-contenu">
  <div class="filtres" id="filtres"></div>
  <div class="bascule" id="bascule"><button data-format="fp" class="actif">Faire-part</button><button data-format="std">Save-the-date</button><button data-format="site">Site</button></div>
  <div class="catalogue" id="catalogue"></div>
  </div></section>
</div>
</main>
<script>
  // Les autres fêtes restent repliées sous les mariages : on les ouvre d'un clic (ou en arrivant par #autres-fetes)
  (() => {{ const s = document.getElementById('autres-fetes'), b = document.getElementById('deplier');
    const ouvrir = o => {{ s.classList.toggle('replie', !o); b.setAttribute('aria-expanded', o); b.textContent = o ? 'Replier les autres fêtes' : 'Voir les invitations des autres fêtes'; }};
    b.addEventListener('click', () => ouvrir(s.classList.contains('replie')));
    if (location.hash === '#autres-fetes') ouvrir(true); }})();
  // Chaque famille montre quatre lieux ; le bouton déplie les autres
  let fmt = 'fp';
  function majMain() {{
    document.querySelectorAll('#catalogue-main .reelle').forEach(a => {{ a.href = a.dataset[fmt]; a.querySelector('img').src = a.dataset['img' + fmt[0].toUpperCase() + fmt.slice(1)]; }});
  }}
  document.querySelectorAll('.voir-tout').forEach(b => {{ b.addEventListener('click', () => {{ const o = b.closest('.famille').classList.toggle('tout'); b.setAttribute('aria-expanded', o); b.textContent = o ? 'Réduire' : b.dataset.tous; if (!o) {{ b.closest('.famille').scrollIntoView({{ block: 'start' }}); }} }}); }});
  document.getElementById('bascule-main')?.addEventListener('click', ev => {{ const b = ev.target.closest('button'); if (!b) return; fmt = b.dataset.fmt;
    document.querySelectorAll('#bascule-main button').forEach(x => x.classList.toggle('actif', x === b)); majMain(); }});
</script>
<script src="../_commun/chercher.js?v=2"></script>
<script type="module">
  import {{ THEMES, FAMILLES, FAMILLES_DE, COUVERTURES, PROGRAMMES }} from '../app/themes.js?v=3';
  // le moteur ne sert plus que les autres fêtes : les directions de mariage sont remplacées par les collections ci-dessus
  const AUTRES = THEMES.filter(t => !FAMILLES_DE.mariage.includes(t.famille));
  const q = new URLSearchParams(location.search);
  let famille = FAMILLES_DE[q.get('evt')]?.length === 1 ? FAMILLES_DE[q.get('evt')][0] : 'tous', format = 'fp';
  if (FAMILLES_DE.mariage.includes(famille)) famille = 'tous';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({{ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }})[c]);
  function rendre() {{
    document.getElementById('filtres').innerHTML = [['tous', 'Toutes (' + AUTRES.length + ')'], ...Object.entries(FAMILLES).filter(([k]) => !FAMILLES_DE.mariage.includes(k)).map(([k, v]) => [k, v + ' (' + AUTRES.filter(t => t.famille === k).length + ')'])]
      .map(([k, v]) => `<button data-famille="${{k}}" class="${{k === famille ? 'actif' : ''}}">${{v}}</button>`).join('');
    document.getElementById('catalogue').innerHTML = AUTRES.filter(t => famille === 'tous' || t.famille === famille).map(t => `
      <a class="vignette-cat" href="../app/fp.html?demo=${{t.id}}${{format === 'fp' ? '' : '&f=' + format}}">
        <img src="apercus/${{t.id}}-${{format === 'std' ? 'std' : 'fp'}}.jpg" alt="${{esc(t.nom)}}" loading="lazy">
        <span class="etq">${{esc(t.culture)}}</span><b>${{esc(t.nom)}}</b><small>${{esc(COUVERTURES[t.couv])}} · programme en ${{esc(PROGRAMMES[t.prog].toLowerCase())}}</small></a>`).join('');
  }}
  document.addEventListener('click', e => {{
    const b = e.target.closest('#filtres button, #bascule button'); if (!b) return;
    if (b.dataset.famille) {{ famille = b.dataset.famille; rendre(); }}
    if (b.dataset.format) {{ format = b.dataset.format; document.querySelectorAll('#bascule [data-format]').forEach(x => x.classList.toggle('actif', x === b)); rendre(); }}
  }});
  rendre();
</script>
""" + pied(site, '../')


def tarifs():
    """Grille de prix unique, lue par l'espace (affichage) et par le serveur de paiement (montant facturé)."""
    def site(cle):
        s = next(x for x in SITES if x['cle'] == cle)
        return dict(
            formules={n.lower(): dict(nom=besoins.nom(n), prix=p, inclus=inc, **({k: besoins.FR[n][k] for k in ('besoin', 'comprend', 'resume') if k in besoins.FR[n]} if cle == 'mariage' else {}), **({'lancement': lancement(n, p)} if cle == 'mariage' and lancement(n, p) else {})) for n, p, inc, _ in s['formules']},
            options={k: dict(nom=n, prix=p) for k, mo, n, t, p, d in s['options'] if isinstance(p, int)})
    return dict(devise='eur', mariage=site('mariage'), evenement=site('anniversaire'))


# Collections créées directement en suite réaliste (realiste/suite.py), sans ancienne page faite main.
REALISTES = [
    dict(slug='grand-hotel', modele='Grand Hôtel', culture='Signature · palace parisien', da="Enveloppe de coton au cachet de cire, lustre de cristal et guirlande de roses blanches", a='Éléonore', b='Gabriel'),
    dict(slug='heritage', modele='Héritage', culture='Signature · Afrique de l’Ouest', da="Pochette de kente tissé, fermoir d'or, wax et fleurs tropicales", a='Efua', b='Kojo'),
    dict(slug='gatsby', modele='Gatsby', culture='Intemporel · années folles', da="Portes laquées noir et or qui s'ouvrent, plumes, perles et jazz", a='Chloé', b='Adrien'),
    dict(slug='emeraude', modele='Émeraude', culture='Intemporel · soirée précieuse', da="Écrin de velours émeraude qui s'ouvre, orchidées blanches et or, sous une verrière", a='Jade', b='Malik'),
    dict(slug='bordeaux', modele='Bordeaux', culture='Intemporel · vignoble', da="Enveloppe couleur de vin au sceau de la vigne, château et rangs d'automne", a='Camille', b='Yanis'),
    dict(slug='chapelle', modele='Chapelle', culture='Intemporel · bord de mer', da="Portes de chapelle qui s'ouvrent, arche de fleurs blanches et bleues, au-dessus des vagues", a='Naomi', b='Jérémie'),
    dict(slug='faubourg', modele='Faubourg', culture='Intemporel · Paris', da="Porte cochère laquée noire, toits de zinc au soleil couchant vus d'un balcon en fer forgé", a='Inès', b='Thomas'),
    dict(slug='ivoire', modele='Ivoire', culture='Intemporel · broderie', da="Volets brodés de perles qui s'ouvrent, branches en relief dans les coins, papier gaufré", a='Clarisse', b='Daniel'),
    dict(slug='porcelaine', modele='Porcelaine', culture='Intemporel · faïence', da="Cabinet de porcelaine peint en bleu de cobalt qui s'ouvre, cartouche festonné autour des prénoms", a='Joanne', b='Malick'),
    dict(slug='marine', modele='Marine', culture='Intemporel · aquarelle', da="Enveloppe de papier coton aux vagues peintes, sceau coquillage, phare et voiliers à l'aquarelle", a='Salomé', b='Ibrahim'),
    dict(slug='fond-marin', modele='Fond marin', culture='Intemporel · en 3D', da="Une plongée en 3D : une ancre, une étoile de mer et une perle à trouver, un coquillage gravé à vos prénoms, puis l'invitation sur de vrais objets : ardoise, hublot, cloche de bord, bouteille à la mer", a='Salomé', b='Ibrahim'),
    dict(slug='soie', modele='Soie', culture='Intemporel · dessin à l’encre', da="Paravent de soie peint à l'encre qui se déplie, glycine dessinée le long de la carte", a='Adèle', b='Kwame'),
    dict(slug='monogramme', modele='Monogramme', culture='Intemporel · papier découpé', da="Portail de papier ciselé, diorama de trois feuilles découpées, silhouettes et monogramme doré", a='Lina', b='Gabriel'),
    dict(slug='karabela', modele='Karabela', culture='Karabela · robe quadrille', da="Enveloppe de chambray bordée de dentelle, fermée d'un hibiscus ; broderie anglaise et fleurs tropicales autour de la carte", a='Fabienne', b='Stanley'),
    dict(slug='qunkwa', modele='Qun kwa', culture='Qun kwa · cérémonie du thé', da="Enveloppe de soie rouge brodée d'un phénix, nœud chinois ; dragon et phénix d'or face à face", a='Ka-Yan', b='Jonathan'),
    dict(slug='kanaval', modele='Kanaval', culture='Kanaval · Jacmel', da="Pochette de soie bleu nuit brodée de paillettes, papillons en papier mâché qui s'envolent, hibiscus", a='Darline', b='Stanley'),
    dict(slug='karakou', modele='Karakou', culture='Karakou · khit errouh', da="Enveloppe d'ivoire brodée au fil d'or, sceau de cire grenat ; velours brodé, arcades blanches et bougainvilliers", a='Lina', b='Yanis'),
    dict(slug='takchita', modele='Takchita', culture='Takchita · sfifa et mdamma', da="Enveloppe de soie ivoire à la passementerie d'or, sceau de cire émeraude ; cour de riad, lanternes ciselées et rose poudré", a='Salma', b='Mehdi'),
    dict(slug='celeste', modele='Céleste', culture='Univers · sous les étoiles', da="Enveloppe de velours bleu nuit à la carte du ciel dorée, cachet d'or étoilé ; observatoire et voie lactée", a='Iris', b='Raphaël'),
    dict(slug='kanchipuram', modele='Kanchipuram', culture='Kanchipuram · sari de soie et zari', da="Enveloppe de soie magenta bordée de zari d'or, nouée d'un fil de jasmin ; guirlandes de jasmin et d'œillets d'Inde, kolam", a='Meenakshi', b='Arjun'),
    dict(slug='bindalli', modele='Bindallı', culture='Bindallı · soirée du henné', da="Enveloppe de velours bordeaux brodée d'or et de perles, ruban rouge à pompons dorés ; voile rouge, henné et bougies", a='Elif', b='Can'),
    dict(slug='huipil', modele='Huipil', culture='Huipil · lazo et arras', da="Enveloppe de coton blanc brodée de fleurs, nouée d'un lazo de perles ; patio d'hacienda et bougainvillées", a='Valeria', b='Mateo'),
    dict(slug='keswa', modele='Keswa', culture='Keswa · fouta et blouza', da="Enveloppe de satin ivoire brodée au fil d'or, sceau de cire bleu canard ; terrasse blanche face à la mer", a='Yasmine', b='Karim'),
    dict(slug='segou-3d', modele='Domaine de Ségou en 3D', culture='Bords du Niger · en 3D', da="Un domaine de terre rouge en 3D au bord du Niger, au coucher du soleil : un petit oiseau rouge guide vers des noix de cola, une kora et l'eau de bienvenue, la grande porte sculptée s'ouvre sur vos prénoms, et l'invitation se lit sur de vrais objets : pochette de cuir, pirogue peinte, étoffe de tisserand, balafon, jarres, sacoche de messager", a='Assétou', b='Idrissa'),
    dict(slug='paris-3d', modele='Toits de Paris en 3D', culture='Paris · en 3D', da="Une terrasse sur les toits de zinc en 3D, à la tombée du jour : un avion en papier guide vers un ticket, deux cafés et un cadenas, une enseigne à ampoules s'allume sur vos prénoms avec toute la ville, et l'invitation se lit sur de vrais objets : journal, plaque de rue, aquarelle, appareil photo, horloge à volets, bouquet de roses", a='Jeanne', b='Théo'),
    dict(slug='shiromuku-3d', modele='Le Jardin de Haru en 3D', culture='Kyoto, Japon · en 3D', da="Un jardin de Kyoto en 3D, un matin d'avril : une grue de papier guide vers une lettre nouée, trois coupes de saké et une fontaine de bambou, les cloisons glissent sur vos prénoms, et l'invitation se lit sur de vrais objets : paravent, noren, rouleaux d'étoffe, papier plié, tonneaux de saké, lanterne de papier", a='Yui', b='Haruto'),
    dict(slug='chapelle-3d', modele='La Chapelle des Embruns en 3D', culture='Bonifacio, Corse · en 3D', da="Une chapelle blanche au bord de la falaise, à Bonifacio, en 3D : une hirondelle guide vers des espadrilles, une corbeille de pétales et un cadran solaire, la cloche sonne, les portes bleues s'ouvrent sur vos prénoms, et l'invitation se lit sur de vrais objets : planches blanchies, mur de faïence, housse de lin, psyché voilée, pierres empilées, chilienne de toile", a='Naomi', b='Jérémie'),
    dict(slug='opera-3d', modele='Le Théâtre des Lumières en 3D', culture='Théâtre à l’italienne · en 3D', da="Un théâtre à l'italienne en 3D, un soir de décembre à Lyon : une plume d'or guide vers un loup de velours, un violon et le brigadier, trois coups, le rideau rouge s'ouvre sur vos prénoms, et l'invitation se lit sur de vrais objets : castelet, colonne d'affiche, miroir de loge, boîte à musique, fauteuils numérotés, guichet", a='Victoria', b='Samuel'),
    dict(slug='karakou-3d', modele='La Villa des Arcades en 3D', culture='Tipaza, Algérie · en 3D', da="Un patio à arcades blanches au-dessus de la mer, à Tipaza, en 3D : un chardonneret guide vers les gâteaux de la maison, l'eau de rose et le bijou de la mariée, les boiseries ajourées se replient sur vos prénoms, et l'invitation se lit sur de vrais objets : métier à broder, fontaine murale, bobines de soie, plat couvert, coussins, table de mosaïque", a='Lina', b='Yanis'),
    dict(slug='aodai-3d', modele='La Maison des Lotus en 3D', culture='Hội An, Vietnam · en 3D', da="Une ruelle de Hội An à l'heure où les lanternes s'allument, en 3D : une libellule guide vers le vélo du premier jour, le thé au lotus et le gong, les portes laquées s'ouvrent sur vos prénoms, et l'invitation se lit sur de vrais objets : meuble d'apothicaire, cyclo-pousse, ombrelles, cabinet de laque, boulier, palanche", a='Linh', b='Thomas'),
    dict(slug='teranga-3d', modele='La Villa des Almadies en 3D', culture='Dakar, Sénégal · en 3D', da="Un jardin aux Almadies, à Dakar, en 3D : un cordon-bleu guide vers le car rapide des invités, le parfum de la maison et le bissap, les portes indigo s'ouvrent sur vos prénoms, et l'invitation se lit face à l'Atlantique sur de vrais objets : planche de surf, phare, grand boubou, mallette de tôle peinte, jeu de wouré, machine à coudre", a='Awa', b='Ousmane'),
    dict(slug='grand-hotel-3d', modele='Le Grand Hôtel en 3D', culture='Un palace, Paris · en 3D', da="Le hall d'un palace parisien en 3D : un ruban de satin guide vers la toque du groom, le flacon de parfum et le bouton d'appel, la grille de l'ascenseur s'ouvre sur vos prénoms, et l'invitation se lit dans la galerie d'honneur sur de vrais objets : chariot à bagages, tableau des clés, smoking, pièce montée, macarons, porte de chambre", a='Éléonore', b='Gabriel'),
    dict(slug='qunkwa-3d', modele='Le Jardin de Jade en 3D', culture='Un jardin chinois à Paris · en 3D', da="Un jardin de lettré à Paris en 3D, un après-midi d'octobre : une feuille de ginkgo guide vers le thé des parents, les perles de riz et les pétards, la porte de lune s'ouvre sur vos prénoms, et l'invitation se lit sur le pont de l'étang, sur de vrais objets : jonque, maquette du pavillon, éventail de soie, grande lanterne, paniers vapeur, boîte à thé", a='Ka-Yan', b='Jonathan'),
    dict(slug='heritage-3d', modele='Le Domaine des Acacias en 3D', culture='Ghana et France, un domaine près de Lyon · en 3D', da="L'allée d'un domaine près de Lyon en 3D, sous les acacias parasols : un papillon émeraude guide vers la navette du tisserand, la corbeille de la famille et le heurtoir, la grille s'ouvre sur vos prénoms, et l'invitation se lit devant la bastide sur de vrais objets : métier à tisser, brouette fleurie, collier de perles, ananas d'or, gradin à pots, fauteuil paon", a='Efua', b='Kojo'),
    dict(slug='marine-3d', modele='La Maison du Port en 3D', culture='Saint-Martin-de-Ré · en 3D', da="Un quai de l'île de Ré en 3D, un matin de juillet : une mouette guide vers la longue-vue, le nœud marin et la corne de brume, la grande voile se lève sur vos prénoms, et l'invitation se lit sur le ponton, entre les voiliers, sur de vrais objets : barque, boussole, sac de marin, panier de pique-nique, échelle de marée, boîte de sardines", a='Salomé', b='Ibrahim'),
    dict(slug='hanbok-3d', modele='La Maison de thé des Pruniers en 3D', culture='Jeonju, Corée · en 3D', da="Une maison de thé de Jeonju en 3D, un après-midi d'avril : une pie guide vers les canards de bois, les dattes et châtaignes des familles et le moulinet à vent, les portes de papier se relèvent sur vos prénoms, et l'invitation se lit sur de vrais objets : étagère à céladons, puits, pendentif à pompons, paquet noué, carillon à vent, prunier en pot", a='Ji-woo', b='Julien'),
    dict(slug='huipil-3d', modele='L’Hacienda des Bougainvillées en 3D', culture='Oaxaca, Mexique · en 3D', da="Le patio d'une hacienda d'Oaxaca en 3D, un soir d'avril : une fleur portée par le vent guide vers les treize pièces, la guitare et la piñata, le rideau de bougainvillées s'écarte sur vos prénoms, et l'invitation se lit sur de vrais objets : planche de cuisine, clocher, miroir soleil, cœur de tôle, tablette de chocolat, stand de boissons fraîches", a='Valeria', b='Mateo'),
    dict(slug='kente-3d', modele='Golden Palm Gardens en 3D', culture='Accra, Ghana · en 3D', da="Un jardin d'Accra en 3D, au coucher du soleil : un touraco guide vers la balance à peser l'or, la cabosse de cacao et le shékéré, les palmes d'or s'écartent sur vos prénoms, et l'invitation se lit sur de vrais objets : jukebox, couronne de fleurs, nuancier d'étoffes, ballons, sabliers, piano", a='Abena', b='Kwame'),
    dict(slug='ndop-3d', modele='Le Domaine des Hauts Plateaux en 3D', culture='Dschang, Cameroun · en 3D', da="Les hauts plateaux de Dschang en 3D : une graine de kapok guide vers l'arbre de paix, les trois voiles et la flûte de bambou, les bambous de la grande case se lèvent sur vos prénoms, et l'invitation se lit sur de vrais objets : hotte de cueillette, banc, couronne de plumes, petite case, tabourets sculptés, rondelle de tronc", a='Ornella', b='Landry'),
    dict(slug='versailles-3d', modele='Le Bosquet de Montclair en 3D', culture='Jardin à la française · en 3D', da="Un jardin à la française en 3D : une mésange bleue guide vers le soulier de bal, la harpe et la vanne du fontainier, le rideau d'eau s'écarte sur vos prénoms, et l'invitation se lit sur de vrais objets : chaise à porteurs, niche de treillage, tableau de rubans, topiaire, fontaine à trois vasques, montgolfière", a='Joséphine', b='Arthur'),
    dict(slug='bindalli-3d', modele='Le Yalı des Platanes en 3D', culture='Istanbul, Bosphore · en 3D', da="Un quai du Bosphore en 3D : un foulard emporté par le vent guide vers le petit ferry, le plateau du henné et la tulipe, le voile rouge se lève sur vos prénoms, et l'invitation se lit sur de vrais objets : poêle de faïence, charrette de simits, tapis, lampe de mosaïque, tour de pierre, tavla", a='Elif', b='Can'),
    dict(slug='celeste-3d', modele='L’Observatoire du Mont-Clair en 3D', culture='Haute-Provence, la nuit · en 3D', da="Un observatoire de Haute-Provence en 3D, la nuit : une étoile dorée guide vers le bocal, la carte du ciel et la sphère armillaire, le grand iris s'ouvre sur vos prénoms, et l'invitation se lit sur de vrais objets : meuble à cartes, globe céleste, portant d'étoles, éclipse, lunette, tente de nuit", a='Iris', b='Raphaël'),
    dict(slug='champetre-3d', modele='Le Domaine du Moulin en 3D', culture='Bourgogne, champêtre · en 3D', da="Un moulin de Bourgogne en 3D : une aigrette de pissenlit guide à travers le pré vers la graine, le panier de cerises et la clochette, la porte de grange coulisse sur vos prénoms, et l'invitation se lit sur de vrais objets : fenêtre fleurie, sac de farine, herbier, ruche de paille, pots de confiture, échelle de cueillette", a='Clara', b='Julien'),
    dict(slug='bordeaux-3d', modele='Le Château Belle-Rive en 3D', culture='Saint-Émilion, vendanges · en 3D', da="Un château de Saint-Émilion en 3D, au temps des vendanges : une feuille de vigne guide vers la grappe, la carafe et la bouteille de l'année, la porte du chai s'ouvre sur vos prénoms, et l'invitation se lit sur de vrais objets : fond de barrique, pressoir, bouteilles, caisse de grand cru, casier de cave, table de dégustation", a='Camille', b='Yanis'),
    dict(slug='imbali-3d', modele='Le Domaine des Collines en 3D', culture='Durban, Afrique du Sud · en 3D', da="Un jardin de protéas à Durban, en 3D : un ruban de perles guide vers la boîte à perles, le panier des présents et le tambour, la natte se lève sur vos prénoms, et l'invitation se lit sur de vrais objets : vitrine, grand collier de perles, métier, protéa géante, corbeilles tressées, hamac", a='Zanele', b='Sipho'),
    dict(slug='keswa-3d', modele='La Villa Dar El Bahr en 3D', culture='La Marsa, Tunisie · en 3D', da="Une terrasse blanche à La Marsa, en 3D : une fleur d'hibiscus guide vers le téléphone, le petit avion et le heurtoir, la porte bleue cloutée s'ouvre sur vos prénoms, et l'invitation se lit sur de vrais objets : filet de pêche, mosaïque antique, étal d'épices, mirador bleu, escalier de faïence, parasol de paille", a='Yasmine', b='Karim'),
    dict(slug='kanchipuram-3d', modele='La Salle des Jasmins en 3D', culture='Chennai, Inde du Sud · en 3D', da="Une maison à colonnes à Chennai, en 3D : un œillet d'Inde guide vers le kolam, les guirlandes et le nadaswaram, les feuilles de bananier s'écartent sur vos prénoms, et l'invitation se lit sur de vrais objets : manuscrit de palme, rickshaw fleuri, armoire de saris, urli de laiton, boîte à repas, table et feuille de bananier", a='Meenakshi', b='Arjun'),
    dict(slug='tibeb-3d', modele='Les Jardins d’Entoto en 3D', culture='Addis-Abeba, Éthiopie · en 3D', da="Un sentier d'eucalyptus au-dessus d'Addis-Abeba, en 3D : une fleur jaune guide vers le café qui grille, la jebena et ses trois tasses, puis le vent, les lames de bois tournent sur vos prénoms, et l'invitation se lit sur de vrais objets : parchemin tendu, krar, châles de coton, collines de bois, sacs de café, fauteuil sculpté", a='Selam', b='Dawit'),
    dict(slug='owambe-3d', modele='Royal Coral Hall en 3D', culture='Lagos, Nigeria · en 3D', da="Un soir de fête à Lagos, en 3D : un cierge magique guide vers le gele, la marmite de jollof et la boule à facettes, le mur de paillettes se lève sur vos prénoms, et l'invitation se lit sur de vrais objets : pupitre du DJ, calebasse gravée, présentoir à coiffes, cabine à photos, cascade de coupes, voiture des mariés", a='Tolu', b='Femi'),
    dict(slug='nocturne-3d', modele='La Chapelle Saint-Éloi en 3D', culture='Rouen, France · en 3D', da="Une chapelle aux chandelles à Rouen, en 3D : une note dorée guide vers le métronome, le roman qui se déplie et le miroir, le grand vitrail s'ouvre sur vos prénoms, et l'invitation se lit sur de vrais objets : triptyque, rosace de pierre, stalle sculptée, petit orgue, brûloir aux cierges, cheminée", a='Morgane', b='Victor'),
    dict(slug='kanaval-3d', modele='La Terrasse des Balcons en 3D', culture='Jacmel, Haïti · en 3D', da="Une terrasse à balcons au-dessus de la baie de Jacmel, en 3D : un petit soleil de papier guide vers l'aile qui se recolle, les couleurs et l'accordéon, le grand papillon s'envole et découvre vos prénoms, et l'invitation se lit sur de vrais objets : bannière de défilé, tap-tap, loups, rosace de papier, pots de peinture, balcon fleuri", a='Darline', b='Stanley'),
    dict(slug='liputa-3d', modele='La Terrasse du Fleuve en 3D', culture='Kinshasa · en 3D', da="Un ponton qui serpente sur le fleuve à Kinshasa, en 3D : un petit disque guide vers la platine, les pas de danse et le micro, un grand vinyle roule et découvre vos prénoms, et l'invitation se lit autour d'une terrasse ronde sur de vrais objets : pochette de disque, barre à roue, boutons, enceinte, cassettes, lettre par avion", a='Merveille', b='Glody'),
    dict(slug='soie-3d', modele='La Soierie des Canuts en 3D', culture='Lyon, France · en 3D', da="Un atelier de canuts à Lyon, en 3D : une bobine de soie guide vers le dévidoir, le dessin de glycine et les cartes perforées, le grand métier tisse une étoffe qui s'écarte sur vos prénoms, et l'invitation se lit sur de vrais objets : cadre d'impression, pelote à épingles, carré de soie, cocon, lampes d'atelier, carton à dessins", a='Adèle', b='Kwame'),
    dict(slug='madras-3d', modele='L’Habitation des Alizés en 3D', culture='Martinique · en 3D', da="Un croissant de sable blanc dans le lagon du François, en 3D : une fleur de flamboyant guide vers la yole, les berceuses et le tambour bélé, les persiennes s'ouvrent sur vos prénoms, et l'invitation se lit autour d'une terrasse ronde sur de vrais objets : plateau de vannerie, nasse, chapeaux bakoua, moulin, flotteurs, lettre dans sa bouteille", a='Maëlle', b='Kévin'),
    dict(slug='kita-3d', modele='Les Jardins de la Riviera en 3D', culture='Côte d’Ivoire · en 3D', da="Un jardin de Cocody au bord de la lagune, en 3D : un petit soleil d'or guide autour d'un bassin à jets d'eau vers le maquis, le coffret de la dot et l'éventail de raphia, le rideau de perles s'écarte sur vos prénoms, et l'invitation se lit autour d'une terrasse ronde sur de vrais objets : ardoise, embarcadère, malle d'étoffes, boîte de laiton, poids à peser l'or, kiosque de rue", a='Aya', b='Koffi'),
    dict(slug='orangerie-3d', modele='L’Orangerie des Ormes en 3D', culture='Jardin d’hiver · en 3D', da="Un jardin à la française et son orangerie, en 3D : une fleur d'oranger guide à travers les parterres vers la table de café, la citronnade à deux pailles et le pépin devenu citronnier, les portes vitrées se replient sur vos prénoms, et l'invitation se lit le long d'un mur d'espaliers sur de vrais objets : échelle de verger, caisse à citronnier, flacon de fleur d'oranger, grand citron, pots de terre, sachet de graines", a='Nadia', b='Samuel'),
    dict(slug='toghu-3d', modele='La Salle des Collines en 3D', culture='Cameroun · en 3D', da="Un jardin tropical sur une colline de Douala au soleil couchant, en 3D : une fleur de frangipanier guide le long d'un escalier d'eau vers le parapluie pour deux, la kola partagée et les deux alliances, une porte noire et or s'ouvre comme une enveloppe sur vos prénoms, et l'invitation se lit en montant autour d'un fromager géant sur de vrais objets : pagaies du Wouri, poste de radio, pochette de soirée, grand cauri, marmites de fête, boîtes postales", a='Laure', b='Brice'),
    dict(slug='bazin-3d', modele='Les Salons du Parc en 3D', culture='Mali et Paris · en 3D', da="Un parc de Montreuil au printemps, en 3D : un martin-pêcheur guide au fil de la rivière, entre les saules et les nénuphars, vers les écouteurs partagés, le globe et le feu vert, deux portes d'eau turquoise et or s'ouvrent sur vos prénoms, et l'invitation se lit d'une rive à l'autre sur de vrais objets : mètre pliant, pédalo, sac de boutique, grand album, valises, bateau en papier", a='Claire', b='Mamadou'),
    dict(slug='faubourg-3d', modele='L’Hôtel de Valmont en 3D', culture='Hôtel particulier, Paris · en 3D', da="Un hôtel particulier du 7e arrondissement en 3D : un nœud papillon noir guide dans le grand escalier, vers la clé sous le géranium, l'échiquier et le bon livre, la bibliothèque pivote sur vos prénoms, et l'invitation se lit en faisant le tour du salon, fenêtres sur les toits de zinc, sur de vrais objets : petits cadres, secrétaire, coffret de nœuds papillon, globe de mariée, baromètre, carte de visite sur son plateau d'argent", a='Inès', b='Thomas'),
    dict(slug='karabela-3d', modele='La Maison des Galeries en 3D', culture='Jacmel, maison à galeries · en 3D', da="Une maison à galeries dans les hauteurs de Jacmel en 3D : un trogon guide sur un pont de cordes, au-dessus d'un bassin turquoise et de sa cascade, vers le verre renversé, le bouquet et le lambi, un hibiscus géant s'ouvre sur vos prénoms, et l'invitation se lit en longeant les galeries de bois ajouré sur de vrais objets : chariot de fresko, hamac, cabas de paille, fanal de papier, suspensions fleuries, pupitre d'écolier", a='Fabienne', b='Stanley'),
    dict(slug='adinkra-3d', modele='Le Jardin des Flamboyants en 3D', culture='Accra, jardin sur l’océan · en 3D', da="Un jardin d'Accra au-dessus de l'océan en 3D : un tisserin guide autour d'un étang de nénuphars et de son flamboyant vers le tampon de Kumasi, la montre et le dernier bloc, un mur de claustras tourne et s'ouvre sur vos prénoms, et l'invitation se lit sur six terrasses qui descendent face à la mer, le long d'un canal, sur de vrais objets : fenêtre à lames, table à dessin, lunettes de soleil, téléviseur de bois, lampadaire à trois abat-jour, petite presse à imprimer", a='Akosua', b='Kwame'),
    dict(slug='ivoire-3d', modele='Les Jardins de la Falaise en 3D', culture='Amboise, falaise au bord de la Loire · en 3D', da="Un domaine blanc au bord de la Loire en 3D : un brin de muguet guide entre les tulipes et les cerisiers vers la robe de grand-mère, les perles à compter et le treuil, un pont-levis brodé de perles s'abaisse sur vos prénoms, et l'invitation se lit en montant le long d'une falaise de pierre blanche, de balcon fleuri en balcon fleuri, au fil des cascades, jusqu'au château, sur de vrais objets : semainier, enseigne de fer forgé, porte-fleurs, coquillage, cartons à chapeau, travailleuse de brodeuse", a='Clarisse', b='Daniel'),
    dict(slug='monogramme-3d', modele='Le Labyrinthe de Beaulieu en 3D', culture='Saumur, labyrinthe de château · en 3D', da="Un jardin de château au bord de la Loire en 3D : un petit & doré guide entre deux miroirs d'eau vers le vieux carnet, les initiales à la feuille d'or et le carnet qui s'ouvre, trois feuilles de papier découpé se tournent comme les pages d'un livre sur vos prénoms, et l'invitation se lit dans un labyrinthe de charmilles que l'on survole d'une chambre de verdure à l'autre, sur de vrais objets : cousoir de relieur, table d'orientation, encrier aux six plumes, théâtre de papier, calendrier à rouleaux, livre dans son étui", a='Lina', b='Gabriel'),
    dict(slug='classique-3d', modele='Les Ballons de Valmont en 3D', culture='Val de Loire, vol en ballon · en 3D', da="Un matin de juin au-dessus de la Loire en 3D : un petit avion en papier guide dans un pré de coquelicots vers la manche à air, le brûleur de cuivre et l'amarre, un grand ballon ivoire et or se gonfle et s'envole sur vos prénoms, et l'invitation se lit en plein ciel, de nacelle en nacelle, au-dessus du fleuve et du château, sur de vrais objets : échelle de corde, girouette, malle d'osier aux six ballons, parachute, sacs de lest, cerf-volant", a='Sarah', b='Thomas'),
    dict(slug='porcelaine-3d', modele='La Manufacture de Porcelaine en 3D', culture='Manufacture de porcelaine, Sceaux · en 3D', da="Une ancienne manufacture de porcelaine à Sceaux en 3D : un pinceau de cobalt guide dans la halle des potiers, une tasse prend forme sur le tour, le bleu se pose, le cadran monte à 1 300 degrés, les portes du grand four de brique s'ouvrent sur vos prénoms, on le traverse, et l'invitation se lit dans un salon de carreaux bleus, autour d'un bassin où flottent des tasses, sur de vrais objets : plats ovales, potiche à pans coupés, porte-tasses, plat recollé à l'or, théières, trousse à pinceaux", a='Joanne', b='Malick'),
    dict(slug='sape-3d', modele='Le Salon du Fleuve en 3D', culture='Salon moderniste, Kinshasa · en 3D', da="Une salle de réception moderniste au bord du fleuve Congo en 3D : des lunettes roses guident le long d'un podium en zigzag entre des fauteuils de velours pastel, un chapeau salue, un mouchoir de soie devient fleur, un ruban se dénoue, le grand nœud de satin s'ouvre sur vos prénoms, et l'invitation se lit autour d'une scène ronde sous un oculus, sur de vrais objets : mobile de cartons, boîte d'allumettes, porte-cannes, montre à gousset, totem de couleurs, boîte de chocolats", a='Grâce', b='Dieudonné'),
    dict(slug='emeraude-3d', modele='La Galerie des Saules en 3D', culture='Galerie d’art, Chantilly · en 3D', da="Une galerie d'art en 3D un soir de vernissage : une émeraude taillée guide entre les cimaises, la pierre devient couleur sous le pilon, un paysage se peint sur son chevalet, le cordon de velours se décroche, le grand tableau vert fond comme de l'eau sur vos prénoms, on entre dedans et l'invitation se lit en remontant une cascade bordée de saules et d'orchidées, sur de vrais objets : tourniquet de cartes postales, caisse d'œuvre, palette de peintre, géode, tubes de peinture, billet d'entrée", a='Jade', b='Malik'),
    dict(slug='cyclades-3d', modele='Le Balcon des Cyclades en 3D', culture='Village des Cyclades, Santorin · en 3D', da="Un village blanc et bleu des Cyclades en 3D : un rameau d'olivier guide dans une ruelle en marches bordée de bougainvilliers, le seuil blanchit à la chaux, deux couronnes de mariés s'unissent par un ruban, la chapelle sonne, la coupole bleue s'ouvre en quartiers sur vos prénoms, et l'invitation se lit depuis la mer, le long d'une jetée en arc, avec le village, ses coupoles et ses moulins en toile de fond, sur de vrais objets : mât et ses pavillons, balance de marché, grande amphore, grenade, bidons d'huile fleuris, ancre marine", a='Éléna', b='Julien'),
    dict(slug='come-3d', modele='La Villa des Camélias en 3D', culture='Villa au bord du lac de Côme · en 3D', da="Une villa ocre au bord du lac de Côme en 3D, à l'heure dorée : on arrive par l'eau, debout dans un canot d'acajou, une fleur de camélia ouvre la route ; une pièce tombe dans la vasque pour un vœu, deux cuillères partagent une glace, le ruban est coupé, le rideau de glycine se relève sur vos prénoms, et l'invitation se lit le long de la terrasse, avec le lac et les montagnes en toile de fond, sur de vrais objets : skis nautiques d'acajou, scooter vert d'eau, valet de nuit et carré de soie, fenêtre de café au store rayé, trois cafetières, mandoline dans son étui", a='Giulia', b='Malik'),
    dict(slug='bali-3d', modele='La Terrasse des Rizières en 3D', culture='Rizières de Bali, au lever du jour · en 3D', da="Les rizières en terrasses de Bali en 3D, au lever du jour : une orchidée guide sur un pont suspendu au-dessus de la vallée ; la lampe à huile s'éteint, les fleurs flottantes s'ouvrent, le soleil se lève, et la brume se dissipe sur vos prénoms, sous un pavillon de bambou au grand toit de chaume ; l'invitation se lit en descendant de terrasse en terrasse, au bord des rizières inondées, sur de vrais objets : xylophone de bambou, grand nid tressé, sac de rotin, neuf cubes de bois, petite rizière en gradins, étiquette de voyage", a='Margaux', b='Théo'),
    dict(slug='express-3d', modele='L’Express des Neiges en 3D', culture='Mariage d’hiver, wagon-salon · en 3D', da="Un wagon-salon d'acajou et de velours en 3D, la montagne enneigée qui défile aux fenêtres : un flocon d'or guide vers une chocolatière, deux moufles et un sifflet, deux portes de verre coulissent, et l'invitation se lit sous un dôme de verre sur de vrais objets : tableau des départs, plaque de quai, écharpes de laine, locomotive, manomètres, grand billet.", a='Agathe', b='Ismaël'),
    dict(slug='cinema-3d', modele='Le Cinéma des Étoiles en 3D', culture='Mariage de cinéma, salle et plateau · en 3D', da="Une salle de cinéma de quartier en 3D, velours framboise, ciel étoilé et faisceau du projecteur : une étoile guide vers un cornet de pop-corn, deux pellicules et un clap, le rideau se lève, et l'invitation se lit sur le plateau de tournage, au milieu d'une ville de carton : enseigne à ampoules, écran et chaises de tournage, projecteurs à gélatines, caméra, bobines, scénario.", a='Hélène', b='Baptiste'),
    dict(slug='palais-de-givre-3d', modele='Le Palais de Givre en 3D', culture='Mariage d’hiver, palais de glace · en 3D', da="Une galerie d'ogives en glace éclairée de cent bougies, en 3D : une petite flamme guide vers un chandelier, un perce-neige et un cœur gelé, la grande porte de glace fond, et l'invitation se lit dans un jardin d'hiver aux arbres de givre, sous une voûte d'aurore : stèle, arche, lustre à pampilles, bloc de glace, flocons, niche de cristal.", a='Anaïs', b='Maxence'),
    dict(slug='kreyol-3d', modele='La Case sur la Baie en 3D', culture='Sainte-Luce, Martinique · en 3D', da="Une grande case de bois en 3D à Sainte-Luce, un matin face à la mer : un colibri guide vers la cafetière, la radio et une manivelle, les volets se replient sur vos prénoms et sur la baie, et l'invitation se lit sur de vrais objets : volet à lames, cagette de fruits, drap de lin sur la corde, dominos, commode à tiroirs, boîte aux lettres", a='Maëlle', b='Jordan'),
    dict(slug='lehenga-3d', modele='Palais du Lac en 3D', culture='Udaipur, Inde · en 3D', da="La terrasse d'un palais de marbre à Udaipur en 3D, au bord du lac, au coucher du soleil : une perruche guide vers un panier d'œillets, les bracelets de la mariée et un cordon, un rideau d'œillets s'écarte sur vos prénoms, et l'invitation se lit sur de vrais objets : rouleau de papier, balancelle, boîte à mojaris, cerf-volant, boîte à repas de laiton, perchoir", a='Priya', b='Arjun'),
    dict(slug='gatsby-3d', modele='Gatsby en 3D', culture='Années folles · en 3D', da="Le grand salon Art déco d'un palace parisien en 3D, une nuit de 1925 : une plume blanche guide vers un téléphone, une pyramide de coupes et une trompette, un grand éventail d'or et de plumes se replie sur vos prénoms, et l'invitation se lit sur de vrais objets : partition, lampe de verre gravé, carton à chapeau, projecteur de cinéma, grosse caisse, pneumatique", a='Chloé', b='Adrien'),
    dict(slug='verriere-3d', modele='Verrière en 3D', culture='Jardin de nuit · en 3D', da="Une grande serre ancienne en 3D, la nuit, éclairée aux bougies : un papillon guide vers une bougie, un arrosoir et une orchidée, de grandes feuilles s'écartent sur vos prénoms, et l'invitation se lit sur de vrais objets : vieux livres, bouteille de champagne, écrin, nénuphar, phonographe, machine à écrire", a='Solène', b='Isaac'),
    dict(slug='chalet-3d', modele='Chalet en 3D', culture='Hiver · en 3D', da="Un chalet en 3D sous la neige à l'heure bleue : un rouge-gorge guide vers une lanterne, une pomme de pin et une cloche, la neige tombe d'une enseigne de bois et découvre vos prénoms, et l'invitation se lit sur de vrais objets : luge, tasse fumante, pull de laine, nichoir, boule à neige, fenêtre givrée", a='Anaé', b='Tristan'),
    dict(slug='plage-3d', modele='Plage en 3D', culture='Bord de mer · en 3D', da="Une plage des Antilles en 3D au coucher du soleil : un oiseau blanc guide vers une bouteille à la mer, un coco et un lambi, la voile d'un petit voilier de bois se déroule sur vos prénoms, et l'invitation se lit sur de vrais objets : flèches de bois, carte postale, noix de coco, bouée, mots tracés dans le sable", a='Naïs', b='Loan'),
    dict(slug='provence-3d', modele='Provence en 3D', culture='Champêtre · en 3D', da="Un mas de Provence en 3D au coucher du soleil : un chemin entre deux champs de lavande, une abeille guide vers un chapeau de paille, une cruche et un bouquet, le rideau de lin de l'arche fleurie s'écarte sur vos prénoms, et l'invitation se lit entre les oliviers", a='Inès', b='Mathis'),
    dict(slug='riad-3d', modele='Riad en 3D', culture='Riad · en 3D', da="Un riad de Fès en 3D : la porte de cèdre s'ouvre, une hirondelle guide vers une lanterne, une orange et un flacon de fleur d'oranger, les pétales du bassin s'écartent sur vos prénoms en mosaïque d'or, et l'invitation se lit entre les orangers", a='Salma', b='Mehdi'),
    dict(slug='lakou-3d', modele='Lakou en 3D', culture='Lakou · en 3D', da="Un domaine créole en 3D au coucher du soleil : le portail s'ouvre, on passe le pont sur la rivière, un colibri guide vers un tambour, un hibiscus et une lampe, puis la porte de la case de grand-mère s'ouvre sur vos prénoms, et l'invitation se lit dans le jardin", a='Naïka', b='Jonathan'),
    dict(slug='citadelle-3d', modele='Citadelle en 3D', culture='Univers · en 3D', da="Une forteresse en 3D la nuit, au clair de lune : le pont-levis s'abaisse, une torche, une coupe et un sceau de cire à trouver dans la cour aux torches, une bannière de velours se déroule sur vos prénoms brodés, puis l'invitation sur un parchemin, un vitrail et un grand livre", a='Aliénor', b='Gauthier'),
    dict(slug='citadelle', modele='Citadelle', culture='Univers · fantasy médiévale', da="Enveloppe de parchemin au liseré bordeaux, sceau de cire au dragon héraldique ; château dans la brume, bannières et chandeliers de fer forgé", a='Aliénor', b='Gauthier'),
    dict(slug='nocturne', modele='Nocturne', culture='Univers · gothique romantique', da="Enveloppe de velours prune à dentelle d'or, sceau de cire noire à la rose ; chapelle gothique aux chandelles sous la lune", a='Morgane', b='Victor'),
    dict(slug='adinkra', modele='Adinkra', culture='Adinkra · symboles akan', da="Enveloppe ivoire au sceau du cœur, symboles Akoma et Nkonsonkonson qui s'impriment comme au tampon, flamboyants", a='Akosua', b='Kwame'),
    dict(slug='bazin', modele='Bazin', culture='Bazin riche · grand boubou', da="Enveloppe de bazin turquoise au médaillon de filigrane d'or, drapé de bazin traversé d'un reflet de lumière, roses du désert", a='Claire', b='Mamadou'),
    dict(slug='kreyol', modele='Kreyòl', culture='Kreyòl · « Krik ? Krak ! »', da="Livre de contes qui s'ouvre, case créole en papier qui se déplie comme un livre animé, anthuriums et colibri", a='Maëlle', b='Jordan'),
    dict(slug='ndop', modele='Ndop', culture='Ndop · indigo royal', da="Portes sculptées de chefferie, tentures d'indigo aux motifs blancs qui se balancent, fleurs blanches", a='Ornella', b='Landry'),
    dict(slug='liputa', modele='Liputa', culture='Liputa · pagne et rumba', da="Enveloppe en wax au nœud de pagne, échantillons de pagne qui flottent autour de la carte, roses de porcelaine", a='Merveille', b='Glody'),
    dict(slug='imbali', modele='Imbali', culture='Perlage zoulou · umabo', da="Enveloppe violette au sceau perlé, prénoms au cœur d'un collier de perles qui tourne lentement, protéas royales", a='Zanele', b='Sipho'),
    dict(slug='lehenga', modele='Lehenga', culture='Lehenga · varmala et mandap', da="Portes de haveli rose indien, toran d'œillets d'Inde et fils de jasmin qui se balancent", a='Priya', b='Arjun'),
    dict(slug='shiromuku', modele='Shiromuku', culture='Shiromuku · cérémonie shintō', da="Enveloppe de washi au nœud de mizuhiki, fenêtre ronde ouverte sur un jardin de cerisiers, branche peinte", a='Yui', b='Haruto'),
    dict(slug='aodai', modele='Áo dài', culture='Áo dài · lotus', da="Portes laquées à la feuille d'or, étang de lotus peint sur soie, libellule et reflet sur l'eau", a='Linh', b='Thomas'),
    dict(slug='hanbok', modele='Hanbok', culture='Hanbok · pyebaek', da="Portes de hanok tendues de papier hanji, branche de prunier et de mugunghwa en diagonale, céladon", a='Ji-woo', b='Julien'),
    dict(slug='orangerie', modele='Orangerie', culture='Intemporel · jardin d’hiver', da="Enveloppe vert sauge au brin de fleur d'oranger, verrière de fer forgé qui se dessine autour d'un citronnier", a='Nadia', b='Samuel'),
    dict(slug='chateau', modele='Château', culture='Intemporel · en 3D', da="Le parc d'un château en 3D au coucher du soleil : la grille s'ouvre, une rose, une bague et une clé dorée à trouver dans les jardins, le coffret du bassin s'ouvre sur vos prénoms, puis l'invitation sur de vrais objets : carnet de bal, livre animé, éventail, pendule", a='Éléonore', b='Baptiste'),
    dict(slug='lanternes-celestes', modele='Lanternes célestes', culture='Intemporel · en 3D', da="Un lac la nuit en 3D : un vœu part sur un bateau de papier, un lotus s'ouvre, une lanterne s'envole, une grande lanterne qui s'élève avec vos prénoms, puis l'invitation sur de vrais objets : menu sur l'assiette, carte du lac, malle, montre à gousset", a='Aïcha', b='Hugo'),
    dict(slug='lanternes', modele='Lanternes', culture='Intemporel · nuit au bord de l’eau', da="Enveloppe bleu nuit semée d'étoiles d'or, lac à l'heure bleue et lanternes qui montent dans le ciel", a='Aïcha', b='Hugo'),
    dict(slug='opera', modele='Opéra', culture='Intemporel · grand soir', da="Rideau de velours rouge qui se lève, lustres de cristal et bal masqué", a='Victoria', b='Samuel'),
    dict(slug='versailles', modele='Versailles', culture='Intemporel · royal', da="Enveloppe bleu poudré à bordure baroque et sceau du soleil", a='Joséphine', b='Arthur'),
]


def construire_sites(modeles, racine):
    modeles = list(modeles) + [m for m in REALISTES if m['slug'] not in {x['slug'] for x in modeles}]
    visibles = [m for m in modeles if (racine / m['slug'] / 'photo.jpg').exists()]
    # Grille de prix : pour l'espace (app/tarifs.json) et pour les fonctions de paiement (backend/functions/tarifs.json).
    grille = json.dumps(tarifs(), ensure_ascii=False, indent=1)
    (racine / 'app' / 'tarifs.json').write_text(grille, encoding='utf-8')
    # Collections proposées dans l'espace du couple (choisir, changer de collection) : nom, culture, aperçu.
    cols = [dict(slug=m['slug'], nom=m['modele'], culture=m['culture'], famille=FAMILLE_DE.get(m['slug'], ''),
                 img=next((f"../{m['slug']}/apercus/{n}" for n in ('vignette.webp', 'faire-part.webp') if (racine / m['slug'] / 'apercus' / n).exists()), f"../{m['slug']}/photo.jpg"))
            for _, _, slugs in SITES[0]['groupes'] for m in visibles if m['slug'] in slugs]
    # les archivées restent connues de l'espace (un couple qui en a choisi une la garde), sans être proposées
    cols += [dict(slug=m['slug'], nom=m['modele'], culture=m['culture'], archive=ARCHIVES[m['slug']], img=f"../{m['slug']}/photo.jpg") for m in visibles if m['slug'] in ARCHIVES]
    vus = set(); cols = [c for c in cols if not (c['slug'] in vus or vus.add(c['slug']))]
    (racine / 'app' / 'collections.json').write_text(json.dumps(cols, ensure_ascii=False, indent=1), encoding='utf-8')
    # Photothèque de l'éditeur : les lieux, fonds et ambiances des collections, que l'organisateur peut reprendre.
    biblio = []
    for m in visibles:
        for fichier, cat in (('lieu.webp', 'Lieux'), ('fond.jpg', 'Matières et fonds'), ('photo.jpg', 'Ambiances')):
            if (racine / m['slug'] / fichier).exists():
                biblio.append(dict(src=f"../{m['slug']}/{fichier}", cat=cat, nom=m['modele']))
    (racine / 'app' / 'phototheque.json').write_text(json.dumps(biblio, ensure_ascii=False, indent=0), encoding='utf-8')
    fonctions = racine.parent / 'backend' / 'functions'
    if fonctions.exists():
        (fonctions / 'tarifs.json').write_text(grille, encoding='utf-8')
    for site in SITES:
        dossier = racine / site['dossier'] if site['dossier'] else racine
        dossier.mkdir(exist_ok=True)
        (dossier / 'index.html').write_text(page(site, visibles), encoding='utf-8')
        print('site ok', site['cle'])
    (racine / 'creer').mkdir(exist_ok=True)
    (racine / 'creer' / 'index.html').write_text(page_creer(visibles), encoding='utf-8')
    print('creer ok')
    (racine / 'partenaires').mkdir(exist_ok=True)
    (racine / 'partenaires' / 'index.html').write_text(page_partenaires(), encoding='utf-8')
    print('partenaires ok')
    (racine / 'planners').mkdir(exist_ok=True)
    (racine / 'planners' / 'index.html').write_text(page_planners(), encoding='utf-8')
    (racine / 'en' / 'planners').mkdir(parents=True, exist_ok=True)
    (racine / 'en' / 'planners' / 'index.html').write_text(page_planners('en'), encoding='utf-8')
    print('planners ok')
    (racine / 'collections').mkdir(exist_ok=True)
    (racine / 'collections' / 'index.html').write_text(page_collections(visibles), encoding='utf-8')
    print('collections ok')
    import sys, recherches
    recherches.construire_recherches(sys.modules[__name__], racine)
    import sys, legal
    legal.construire_legal(sys.modules[__name__], racine)


def site_de(modele):
    """Adresse (depuis le dossier d'un modèle) du site auquel il appartient."""
    evt = modele.get('evenement', 'mariage')
    s = next(s for s in SITES if evt in s['evenements'])
    return s, ('../' + s['dossier'] + '/' if s['dossier'] else '../') + 'index.html#collections'


DEBUT, FIN = '<!-- maison:debut -->', '<!-- maison:fin -->'


def pied_modele(modele, chemin):
    """Barre de bas de page commune sous chaque invitation : retour à sa collection, choix de la collection, liens vers les quatre sites.
    Entre deux balises de commentaire, pour pouvoir la régénérer sans toucher au reste de la page."""
    site, retour = site_de(modele)
    liens = ' · '.join(f'''<a href="../{s['dossier'] + '/' if s['dossier'] else ''}index.html" style="color:#BDB4A7;text-decoration:none">{escape(s['nom'])}</a>''' for s in SITES)
    bloc = f'''{DEBUT}
<nav aria-label="{escape(MARQUE)}" style="position:relative;z-index:40;background:#1E1B18;color:#BDB4A7;text-align:center;padding:26px 16px 30px;font:300 13px/1.9 Inter,system-ui,sans-serif;letter-spacing:.04em">
  <a href="{retour}" style="color:#F7F3EC;text-decoration:none;font:italic 400 20px/1.4 'Bodoni Moda',Georgia,serif;letter-spacing:0">← {escape(MARQUE)} · {escape(site['nom'])}</a><br>
  <a href="../creer/?evt={site['cle']}&amp;modele={modele['slug']}" style="display:inline-block;margin:10px 0 14px;color:#1E1B18;background:#F7F3EC;text-decoration:none;padding:9px 18px;font-size:12px;letter-spacing:.14em;text-transform:uppercase">{escape(site['cta'])} avec cette collection</a><br>
  <span style="font-size:11px;letter-spacing:.28em;text-transform:uppercase;color:#8B8378">Nos maisons</span><br>{liens}
</nav>
{FIN}'''
    html = chemin.read_text(encoding='utf-8')
    if DEBUT in html:
        html = html[:html.index(DEBUT)] + bloc + html[html.index(FIN) + len(FIN):]
    else:
        i = html.rindex('</body>')
        html = html[:i] + bloc + '\n' + html[i:]
    chemin.write_text(html, encoding='utf-8', newline='')
