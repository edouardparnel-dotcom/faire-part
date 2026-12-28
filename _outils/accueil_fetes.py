"""Accueil des autres fêtes : anniversaire, baptême, baby shower, gender reveal, naissance (demande, 27/12/2026).
Même charte et même parcours que l'accueil mariage (accueil_mariage.py) : le besoin d'abord, l'invitation 3D n'est qu'une partie.
Une page ne parle qu'à un seul public. Formules et prix : sites.py. N'écrire ici que ce que l'espace fait vraiment, tout seul."""
from html import escape as e
import os, struct
import accueil_mariage as M
import besoins as B

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LIEUX = {'cabines-3d': ('La plage aux cabines', 'Des rayures, du sable, le soleil couchant'), 'parapluies-3d': ('La rue aux parapluies', 'Un ciel rose et bleu au-dessus des pavés'), 'piscine-3d': ('La piscine aux palmiers', 'L’eau turquoise, les parasols, les bouées'), 'tulipes-3d': ('Les tulipes d’avril', 'Des bandes de couleur, des moulins, un canal'), 'montgolfieres-3d': ('Les montgolfières', 'Un pré à l’aube, des ballons qui s’élèvent'), 'alpage-3d': ('L’alpage en fleurs', 'Des sommets enneigés, une prairie de marguerites'), 'lin-3d': ('Le champ de lin', 'Des vagues de fleurs bleues, des draps au vent'), 'nympheas-3d': ('Les nymphéas', 'Un jardin d’eau, des saules, du rose et du bleu'), 'patinoire-3d': ('La patinoire du soir', 'La glace, les sapins, des centaines d’ampoules'), 'phare-3d': ('Le petit phare', 'Les dunes, la mer, un phare rouge et blanc'), 'citrouilles-3d': ('Les citrouilles', 'Des érables d’octobre, une grange rouge'), 'bouleaux-3d': ('Les bouleaux', 'Une forêt claire, une chapelle de bois'), 'berlingots-3d': ('La rue des berlingots', 'Des vitrines de bonbons, roses ou bleus'), 'toits-3d': ('La fête sur les toits', 'Une terrasse, la ville, le soleil qui se couche'), 'tournesols-3d': ('Les tournesols', 'Un champ en plein soleil, un moulin qui tourne'), 'pelotes-3d': ('Les pelotes', 'Un fil de laine jusqu’au cœur'), 'lac-3d': ('Le lac', 'Une prairie de narcisses, des sommets enneigés'), 'hortensias-3d': ('Les hortensias', 'Un côté rose, un côté bleu, la mer au bout'), 'guinguette-3d': ('La guinguette', 'Un petit lampion mène au ponton'), 'fournil-3d': ('La fournée', 'Une étoile de sucre mène au four à bois'), 'potager-3d': ('Le potager', 'Un petit pois rebondit jusqu’à la cosse'), 'cloitre-3d': ('Le cloître', 'Un canal, des oliviers, le soir'), 'teinturiers-3d': ('La cour des teinturiers', 'De grandes soies roses et bleues'), 'foraine-3d': ('La fête foraine', 'Des stands rayés, un manège qui tourne'), 'berceau-3d': ('L’atelier du berceau', 'Un rabot, un cœur, un verger en fleurs'), 'rideau-d-eau-3d': ('Le jardin des roses blanches', 'Un petit temple, un rideau d’eau'), 'cabane-3d': ('La cabane des grands jours', 'Pour les enfants : une porte ronde, une cabane perchée'), 'grande-tablee-3d': ('La grande tablée', 'Un gâteau géant, des bougies à souffler'), 'grand-secret-3d': ('Le jardin du grand secret', 'Une boîte géante, un envol de ballons'), 'petit-matin-3d': ('La chambre du petit matin', 'Un mobile, des cerisiers en fleurs'), 'gatsby-3d': ('Le grand salon Gatsby', 'Or, plumes et jazz'), 'opera-3d': ('Le théâtre', 'Le rideau se lève'), 'paris-3d': ('Les toits de Paris', 'Une enseigne qui s’allume'), 'plage-3d': ('La plage', 'Une voile au coucher du soleil'),
         'grand-hotel-3d': ('Le grand hôtel', 'L’ascenseur arrive'), 'kanaval-3d': ('Le carnaval', 'La couleur et la fête'), 'chalet-3d': ('Le chalet', 'La neige et le feu de bois'), 'bali-3d': ('Le pavillon de Bali', 'Un jardin au bout du monde'),
         'chapelle-3d': ('La chapelle au bord de mer', 'Des fleurs et des embruns'), 'orangerie-3d': ('L’orangerie', 'La lumière du matin'), 'champetre-3d': ('Le domaine du moulin', 'La glycine et la pierre'), 'provence-3d': ('La Provence', 'Une arche de fleurs, la lavande'),
         'celeste-3d': ('L’observatoire', 'Une voûte d’étoiles'), 'verriere-3d': ('La verrière', 'Un jardin d’hiver, le soir'), 'lanternes-celestes': ('Le lac aux lanternes', 'Une lumière qui s’envole')}

