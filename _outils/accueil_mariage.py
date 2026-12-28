"""Accueil Mariage de maisonvivat.com : la maquette validée par demande le 21/12/2026, sur fond noir.
En haut : un diaporama de 3 vidéos (le faire-part en 3D, le direct, le film souvenir).
Appelé par sites.page() pour le site 'mariage' ; les formules et les prix viennent de sites.py (jamais recopiés à la main)."""
from html import escape as e
import besoins as B

CSS = """
.mv{font-family:'Karla',system-ui,sans-serif;color:#F3EDE2;background:#16130F;-webkit-font-smoothing:antialiased}
body{background:#16130F}
.mv a{color:#C9A86A}
.mv *{box-sizing:border-box}
.mv .lg{max-width:1560px;margin:0 auto}
.mv section{border-top:0}
.mv .etq{margin:0;font-size:13px;letter-spacing:.3em;color:#C9A86A;text-transform:uppercase}
.mv h1,.mv h2{font-family:'Vivat Trait','Italiana',serif;font-weight:400;margin:0}
.mv h3{font-family:'Cormorant Garamond',serif;font-weight:500;margin:0}
.mv p{margin:0}
.mv .btn-or{display:inline-block;background:#C9A86A;color:#16130F;text-decoration:none;padding:16px 28px;border-radius:999px;font-weight:600;font-size:16px}
.mv .btn-or:hover{background:#E2C891;color:#16130F}
.mv .btn-ligne{display:inline-block;border:1px solid #6E5E45;color:#F3EDE2;text-decoration:none;padding:16px 28px;border-radius:999px;font-size:16px}
.mv .btn-ligne:hover{border-color:#C9A86A;color:#F3EDE2}
/* en-tête */
.mv-haut{display:flex;flex-wrap:wrap;gap:20px;align-items:center;justify-content:space-between;padding:28px clamp(24px,5vw,80px)}
.mv-marque{text-decoration:none;display:flex;flex-direction:column;align-items:flex-start;gap:2px}
.mv-marque .et{color:#C9A86A;font-size:14px;line-height:1}
.mv-marque .nom{font-family:'Vivat Trait','Italiana',serif;font-size:26px;letter-spacing:.22em;color:#F3EDE2}
.mv-marque .dev{font-size:10px;letter-spacing:.32em;color:#C9A86A}
.mv-nav{display:flex;flex-wrap:wrap;gap:26px;align-items:center;font-size:15px}
.mv-nav a{color:#D8CFC0;text-decoration:none}
.mv-nav a:hover{color:#F3EDE2}
.mv-nav .langue{border:1px solid #4A3F31;border-radius:999px;padding:6px 11px;font-size:12px;letter-spacing:.1em}
.mv-nav .cta{background:#C9A86A;color:#16130F;padding:12px 22px;border-radius:999px;font-weight:600}
/* ouverture */
.mv-ouv{display:flex;flex-wrap:wrap;gap:clamp(40px,6vw,110px);align-items:center;padding:56px clamp(24px,5vw,80px) 110px}
.mv-ouv .txt{flex:999 1 520px;min-width:0;display:flex;flex-direction:column;gap:28px}
.mv-ouv h1{font-size:clamp(40px,5vw,84px);line-height:1.08;color:#F8F3EA}
.mv-ouv .sous{font-size:clamp(18px,1.4vw,22px);line-height:1.6;color:#CFC5B5;max-width:640px}
.mv-ouv .actions{display:flex;flex-wrap:wrap;gap:14px}
.mv-ouv .petit{font-size:14px;color:#A99E8C;line-height:1.6}
.mv-ouv .lance{font-size:14px;color:#C9A86A;line-height:1.6}
/* save-the-date offert */
.mv-std{padding:0 clamp(24px,5vw,80px) 90px}
.mv-std>.lg{background:#F6F1E7;color:#2A241C;border-radius:22px;padding:clamp(30px,4vw,56px);display:flex;flex-wrap:wrap;gap:28px 60px;align-items:center;justify-content:space-between}
.mv-std>.lg>div:first-child{flex:1 1 460px;display:flex;flex-direction:column;gap:12px}
.mv-std .etq{color:#8A6A36}.mv-std h2{font-size:clamp(34px,4vw,46px);line-height:1.12;color:#2A241C}
.mv-std p{font-size:18px;line-height:1.55;color:#4E453A;max-width:620px}.mv-std .petit{font-size:14.5px;color:#6B6052}
.mv-std .ph{flex:none}.mv-std .ph img{display:block;width:190px;height:auto;border-radius:24px;border:6px solid #2B251E}
.mv-std .actions{display:flex;flex-direction:column;gap:16px;align-items:center}.mv-std .lien{color:#5E4520;font-weight:600}
@media (max-width:760px){.mv-std{padding:0 22px 60px}.mv-std>.lg{padding:30px 24px}.mv-std .ph{margin:0 auto}.mv-std .actions{width:100%}.mv-std .btn-or{width:100%;text-align:center;box-sizing:border-box}}
/* diaporama de 3 vidéos dans un téléphone */
.diapo{flex:1 1 380px;display:flex;flex-direction:column;align-items:center;gap:20px}
.diapo .tel{position:relative;width:clamp(260px,22vw,340px);aspect-ratio:9/16;border-radius:38px;border:9px solid #2B251E;overflow:hidden;background:#0d0b09;box-shadow:0 30px 80px rgba(0,0,0,.55)}
.diapo video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .6s}
.diapo video.vue{opacity:1}
.diapo .onglets{display:flex;gap:6px;flex-wrap:nowrap;justify-content:center}
.diapo .onglets button{font:inherit;font-size:14px;white-space:nowrap;color:#D8CFC0;background:none;border:1px solid #4A3F31;border-radius:999px;padding:9px 14px;cursor:pointer;position:relative;overflow:hidden}
.diapo .onglets button[aria-selected=true]{color:#16130F;background:#C9A86A;border-color:#C9A86A;font-weight:600}
.diapo .legende{font-size:15px;color:#CFC5B5;text-align:center;max-width:330px;min-height:48px;line-height:1.55}
/* sections */
.mv-clair{background:#F6F1E7;color:#2A241C;padding:96px clamp(24px,5vw,80px)}
.mv-clair .etq{color:#8A6A36}
.mv-clair .intro{max-width:760px;display:flex;flex-direction:column;gap:14px}
.mv-clair h2{font-size:clamp(34px,4vw,46px);line-height:1.15}
.mv-clair .intro p{font-size:18px;line-height:1.6;color:#5C5246}
.etapes4{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:24px;margin-top:56px}
.etapes4>div{background:#FFFDF8;border:1px solid #E5DCCB;border-radius:18px;padding:30px;display:flex;flex-direction:column;gap:14px}
.etapes4 .n{font-size:13px;letter-spacing:.2em;color:#8A6A36}
.etapes4 h3{font-size:28px;line-height:1.15}
.etapes4 p{font-size:16px;line-height:1.6;color:#5C5246}
.mv-loin{padding:104px clamp(24px,5vw,80px);background:#1E1914}
.mv-loin .lg{display:flex;flex-wrap:wrap;gap:64px;align-items:center}
.mv-loin .vid{flex:1.2 1 420px;min-width:0}
.mv-loin video{display:block;width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:22px;background:#0d0b09;box-shadow:0 30px 80px rgba(0,0,0,.55)}
.mv-loin .txt{flex:1 1 380px;display:flex;flex-direction:column;gap:22px}
.mv-loin h2{font-size:clamp(32px,3.6vw,46px);line-height:1.12;color:#F8F3EA}
.mv-loin .txt>p{font-size:19px;line-height:1.65;color:#CFC5B5}
.mv-loin .fin{font-family:'Cormorant Garamond',serif;font-style:italic;font-size:24px;color:#C9A86A !important}
.mv-lieux{padding:104px clamp(24px,5vw,80px);background:#16130F}
.mv-lieux .tete{display:flex;flex-wrap:wrap;gap:24px;justify-content:space-between;align-items:flex-end;margin-bottom:48px}
.mv-lieux .tete>div{flex:1 1 560px;display:flex;flex-direction:column;gap:14px}
.mv-lieux h2{font-size:clamp(34px,4vw,46px);line-height:1.15;color:#F8F3EA}
.mv-lieux .tete>p{flex:1 1 360px;font-size:17px;line-height:1.6;color:#CFC5B5}
.cartes3{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:22px}
.cartes3 a{text-decoration:none;color:#F3EDE2;background:#221C16;border-radius:18px;overflow:hidden;display:flex;flex-direction:column;transition:transform .25s}
.cartes3 a:hover{transform:translateY(-4px);color:#F3EDE2}
.cartes3 img{display:block;width:100%;height:320px;object-fit:cover;object-position:center 30%}
.cartes3 span.t{padding:20px 22px;display:flex;flex-direction:column;gap:6px}
.cartes3 b{font-family:'Cormorant Garamond',serif;font-weight:500;font-size:26px}
.cartes3 small{font-size:15px;color:#B5AA97}
.pastilles{display:flex;flex-wrap:wrap;gap:12px;margin-top:32px}
.pastilles a{border:1px solid #4A3F31;border-radius:999px;padding:10px 18px;font-size:15px;color:#D8CFC0;text-decoration:none}
.pastilles a:hover{border-color:#C9A86A;color:#F3EDE2}
.pastilles a.tout{border-color:#C9A86A;color:#C9A86A}
.formules3{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:24px;align-items:stretch;margin-top:48px}
.formules3>div{background:#FFFDF8;border:1px solid #E5DCCB;border-radius:20px;padding:34px;display:flex;flex-direction:column;gap:14px}
.formules3 .reco{border:2px solid #A8834A}
.formules3 .sombre{background:#221C16;color:#F3EDE2;border-color:#221C16}
.formules3 .badge{align-self:flex-start;background:#A8834A;color:#FFFDF8;font-size:12px;letter-spacing:.2em;padding:6px 12px;border-radius:999px;text-transform:uppercase}
.formules3 h3{font-size:30px}
.formules3 .acc{font-size:15px;color:#6B6052}
.formules3 .sombre .acc{color:#C9BFAE}
.formules3 .prix{font-family:'Vivat Trait','Italiana',serif;font-size:44px;line-height:1}
.formules3 .sombre .prix{color:#E2C891}
.formules3 .lance{font-size:14px;color:#8A6A36;line-height:1.5}
.formules3 .sombre .lance{color:#C9A86A}
.formules3 ul{margin:4px 0 8px;padding-left:18px;font-size:15.5px;line-height:1.7;color:#4E453A}
.formules3 .sombre ul{color:#D8CFC0}
.formules3 .choisir{margin-top:auto;text-align:center;border:1px solid #8A6A36;color:#5E4520;text-decoration:none;padding:14px;border-radius:999px;font-weight:600}
.formules3 .reco .choisir{background:#A8834A;color:#FFFDF8;border-color:#A8834A}
.formules3 .sombre .choisir{background:#C9A86A;color:#16130F;border-color:#C9A86A}
.mv-clair .note{margin-top:28px;font-size:15px;line-height:1.7;color:#6B6052}
.mv-clair .note a{color:#8A6A36}
.mv-avis{padding:96px clamp(24px,5vw,80px);background:#1E1914}
.mv-avis h2{margin:14px 0 0;font-size:clamp(34px,4vw,46px);line-height:1.15;color:#F8F3EA}
@media (max-width:760px){.mv-avis{padding:72px 22px}}
.mv-avis .mots{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:clamp(28px,5vw,72px);margin-top:36px}
.mv-avis figure{margin:0;padding-left:24px;border-left:1px solid #C9A86A}
.mv-avis blockquote{margin:0;font-size:clamp(17px,1.5vw,20px);line-height:1.65;color:#E6DDCF}
.mv-avis figcaption{margin-top:18px;font-family:Italiana,serif;font-size:24px;color:#C9A86A}
.mv-essai{padding:112px clamp(24px,5vw,80px);background:#16130F;text-align:center}
.mv-essai .lg{max-width:820px;display:flex;flex-direction:column;gap:26px;align-items:center}
.mv-essai h2{font-size:clamp(34px,4vw,48px);line-height:1.15;color:#F8F3EA}
.mv-essai p{font-size:18px;line-height:1.6;color:#CFC5B5}
/* ce que vit chaque invité : deux films, puis la grand-mère */
.mv-valeur{padding:104px clamp(24px,5vw,80px) 40px;background:#1E1914}
.mv-valeur .intro{max-width:860px;display:flex;flex-direction:column;gap:14px;margin-bottom:56px}
.mv-valeur h2{font-size:clamp(34px,4vw,52px);line-height:1.12;color:#F8F3EA}
.mv-valeur .intro p:last-child{font-size:19px;line-height:1.6;color:#CFC5B5}
.valeurs{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,460px),1fr));gap:28px}
.valeurs a{display:flex;gap:34px;align-items:center;background:#16130F;border:1px solid #332B22;border-radius:24px;padding:28px;text-decoration:none;color:#F3EDE2;transition:border-color .25s,transform .25s}
.valeurs a:hover{border-color:#C9A86A;transform:translateY(-3px);color:#F3EDE2}
.valeurs video{flex:0 0 42%;width:42%;max-width:270px;aspect-ratio:9/16;object-fit:cover;border-radius:18px;background:#0d0b09}
.valeurs .t{display:flex;flex-direction:column;gap:14px;min-width:0}
.valeurs h3{font-size:clamp(27px,2.3vw,36px);line-height:1.12}
.valeurs .t>span{font-size:17px;line-height:1.6;color:#CFC5B5}
.valeurs .t>b{font-weight:500;font-size:16px;color:#C9A86A}
/* cartes à imprimer : elles défilent sur téléphone */
.papiers{display:grid;grid-template-columns:repeat(6,1fr);gap:22px;margin-top:48px}
.papiers a{display:block;transition:transform .25s}.papiers a:hover{transform:translateY(-6px)}
.papiers img{display:block;width:100%;height:auto;box-shadow:0 22px 44px -22px rgba(42,30,16,.55)}
@media (max-width:1000px){.papiers{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;margin-inline:-22px;padding:4px 22px 34px;gap:16px}.papiers a{flex:0 0 66%;max-width:300px;scroll-snap-align:center}}
/* options : la carte entière est cliquable */
.opts{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:20px;margin-top:48px}
.mv .opts a{display:flex;flex-direction:column;gap:10px;background:#FFFDF8;border:1px solid #E5DCCB;border-radius:18px;padding:28px;text-decoration:none;color:#2A241C;transition:border-color .25s,transform .25s}
.mv .opts a:hover{border-color:#A8834A;transform:translateY(-3px)}
.opts small{font-size:12.5px;letter-spacing:.18em;text-transform:uppercase;color:#8A6A36}
.opts h3{font-size:27px;line-height:1.15}
.opts span{font-size:16px;line-height:1.55;color:#5C5246}
.opts b{margin-top:auto;padding-top:8px;font-weight:600;font-size:15.5px;color:#2A241C}
.opts i{font-style:normal;font-size:15px;color:#8A6A36}
@media (max-width:760px){
  .mv-valeur{padding:72px 22px 20px}.mv-valeur .intro{margin-bottom:34px}
  .valeurs a{flex-direction:column;align-items:stretch;padding:22px;gap:22px}.valeurs video{flex:none;width:100%;max-width:280px;margin:0 auto}
  .opts{gap:14px}.mv .opts a{padding:22px}
  .mv-haut{padding:20px 22px}.mv-nav{gap:16px;font-size:14px}.mv-nav .masque{display:none}
  .mv-ouv{padding:28px 22px 72px;gap:44px}.mv-ouv .sous{font-size:18px}
  .mv-clair,.mv-loin,.mv-lieux,.mv-essai{padding:72px 22px}
  .diapo .tel{width:250px}
  .mv-ouv{flex-direction:column;align-items:stretch;gap:24px}.mv-ouv .txt{display:contents}
  .mv-ouv .etq{order:1}.mv-ouv h1{order:2}.diapo{order:3;margin:8px 0 12px}.mv-ouv .sous{order:4}.mv-ouv .actions{order:5}.mv-ouv .petit{order:6}.mv-ouv .lance{order:7}
  .diapo .onglets button{font-size:13px;padding:8px 11px}
}
"""

