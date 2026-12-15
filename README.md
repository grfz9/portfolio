# Portfolio — Billal Kaamouchi

Portfolio interactif d'un étudiant en **BTS SIO option SISR** (réseaux, systèmes, cybersécurité),
construit à la main en HTML / CSS / JavaScript, sans framework ni dépendance.

👉 **https://grfz9.github.io/portfolio/**

## Version classique

Le lien `?classique` ouvre directement la présentation de Billal et ses quatre projets.
Le bouton en forme de grille dans la barre de navigation donne accès aux outils.
Les fiches et les démos s’ouvrent dans des fenêtres déplaçables et redimensionnables.

Le lien **Projets** déclenche une vague animée. En défilement libre, elle reste dans le visuel NetScan. Échap interrompt l’effet. Le réglage **Animations et transitions** et la réduction des animations du système permettent de le désactiver.

## La ville de Billal

La visite en pixel art démarre sur la place du Réseau. Le globe lumineux et le bouton **Réseau** du plan ouvrent un schéma en étoile. Les quatre adresses IP sont fictives. Les paquets lumineux suivent la couleur de leur bâtiment. Le bouton **Plan** (M) situe le personnage avec un point rouge. Choisissez un bâtiment pour y entrer immédiatement ou **À pied** pour suivre le chemin indiqué. **Y aller** lance une marche guidée jusqu’au prochain lieu.

- Le bureau de Billal regroupe le profil, le CV, les langues et le contact.
- La salle réseau présente les compétences et les certifications Cisco.
- L’atelier numérique rassemble NetScan, le montage PC, le développement et les démos.
- La galerie du parcours présente les formations et les expériences professionnelles.

Pour marcher, utilisez les flèches, ZQSD, WASD, la croix tactile ou choisissez un point au sol. Cliquez sur une bulle pour discuter avec un habitant ou sur un objet pour ouvrir sa fiche. Au clavier, approchez-vous puis appuyez sur **E** ou **Entrée**. **Échap** ferme la fiche ou quitte le bâtiment.

**Carnet** (J) donne accès aux quatorze fiches depuis n’importe où dans la ville. Utilisez les flèches gauche et droite ou balayez le texte sur écran tactile pour feuilleter le journal. Chaque guide propose aussi les fiches de sa salle et explique les termes techniques dans son onglet.

Les coches indiquent les fiches consultées. La fiche de l’IUT figure dans deux salles et compte une seule fois dans le carnet. Le navigateur enregistre les fiches consultées, les bâtiments visités et la position extérieure à la fermeture de la visite. Avec la préférence de réduction des animations, les déplacements automatiques sont instantanés.

Pour essayer en local, lancez `python3 -m http.server 3000` à la racine du dossier, puis ouvrez [la visite](http://localhost:3000/?monde) ou [la version classique](http://localhost:3000/?classique). Le serveur HTTP permet de charger les modules JavaScript.

### Vérifier la visite

Le site fonctionne sans dépendance de production. Pour les tests automatisés, utilisez Node.js avec le module Playwright et Chromium installés. Une fois le serveur lancé sur le port 3000, exécutez `node tests/visite.cjs`. La variable `CHROMIUM_PATH` permet d’utiliser un autre exécutable Chromium.

Exécutez aussi `node tests/projets.cjs` pour tester la transition aquatique sur ordinateur et mobile.

Le test de visite parcourt les quatorze fiches, vérifie la sauvegarde, le retour depuis le CV, les commandes clavier et tactiles, et le plan en portrait et paysage.

## Applications intégrées

| App | Description |
|-----|-------------|
| ▶_ Terminal | Shell maison : `whoami`, `skills`, `ping`, `neofetch`, `theme`, `open`… avec historique (↑/↓) et autocomplétion (Tab) |
| 🖧 Calculateur IP / CIDR | Adresse réseau, broadcast, masque générique, plage d'hôtes, classe et type d'adresse |
| ♟️ Puissance 4 | Portage web du projet Java, avec une IA minimax à élagage alpha-bêta en 3 niveaux |
| 👾 Space Invaders | Jeu canvas, clavier ou tactile |
| 🗺️ Ville de Billal | Quatre bâtiments, huit personnages et quatorze fiches |
| 📄 CV · ✉️ Contact · ◐ Thèmes | Lecteur PDF intégré, formulaire mailto, et 6 thèmes de couleurs |

## Fonctionnalités

- Le thème Papier est proposé par défaut. Les préférences sont mémorisées pour les six thèmes (Papier, Minimal, Cyber, Aurora, Solar et Clair).
- Séquence de démarrage au premier chargement
- Fond animé : maillage réseau en canvas, halos colorés, halo de souris
- Animations d'apparition au scroll, compteurs et jauges de compétences
- Palette de commandes `Ctrl K` / `⌘ K` : sections, applications, projets, thèmes et liens, au clavier
- Raccourcis clavier : `T` terminal · `P` Puissance 4 · `I` calculateur IP · `M` monde ouvert · `Échap` fermer
- Illustration réseau originale en SVG et navigation adaptée aux petits écrans
- Projets illustrés : captures réelles de NetScan (`img/projets/`) et illustrations SVG faites main
- Section active et progression de lecture dans la barre de navigation, heure de Paris en direct
- Responsive : les fenêtres deviennent des panneaux plein écran sur mobile
- Respect de `prefers-reduced-motion` et possibilité de couper tous les effets

## Structure

```
index.html        page principale (BK/OS)
style.css         design system partagé (tokens, thèmes, composants, fenêtres)
app.js            gestionnaire de fenêtres + applications
monde.js          carte, navigation, dialogues et fiches
ile.js            décors et personnages en pixel art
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