FETES = {
  'anniversaire': dict(
    etq='Trente, cinquante, quatre-vingts ans', h1='Une soirée faite de tout ce que vous avez vécu ensemble.',
    sous='Une invitation à son prénom, des jeux sur sa vie, les messages de ceux qui sont loin. Vous préparez, même en secret. Le soir venu, vous profitez.',
    photo='haut-anniversaire.jpg', alt='Des amis autour d’un gâteau et de ses bougies',
    vetq='Ce qui touche vraiment', vh2='Les ballons se dégonflent. Les mots restent.',
    vp='On oublie le menu. On se souvient de la voix d’un ami d’enfance, d’une photo oubliée, d’une salle entière qui rit.',
    valeurs=[('anniversaire.jpg', 'Une surprise bien gardée', 'Un code ouvre l’invitation, et votre message rappelle à chacun de tenir sa langue. Vous suivez les réponses sans un seul appel suspect.', None, ''),
             ('anniversaire-surprise.jpg', 'Les absents sont là quand même', 'Un ami à Montréal enregistre son message en vidéo, avant la fête, depuis son téléphone. Vous le montrez au moment du gâteau.', None, ''),
             ('haut-anniversaire.jpg', 'Sa vie devient un jeu', 'Quel métier voulait-il faire ? Qui le connaît depuis l’école ? Vos questions deviennent un escape game, un quiz et un bingo.', '#jeux', 'Voir les jeux')],
    jh2='On ne s’ennuie à aucune table.', jp='Des jeux à vivre ensemble, dans la salle, avec son prénom et ses souvenirs.',
    jeux=[('L’escape game', 'Chaque table résout vos énigmes pour ouvrir un coffre. Dedans, le secret que vous avez écrit.'), ('Le bingo des invités', '« Trouvez quelqu’un qui a une photo de Nadia à 20 ans. » Les inconnus se parlent enfin.'), ('Les défis photo', 'Une liste à relever, et les photos arrivent sur l’écran de la salle.'), ('Le quiz et les pronostics', 'Son plat préféré, sa chanson, l’heure de la première larme : le classement tombe à la fin.')],
    parcours=[('ILS REÇOIVENT', 'Son nom en grand', 'Un théâtre, une plage, un salon des années folles : ils touchent la porte, et découvrent qui l’on fête.'), ('ILS RÉPONDENT', 'En un geste', 'Qui vient, avec qui, et qui enregistre un message parce qu’il ne peut pas venir.'), ('ILS JOUENT', 'Du dîner à la piste', 'L’escape game à table, les défis photo, le quiz sur la vedette du soir.'), ('ILS GARDENT', 'Les photos et les voix', 'Tout est réuni au même endroit, à revoir en famille.')],
    lh2='Choisissez l’entrée en scène.', lp='Dix lieux à parcourir en 3D. Son prénom, son âge et sa photo y prennent place.'),
  'bapteme': dict(
    etq='Un premier grand jour', h1='Une journée pour lui dire : voici ta famille.',
    sous='Une invitation douce, comprise par chaque génération. Des photos réunies au même endroit. Et des mots enregistrés, à lui faire écouter plus tard.',
    photo='haut-bapteme.jpg', alt='Une famille réunie autour d’une petite fille en robe blanche',
    vetq='Ce que votre enfant retrouvera', vh2='Il ne se souviendra de rien. Vous lui gardez tout.',
    vp='La voix de ses grands-parents, les promesses de sa marraine, les visages de chacun ce jour-là.',
    valeurs=[('bapteme.jpg', 'Des voix pour plus tard', 'Le parrain, la marraine et les grands-parents enregistrent un message depuis leur téléphone. Vous les gardez pour le jour où il voudra les entendre.', None, ''),
             ('bapteme-surprise.jpg', 'Chaque génération comprend', 'La grand-mère lit en créole ou en portugais, le cousin en anglais. Chacun répond dans sa langue, sans compte à créer.', None, ''),
             ('haut-bapteme.jpg', 'La famille au loin y assiste', 'Un proche filme la cérémonie avec son téléphone. Ceux qui sont restés au pays la suivent en direct, ou la revoient le soir.', None, '')],
    jh2='Les enfants jouent, les grands se parlent.', jp='Des jeux calmes, pour le temps du déjeuner. Tout est sur le téléphone, à son prénom.',
    jeux=[('Un mot à lire plus tard', 'Chaque invité écrit un conseil pour ses dix ans, un autre pour ses vingt ans. Vous les retrouvez tous dans votre espace.'), ('Le bingo de la famille', '« Trouvez quelqu’un qui connaît une berceuse. » Les deux familles font connaissance.'), ('Les mots mêlés', 'Pour occuper les cousins, avec le prénom de votre enfant caché dans la grille.'), ('Les défis photo', 'Trois générations sur la même photo, les plus petites mains de la journée.')],
    parcours=[('ILS REÇOIVENT', 'Une porte qui s’ouvre', 'Une chapelle au bord de la mer, une orangerie : son prénom apparaît au milieu des fleurs.'), ('ILS RÉPONDENT', 'Sans rien installer', 'La cérémonie, le déjeuner : vous savez combien vous serez, et ce que chacun ne mange pas.'), ('ILS SONT LÀ', 'De près ou de loin', 'Le programme sur le téléphone, et la cérémonie en direct pour ceux qui n’ont pas pu venir.'), ('IL GARDE', 'Le début de son histoire', 'Les photos, les voix et les mots, réunis au même endroit.')],
    lh2='Un lieu à la mesure de ce jour.', lp='Sept lieux clairs et paisibles, à parcourir en 3D. Sa photo et son prénom y prennent place.'),
  'baby': dict(
    etq='Pour les amies qui organisent', h1='Elle ne se doute de rien.',
    sous='Une invitation qui garde le secret, des jeux prêts sur les téléphones, et la liste du bébé au même endroit. Vous vous amusez, elle n’organise rien.',
    photo='haut-baby.jpg', alt='Des amies autour d’une future maman et de son gâteau de couches',
    vetq='Ce qui vous prend du temps', vh2='Vous avez l’idée. On s’occupe du reste.',
    vp='Un groupe WhatsApp qui s’emballe, trois fois le même doudou, des jeux cherchés la veille au soir : tout cela est déjà réglé.',
    valeurs=[('baby.jpg', 'Le secret tient jusqu’au bout', 'Un lien à part, un code pour l’ouvrir. Vous voyez qui vient sans qu’un message arrive sur le mauvais téléphone.', None, ''),
             ('baby-surprise.jpg', 'Un seul cadeau de chaque', 'Chacune réserve ce qu’elle offre, les autres le voient pris. Pour la poussette, vous ouvrez une cagnotte sur le service de votre choix.', None, ''),
             ('haut-baby.jpg', 'Les jeux sont déjà prêts', 'Bingo des cadeaux, jeux en 3D, pronostics de naissance : à son prénom, sur chaque téléphone.', '#jeux', 'Voir les jeux')],
    jh2='On se lève, on se parle, on joue.', jp='Les jeux prennent le prénom de la future maman. Chacune a sa grille de bingo, toutes différentes.',
    jeux=[('Le bingo des cadeaux', 'Un doudou, des chaussons, quelque chose de jaune : on coche pendant qu’elle ouvre les paquets.'), ('Les pronostics', 'Le jour, l’heure, le poids, le prénom. Les bulletins vous attendent dans votre espace : on désigne la gagnante à la naissance.'), ('Le quiz de la future maman', 'Sa première envie, qui l’a su en premier. Vous écrivez les questions, elle rougit.'), ('L’escape game', 'Cinq énigmes à résoudre ensemble pour ouvrir un coffre. Dedans, le mot que vous lui avez écrit.')],
    parcours=[('ELLES REÇOIVENT', 'Chut, c’est un secret', 'Une arche de fleurs, un prénom, et la consigne : ne rien dire à la future maman.'), ('ELLES RÉPONDENT', 'Et réservent un cadeau', 'Qui vient, qui apporte quoi : tout est au même endroit.'), ('ELLES JOUENT', 'Deux heures qui filent', 'Le bingo, le quiz et les jeux en 3D sont sur les téléphones.'), ('ELLE GARDE', 'Les photos et les mots', 'De quoi sourire pendant les nuits courtes.')],
    lh2='Un décor tout en douceur.', lp='Six lieux à parcourir en 3D, à son prénom et avec sa photo.'),
  'gender': dict(
    etq='Fille ou garçon ?', h1='Le même frisson pour tous, au même moment.',
    sous='Une personne de confiance garde le secret. Vos proches votent. Et la couleur apparaît sur tous les téléphones à la fois, le vôtre compris.',
    photo='haut-gender.jpg', alt='Un couple sous les arbres au moment de la révélation',
    vetq='Ce qu’on vient chercher', vh2='Une seconde de surprise. Tout se joue avant.',
    vp='Les paris, les théories de grand-mère, ceux qui sont sûrs d’eux. L’invitation lance la fête des semaines avant.',
    valeurs=[('gender.jpg', 'Même vous, vous ne savez pas', 'Une amie ou votre sage-femme reçoit un lien et indique la réponse. Personne ne peut la lire avant la révélation, pas même vous.', None, ''),
             ('haut-gender.jpg', 'Les grands-parents la vivent aussi', 'Vous touchez un bouton : cinq secondes de compte à rebours, puis la couleur s’affiche sur le téléphone de chaque invité, même à l’autre bout du monde.', None, ''),
             ('gender-surprise.jpg', 'Les cris sont gardés', 'Les photos de tous les téléphones arrivent au même endroit : vos visages, et ceux d’en face.', None, '')],
    jh2='De quoi patienter jusqu’à la réponse.', jp='Des jeux pour les deux camps, sur chaque téléphone.',
    jeux=[('Les pronostics', 'Fille ou garçon, qui criera le plus fort : le classement tombe après la révélation.'), ('Le bingo des théories', '« Trouvez quelqu’un qui croit à la forme du ventre. » Il y en a toujours un.'), ('L’escape game', 'Les deux camps cherchent la même réponse. Le coffre s’ouvre sur le mot que vous avez choisi.'), ('Les bulletins', 'Le jour, le poids, le prénom deviné : vous les gardez jusqu’à la naissance.')],
    parcours=[('ILS REÇOIVENT', 'Une question, pas une réponse', 'Une boîte géante au fond d’un jardin, vos deux prénoms, et le doute.'), ('ILS VOTENT', 'Et défendent leur camp', 'Chacun répond, donne son pronostic et choisit sa couleur.'), ('ILS CRIENT', 'Ici et au loin', 'Cinq, quatre, trois : la couleur arrive sur tous les écrans, et vous la découvrez avec eux.'), ('VOUS GARDEZ', 'Tous les visages', 'Les photos et les messages, réunis pour le bébé.')],
    lh2='Un lieu où l’on retient son souffle.', lp='Des lieux à parcourir en 3D, à vos deux prénoms.'),
  'naissance': dict(
    etq='Bienvenue au monde', h1='Présentez‑le à tous, sans quitter ses bras.',
    sous='Un faire-part à son prénom, un seul lien pour la famille, et des visites annoncées à l’avance. Vous vous reposez.',
    photo='bapteme-surprise.jpg', alt='Une jeune famille avec ses enfants',
    vetq='Les premières semaines', vh2='Tout le monde veut le voir. Vous choisissez quand.',
    vp='Les mêmes photos envoyées vingt fois, les visites qui s’enchaînent, les questions sur la liste : un lien répond à tout.',
    valeurs=[('bapteme.jpg', 'Une présentation pour chacun', 'Son prénom, sa photo, son histoire du jour. Les grands-parents l’ouvrent d’un geste, les amis aussi.', None, ''),
             ('bapteme-surprise.jpg', 'Une journée pour le rencontrer', 'Vous proposez une date, chacun dit s’il vient. Les autres jours restent à vous.', None, ''),
             ('baby-surprise.jpg', 'Les voix du premier jour', 'La famille enregistre un message pour lui, d’où qu’elle soit. Vous les gardez au même endroit.', None, '')],
    jh2='Pour la première réunion de famille.', jp='À son prénom, sur le téléphone, pour les grands et les cousins.',
    jeux=[('Un mot à lire plus tard', 'Un conseil pour ses dix ans, un autre pour ses vingt ans. Vous les gardez dans votre espace.'), ('Les mots mêlés', 'Son prénom est caché dans la grille.'), ('Le bingo de la famille', '« Trouvez quelqu’un qui a gardé son doudou. »'), ('Les défis photo', 'Dans les bras de quatre personnes différentes.')],
    parcours=[('ILS REÇOIVENT', 'Son prénom', 'Une arche de fleurs, des lanternes : il apparaît, avec sa photo.'), ('ILS RÉPONDENT', 'Sans vous appeler', 'Qui vient, quel jour, et avec qui.'), ('ILS OFFRENT', 'Ce dont il a besoin', 'La liste est au même endroit, chaque cadeau n’est pris qu’une fois.'), ('IL GARDE', 'Ses premiers mots doux', 'Les photos et les voix de sa famille.')],
    lh2='Un décor pour son arrivée.', lp='Cinq lieux à parcourir en 3D, à son prénom.'),
}