JS = """
(() => {
  // Diaporama : chaque vidéo joue jusqu'au bout, puis la suivante ; un onglet touché passe directement à sa vidéo.
  const d = document.getElementById('diapo'); if (!d) return;
  const vids = [...d.querySelectorAll('video')], ong = [...d.querySelectorAll('[role=tab]')], leg = d.querySelector('.legende');
  let i = 0;
  const montrer = k => {
    i = k;
    vids.forEach((v, j) => { if (j === k) { v.classList.add('vue'); v.currentTime = 0; v.play().catch(() => {}); } else { v.classList.remove('vue'); v.pause(); } });
    ong.forEach((b, j) => { b.setAttribute('aria-selected', String(j === k)); });
    leg.textContent = ong[k].dataset.legende;
  };
  vids.forEach((v, j) => { v.addEventListener('ended', () => { if (j === i) { montrer((i + 1) % vids.length); } }); });
  ong.forEach((b, j) => { b.addEventListener('click', () => { montrer(j); }); });
  montrer(0);
  // Les autres vidéos ne se chargent qu'en arrivant à l'écran, et s'arrêtent en le quittant
  const diff = [...document.querySelectorAll('video[data-src]')];
  const jouer = v => { if (!v.getAttribute('src')) { v.src = v.dataset.src; } v.play().catch(() => {}); };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => { es.forEach(x => { if (x.isIntersecting) { jouer(x.target); } else { x.target.pause(); } }); }, { threshold: .35 });
    diff.forEach(v => { io.observe(v); });
  } else { diff.forEach(jouer); }
})();
"""


