# -*- coding: utf-8 -*-
"""Mots de la barre de recherche des lieux : pays, villes et envies, en français et en anglais.
Le nom et l'endroit affichés sur la carte sont ajoutés d'office. ⛔ Rien ici qui ne se voie dans la scène."""
from html import escape

MER = 'mer océan plage sea beach ocean'
FAMILLE = {'antilles': 'Antilles Caraïbes créole antillais Caribbean Creole', 'afrique': 'Afrique africain Africa African', 'mediterranee': 'Méditerranée Mediterranean',
           'asie': 'Asie asiatique Asia Asian', 'chateaux': 'château palais castle palace', 'jardins': 'jardin campagne garden countryside', 'evasion': 'évasion', 'hiver': 'hiver winter neige snow intérieur indoor Noël Christmas', 'soirees': 'soirée ville evening city'}
MOTS = {
    'kreyol-3d': f'Kréyol Martinique case maison {MER}', 'lakou-3d': 'Haïti Pétion-Ville haïtien Haiti Haitian', 'madras-3d': f'Martinique François lagon alizés lagoon {MER}',
    'karabela-3d': 'Karabela Haïti haïtien Haiti Haitian maison galeries', 'kanaval-3d': 'Kanaval Haïti haïtien Haiti Haitian baie bay carnaval',
    'ndop-3d': 'Ndop Cameroun camerounais Cameroon bamiléké', 'teranga-3d': 'Teranga Sénégal sénégalais Senegal jardin garden', 'kita-3d': 'Kita Abidjan Cocody Côte d’Ivoire ivoirien Ivory Coast lagune lagoon jardin garden',
    'owambe-3d': 'Owambe Nigeria nigérian Nigerian Lagos', 'segou-3d': 'Ségou Mali malien Malian fleuve river Niger', 'kente-3d': 'Kente Ghana ghanéen Ghanaian jardin garden', 'tibeb-3d': 'Tibeb Éthiopie éthiopien Ethiopia Ethiopian',
    'liputa-3d': 'Liputa Congo RDC congolais Congolese fleuve river', 'imbali-3d': 'Imbali Afrique du Sud zoulou Zulu South Africa Durban jardin garden', 'toghu-3d': 'Toghu Cameroun camerounais Cameroon Douala',
    'adinkra-3d': f'Adinkra Ghana ghanéen Ghanaian jardin garden océan ocean', 'heritage-3d': 'Héritage Heritage Ghana Lyon France domaine estate', 'bazin-3d': 'Bazin Mali malien Paris Montreuil parc park', 'sape-3d': 'Sape Congo RDC congolais Congolese Kinshasa fleuve river',
    'riad-3d': 'Maroc marocain Morocco Moroccan Maghreb Fès Fez patio', 'come-3d': 'lac de Côme Italie italien Italy Italian Lake Como villa glycine', 'karakou-3d': f'Karakou Algérie algérien Algeria Algerian Maghreb Tipaza {MER}',
    'cyclades-3d': f'Santorin Santorini Grèce grec Greece Greek Cyclades île island {MER}', 'keswa-3d': f'Keswa Tunisie tunisien Tunisia Tunisian Maghreb {MER}', 'bindalli-3d': 'Bindalli Turquie turc Turkey Turkish Istanbul Bosphore Bosphorus',
    'chapelle-3d': f'chapelle église chapel church Corse Corsica Bonifacio France falaise cliff {MER}',
    'shiromuku-3d': 'Shiromuku Japon japonais Japan Japanese Kyoto jardin garden cerisier', 'lehenga-3d': 'Lehenga Inde indien India Indian Rajasthan palais palace lac lake', 'bali-3d': 'Bali Indonésie Indonesia rizières rice', 'aodai-3d': 'Áo dài Vietnam vietnamien Vietnamese Hoi An lanternes lanterns',
    'hanbok-3d': 'Hanbok Corée coréen Korea Korean', 'kanchipuram-3d': 'Kanchipuram Inde indien India Indian tamoul Tamil Chennai', 'qunkwa-3d': 'Qunkwa Chine chinois China Chinese Paris jardin garden',
    'chateau': 'château castle parc park', 'citadelle-3d': 'citadelle forteresse château fort médiéval medieval fortress nuit night', 'versailles-3d': 'Versailles jardin garden bal ball', 'grand-hotel-3d': 'hôtel hotel palace Paris',
    'bordeaux-3d': 'Bordeaux vignoble vigne vin vineyard wine France', 'ivoire-3d': 'Ivoire Loire Amboise France', 'monogramme-3d': 'monogramme Loire Saumur labyrinthe maze France jardin garden', 'classique-3d': 'classique Loire montgolfière balloon France', 'faubourg-3d': 'Paris hôtel particulier mansion',
    'champetre-3d': 'champêtre moulin mill Bourgogne Burgundy France', 'provence-3d': 'Provence lavande lavender mas France', 'verriere-3d': 'verrière serre glasshouse greenhouse nuit night bougies candles', 'orangerie-3d': 'orangerie orangery hiver winter',
    'huipil-3d': 'Huipil Mexique mexicain Mexico Mexican Oaxaca hacienda', 'emeraude-3d': 'émeraude emerald Chantilly galerie art gallery', 'porcelaine-3d': 'porcelaine porcelain Sceaux France atelier workshop',
    'fond-marin': 'fond marin sous-marin mer océan underwater sea ocean', 'plage-3d': f'sable sand Antilles Caraïbes Caribbean {MER}', 'chalet-3d': 'chalet montagne neige hiver ski Alpes mountain snow winter', 'lanternes-celestes': 'lanternes lanterns lac lake nuit night',
    'celeste-3d': 'céleste étoiles stars observatoire observatory Provence nuit night', 'marine-3d': f'marine île de Ré island port harbour bateau boat France {MER}',
    'express-3d': 'train express wagon rails Megève Alpes montagne neige hiver Noël intérieur indoor mountain snow winter railway',
    'palais-de-givre-3d': 'palais glace givre bougies Annecy Alpes neige hiver Noël intérieur indoor ice palace frost candles winter snow',
    'cinema-3d': 'cinéma cinema film movie projecteur Hollywood Lille salle velours intérieur indoor hiver winter',
    'paris-3d': 'Paris toits rooftops France', 'gatsby-3d': 'Gatsby années folles art déco Paris twenties', 'opera-3d': 'opéra opera théâtre theatre Lyon France', 'nocturne-3d': 'nocturne chapelle église chapel church Rouen Normandie Normandy nuit night France', 'soie-3d': 'soie silk Lyon France atelier workshop',
}


