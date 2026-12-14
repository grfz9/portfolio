# Portfolio — Billal Kaamouchi

Portfolio interactif d'un étudiant en **BTS SIO option SISR** (réseaux, systèmes, cybersécurité),
construit à la main en HTML / CSS / JavaScript, sans framework ni dépendance.

👉 **https://grfz9.github.io/portfolio/**

## L'idée : « BK/OS »

Plutôt qu'une page qui déroule des informations, le site se comporte comme un petit système
d'exploitation. Les contenus et les démos s'ouvrent dans des **fenêtres déplaçables,
redimensionnables et empilables**, lancées depuis le dock en bas de l'écran.

## Le mode village

À la première visite, un écran d'accueil propose deux versions : **visiter le village** ou **la version classique**.
Le choix est mémorisé, et on peut passer de l'une à l'autre à tout moment.

- 14 lieux, un par partie du portfolio : profil, compétences, NetScan, certifications Cisco, lycée, IUT, DHL,
  atelier PC, mini-applis, chantier, bureau d'études, langues, CV et contact
- pensé pour les visiteurs qui ne jouent jamais : mode d'emploi en 3 écrans, bouton « Y aller » qui emmène
  le personnage au lieu suivant, étiquettes en clair au-dessus des bâtiments, flèche vers la prochaine étape
- dans chaque lieu, un encadré « En clair » explique les termes techniques (Active Directory, VLAN, BTS SIO…)
- clavier (flèches, ZQSD/WASD, Entrée, Échap), clic ou toucher pour se déplacer, croix directionnelle sur mobile
- « Tous les lieux » donne un accès direct à chaque contenu, « Version classique » est toujours visible
- accessibilité : reste de la page rendu inerte, focus gardé dans le village, annonces pour lecteurs d'écran,
  téléportation au lieu de la marche avec `prefers-reduced-motion`
- `monde.js` n'est téléchargé qu'à la demande ; liens directs : `?monde` (village) et `?classique` (page classique)

## Applications intégrées

| App | Description |
|-----|-------------|
| ▶_ Terminal | Shell maison : `whoami`, `skills`, `ping`, `neofetch`, `theme`, `open`… avec historique (↑/↓) et autocomplétion (Tab) |
| 🖧 Calculateur IP / CIDR | Adresse réseau, broadcast, masque générique, plage d'hôtes, classe et type d'adresse |
| ♟️ Puissance 4 | Portage web du projet Java, avec une IA minimax à élagage alpha-bêta en 3 niveaux |
| 👾 Space Invaders | Jeu canvas, clavier ou tactile |
| 🗺️ Mode village | Tout le portfolio en monde ouvert (voir ci-dessous) |
| 📄 CV · ✉️ Contact · ◐ Thèmes | Lecteur PDF intégré, formulaire mailto, et 5 thèmes de couleurs |

## Fonctionnalités

- 5 thèmes : Minimal (par défaut, fond uni et une seule couleur), Cyber, Aurora, Solar, Clair ; le choix est mémorisé dans le navigateur
- Séquence de démarrage au premier chargement
- Fond animé : maillage réseau en canvas, halos colorés, halo de souris
- Animations d'apparition au scroll, compteurs et jauges de compétences
- Palette de commandes `Ctrl K` / `⌘ K` : sections, applications, projets, thèmes et liens, au clavier
- Raccourcis clavier : `T` terminal · `P` Puissance 4 · `I` calculateur IP · `M` monde ouvert · `Échap` fermer
- Grilles « bento », jauges en anneaux, halo qui suit le pointeur sur les cartes, carte de profil inclinable
- Projets illustrés : captures réelles de NetScan (`img/projets/`) et illustrations SVG faites main
- Section active et progression de lecture dans la barre de navigation, heure de Paris en direct
- Responsive : les fenêtres deviennent des panneaux plein écran sur mobile
- Respect de `prefers-reduced-motion` et possibilité de couper tous les effets

## Structure

```
index.html        page principale (BK/OS)
style.css         design system partagé (tokens, thèmes, composants, fenêtres)
app.js            gestionnaire de fenêtres + applications
monde.js          le mode village, chargé à la demande
puissance4.html   fiches projet détaillées
wix-studio.html
montage-pc.html
rgpd.html         politique de confidentialité
cgu.html          mentions légales et CGU
404.html          page d'erreur (chemins absolus /portfolio/)
fonts/            Inter et JetBrains Mono auto-hébergées (licence OFL)
img/              favicons, icônes et image de partage 1200x630
favicon.ico · site.webmanifest · sitemap.xml · robots.txt
CV_Billal_KAAMOUCHI.pdf
```

## Statistiques

Mesure d'audience par [GoatCounter](https://www.goatcounter.com), sans cookie : créer un compte
avec le code `grfz9` pour que le compteur `https://grfz9.goatcounter.com/count` reçoive les visites.

## Contact

📧 billalkaamouchi@gmail.com · 📍 Sevran (93) · Île-de-France