PAPIERS = [('riad-3d', 'lavis', 'Carte de mariage à l’aquarelle, un riad de Fès'), ('riad-3d', 'lavis-dos', 'Le dos de la carte : le nom de l’invitée, un mot pour elle, le programme et le QR code'),
           ('lehenga-3d', 'couronne', 'Carte de mariage à cadre doré, un palais d’Udaipur'), ('versailles-3d', 'deco', 'Carte de mariage Art déco noir et or, un château à la française'),
           ('owambe-3d', 'nuit', 'Carte de mariage de nuit, un pavillon sur la lagune de Lagos'), ('kreyol-3d', 'roses', 'Carte de mariage fleurie, une maison créole de Martinique')]

def corps(site, pre, creer):
    import sites as S
    demo = f'{pre}citadelle-3d/faire-part.html'
    # 1. le diaporama du haut
    # Ordre du 25/12 (demande : « le faire-part est une partie, pas l'essentiel ») : le direct, le film, puis l'invitation.
    diapos = [('direct', 'Le direct', "Le jour J, la famille restée loin suit la cérémonie sur son téléphone, et vous écrit."),
              ('film', 'Le film', "Le lendemain, le film de votre journée arrive, à partager avec tous vos invités."),
              ('faire-part', 'L’invitation 3D', "Vos invités entrent dans le lieu, trouvent trois objets cachés, et vos prénoms apparaissent.")]
    videos = ''.join(f'<video src="{pre}accueil/diapo-{k}.mp4" poster="{pre}accueil/diapo-{k}.jpg" muted playsinline preload="{"auto" if n == 0 else "metadata"}" aria-label="{e(t)}"></video>'
                     for n, (k, t, l) in enumerate(diapos))
    onglets = ''.join(f'<button type="button" role="tab" aria-selected="{str(n == 0).lower()}" data-legende="{e(l)}">{e(t)}</button>' for n, (k, t, l) in enumerate(diapos))
    # 2. les formules : les vraies (nom, prix, contenu, prix de lancement), jamais celles de la maquette
    cartes_f = []
    for k, (n, p, inc, lst) in enumerate(site['formules']):
        if n not in B.FR:
            continue
        lc = S.lancement(n, p) if S.palier() else None
        classe = 'reco' if n == 'Signature' else 'sombre' if n == 'Prestige' else ''
        tete_f, groupes_f = B.carte_html(B.FR[n], e, B.nom(n))
        cartes_f.append(f"""      <div class="{classe}">{'<p class="badge">Notre recommandation</p>' if n == 'Signature' else ''}
        {tete_f}
        <p class="prix">{S.prix(lc['prix']) if lc else S.prix(p)}</p>{f'<p class="lance">Prix de lancement : {e(lc["texte"])}</p>' if lc else ''}
        {B.valeur_html(sum(S.opt_lancement(o[4]) for o in site['options'] if o[0] in inc and isinstance(o[4], int)), S.prix, e) if n == 'Signature' else ''}
        {groupes_f}
        <a class="choisir" href="{creer}&amp;formule={k}">Choisir {e(B.nom(n))}</a></div>""")
    film = next((o for o in site['options'] if o[0] == 'montage'), None)
    prix_film = ''
    if film and isinstance(film[4], int):
        prix_film = f"{S.prix(S.opt_lancement(film[4]))}, puis {S.prix(film[4])}" if S.palier() else S.prix(film[4])
    # Les options mises en avant : (clé du tarif, moment, titre, situation vécue, page de démonstration)
    tarifs = {o[0]: o[4] for o in site['options']}
    def tarif(k):
        p = tarifs[k]
        return f"{S.prix(S.opt_lancement(p))}, puis {S.prix(p)}" if S.palier() else S.prix(p)
    choix = [('direct', 'Le jour J', 'Le direct privé', 'Trois proches filment avec leur téléphone. La famille au loin regarde, et vous écrit.', S.PAGE_OPTION['direct']),
             ('montage', 'Après', 'Le film souvenir', 'Cinq minutes montées et mises en musique, à revoir en famille.', None),
             ('ceremonies', 'Avant', 'Les cérémonies de chacun', 'La cousine voit la mairie, l’église et la soirée. La collègue, seulement la soirée.', S.PAGE_OPTION['ceremonies']),
             ('langue', 'Avant', 'Une langue de plus', 'Quatorze langues, dont le créole, l’anglais et l’arabe. On lit et on répond dans la sienne.', S.PAGE_OPTION['langue']),
             ('qr', 'Le jour J', 'Le QR code à l’entrée', 'Chaque invité montre son code. Plus de liste papier à parcourir devant la porte.', S.PAGE_OPTION['qr']),
             ('murphoto', 'Le jour J', 'Le mur photo', 'Les photos de vos invités s’affichent pendant la fête, sans application.', S.PAGE_OPTION['mur']),
             ('livredor', 'Le jour J', 'Le livre d’or en vidéo', 'Des voix et des visages à revoir dans dix ans.', None),
             ('jeux', 'Le jour J', 'L’escape game à table', 'Chaque table résout vos énigmes pour ouvrir un coffre. Dedans, votre secret.', S.PAGE_OPTION['jeux'])]
    cartes_o = '\n'.join(f'    <a href="{pre + page + "/" if page else creer + '&amp;options=' + k}"><small>{e(m)}</small><h3>{e(t)}</h3><span>{e(d)}</span><b>{tarif(k)}</b><i>{"Voir la démonstration" if page else "L’ajouter"} →</i></a>'
                         for k, m, t, d, page in choix)
    lancement = f'<p class="lance">Lancement, pour les 50 premiers couples : {S.texte_lancement()} sur toutes les formules et les options.</p>' if S.palier() else ''
    lieux3d = [('chateau', 'vue-chateau', 'Le château', 'Un parc au coucher du soleil · en 3D'),
               ('citadelle-3d', 'vue-citadelle', 'La citadelle', 'Une forteresse au clair de lune · en 3D'),
               ('fond-marin', 'vue-fond-marin', 'Sous la mer', 'Un coquillage posé sous les vagues · en 3D')]
    pastilles = [('lanternes-celestes', 'Sous les lanternes · en 3D'), ('grand-hotel', 'Le grand hôtel'), ('orangerie', 'L’orangerie'),
                 ('chapelle', 'La chapelle au bord de mer'), ('bordeaux', 'Le vignoble'), ('champetre', 'La campagne'), ('versailles', 'Le palais')]
    return f"""<link href="https://fonts.googleapis.com/css2?family=Italiana&family=Karla:wght@400;500;600&family=Cormorant+Garamond:ital,wght@0,500;1,400;1,500&display=swap" rel="stylesheet">
<style>{CSS + B.CSS}</style>
<div class="mv">
<header class="mv-haut lg">
  <a class="mv-marque" href="{pre}index.html"><span class="et" aria-hidden="true">✦</span><span class="nom">MAISON VIVAT</span><span class="dev">L’ART DE RECEVOIR</span></a>
  <nav class="mv-nav" aria-label="Sections">
    <a class="masque" href="#parcours">Comment ça marche</a><a class="masque" href="#options">Les options</a><a class="masque" href="#lieux">Les invitations</a><a class="masque" href="#formules">Formules</a>
    <a href="{pre}app/organisateur.html">Mon espace</a><a class="langue" href="{pre}en/" lang="en">EN</a>
    <a class="cta" href="{creer}">Préparer mon mariage</a>
  </nav>
</header>

<main id="haut">
<section class="mv-ouv lg">
  <div class="txt">
    <p class="etq">De l’invitation au film souvenir</p>
    <h1>Vos invités vivent votre mariage, du premier message au dernier souvenir.</h1>
    <p class="sous">Chacun voit les cérémonies où il est attendu, dans sa langue. Ceux qui sont loin suivent la fête en direct. Et vous, vous ne relancez personne.</p>
    <div class="actions"><a class="btn-or" href="{creer}&amp;std=1">Créer mon save-the-date gratuit</a><a class="btn-ligne" href="{demo}">Essayer l’invitation en 3D</a></div>
    <p class="petit">Sur le téléphone de vos invités, sans application à installer. Gratuit jusqu’à la publication : vous ne payez qu’au moment d’envoyer le lien.</p>
    {lancement}
  </div>
  <div class="diapo" id="diapo">
    <div class="tel">{videos}</div>
    <div class="onglets" role="tablist" aria-label="Ce que vivent vos invités">{onglets}</div>
    <p class="legende" aria-live="polite"></p>
  </div>
</section>

<section class="mv-std"><div class="lg">
  <div><p class="etq">Offert, dès maintenant</p><h2>Commencez par la date.</h2>
    <p>Un lieu en 3D, vos prénoms, le jour. Sur WhatsApp, vos proches touchent la porte : la date apparaît.</p>
    <p class="petit">Sans carte bancaire. Une petite mention « Maison Vivat » figure en bas. Avec une formule, vous pouvez la retirer, sans frais.</p></div>
  <a class="ph" href="{pre}lakou-3d/faire-part.html?f=std"><img src="{pre}accueil/save-the-date-porte.jpg" width="300" height="649" alt="Un save-the-date en 3D : une porte s’ouvre sur deux prénoms et la date" loading="lazy"></a>
  <div class="actions"><a class="btn-or" href="{creer}&amp;std=1">Créer mon save-the-date gratuit</a><a class="lien" href="{pre}lakou-3d/faire-part.html?f=std">Voir un exemple →</a></div>
</div></section>

<section id="valeur" class="mv-valeur"><div class="lg">
  <div class="intro"><p class="etq">Ce que vivent vos invités</p><h2>Un seul mariage. Pour chacun, le sien.</h2>
    <p>Votre cousine, votre collègue et votre grand-père n’attendent pas la même chose de vous. Chacun reçoit ce qui le concerne.</p></div>
  <div class="valeurs">
    <a href="{pre}{S.PAGE_OPTION['ceremonies']}/"><video data-src="{pre}accueil/valeur-ceremonies.mp4" poster="{pre}accueil/valeur-ceremonies.jpg" muted loop playsinline preload="none" aria-label="La cousine voit trois cérémonies, la collègue seulement la soirée"></video>
      <span class="t"><h3>À chacun ses cérémonies</h3><span>La dot en famille, l’église avec les proches, la soirée avec tout le monde. Chaque invité voit seulement celles où il est attendu.</span><b>Voir la démonstration →</b></span></a>
    <a href="{pre}{S.PAGE_OPTION['langue']}/"><video data-src="{pre}accueil/valeur-langue.mp4" poster="{pre}accueil/valeur-langue.jpg" muted loop playsinline preload="none" aria-label="La même invitation en créole, en anglais et en français"></video>
      <span class="t"><h3>À chacun sa langue</h3><span>Papi en créole, Marc en anglais, Naomi en français : on lit et on répond dans la sienne. Une seule invitation, et personne ne demande qu’on lui traduise.</span><b>Voir la démonstration →</b></span></a>
  </div>
</div></section>

<section id="loin" class="mv-loin"><div class="lg">
  <div class="vid"><video id="video-loin" data-src="{pre}options/accueil-loin.mp4" poster="{pre}options/accueil-loin.jpg" muted loop playsinline preload="none" aria-label="Une grand-mère suit le mariage en direct sur son téléphone"></video></div>
  <div class="txt">
    <p class="etq">Ceux qui sont loin</p>
    <h2>La grand-mère restée au pays voit l’échange des alliances. En direct, sur son téléphone.</h2>
    <p>Un lien privé, réservé à la famille. Pas de compte à créer, pas d’application : elle touche le lien, elle est avec vous.</p>
    <p class="fin">Personne ne manque votre mariage.</p>
    <a href="{pre}{S.PAGE_OPTION['direct']}/">Voir la démonstration du direct →</a>
  </div>
</div></section>

<section id="parcours" class="mv-clair"><div class="lg">
  <div class="intro"><p class="etq">Le parcours de vos invités</p><h2>Le faire-part n’est que le début.</h2>
    <p>Maison Vivat accompagne chaque invité, de l’invitation jusqu’au souvenir. Vous, vous ne relancez plus personne.</p></div>
  <div class="etapes4">
    <div><p class="n">1 · ILS REÇOIVENT</p><h3>Une invitation qu’ils n’oublient pas</h3><p>Un petit monde en 3D à parcourir : on suit la flèche, on trouve trois objets cachés, et vos prénoms apparaissent.</p></div>
    <div><p class="n">2 · ILS RÉPONDENT</p><h3>En un geste, cérémonie par cérémonie</h3><p>Mairie, église, réception : chacun dit où il vient. Vous voyez tout dans votre espace, sans tableau à tenir.</p></div>
    <div><p class="n">3 · ILS SONT LÀ</p><h3>Même ceux qui sont loin</h3><p>Le jour J : le QR code à l’entrée, leur place à table, et la cérémonie en direct pour la famille restée au pays.</p></div>
    <div><p class="n">4 · ILS GARDENT</p><h3>Un souvenir à partager</h3><p>Les photos de vos invités, leurs mots dans le livre d’or, et le film souvenir de la journée.</p></div>
  </div>
</div></section>

<section id="options" class="mv-clair" style="padding-top:0"><div class="lg">
  <div class="intro"><p class="etq">Les options</p><h2>Ajoutez ce qui compte pour vous.</h2>
    <p>Une grand-mère au pays, trois cérémonies, deux cents personnes à l’entrée : chaque mariage a sa priorité. Plusieurs options sont déjà comprises dans les formules.</p></div>
  <div class="opts">
{cartes_o}
  </div>
</div></section>

<section id="lieux" class="mv-lieux"><div class="lg">
  <div class="tete"><div><p class="etq">Et l’invitation</p><h2>On ne la lit pas, on s’y promène.</h2></div>
    <p>Un domaine, une habitation, un riad, un château : l’ambiance vient du lieu. Votre touche (une fleur, une langue, une couleur) s’ajoute en option.</p></div>
  <div class="cartes3">
{''.join(f'''    <a href="{pre}{slug}/faire-part.html"><img src="{pre}accueil/{img}.webp" alt="{e(t)}, invitation en 3D"><span class="t"><b>{e(t)}</b><small>{e(d)}</small></span></a>
''' for slug, img, t, d in lieux3d)}  </div>
  <div class="pastilles">{''.join(f'<a href="{pre}{S.ARCHIVES.get(s, s)}/index.html">{e(t)}</a>' for s, t in pastilles)}<a class="tout" href="{pre}collections/index.html">Tous les lieux →</a></div>
</div></section>

<section id="papier" class="mv-clair" style="padding-bottom:0"><div class="lg">
  <div class="intro"><p class="etq">Et sur le papier</p><h2>Une carte à garder, le même lieu à parcourir.</h2>
    <p>Certains invités aiment recevoir une carte. Chaque lieu a les siennes : aquarelle, trait d’encre, or, toile de Jouy. Au dos, le nom de l’invité, un mot pour lui, et le QR code qui ouvre l’invitation.</p></div>
  <div class="papiers">
{''.join(f'''    <a href="{pre}cartes-a-imprimer/?lieu={slug}&amp;modele={img.replace('-dos', '')}"><img src="{pre}accueil/carte-{img}.webp" width="520" height="738" loading="lazy" alt="{e(alt)}"></a>
''' for slug, img, alt in PAPIERS)}  </div>
  <p class="note">Quatorze modèles par lieu, à vos prénoms, compris dès la formule Signature. Vous les imprimez chez vous ou chez l’imprimeur de votre choix. <a class="lien-or" href="{pre}cartes-a-imprimer/">Voir les quatorze modèles →</a></p>
</div></section>

<section id="avis" class="mv-avis"><div class="lg">
  <div class="intro"><p class="etq">Ils nous ont confié leur invitation</p><h2>Leurs mots.</h2></div>
  <div class="mots">
{''.join(f"""    <figure><blockquote>«&nbsp;{e(a['texte'])}&nbsp;»</blockquote><figcaption>{e(a['signature'])}</figcaption></figure>
""" for a in S.AVIS if a['valide'] and a['site'] == 'mariage')}  </div>
</div></section>

<section id="formules" class="mv-clair"><div class="lg">
  <div class="intro"><p class="etq">Formules</p><h2>De quoi avez-vous besoin ?</h2>
    <p>Vous préparez tout gratuitement. Un seul paiement, au moment d’envoyer, quel que soit le nombre d’invités. Tout reste en ligne jusqu’à 12 mois après la date.</p></div>
  <div class="formules3">
{chr(10).join(cartes_f)}
  </div>
  {B.film_html(pre, creer, prix_film, e) if prix_film else ''}
  {B.comparer_html(site['formules'], lambda k: S.prix(S.opt_lancement(tarifs[k])), e)}
  <p class="note">Toutes les options se prennent aussi à l’unité. <a href="{creer}">Voir toutes les options →</a><br>Paiement en ligne sécurisé · droit de rétractation de 14 jours · TVA non applicable, art. 293 B du CGI.</p>
</div></section>

<section class="mv-essai"><div class="lg">
  <span style="color:#C9A86A;font-size:18px" aria-hidden="true">✦</span>
  <h2>Mettez-vous à la place d’un invité.</h2>
  <p>Ouvrez la démonstration sur votre téléphone : une minute, une flèche à suivre, et vous saurez.</p>
  <a class="btn-or" href="{demo}">Vivre l’invitation en 3D</a>
</div></section>
</main>
</div>
<script>{JS}</script>
"""