CSS = """
.ft-ouv{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,.95fr);gap:clamp(32px,6vw,96px);align-items:center;padding:clamp(24px,4vw,56px) clamp(24px,5vw,80px) clamp(64px,8vw,112px)}
.ft-ouv .txt{display:flex;flex-direction:column;gap:24px}.ft-ouv h1{font-size:clamp(42px,5.2vw,78px);line-height:1.05;color:#F8F3EA;text-wrap:balance}
.ft-ouv .sous{font-size:clamp(18px,1.5vw,21px);line-height:1.6;color:#D8CFC0;max-width:620px}.ft-ouv .actions{display:flex;flex-wrap:wrap;gap:14px}.ft-ouv .petit{font-size:15px;line-height:1.55;color:#B5A994;max-width:560px}
.ft-scene{position:relative;padding:0 0 34px 0}.ft-scene .fond{display:block;width:100%;height:auto;aspect-ratio:4/4.3;object-fit:cover;border-radius:22px}
.ft-tel{position:absolute;right:clamp(12px,3vw,40px);bottom:0;width:min(46%,264px);aspect-ratio:1/2;border-radius:30px;border:7px solid #0C0A08;overflow:hidden;background:#0C0A08;box-shadow:0 30px 70px rgba(0,0,0,.6)}
.ft-tel img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;animation:ft 12s infinite}.ft-tel img:nth-child(2){animation-delay:4s}.ft-tel img:nth-child(3){animation-delay:8s}
@keyframes ft{0%{opacity:0}6%{opacity:1}33%{opacity:1}40%{opacity:0}100%{opacity:0}}
.ft-val{padding:clamp(72px,8vw,112px) clamp(24px,5vw,80px)}.ft-val .intro,.ft-jeux .intro{max-width:860px;display:flex;flex-direction:column;gap:14px;margin-bottom:clamp(32px,4vw,56px)}
.ft-val h2{font-size:clamp(34px,4.2vw,58px);line-height:1.1;color:#F8F3EA}.ft-val .intro p:last-child{font-size:19px;line-height:1.6;color:#CFC5B5}
.ft-val .trois{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(22px,2.6vw,40px)}.ft-val .trois>*{display:flex;flex-direction:column;gap:14px;color:inherit;text-decoration:none}
.ft-val .trois img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:18px}.mv .ft-val h3{font-size:29px;line-height:1.15;color:#F8F3EA;margin-top:6px}.ft-val .trois span{font-size:17px;line-height:1.6;color:#CFC5B5}.ft-val .trois b{font-weight:600;color:#C9A86A}
.ft-jeux .deux{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:clamp(32px,5vw,80px);align-items:center}
.ft-jeux dl{margin:0;display:grid;grid-template-columns:1fr 1fr;gap:30px clamp(24px,3vw,48px)}.ft-jeux dt{font-family:'Cormorant Garamond',serif;font-weight:500;font-size:28px;line-height:1.15}.ft-jeux dd{margin:8px 0 0;font-size:17px;line-height:1.55;color:#5C5246}
.ft-jeux .papier{display:block;position:relative;aspect-ratio:1/1.02;text-decoration:none}.ft-jeux .papier img{position:absolute;width:58%;border-radius:4px;box-shadow:0 22px 50px -18px rgba(42,36,28,.5)}.ft-jeux .papier img:nth-child(1){left:0;top:9%;transform:rotate(-6deg)}.ft-jeux .papier img:nth-child(2){right:0;top:0;transform:rotate(5deg)}.ft-jeux .papier img:nth-child(3){left:21%;top:17%}
.ft-jeux .ecrans{display:grid;gap:26px}.ft-jeux .ecrans a{display:block;color:inherit;text-decoration:none}.ft-jeux .ecrans img{width:100%;height:auto;aspect-ratio:1.72;object-fit:cover;border-radius:18px;display:block}.ft-jeux .ecrans b{display:block;font:500 27px/1.2 'Cormorant Garamond',serif;margin-top:12px}.ft-jeux .ecrans span{font-size:17px;color:#5C5246}
.ft-jeux .actions{display:flex;flex-wrap:wrap;gap:14px;margin-top:38px}.mv .ft-jeux .btn-enc{display:inline-block;background:#2A241C;color:#F8F3EA;text-decoration:none;padding:16px 28px;border-radius:999px;font-weight:600}.mv .ft-jeux .lien{color:#6B4F22;padding:16px 4px;font-weight:600}
.ft-lieux{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:22px}.ft-lieux.six{grid-template-columns:repeat(6,minmax(0,1fr))}.ft-lieux.cinq{grid-template-columns:repeat(5,minmax(0,1fr))}.ft-lieux a{display:flex;flex-direction:column;gap:4px;text-decoration:none}.ft-lieux img{width:100%;height:auto;aspect-ratio:1/1.62;object-fit:cover;object-position:50% 42%;border-radius:18px;margin-bottom:10px}
.mv .ft-lieux b{font-weight:600;color:#F3EDE2;font-size:17px}.mv .ft-lieux small{font-size:15px;color:#B5A994}
@media (max-width:1100px){.ft-lieux.six,.ft-lieux.cinq{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media (max-width:860px){.ft-ouv{grid-template-columns:1fr;padding:20px 22px 64px}.ft-scene .fond{aspect-ratio:4/3.4}.ft-tel{width:38%;border-width:5px;border-radius:22px}.ft-val{padding:72px 22px}.ft-val .trois{grid-template-columns:1fr;gap:40px}.ft-jeux .deux{grid-template-columns:1fr}.ft-jeux dl{grid-template-columns:1fr;gap:24px}
.ft-jeux .papier{max-width:420px;margin:0 auto;width:100%}.ft-lieux,.ft-lieux.six,.ft-lieux.cinq{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;margin-inline:-22px;padding:0 22px 12px;gap:14px}.ft-lieux a{flex:0 0 58%;scroll-snap-align:center}}
@media (prefers-reduced-motion:reduce){.ft-tel img{animation:none}.ft-tel img:first-child{opacity:1}}
"""