def attribut(slug, famille, *textes):
    """data-cherche d'une carte ; un lieu sans mots arrête la construction plutôt que de rester introuvable."""
    assert slug in MOTS, f'mots de recherche à écrire dans mots_lieux.py : {slug}'
    return f' data-cherche="{escape(" ".join([*textes, FAMILLE[famille], MOTS[slug]]))}"'


def mots(slug, *textes):
    """Mots d'un lieu pour la page Créer, sa famille comprise."""
    from sites import FAMILLES_LIEUX
    return ' '.join([*textes, *(f'{f[1]} {FAMILLE[f[0]]}' for f in FAMILLES_LIEUX if slug in f[3]), MOTS.get(slug, '')])


def barre(en=False):
    t = dict(titre='Find a venue', ex='Lake Como, Haiti, castle, sea…', ok='Clear', rien='No venue by that name. Try a country, a city or a wish: sea, garden, castle.', un='1 venue', pl='# venues') if en else \
        dict(titre='Chercher un lieu', ex='Lac de Côme, Haïti, château, mer…', ok='Effacer', rien='Aucun lieu à ce nom. Essayez un pays, une ville ou une envie : mer, jardin, château.', un='1 lieu', pl='# lieux')
    return f"""  <form class="chercher" id="lieux" role="search" action="">
    <label for="chercher">{t['titre']}</label>
    <div class="chercher-champ"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg>
      <input id="chercher" type="text" inputmode="search" enterkeyhint="search" autocomplete="off" placeholder="{t['ex']}">
      <button type="button" id="chercher-effacer" hidden>{t['ok']}</button></div>
    <p id="chercher-reponse" role="status" data-rien="{t['rien']}" data-un="{t['un']}" data-plusieurs="{t['pl']}"></p>
  </form>
"""
