# Les jeux prennent le décor de la scène 3D choisie (demande, 27/12) : couleurs, écritures et bandeau lus dans la scène elle-même.
# À relancer après toute scène nouvelle ou changée de couleurs (construire.py l'appelle). Bandeau : <scène>/jeux.webp (1200 x 500, sans texte).
import glob, json, os, re
RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def ecrire():
    from sites import LIEUX_FETE
    D = {}
    for f in sorted(glob.glob(f'{RACINE}/*/faire-part.html')):
        s = open(f, encoding='utf-8').read(); slug = os.path.basename(os.path.dirname(f))
        if 'const MV_E = ' not in s: continue
        c = re.search(r"\n  C: \{([^}]*)\}", s); p = re.search(r"\n  F: \{([^}]*)\}", s); u = re.search(r"fonts: '([^']+)'", s); n = re.search(r'og:title" content="([^"·]+?)(?: en 3D)? ·', s)
        if not (c and p and u): print('décor des jeux : à voir', slug); continue
        D[slug] = dict(nom=n.group(1).strip() if n else slug, C=dict(re.findall(r"(\w+): '([^']+)'", c.group(1))), F=dict(re.findall(r'(\w+): "([^"]+)"', p.group(1))), fonts=u.group(1))
        if not os.path.exists(f'{RACINE}/{slug}/jeux.webp'): D[slug]['sans'] = 1; print('bandeau des jeux absent', slug)
    t = '// Écrit par _outils/decors_jeux.py : ne pas modifier à la main.\nexport const DECORS = {\n' + ',\n'.join(f'  {json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}' for k, v in D.items()) + '\n};\nexport const LIEUX = ' + json.dumps({k: [x for x in v if x in D] for k, v in LIEUX_FETE.items()}) + ';\n'
    p = f'{RACINE}/app/decors-jeux.js'
    if not os.path.exists(p) or open(p, encoding='utf-8').read() != t: open(p, 'w', encoding='utf-8', newline='\n').write(t)
    return len(D)
if __name__ == '__main__': print('décors des jeux', ecrire())