def corps(site, pre, creer):
    import sites as S
    k, f, img = site['cle'], FETES[site['cle']], f'{pre}_commun/fetes/'
    lieux = [x for x in S.LIEUX_FETE[k] if os.path.exists(f'{RACINE}/accueil/fetes/{k}-{x}.webp')]; lieux = lieux if len(lieux) > 7 else lieux[:6]   # rangées pleines ; tous les lieux restent dans Créer
    demo = lambda s: f'{pre}{s}/faire-part.html?fete={k}'
    vue = lambda s: f'{pre}accueil/fetes/{k}-{s}.webp?v=2'
    papier = f'{pre}app/jeux-imprimer.html?demo={k}'; salle = f'{pre}app/salle.html?demo={k}'; lum = f'{pre}app/lumiere.html?demo={k}'; ate = f'{pre}app/atelier.html?demo={k}'
    etapes = ''.join(f'<div><p class="n">{n + 1} · {e(a)}</p><h3>{e(b)}</h3><p>{e(c)}</p></div>' for n, (a, b, c) in enumerate(f['parcours']))
    def valeur(v):
        i, t, d, lien, mot = v
        bal = f'a href="{lien}"' if lien else 'div'
        return f'<{bal}><img src="{img}{i}" alt="" loading="lazy"><h3>{e(t)}</h3><span>{e(d)}</span>{f"<b>{e(mot)} →</b>" if lien else ""}</{bal.split()[0]}>'
    cartes = []
    besoins = {'Essentiel': 'Inviter, et savoir qui vient', 'Signature': 'Faire vivre la fête', 'Prestige': 'Réunir même ceux qui sont loin'}
    for n, (nom, p, inc, lignes) in enumerate(site['formules']):
        classe = 'reco' if nom == 'Signature' else 'sombre' if nom == 'Prestige' else ''
        comprend, reste = (lignes[0], lignes[1:]) if nom != 'Essentiel' else ('', lignes)
        if k == 'gender' and nom == 'Signature':
            reste = ['Le secret confié, et la révélation sur tous les téléphones'] + list(reste)
        cartes.append(f"""      <div class="{classe}">{'<p class="badge">Notre recommandation</p>' if classe == 'reco' else ''}
        <p class="nomf">{e(nom)}</p><h3>{e(besoins[nom])}</h3>
        <p class="prix">{S.prix(p)}</p>
        {f'<p class="comprend">{e(comprend)}</p>' if comprend else ''}<ul>{''.join(f'<li>{e(x)}</li>' for x in reste)}</ul>
        <a class="choisir" href="{creer}&amp;formule={n}">Choisir {e(nom)}</a></div>""")
    return f"""<link href="https://fonts.googleapis.com/css2?family=Italiana&family=Karla:wght@400;500;600&family=Cormorant+Garamond:ital,wght@0,500;1,400;1,500&display=swap" rel="stylesheet">
<style>{M.CSS + B.CSS + CSS}</style>
<div class="mv">
<header class="mv-haut lg">
  <a class="mv-marque" href="#haut"><span class="et" aria-hidden="true">✦</span><span class="nom">MAISON VIVAT</span><span class="dev">{e(site['nom'].upper())}</span></a>
  <nav class="mv-nav" aria-label="Sections">
    <a class="masque" href="#jeux">Les jeux</a><a class="masque" href="#lieux">Les invitations</a><a class="masque" href="#formules">Formules</a>
    <a href="{pre}app/organisateur.html">Mon espace</a>
    <a class="cta" href="{creer}">{e(site['cta'])}</a>
  </nav>
</header>

<main id="haut">
<section class="ft-ouv lg">
  <div class="txt">
    <p class="etq">{e(f['etq'])}</p>
    <h1>{e(f['h1'])}</h1>
    <p class="sous">{e(f['sous'])}</p>
    <div class="actions"><a class="btn-or" href="{creer}">{e(site['cta'])}</a><a class="btn-ligne" href="{demo(lieux[0])}">Essayer l’invitation en 3D</a></div>
    <p class="petit">Sur le téléphone de vos invités, sans application à installer. Vous préparez tout gratuitement et vous ne payez qu’au moment d’envoyer.</p>
  </div>
  <div class="ft-scene"><img class="fond" src="{img}{f['photo']}" alt="{e(f['alt'])}" width="1400" height="1050" fetchpriority="high">
    <a class="ft-tel" href="{demo(lieux[0])}" aria-label="Essayer l’invitation en 3D">{''.join(f'<img src="{vue(s)}" alt="">' for s in lieux[:3])}</a></div>
</section>

<section id="valeur" class="ft-val" style="background:#1E1914"><div class="lg">
  <div class="intro"><p class="etq">{e(f['vetq'])}</p><h2>{e(f['vh2'])}</h2><p>{e(f['vp'])}</p></div>
  <div class="trois">
    {''.join(valeur(v) for v in f['valeurs'])}
  </div>
</div></section>

<section id="jeux" class="mv-clair ft-jeux"><div class="lg"><div class="deux">
  <div>
    <div class="intro"><p class="etq">Les jeux</p><h2>{e(f['jh2'])}</h2><p>{e(f['jp'])}</p></div>
    <dl>{''.join(f'<div><dt>{e(a)}</dt><dd>{e(b)}</dd></div>' for a, b in f['jeux'])}</dl>
    <div class="actions"><a class="btn-enc" href="{lum}">Voir la salle s’allumer</a><a class="lien" href="{salle}">Pour patienter avant la fête →</a><a class="lien" href="{papier}">Sur papier →</a></div>
  </div>
  <div class="ecrans"><a href="{lum}"><img src="{pre}app/salle/lumieres.webp?v=1" alt="Les téléphones allumés autour des tables, vus de haut" loading="lazy" width="1000" height="582"><b>La salle s’allume</b><span>Un QR code dans la salle, un seul toucher. Votre DJ allume tous les téléphones ensemble, en vague ou en rythme.</span></a><a href="{lum}&amp;dj"><b>Toute la salle répond</b><span>Une question, deux couleurs, et chaque invité lève son écran. Essayez depuis la télécommande →</span></a><a href="{ate}"><img src="{pre}app/salle/coffret.webp?v=1" alt="Un coffret de papier ouvert, un message roulé à l’intérieur, et des cubes de papier dont les lettres forment un mot" loading="lazy" width="1100" height="640"><b>Le coffret de papier</b><span>Un escape game à découper, plier et assembler : une pyramide qui cache un chiffre, une lanterne qui en projette un autre, un cube par table. Pliez-le à l’écran →</span></a></div>
</div></div></section>

<section id="parcours" class="mv-clair" style="padding-top:0"><div class="lg">
  <div class="intro"><p class="etq">De l’invitation au souvenir</p><h2>L’invitation n’est que le début.</h2></div>
  <div class="etapes4">{etapes}</div>
</div></section>

<section id="lieux" class="ft-val"><div class="lg">
  <div class="intro"><p class="etq">Les invitations en 3D</p><h2>{e(f['lh2'])}</h2><p>{e(f['lp'])}</p></div>
  <div class="ft-lieux { {5: 'cinq', 6: 'six'}.get(len(lieux), '') }">
    {''.join(f'<a href="{demo(s)}"><img src="{vue(s)}" alt="{e(LIEUX[s][0])}, invitation en 3D" width="430" height="860" loading="lazy"><b>{e(LIEUX[s][0])}</b><small>{e(LIEUX[s][1])}</small></a>' for s in lieux)}
  </div>
</div></section>

<section id="formules" class="mv-clair"><div class="lg">
  <div class="intro"><p class="etq">Formules</p><h2>De quoi avez-vous besoin ?</h2>
    <p>Vous préparez tout gratuitement. Un seul paiement, au moment d’envoyer, quel que soit le nombre d’invités. Tout reste en ligne 12 mois après la date.</p></div>
  <div class="formules3">
{chr(10).join(cartes)}
  </div>
  <p class="note">Chaque option se prend aussi à l’unité, de 15 à 40 €. <a href="{creer}">Voir toutes les options →</a><br>Paiement en ligne sécurisé · droit de rétractation de 14 jours · TVA non applicable, art. 293 B du CGI.</p>
</div></section>

<section class="mv-essai" id="assistance"><div class="lg">
  <span style="color:#C9A86A;font-size:18px" aria-hidden="true">✦</span>
  <h2>Mettez-vous à la place d’un invité.</h2>
  <p>Ouvrez l’invitation sur votre téléphone : une minute, une flèche à suivre, et vous saurez.</p>
  <a class="btn-or" href="{demo(lieux[0])}">Vivre l’invitation en 3D</a>
</div></section>
</main>
</div>
"""
