/* =====================================================================
   BK/OS — le portfolio en village à explorer
   Chargé à la demande par app.js (window.BKOS) : rien n'est téléchargé
   tant que le visiteur n'a pas choisi la visite.
   1. Contenu des lieux       4. Interface (HUD, panneaux, tutoriel)
   2. Carte et dessin         5. Déplacements et chemins
   3. Ouverture / fermeture   6. Rendu
   ===================================================================== */
(() => {
'use strict';

const K = window.BKOS;
if(!K) return;
const { store, esc } = K;
const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

const T = 32, W = 28, H = 24;
const ROADS_H = [11, 21];   // chaque route fait deux tuiles de haut
const ROAD_V = 13;                  // et deux de large

/* ---------- 1. Contenu des lieux ----------
   tag : ce que le lieu présente, en un mot, affiché au-dessus du bâtiment
   html : le contenu ; clair : l'explication pour les non-informaticiens */
const bar = (label, v, note = '') =>
  `<div class="wd-bar"><span>${label}${note ? ` <small>${note}</small>` : ''}</span><i><b style="width:${v}%"></b></i></div>`;
const gloss = (rows) => `<dl class="wd-gloss">${rows.map(([t, d]) => `<dt>${t}</dt><dd>${d}</dd>`).join('')}</dl>`;

const EXHIBITS = [
  { id: 'maison', kind: 'house', name: 'Chez Billal', tag: 'Qui suis-je ?', sub: 'Sevran (93) · Île-de-France', ico: '🏠', section: 'top',
    x: 27, y: 14, w: 6, h: 6, wall: '#e3d3b4', roof: '#b4493a', sign: 'CHEZ BILLAL',
    html: `<p class="wd-lead">Je m'appelle <b>Billal Kaamouchi</b>. Je suis en 2<sup>e</sup> année de <b>BTS SIO, option SISR</b>, au lycée Voillaume d'Aulnay-sous-Bois.</p>
      <ul class="wd-facts">
        <li><span>📍</span><span>J'habite à Sevran (93), en Île-de-France.</span></li>
        <li><span>🚗</span><span>Permis B et véhicule personnel.</span></li>
        <li><span>🏅</span><span>2 certifications Cisco, 4 projets réalisés, 3 langues parlées.</span></li>
      </ul>`,
    clair: "Mon futur métier, en une phrase : faire en sorte que les ordinateurs, le réseau et la connexion internet d'une entreprise fonctionnent bien, et en sécurité.",
    actions: [{ label: '✉️ Me contacter', app: 'contact' }, { label: '📄 Voir mon CV', app: 'cv' }] },

  { id: 'serveurs', kind: 'dc', name: 'Salle des serveurs', tag: 'Compétences', sub: 'ce que je sais faire', ico: '🖧', section: 'competences',
    x: 13, y: 14, w: 6, h: 6, wall: '#3a4252', roof: '#262c38', sign: 'SERVEURS',
    html: `<p>Quatre domaines, travaillés en cours, en labo virtuel et en autoformation. Les jauges indiquent mon niveau estimé.</p>
      <div class="wd-skills">
        <div><h3>🖧 Systèmes &amp; réseaux</h3>${bar('Windows Server / Active Directory', 75)}${bar('Réseau TCP/IP et adressage', 85)}${bar('Linux', 65)}</div>
        <div><h3>🛡️ Cybersécurité</h3>${bar('Sécurité réseau', 70)}${bar('Ethical hacking (bases)', 60)}${bar('Labs TryHackMe', 65)}</div>
        <div><h3>⌨️ Développement &amp; bases de données</h3>${bar('Java', 70)}${bar('SQL', 60)}${bar('HTML / CSS / JavaScript', 55)}</div>
        <div><h3>🔧 Matériel &amp; assistance</h3>${bar('Montage de PC', 90)}${bar('Diagnostic de pannes', 80)}${bar('Aide aux utilisateurs', 75)}</div>
      </div>`,
    clair: gloss([
      ['Active Directory', "l'annuaire qui gère les comptes, les mots de passe et les droits des employés d'une entreprise."],
      ['TCP/IP', "les règles qui permettent aux ordinateurs de se parler, avec une « adresse » pour chacun."],
      ['VLAN', "découper un même réseau en plusieurs réseaux séparés, par exemple « invités » et « employés »."],
      ['DHCP / DNS', "donner automatiquement une adresse à chaque appareil, et traduire un nom de site en adresse."],
      ['Virtualisation', "faire tourner plusieurs ordinateurs « virtuels » sur une seule vraie machine."]
    ]),
    actions: [{ label: '▶_ Essayer le terminal', app: 'terminal' }, { label: '🖧 Calculateur IP', app: 'subnet' }] },

  { id: 'netscan', kind: 'lab', name: 'Labo NetScan', tag: 'Projet phare', sub: 'en ligne · BTS SIO', ico: '📡', section: 'projets',
    x: 36, y: 14, w: 8, h: 6, wall: '#16202c', roof: '#0e151d', sign: 'NETSCAN',
    html: `<p class="wd-lead"><b>NetScan, le « Photomath du réseau ».</b> On photographie un switch, un routeur ou un schéma de TP : l'application dessine le schéma réseau avec le nom des ports, propose la configuration, pose le diagnostic et explique son raisonnement étape par étape.</p>
      <div class="wd-shots">
        <img src="img/projets/netscan-schema.jpg" alt="Écran de NetScan : schéma réseau généré à partir d'une photo" width="546" height="1092" loading="lazy" decoding="async">
        <img src="img/projets/netscan-diagnostic.jpg" alt="Écran de NetScan : diagnostic de la configuration" width="546" height="1092" loading="lazy" decoding="async">
      </div>
      <ul class="wd-facts">
        <li><span>🗺️</span><span><b>Schéma</b> : les ports sont nommés à chaque bout des câbles.</span></li>
        <li><span>⚙️</span><span><b>Configuration</b> : lue sur la photo ou proposée, avec les explications.</span></li>
        <li><span>🩺</span><span><b>Diagnostic</b> : ce qui manque, ce qui est faux, comment corriger.</span></li>
        <li><span>📄</span><span>Calcul IP et export du compte rendu de TP en PDF ou Word.</span></li>
      </ul>
      <p class="wd-tags">JavaScript · API Claude · Cloudflare Workers · Stripe · PWA</p>`,
    clair: "Comme l'appli Photomath qui résout un exercice de maths à partir d'une photo : ici, on photographie du matériel réseau et l'appli explique comment le brancher et le configurer. Le site est en ligne, vous pouvez l'essayer.",
    actions: [{ label: 'Essayer NetScan ↗', href: 'https://grfz9.github.io/NetScan/' }, { label: '📡 Fiche détaillée', app: 'proj-netscan' }, { label: 'Code source ↗', href: 'https://github.com/grfz9/NetScan' }] },

  { id: 'cisco', kind: 'tower', name: 'Tour Cisco', tag: 'Certifications', sub: 'Cisco Networking Academy', ico: '🛡️', section: 'certifications',
    x: 17, y: 1, w: 4, h: 8, wall: '#2a5d9f', roof: '#1b3f6e', sign: 'CISCO',
    html: `<p>Deux certifications obtenues à la <b>Cisco Networking Academy</b>, vérifiables en ligne :</p>
      <div class="wd-badges">
        <a href="https://www.credly.com/badges/1866a347-dddb-42da-af25-bceb4869fcae/public_url" target="_blank" rel="noopener"><span>🛡️</span><span><b>Introduction to Cybersecurity</b><small>vérifier le badge ↗</small></span></a>
        <a href="https://www.credly.com/badges/05a6007b-a505-4af3-9598-4345756c97c1/public_url" target="_blank" rel="noopener"><span>⚡</span><span><b>Ethical Hacker</b><small>vérifier le badge ↗</small></span></a>
      </div>`,
    clair: "Cisco est le n° 1 mondial du matériel réseau, et sa Networking Academy forme et certifie dans le monde entier. « Ethical Hacker » : apprendre comment attaquent les pirates, pour savoir mieux protéger une entreprise.",
    actions: [] },

  { id: 'lycee', kind: 'school', name: 'Lycée Voillaume', tag: 'Formation', sub: 'Aulnay-sous-Bois', ico: '🎓', section: 'parcours',
    x: 4, y: 3, w: 10, h: 6, wall: '#d8c3a0', roof: '#5b6b8a', sign: 'LYCÉE VOILLAUME',
    html: `<ol class="wd-time">
        <li><small>2025 – aujourd'hui</small><b>BTS SIO, option SISR</b><span>Administration de serveurs (Windows Server, Linux), configuration de réseaux, virtualisation et bases de la cybersécurité.</span></li>
        <li><small>2023</small><b>Baccalauréat STI2D</b><span>Sciences et technologies de l'industrie et du développement durable.</span></li>
      </ol>`,
    clair: `BTS SIO veut dire « Services informatiques aux organisations » : un diplôme bac+2, en deux ans. L'option SISR forme aux réseaux, aux serveurs et à la sécurité.`,
    actions: [] },

  { id: 'iut', kind: 'school', name: 'IUT de Montreuil', tag: 'Formation', sub: '1re année de BUT Informatique', ico: '🏛️', section: 'parcours',
    x: 28, y: 3, w: 10, h: 6, wall: '#cfd6de', roof: '#3f6f73', sign: 'IUT MONTREUIL',
    html: `<ol class="wd-time">
        <li><small>2024 – juin 2025</small><b>1<sup>re</sup> année de BUT Informatique</b><span>Programmation en Java, conception de bases de données (JMerise, PhpMyAdmin) et création de sites web.</span></li>
      </ol>
      <p>Deux projets en sont sortis :</p>
      <ul class="wd-facts">
        <li><span>♟️</span><span><b>Un Puissance 4 en Java</b>, avec une logique de jeu complète. Il est jouable ici, contre une petite intelligence artificielle.</span></li>
        <li><span>🌐</span><span><b>Un site vitrine sous Wix Studio</b> : conception, design adapté au mobile et mise en ligne.</span></li>
      </ul>`,
    clair: "Le BUT Informatique est un diplôme universitaire en trois ans, très tourné vers la programmation. J'en ai suivi la première année avant de rejoindre le BTS SIO.",
    actions: [{ label: '♟️ Jouer au Puissance 4', app: 'puissance4' }, { label: 'Fiche Puissance 4', app: 'proj-puissance4' }, { label: '🌐 Fiche site Wix', app: 'proj-wix' }] },

  { id: 'atelier', kind: 'shop', name: 'Atelier PC', tag: 'Projet perso', sub: 'depuis 2022', ico: '🔧', section: 'projets',
    x: 4, y: 14, w: 6, h: 6, wall: '#c9b08a', roof: '#7a4b2a', sign: 'ATELIER PC',
    html: `<p>Depuis 2022, je monte, répare et fais évoluer des ordinateurs pour mon entourage : assemblage, installation de Windows et des pilotes, réglages du BIOS/UEFI, recherche de pannes.</p>
      <p>Ma méthode : isoler le problème, tester, et ne changer qu'une seule chose à la fois.</p>`,
    clair: "Monter un PC, c'est choisir et brancher soi-même chaque pièce (processeur, mémoire, carte graphique…), puis installer le système. Le BIOS/UEFI est le petit programme qui démarre l'ordinateur.",
    actions: [{ label: '🔧 Fiche montage PC', app: 'proj-montage' }] },

  { id: 'arcade', kind: 'arcade', name: "Salle d'arcade", tag: 'Mini-applis', sub: 'à essayer dans le navigateur', ico: '🕹️', section: 'labo',
    x: 13, y: 33, w: 8, h: 6, wall: '#2b1d3f', roof: '#1a1027', sign: 'ARCADE',
    html: `<p>Ces programmes tournent directement dans votre navigateur. Je les ai codés moi-même pour ce portfolio :</p>
      <ul class="wd-facts">
        <li><span>▶_</span><span><b>Terminal</b> : une fenêtre de commandes comme sur un serveur. Tapez <code>help</code> pour commencer.</span></li>
        <li><span>🖧</span><span><b>Calculateur IP</b> : découpe un réseau en sous-réseaux, un calcul de tous les jours en SISR.</span></li>
        <li><span>♟️</span><span><b>Puissance 4</b> contre une intelligence artificielle, en 3 niveaux.</span></li>
        <li><span>👾</span><span><b>Space Invaders</b>, pour la pause.</span></li>
      </ul>`,
    clair: "Un terminal est une fenêtre où l'on tape des commandes au lieu de cliquer : c'est l'outil de base pour administrer un serveur à distance.",
    actions: [{ label: '▶_ Terminal', app: 'terminal' }, { label: '🖧 Calculateur IP', app: 'subnet' }, { label: '♟️ Puissance 4', app: 'puissance4' }, { label: '👾 Space Invaders', app: 'invaders' }] },

  { id: 'dhl', kind: 'warehouse', name: 'Entrepôt DHL', tag: 'Expérience', sub: 'Tremblay-en-France', ico: '📦', section: 'parcours',
    x: 34, y: 24, w: 10, h: 6, wall: '#f2c230', roof: '#c8202f', sign: 'DHL',
    html: `<ol class="wd-time">
        <li><small>Mai – juin 2024</small><b>Stage : technicien de maintenance</b><span>Entretien des machines, dépannage et amélioration des équipements de production. Un vrai apprentissage du diagnostic méthodique.</span></li>
      </ol>`,
    clair: "Un technicien de maintenance garde les machines en état de marche et les répare quand elles tombent en panne. C'est la même logique que pour un réseau : observer, trouver la cause, corriger.",
    actions: [] },

  { id: 'chantier', kind: 'site', name: 'Chantier Moncocol', tag: 'Expérience', sub: 'Aubervilliers', ico: '🚧', section: 'parcours',
    x: 4, y: 25, w: 9, h: 5, sign: 'CHANTIER',
    html: `<ol class="wd-time">
        <li><small>Juillet – août 2026</small><b>Manœuvre (intérim)</b><span>Ouvrier polyvalent sur des chantiers de voirie et de travaux routiers : maçonnerie, conduite d'engins.</span></li>
      </ol>`,
    clair: "Un emploi d'été hors de l'informatique, où comptent la rigueur, la sécurité et le travail en équipe.",
    actions: [] },

  { id: 'bureau', kind: 'office', name: "Bureau d'études", tag: 'Expérience', sub: 'Bobigny', ico: '📐', section: 'parcours',
    x: 26, y: 33, w: 6, h: 6, wall: '#b9c4cf', roof: '#4b5563', sign: "BUREAU D'ÉTUDES",
    html: `<ol class="wd-time">
        <li><small>2019</small><b>Stage de découverte : ingénierie du bâtiment</b><span>Conception, planification et suivi de travaux de construction et de rénovation.</span></li>
      </ol>`,
    clair: "Mon tout premier contact avec le monde de l'entreprise.",
    actions: [] },

  { id: 'langues', kind: 'sign', name: 'Panneau des langues', tag: 'Langues', sub: '3 langues', ico: '🗣️', section: 'certifications',
    x: 28, y: 26, w: 3, h: 2,
    html: `<div class="wd-skills one">${bar('Français', 100, 'C2 · langue maternelle')}${bar('Arabe', 75, 'B2 · avancé')}${bar('Anglais', 55, 'B1 · intermédiaire')}</div>`,
    clair: "Les niveaux vont de A1 (débutant) à C2 (maîtrise complète). B1 en anglais : je comprends la documentation technique et je me débrouille à l'oral.",
    actions: [] },

  { id: 'cv', kind: 'library', name: 'Bibliothèque', tag: 'Mon CV', sub: 'tout mon parcours sur une page', ico: '📄', section: 'top',
    x: 4, y: 33, w: 8, h: 6, wall: '#e6dcc8', roof: '#6b3f2a', sign: 'BIBLIOTHÈQUE',
    html: `<p>Mon CV résume tout ce que vous venez de voir sur une seule page, au format PDF : à lire ici, ou à télécharger pour le garder.</p>`,
    clair: "Le PDF s'ouvre dans une fenêtre, sans rien installer.",
    actions: [{ label: '📄 Lire le CV', app: 'cv' }, { label: '⬇ Télécharger (PDF)', href: K.profile.cv, download: true }] },

  { id: 'poste', kind: 'post', name: 'Bureau de poste', tag: 'Contact', sub: 'pour me joindre', ico: '✉️', section: 'contact',
    x: 34, y: 33, w: 10, h: 6, wall: '#f4d35e', roof: '#1f4e8c', sign: 'POSTE · CONTACT',
    html: `<p class="wd-lead">Une question, un projet ? Écrivez-moi ou appelez-moi.</p>
      <div class="wd-badges">
        <a href="mailto:${esc(K.profile.mail)}"><span>✉️</span><span><b>${esc(K.profile.mail)}</b><small>écrire un e-mail</small></span></a>
        <a href="tel:${esc(K.profile.tel.replace(/\s/g, ''))}"><span>☎️</span><span><b>${esc(K.profile.tel)}</b><small>appeler</small></span></a>
      </div>`,
    clair: "Le bouton « Écrire un message » prépare l'e-mail dans votre messagerie : rien ne passe par un serveur intermédiaire.",
    actions: [{ label: '✉️ Écrire un message', app: 'contact' }, { label: "📋 Copier l'adresse e-mail", copy: K.profile.mail }] }
];

// ordre de la visite guidée : du plus important au moins important pour un recruteur
const exhibitById = id => EXHIBITS.find(p => p.id === id);
const PLACES = [
  { id:'accueil', kind:'office', name:'Accueil & profil', tag:'Accueil', sub:'Présentation, CV et coordonnées', ico:'01', section:'top', x:3,y:3,w:8,h:6,wall:'#d3d9dc',roof:'#34485c',sign:'ACCUEIL', exhibits:['maison','cv','langues','poste'], intro:"Bienvenue. Je vous présente le profil de Billal, son parcours en BTS SIO SISR, son CV et ses coordonnées. Choisissez un espace d’exposition." },
  { id:'competences', kind:'dc', name:'Mes compétences', tag:'Compétences', sub:'Systèmes, réseaux et certifications', ico:'02', section:'competences', x:17,y:3,w:8,h:6,wall:'#60758a',roof:'#24394b',sign:'COMPÉTENCES', exhibits:['serveurs','cisco'], intro:"Découvrez les compétences techniques de Billal : administration système, réseaux, cybersécurité, développement et assistance informatique. Les certifications Cisco sont également présentées ici." },
  { id:'projets', kind:'lab', name:'Mes projets', tag:'Projets', sub:'Réalisations et démonstrations', ico:'03', section:'projets', x:3,y:14,w:8,h:6,wall:'#43566a',roof:'#182837',sign:'PROJETS', exhibits:['netscan','atelier','iut','arcade'], intro:"Cette galerie présente les réalisations de Billal : NetScan, montage et diagnostic de PC, projets de développement et démonstrations interactives. Sélectionnez une exposition pour en savoir plus." },
  { id:'experiences', kind:'office', name:'Mes expériences', tag:'Expériences', sub:'Formations et parcours professionnel', ico:'04', section:'parcours', x:17,y:14,w:8,h:6,wall:'#c0b9a7',roof:'#485464',sign:'EXPÉRIENCES', exhibits:['lycee','iut','dhl','chantier','bureau'], intro:"Je vous invite à découvrir le parcours de formation de Billal et ses expériences professionnelles, de la maintenance industrielle aux travaux publics." }
];
const TOUR = PLACES.map(p => p.id);
const byId = (id) => PLACES.find(p => p.id === id);

// point d'interaction : devant la porte (en bas, au centre)
PLACES.forEach(p => {
  p.doorX = p.x + Math.floor(p.w / 2);
  p.doorY = p.y + p.h;
  p.ix = (p.doorX + .5) * T;
  p.iy = (p.doorY + .55) * T;
});

/* ---------- 2. Carte et dessin ---------- */
function rng(seed){
  return () => {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

let cache = null;
// 0 herbe · 1 route · 2 chemin · 3 eau · 4 bâtiment · 5 arbre · 6 décor bloquant · 7 décor praticable
function build(){
  if(cache) return cache;
  const rand = rng(2027);
  const g = new Uint8Array(W * H);
  const at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? 5 : g[y * W + x];
  const set = (x, y, v) => { if(x >= 0 && y >= 0 && x < W && y < H) g[y * W + x] = v; };

  ROADS_H.forEach(ry => { for(let x = 1; x < W - 1; x++){ set(x, ry, 1); set(x, ry + 1, 1); } });
  for(let y = 1; y < H - 1; y++){ set(ROAD_V, y, 1); set(ROAD_V + 1, y, 1); }
  PLACES.forEach(p => {
    for(let y = p.y; y < p.y + p.h; y++) for(let x = p.x; x < p.x + p.w; x++) set(x, y, p.kind === 'sign' ? 7 : 4);
    if(p.kind === 'sign') set(p.x + 1, p.y + 1, 6);
    // chemin de la porte jusqu'à la route la plus proche en dessous
    const road = ROADS_H.find(r => r >= p.doorY);
    for(let y = p.doorY; y < road; y++) if(at(p.doorX, y) === 0) set(p.doorX, y, 2);
  });
  const start = PLACES[0];
  const reserved = (x, y) => {
    for(let j = -1; j <= 1; j++) for(let i = -1; i <= 1; i++){ const v = at(x + i, y + j); if(v === 1 || v === 2 || v === 4 || v === 7) return true; }
    return Math.abs(x - start.doorX) < 3 && y >= start.doorY && y < start.doorY + 3;
  };
  for(let y = 0; y < H; y++) for(let x = 0; x < W; x++){
    if(g[y * W + x] !== 0) continue;
    const border = x === 0 || y === 0 || x === W - 1 || y === H - 1;
    const edge = x < 3 || y < 1 || x > W - 4 || y > H - 3;
    if(border || (!reserved(x, y) && rand() < (edge ? .45 : .08))) set(x, y, 5);
  }
  const flowers = [];
  for(let y = 0; y < H; y++) for(let x = 0; x < W; x++)
    if(g[y * W + x] === 0 && rand() < .07) flowers.push([x * T + 4 + rand() * 24, y * T + 4 + rand() * 24, rand()]);

  // sur mobile, une échelle 1 suffit et économise la mémoire
  const scale = window.innerWidth < 700 ? 1 : Math.min(1.5, window.devicePixelRatio || 1);
  const off = document.createElement('canvas');
  off.width = W * T * scale; off.height = H * T * scale;
  const c = off.getContext('2d');
  c.scale(scale, scale);
  paint(c, g, at, rand, flowers);
  cache = { grid: g, at, off, scale };
  return cache;
}

function paint(c, g, at, rand, flowers){
  for(let y = 0; y < H; y++) for(let x = 0; x < W; x++){
    c.fillStyle = (x * 7 + y * 13) % 5 === 0 ? '#2f6a3c' : (x + y) % 2 ? '#356f41' : '#33703f';
    c.fillRect(x * T, y * T, T, T);
  }
  c.fillStyle = '#3f8150';
  for(let i = 0; i < 1100; i++){ const x = rand() * W * T, y = rand() * H * T; c.fillRect(x, y, 2, 4); }
  const fcol = ['#f2e9d0', '#f0c75e', '#e9879a', '#a9c7f5'];
  flowers.forEach(([x, y, r]) => {
    if(at(Math.floor(x / T), Math.floor(y / T)) !== 0) return;
    c.fillStyle = fcol[Math.floor(r * fcol.length)]; c.fillRect(x, y, 3, 3);
    c.fillStyle = '#ffffff55'; c.fillRect(x + 1, y + 1, 1, 1);
  });
  for(let y = 0; y < H; y++) for(let x = 0; x < W; x++){
    const v = g[y * W + x];
    if(v === 1){ c.fillStyle = '#3b404b'; c.fillRect(x * T, y * T, T, T); }
    if(v === 2){ c.fillStyle = '#c4a675'; c.fillRect(x * T, y * T, T, T); c.fillStyle = '#b39463'; c.fillRect(x * T + 4, y * T + 6, 6, 4); c.fillRect(x * T + 18, y * T + 20, 7, 4); }
  }
  c.fillStyle = '#4a505d';
  ROADS_H.forEach(ry => { c.fillRect(T, ry * T, (W - 2) * T, 2); c.fillRect(T, (ry + 2) * T - 2, (W - 2) * T, 2); });
  c.fillStyle = '#e6d28a';
  ROADS_H.forEach(ry => { for(let x = 1; x < W - 1; x++){ if(x === ROAD_V || x === ROAD_V + 1) continue; c.fillRect(x * T + 6, (ry + 1) * T - 1, 18, 3); } });
  for(let y = 1; y < H - 1; y++){ if(ROADS_H.some(r => y === r || y === r + 1)) continue; c.fillRect((ROAD_V + 1) * T - 1, y * T + 6, 3, 18); }
  ROADS_H.forEach(ry => {
    for(let x = 3; x < W - 3; x += 6){
      if(at(x, ry - 1) !== 0) continue;
      c.fillStyle = '#00000033'; c.fillRect(x * T + 14, ry * T - 4, 8, 3);
      c.fillStyle = '#2b2f38'; c.fillRect(x * T + 15, ry * T - 26, 3, 24);
      c.fillStyle = '#ffe6a3'; c.fillRect(x * T + 12, ry * T - 30, 9, 5);
    }
  });
  PLACES.forEach(p => drawPlace(c, p));
  for(let y = 0; y < H; y++) for(let x = 0; x < W; x++) if(g[y * W + x] === 5) tree(c, x * T, y * T, rand);
}

function tree(c, x, y, rand){
  const s = .85 + rand() * .3, cx = x + 16, cy = y + 12;
  c.fillStyle = '#00000038'; c.beginPath(); c.ellipse(cx + 2, y + 27, 11 * s, 4, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#5b3a22'; c.fillRect(cx - 2, y + 16, 5, 11);
  c.fillStyle = rand() < .5 ? '#1f5130' : '#235a33'; c.beginPath(); c.arc(cx, cy, 12 * s, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#2e7240'; c.beginPath(); c.arc(cx - 3, cy - 3, 8 * s, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#3e8a4f'; c.beginPath(); c.arc(cx - 5, cy - 6, 3.5 * s, 0, Math.PI * 2); c.fill();
}

function label(c, text, cx, y, bg = '#11161f', fg = '#f4f1e8'){
  c.font = 'bold 10px "JetBrains Mono", ui-monospace, monospace';
  const w = Math.ceil(c.measureText(text).width) + 12;
  c.fillStyle = '#00000055'; c.fillRect(cx - w / 2 + 2, y + 2, w, 15);
  c.fillStyle = bg; c.fillRect(cx - w / 2, y, w, 15);
  c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(text, cx, y + 8);
  c.textAlign = 'left'; c.textBaseline = 'alphabetic';
}

function drawPlace(c, p){
  const x = p.x * T, y = p.y * T, w = p.w * T, h = p.h * T, cx = x + w / 2, dx = p.doorX * T;
  if(p.kind === 'sign'){
    c.fillStyle = '#00000040'; c.fillRect(x + 10, y + 58, w - 14, 5);
    c.fillStyle = '#6b4526'; c.fillRect(x + 20, y + 30, 5, 30); c.fillRect(w + x - 25, y + 30, 5, 30);
    c.fillStyle = '#8a5a33'; c.fillRect(x + 6, y + 8, w - 12, 30);
    c.fillStyle = '#a7703f'; c.fillRect(x + 8, y + 10, w - 16, 26);
    c.font = 'bold 9px "JetBrains Mono", monospace'; c.textAlign = 'center';
    c.fillStyle = '#2a1a0d'; c.fillText('FR · AR · EN', cx, y + 22);
    c.fillText('C2  B2  B1', cx, y + 32); c.textAlign = 'left';
    return;
  }
  if(p.kind === 'site'){
    c.fillStyle = '#7c5b3b'; c.fillRect(x, y, w, h);
    c.fillStyle = '#6a4c30';
    for(let i = 0; i < 30; i++) c.fillRect(x + (i * 53) % (w - 8), y + (i * 37) % (h - 6), 8, 4);
    c.fillStyle = '#00000040'; c.fillRect(x + 40, y + 96, 74, 8);
    c.fillStyle = '#f0b429'; c.fillRect(x + 40, y + 62, 56, 34); c.fillRect(x + 62, y + 44, 30, 22);
    c.fillStyle = '#9fd3f0'; c.fillRect(x + 68, y + 49, 18, 12);
    c.fillStyle = '#2b2f38'; c.fillRect(x + 36, y + 92, 64, 10);
    c.strokeStyle = '#f0b429'; c.lineWidth = 6; c.beginPath(); c.moveTo(x + 96, y + 66); c.lineTo(x + 130, y + 40); c.lineTo(x + 150, y + 70); c.stroke();
    c.fillStyle = '#d99a1c'; c.fillRect(x + 142, y + 66, 18, 12);
    c.fillStyle = '#c9a56b'; c.beginPath(); c.ellipse(x + 220, y + 110, 40, 20, 0, Math.PI, 0); c.fill();
    [[x + 190, y + 40], [x + 230, y + 50], [x + 260, y + 30]].forEach(([a, b]) => {
      c.fillStyle = '#ff7a1a'; c.beginPath(); c.moveTo(a, b + 16); c.lineTo(a + 6, b); c.lineTo(a + 12, b + 16); c.fill();
      c.fillStyle = '#fff'; c.fillRect(a + 3, b + 8, 6, 2);
    });
    for(let i = 0; i < p.w; i++){
      [y, y + h - 8].forEach((by, k) => {
        if(k === 1 && p.x + i === p.doorX) return;
        c.fillStyle = (i % 2) ? '#f4f1e8' : '#e8541e'; c.fillRect(x + i * T, by, T, 8);
      });
    }
    for(let j = 0; j < p.h; j++){ c.fillStyle = (j % 2) ? '#f4f1e8' : '#e8541e'; c.fillRect(x, y + j * T, 8, T); c.fillRect(x + w - 8, y + j * T, 8, T); }
    label(c, p.sign, cx, y + h + 6, '#e8541e', '#fff');
    return;
  }
  const roofH = p.kind === 'tower' ? 40 : Math.min(h * .45, 84);
  c.fillStyle = '#00000045'; c.fillRect(x + 8, y + 10, w, h);
  c.fillStyle = p.wall; c.fillRect(x, y + roofH - 6, w, h - roofH + 6);
  c.fillStyle = '#00000022'; c.fillRect(x, y + h - 6, w, 6);
  c.fillStyle = p.roof; c.fillRect(x - 4, y, w + 8, roofH);
  c.fillStyle = '#ffffff14'; for(let i = 6; i < roofH; i += 8) c.fillRect(x - 4, y + i, w + 8, 2);
  c.fillStyle = '#00000030'; c.fillRect(x - 4, y + roofH - 4, w + 8, 4);
  if(p.kind === 'tower'){
    c.fillStyle = '#c8d3e0'; c.fillRect(cx - 1, y - 26, 3, 28);
    c.fillStyle = '#ff5f56'; c.fillRect(cx - 3, y - 30, 7, 5);
    c.strokeStyle = '#c8d3e0'; c.lineWidth = 2;
    [10, 18].forEach(r => { c.beginPath(); c.arc(cx, y - 24, r, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); });
  }
  if(p.kind === 'dc' || p.kind === 'lab'){
    c.fillStyle = '#ffffff10'; for(let i = 10; i < w - 10; i += 22) c.fillRect(x + i, y + 10, 12, roofH - 22);
    c.fillStyle = '#7fb6ff55'; c.fillRect(x + 12, y + 14, 10, 6);
  }
  if(p.kind === 'library'){
    c.fillStyle = '#f4ecdc';
    for(let i = 14; i < w - 14; i += 30){ if(Math.abs(x + i + 5 - (dx + 16)) < 24) continue; c.fillRect(x + i, y + roofH, 10, h - roofH - 6); }
  }
  if(p.kind === 'post'){
    // enveloppe sur le mur
    c.fillStyle = '#fff'; c.fillRect(x + 18, y + roofH + 12, 34, 22);
    c.strokeStyle = '#1f4e8c'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(x + 18, y + roofH + 12); c.lineTo(x + 35, y + roofH + 26); c.lineTo(x + 52, y + roofH + 12); c.stroke();
    // boîte aux lettres
    c.fillStyle = '#00000040'; c.fillRect(x + w + 8, y + h - 4, 18, 4);
    c.fillStyle = '#f4d35e'; c.fillRect(x + w + 6, y + h - 30, 18, 26);
    c.fillStyle = '#1f4e8c'; c.fillRect(x + w + 9, y + h - 24, 12, 3);
  }
  const neon = { lab: '#2ee6b6', dc: '#6fb3ff', arcade: '#ff5fd2', post: '#bfe0ff' }[p.kind] || '#a9d6f2';
  const wy0 = y + roofH + 8, wy1 = y + h - 34;
  if(p.kind !== 'library' && p.kind !== 'post'){
    for(let wy = wy0; wy <= wy1; wy += 26){
      for(let wx = x + 10; wx < x + w - 20; wx += 26){
        if(Math.abs(wx + 8 - (dx + 16)) < 22) continue;
        c.fillStyle = '#00000040'; c.fillRect(wx - 2, wy - 2, 20, 18);
        c.fillStyle = neon; c.fillRect(wx, wy, 16, 14);
        c.fillStyle = '#ffffff55'; c.fillRect(wx + 2, wy + 2, 5, 4);
      }
    }
  }
  if(p.kind === 'post'){
    for(let wx = x + w - 70; wx < x + w - 20; wx += 26){
      c.fillStyle = '#00000040'; c.fillRect(wx - 2, wy0 + 2, 20, 18);
      c.fillStyle = neon; c.fillRect(wx, wy0 + 4, 16, 14);
    }
  }
  if(p.kind === 'warehouse'){
    c.fillStyle = '#8b8f98'; c.fillRect(x + 14, y + h - 46, 52, 46); c.fillRect(x + w - 66, y + h - 46, 52, 46);
    c.fillStyle = '#6f737c'; for(let i = 0; i < 46; i += 7){ c.fillRect(x + 14, y + h - 46 + i, 52, 2); c.fillRect(x + w - 66, y + h - 46 + i, 52, 2); }
  }
  c.fillStyle = '#3d2a1e'; c.fillRect(dx + 7, y + h - 30, 18, 30);
  c.fillStyle = '#5a3e2b'; c.fillRect(dx + 9, y + h - 28, 14, 28);
  c.fillStyle = '#e6c46a'; c.fillRect(dx + 19, y + h - 15, 3, 3);
  const dark = p.kind === 'lab' || p.kind === 'arcade';
  label(c, p.sign, cx, y + roofH - 26, dark ? '#0c1a24' : '#11161f', p.kind === 'arcade' ? '#ff5fd2' : p.kind === 'lab' ? '#2ee6b6' : '#f4f1e8');
}

const walkable = (tx, ty) => { const v = build().at(tx, ty); return v < 3 || v === 7; };
function solidAt(px, py){ return !walkable(Math.floor(px / T), Math.floor(py / T)); }

// plus court chemin sur la grille (4 directions), du point (sx, sy) à la tuile (gx, gy)
function findPath(sx, sy, gx, gy){
  if(!walkable(gx, gy)) return null;
  const prev = new Int32Array(W * H).fill(-1);
  const start = sy * W + sx, goal = gy * W + gx;
  const q = [start]; prev[start] = start;
  for(let i = 0; i < q.length; i++){
    const cur = q[i];
    if(cur === goal) break;
    const cx = cur % W, cy = (cur - cx) / W;
    for(const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){
      const nx = cx + ox, ny = cy + oy, n = ny * W + nx;
      if(nx < 0 || ny < 0 || nx >= W || ny >= H || prev[n] !== -1 || !walkable(nx, ny)) continue;
      prev[n] = cur; q.push(n);
    }
  }
  if(prev[goal] === -1) return null;
  const path = [];
  for(let n = goal; n !== start; n = prev[n]) path.push([n % W, Math.floor(n / W)]);
  return path.reverse();
}
// tuile praticable la plus proche d'une tuile donnée (clic sur un arbre, sur l'eau…)
function nearestWalkable(tx, ty){
  for(let r = 0; r < 6; r++)
    for(let j = -r; j <= r; j++) for(let i = -r; i <= r; i++){
      if(Math.max(Math.abs(i), Math.abs(j)) !== r) continue;
      if(walkable(tx + i, ty + j)) return [tx + i, ty + j];
    }
  return null;
}

/* ---------- 3. Ouverture / fermeture ---------- */
let S = null;   // état de la partie en cours, null quand le village est fermé

function open(){
  if(S) return;
  const world = build();
  const root = document.createElement('div');
  root.id = 'world';
  root.className = 'wd';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  root.setAttribute('aria-label', 'Portfolio de Billal Kaamouchi, visite interactive');
  root.innerHTML = `
    <canvas class="wd-cv" tabindex="0" role="img"
      aria-label="Un espace d’exposition en pixel art : chaque bâtiment présente une partie du parcours de Billal. Le bouton « Tous les lieux » donne accès à tous les textes."></canvas>
    <header class="wd-top">
      <div class="wd-brand"><b>Billal Kaamouchi</b><small>portfolio · BTS SIO SISR</small></div>
      <div class="wd-prog" aria-live="polite"><span id="wd-count"></span><i aria-hidden="true"><b id="wd-progbar"></b></i></div>
      <nav class="wd-tools" aria-label="Menu de la visite">
        <button type="button" class="wd-tool" id="wd-places"><span aria-hidden="true">🧭</span> <span class="wd-l">Tous les lieux</span></button>
        <button type="button" class="wd-tool" id="wd-help" aria-label="Aide : comment jouer"><span aria-hidden="true">?</span> <span class="wd-l">Aide</span></button>
        <button type="button" class="wd-tool" id="wd-settings" aria-label="Thèmes et effets" title="Thèmes et effets">◐</button>
        <button type="button" class="wd-tool wd-classic" id="wd-classic"><span aria-hidden="true">📄</span> Version classique</button>
      </nav>
    </header>
    <div class="wd-goal" id="wd-goal">
      <div class="wd-goal-t"><small id="wd-goal-k">Prochaine étape</small><b id="wd-goal-name"></b></div>
      <button type="button" class="wd-go" id="wd-go">Y aller <span aria-hidden="true">➜</span></button>
    </div>
    <button type="button" class="wd-enter" id="wd-enter" hidden></button>
    <canvas class="wd-mini" aria-hidden="true"></canvas>
    <div class="wd-pad" aria-hidden="true">
      <button type="button" tabindex="-1" data-dir="up">▲</button><button type="button" tabindex="-1" data-dir="left">◀</button>
      <button type="button" tabindex="-1" data-dir="down">▼</button><button type="button" tabindex="-1" data-dir="right">▶</button>
    </div>
    <section class="wd-panel" id="wd-panel" role="dialog" aria-labelledby="wd-p-title" hidden></section>
    <p class="wd-sr" aria-live="polite" id="wd-live"></p>`;
  document.body.appendChild(root);

  // le reste de la page devient inerte : clavier et lecteurs d'écran restent dans le village
  const keep = new Set(['world', 'win-layer', 'win-overlay']);
  const inerted = [...document.body.children].filter(el => !keep.has(el.id) && !el.classList.contains('toast') && !el.classList.contains('cmdk') && !el.inert && el.tagName !== 'SCRIPT');
  inerted.forEach(el => { el.inert = true; });
  document.body.classList.add('in-world');

  const seen = new Set(store.get('expo.vus', []).filter(id => byId(id)));
  const saved = store.get('expo.pos', null);
  const home = PLACES[0];
  const player = { x: home.ix, y: home.iy + 34, dir: 'down', step: 0, moving: false };
  if(saved && walkable(Math.floor(saved.x / T), Math.floor((saved.y - 4) / T))){ player.x = saved.x; player.y = saved.y; }

  S = {
    root, world, seen, player,
    cv: $('.wd-cv', root), mini: $('.wd-mini', root), panel: $('#wd-panel', root),
    enter: $('#wd-enter', root), live: $('#wd-live', root),
    keys: new Set(), route: null, near: null, panelOpen: false, view: { w: 0, h: 0 },
    cam: { x: 0, y: 0 }, raf: 0, last: 0, accent: '#2ee6b6',
    dpr: Math.min(2, window.devicePixelRatio || 1),
    touch: window.matchMedia('(pointer: coarse)').matches,
    reduced: K.reduced(),
    inerted, returnFocus: document.activeElement,
    cleanups: []
  };
  S.ctx = S.cv.getContext('2d');
  S.mctx = S.mini.getContext('2d');
  S.miniBase = document.createElement('canvas');

  readAccent();
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(root);
  S.cleanups.push(() => ro.disconnect());

  wireUI();
  updateProgress();
  S.raf = requestAnimationFrame(loop);
  S.cv.focus({ preventScroll: true });

  if(!store.get('expo.tuto', false)) showTutorial(0);
  else say('Bienvenue dans le portfolio interactif. Utilisez le bouton « Y aller » pour suivre la visite guidée.');
}

function close(){
  if(!S) return;
  cancelAnimationFrame(S.raf);
  const pos=S.room ? S.room.outside : S.player;
  store.set('expo.pos', { x: Math.round(pos.x), y: Math.round(pos.y) });
  S.cleanups.forEach(f => { try { f(); } catch {} });
  S.inerted.forEach(el => { el.inert = false; });
  document.body.classList.remove('in-world');
  S.root.remove();
  S = null;
}

/* ---------- 4. Interface ---------- */
function say(msg){ if(S) S.live.textContent = msg; }

function readAccent(){
  if(!S) return;
  S.accent = getComputedStyle(document.documentElement).getPropertyValue('--c1').trim() || '#2ee6b6';
  // texte lisible sur la couleur d'accent (foncée dans le thème clair)
  const m = /^#?([0-9a-f]{6})$/i.exec(S.accent);
  const n = m ? parseInt(m[1], 16) : 0x2ee6b6;
  const lum = (.299 * (n >> 16) + .587 * (n >> 8 & 255) + .114 * (n & 255)) / 255;
  S.onAccent = lum > .5 ? '#0b1118' : '#ffffff';
}

function resize(){
  const r = S.root.getBoundingClientRect();
  S.view = { w: Math.max(200, r.width), h: Math.max(160, r.height) };
  const { cv, mini, dpr, view } = S;
  cv.width = Math.round(view.w * dpr); cv.height = Math.round(view.h * dpr);
  cv.style.width = view.w + 'px'; cv.style.height = view.h + 'px';
  const mw = view.w < 900 ? 120 : 160, mh = Math.round(mw * H / W);
  mini.width = mw * dpr; mini.height = mh * dpr;
  mini.style.width = mw + 'px'; mini.style.height = mh + 'px';
  S.miniBase.width = mini.width; S.miniBase.height = mini.height;
  const b = S.miniBase.getContext('2d');
  b.imageSmoothingEnabled = true;
  b.drawImage(S.world.off, 0, 0, S.miniBase.width, S.miniBase.height);
}

const nextPlace = () => { const id = TOUR.find(i => !S.seen.has(i)); return id ? byId(id) : null; };

function updateProgress(){
  const n = S.seen.size, tot = PLACES.length;
  $('#wd-count', S.root).textContent = `${n} lieu${n > 1 ? 'x' : ''} visité${n > 1 ? 's' : ''} sur ${tot}`;
  $('#wd-progbar', S.root).style.width = (n / tot * 100) + '%';
  const nx = nextPlace();
  const goal = $('#wd-goal', S.root);
  goal.classList.toggle('done', !nx);
  $('#wd-goal-k', S.root).textContent = nx ? (n ? 'Prochaine étape' : 'Pour commencer') : 'Visite terminée, merci !';
  $('#wd-goal-name', S.root).textContent = nx ? `${nx.ico} ${nx.name} · ${nx.tag}` : '✉️ Il ne reste qu\'à me contacter';
  $('#wd-go', S.root).innerHTML = nx ? 'Y aller <span aria-hidden="true">➜</span>' : 'Me contacter <span aria-hidden="true">➜</span>';
}

function goNext(){
  if(S.room){leaveRoom();return;}
  const nx = nextPlace();
  if(!nx){ closePanel(); K.launch('contact'); return; }
  walkTo(nx);
}

function markSeen(p){
  if(S.seen.has(p.id)) return;
  S.seen.add(p.id);
  store.set('expo.vus', [...S.seen]);
  updateProgress();
}

/* panneau latéral (ou en bas sur mobile) : contenu d'un lieu, aide, liste */
function showPanel(html, focusSel){
  const { panel } = S;
  panel.innerHTML = html;
  panel.hidden = false; S.panelOpen = true;
  S.keys.clear(); S.route = null;
  if(S.room){S.room.target=null;S.room.waypoints=[];S.room.destination=null;}
  S.root.classList.add('panel-open');
  panel.scrollTop = 0;
  const f = $(focusSel || '.wd-p-x', panel);
  if(f) f.focus({ preventScroll: true });
}
function closePanel(){
  if(!S || !S.panelOpen) return;
  const finished = !S.room && ['gallery','exhibit'].includes(S.panel.dataset.kind) && S.seen.size === PLACES.length && !store.get('expo.fini', false);
  S.panel.hidden = true; S.panelOpen = false;
  S.panel.dataset.kind = '';
  S.root.classList.remove('panel-open');
  S.cv.focus({ preventScroll: true });
  if(finished){
    const session = S;
    const timer = setTimeout(() => {
      if(S !== session || S.panelOpen) return;
      store.set('expo.fini', true); showEnd();
    }, 120);
    S.cleanups.push(() => clearTimeout(timer));
  }
}

const head = (ico, kicker, title, sub) => `
  <header class="wd-p-head">
    <span class="wd-p-ico" aria-hidden="true">${ico}</span>
    <div><small>${kicker}</small><h2 id="wd-p-title">${title}</h2>${sub ? `<p>${sub}</p>` : ''}</div>
    <button type="button" class="wd-p-x" aria-label="Fermer et revenir à l’extérieur" title="Fermer (Échap)">✕</button>
  </header>`;

function showExhibit(p){
  const acts = p.actions.map((a, i) => a.href
    ? `<a class="btn ${i ? 'btn-ghost' : 'btn-primary'} btn-mini" href="${esc(a.href)}"${a.download ? ' download' : ' target="_blank" rel="noopener"'}>${esc(a.label)}</a>`
    : `<button type="button" class="btn ${i ? 'btn-ghost' : 'btn-primary'} btn-mini" data-act="${i}">${esc(a.label)}</button>`).join('');
  const gallery = byId(S.gallery);
  showPanel(`
    ${head(p.ico, 'Exposition', esc(p.name), esc(p.sub))}
    <div class="wd-p-body">
      ${p.html}
      ${acts ? `<div class="wd-acts">${acts}</div>` : ''}
      ${p.clair ? `<aside class="wd-clair"><b><span aria-hidden="true">💡</span> En clair, pour les non-informaticiens</b>${p.clair.startsWith('<dl') ? p.clair : `<p>${p.clair}</p>`}</aside>` : ''}
    </div>
    <footer class="wd-p-foot">
      <button type="button" class="btn btn-primary" data-gallery>Retour à la galerie : ${esc(gallery.name)}</button>
      <button type="button" class="wd-link" data-section="${p.section}">Voir cette partie dans la version classique</button>
    </footer>`, '.wd-p-x');
  S.panel.dataset.kind = 'exhibit';
  S.panel.dataset.place = p.id;
  say(`${p.name}, ${p.tag}.`);
}

/* Walkable museum scene; coordinates are independent of the exterior map. */
const ROOM_W=768, ROOM_H=576;
const EXPO_LABELS={maison:'Profil',cv:'Curriculum vitae',langues:'Langues',poste:'Contact',serveurs:'Compétences techniques',cisco:'Certifications Cisco',netscan:'NetScan',atelier:'Montage PC',iut:'Développement / BUT',arcade:'Démonstrations',lycee:'BTS SIO et bac',dhl:'DHL · Maintenance',chantier:'Moncocol',bureau:"Bureau d’études"};
function openPlace(p){
  if(S.room) leaveRoom();
  if(S.panelOpen) closePanel();
  markSeen(p);
  S.gallery=p.id;
  const stations=p.exhibits.map((id,i)=>({
    id, name:EXPO_LABELS[id] || exhibitById(id).name,
    x:i%2===0?166:602, y:190+Math.floor(i/2)*112, w:152,h:68
  }));
  S.room={place:p, outside:{x:p.ix,y:p.iy}, stations, target:null, near:null};
  S.player.x=384; S.player.y=504; S.player.dir='up';
  S.keys.clear(); S.route=null; S.near=null;
  S.root.classList.add('in-museum');
  S.enter.hidden=true; S.cv.focus({preventScroll:true});
  $('#wd-goal-k',S.root).textContent='À L’INTÉRIEUR';
  $('#wd-goal-name',S.root).textContent=p.name;
  $('#wd-go',S.root).textContent='Sortir du bâtiment';
  say('Vous entrez dans '+p.name+'. Approchez-vous du comptoir ou des expositions.');
}
function leaveRoom(){
  if(!S.room)return;
  const pos=S.room.outside;
  S.room=null; S.player.x=pos.x;S.player.y=pos.y+24;
  S.keys.clear();S.route=null;S.near=null; S.enter.hidden=true;
  S.root.classList.remove('in-museum');updateProgress();
  S.cv.focus({preventScroll:true});
}
function roomObjects(){
  return [{id:'guide',name:'Réceptionniste',x:384,y:100,w:208,h:66},...S.room.stations,{id:'exit',name:'Sortie',x:384,y:554,w:112,h:22}];
}
function roomNear(){
  return roomObjects().find(o=>Math.abs(S.player.x-o.x)<o.w/2+22 && Math.abs(S.player.y-(o.y+o.h/2))<52)||null;
}
function roomInteract(o){
  if(!o)return;
  S.room.target=null;S.room.waypoints=[];S.room.destination=null;S.keys.clear();
  if(o.id==='exit'){leaveRoom();return;}
  if(o.id==='guide'){
    const p=S.room.place;
    showPanel(`${head('◈','Accueil · Guide de visite',esc(p.name))}
      <div class="wd-p-body"><p class="wd-lead">${esc(p.intro)}</p><p>Approchez-vous des stands pour consulter les expositions. Vous pouvez également choisir un accès direct ci-dessous.</p>
      <ul class="wd-places">${S.room.stations.map(s=>`<li><button class="wd-place" data-exhibit="${s.id}"><b>${esc(s.name)}</b></button></li>`).join('')}</ul></div>
      <footer class="wd-p-foot"><button class="btn btn-primary" data-back>Continuer la visite</button></footer>`);
    S.panel.dataset.kind='guide';return;
  }
  showExhibit(exhibitById(o.id));
}
function roomBlocked(x,y){
  if(x<48||x>ROOM_W-48||y<64||y>ROOM_H-18)return true;
  return roomObjects().filter(o=>o.id!=='exit').some(o=>x>o.x-o.w/2-9&&x<o.x+o.w/2+9&&y>o.y-o.h/2-4&&y<o.y+o.h/2+12);
}
function roomUpdate(dt){
  const P=S.player,R=S.room;
  let dx=Number(S.keys.has('right'))-Number(S.keys.has('left')),dy=Number(S.keys.has('down'))-Number(S.keys.has('up'));
  if(dx||dy){R.target=null;R.waypoints=[];R.destination=null;}
  if(!dx&&!dy&&!R.target&&R.waypoints?.length)R.target=R.waypoints.shift();
  if(!dx&&!dy&&R.target){
    const t=R.target;dx=t.x-P.x;dy=t.y-P.y;
    if(Math.hypot(dx,dy)<5){R.target=null;if(!R.waypoints?.length&&R.destination){const obj=R.destination;R.destination=null;if(roomNear()?.id===obj.id)roomInteract(obj);}P.moving=false;return;}
  }
  const len=Math.hypot(dx,dy);P.moving=!!len;if(!len)return;
  const step=Math.min(175*dt,len>1?len:175*dt);
  dx=dx/len*step;dy=dy/len*step;
  if(Math.abs(dx)>Math.abs(dy))P.dir=dx<0?'left':'right';else P.dir=dy<0?'up':'down';
  if(!roomBlocked(P.x+dx,P.y))P.x+=dx;
  if(!roomBlocked(P.x,P.y+dy))P.y+=dy;
  P.step+=dt*10;
}
function roomRender(){
  const {ctx,view,dpr,player:P}=S;
  const ox=view.w>ROOM_W?(view.w-ROOM_W)/2:-Math.max(0,Math.min(ROOM_W-view.w,P.x-view.w/2));
  const oy=view.h>ROOM_H?(view.h-ROOM_H)/2:-Math.max(0,Math.min(ROOM_H-view.h,P.y-view.h/2));
  S.cam.x=-ox;S.cam.y=-oy;
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#18202a';ctx.fillRect(0,0,view.w,view.h);
  ctx.save();ctx.translate(ox,oy);
  ctx.fillStyle='#303c48';ctx.fillRect(0,0,ROOM_W,ROOM_H);
  ctx.fillStyle='#c8c0ae';ctx.fillRect(24,44,720,508);
  for(let y=44;y<552;y+=32)for(let x=24;x<744;x+=32){ctx.fillStyle=((x+y)/32|0)%2?'#c2bbab':'#cec6b6';ctx.fillRect(x,y,31,31);}
  ctx.fillStyle='#536477';ctx.fillRect(24,16,720,48);
  ctx.fillStyle='#c3d6e0';ctx.fillRect(35,26,698,7);
  ctx.fillStyle='#2d4858';ctx.fillRect(340,148,88,380);
  ctx.fillStyle='#547183';ctx.fillRect(347,148,74,380);
  ctx.fillStyle='#d5b77e';ctx.fillRect(354,148,2,380);ctx.fillRect(412,148,2,380);
  for(const x of [44,704])for(const y of [86,490]){ctx.fillStyle='#6b5140';ctx.fillRect(x,y,20,20);ctx.fillStyle='#326449';ctx.fillRect(x-4,y-8,28,21);ctx.fillStyle='#59936c';ctx.fillRect(x,y-12,16,15);}
  for(const o of roomObjects()){
    if(o.id==='exit'){ctx.fillStyle='#263a49';ctx.fillRect(o.x-56,538,112,38);ctx.fillStyle='#79cfae';ctx.fillRect(o.x-28,548,56,4);ctx.fillStyle='#fff';ctx.font='bold 12px monospace';ctx.textAlign='center';ctx.fillText('SORTIE',o.x,568);continue;}
    const x=o.x-o.w/2,y=o.y-o.h/2;
    ctx.fillStyle='#00000024';ctx.fillRect(x+5,y+8,o.w,o.h);
    ctx.fillStyle='#374653';ctx.fillRect(x,y,o.w,o.h);
    ctx.fillStyle='#64798b';ctx.fillRect(x+4,y+4,o.w-8,o.h-12);
    ctx.fillStyle='#25313e';ctx.fillRect(x,y+o.h-12,o.w,12);
    if(o.id==='guide'){
      ctx.fillStyle='#25303d';ctx.fillRect(o.x-11,y-26,22,28);
      ctx.fillStyle='#bd8967';ctx.fillRect(o.x-8,y-42,16,17);ctx.fillStyle='#292521';ctx.fillRect(o.x-9,y-46,18,8);
      ctx.fillStyle='#b9c9d1';ctx.fillRect(o.x-42,y+10,25,16);ctx.fillStyle='#202e3a';ctx.fillRect(o.x+25,y+8,26,18);
    }else{
      ctx.fillStyle='#20303d';ctx.fillRect(o.x-31,y+5,62,29);ctx.fillStyle='#71b3c0';ctx.fillRect(o.x-27,y+9,54,18);
      ctx.fillStyle='#d8e6e9';ctx.font='18px sans-serif';ctx.textAlign='center';ctx.fillText(exhibitById(o.id).ico,o.x,y+25);
    }
    ctx.font='bold 12px system-ui';ctx.textAlign='center';ctx.fillStyle='#13222e';ctx.fillRect(o.x-o.w/2,y+o.h+3,o.w,21);ctx.fillStyle='#f1f4f6';ctx.fillText(o.name,o.x,y+o.h+18,o.w-6);
  }
  drawPlayer(ctx,Math.round(P.x),Math.round(P.y));ctx.restore();
  const near=S.panelOpen?null:roomNear();S.room.near=near;
  S.enter.hidden=!near;
  if(near)S.enter.textContent=(near.id==='guide'?'Parler : ':near.id==='exit'?'': 'Consulter : ')+near.name+(S.touch?'':' · Entrée');
}
function roomClick(x,y){
  const o=roomObjects().find(o=>Math.abs(x-o.x)<o.w/2+12&&Math.abs(y-o.y)<o.h/2+25);
  if(o&&S.reduced){roomInteract(o);return;}
  const target=o?{x:o.x,y:o.id==='exit'?548:o.y+o.h/2+33}:{x:Math.max(48,Math.min(720,x)),y:Math.max(64,Math.min(558,y))};
  // Route around furniture instead of walking straight into an exhibit.
  const step=16, cols=49, rows=37;
  const cell=(x,y)=>[Math.round(x/step),Math.round(y/step)];
  const [sx,sy]=cell(S.player.x,S.player.y),[tx,ty]=cell(target.x,target.y);
  const key=(x,y)=>y*cols+x;
  const q=[[sx,sy]], prev=new Map([[key(sx,sy),null]]);
  let best=q[0],distance=Infinity;
  for(let i=0;i<q.length;i++){
    const [cx,cy]=q[i], d=Math.hypot(cx-tx,cy-ty);
    if(d<distance){best=q[i];distance=d;}
    if(d===0)break;
    for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
      const nx=cx+dx,ny=cy+dy,k=key(nx,ny);
      if(nx<0||ny<0||nx>=cols||ny>=rows||prev.has(k)||roomBlocked(nx*step,ny*step))continue;
      prev.set(k,[cx,cy]);q.push([nx,ny]);
    }
  }
  const route=[];for(let p=best;p;p=prev.get(key(...p)))route.unshift({x:p[0]*step,y:p[1]*step});
  if(!roomBlocked(target.x,target.y)&&distance<=1)route.push(target);
  S.room.target=null;
  S.room.waypoints=route;
  S.room.destination=o||null;
}

const TUTO = [
  { ico: '👋', title: 'Bienvenue dans mon portfolio interactif', html: `
      <p class="wd-lead">Explorez quatre espaces d’exposition consacrés à mon profil, mes compétences, mes projets et mes expériences.</p>
      <p>Vous pouvez vous déplacer librement ou suivre la visite guidée.</p>` },
  { ico: '🚶', title: 'Pour se déplacer', html: `
      <ul class="wd-facts">
        <li><span>👉</span><span><b>Le plus simple</b> : appuyez sur le bouton <b class="wd-chip">Y aller ➜</b> en bas de l'écran. Le personnage marche tout seul jusqu'au lieu suivant.</span></li>
        <li><span>🖱️</span><span><b>À la souris ou au doigt</b> : cliquez ou touchez un bâtiment pour vous y rendre.</span></li>
        <li><span>⌨️</span><span><b>Au clavier</b> : les flèches <kbd>↑</kbd> <kbd>↓</kbd> <kbd>←</kbd> <kbd>→</kbd> (ou <kbd>Z</kbd> <kbd>Q</kbd> <kbd>S</kbd> <kbd>D</kbd>).</span></li>
      </ul>` },
  { ico: '🚪', title: 'Pour entrer dans un lieu', html: `
      <ul class="wd-facts">
        <li><span>🚪</span><span>Devant une porte, un bouton <b class="wd-chip">Entrer</b> apparaît : cliquez dessus, ou appuyez sur <kbd>Entrée</kbd>.</span></li>
        <li><span>💡</span><span>Chaque lieu a un encadré <b>« En clair »</b> qui explique les termes techniques.</span></li>
        <li><span>🧭</span><span>Le bouton <b>Tous les lieux</b>, en haut, mène directement à n'importe quel lieu.</span></li>
        <li><span>📄</span><span>Pressé ? <b>Version classique</b>, en haut à droite, affiche tout le portfolio sur une page normale.</span></li>
      </ul>` }
];
function showTutorial(i){
  const s = TUTO[i], last = i === TUTO.length - 1;
  const dots = TUTO.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('');
  showPanel(`
    ${head(s.ico, `Mode d'emploi · ${i + 1} sur ${TUTO.length}`, s.title)}
    <div class="wd-p-body">${s.html}</div>
    <footer class="wd-p-foot">
      <span class="wd-dots" aria-hidden="true">${dots}</span>
      <button type="button" class="btn btn-primary" data-tuto="${last ? 'go' : i + 1}">${last ? 'Commencer la visite' : 'Suivant'} <span aria-hidden="true">➜</span></button>
      ${last ? '' : '<button type="button" class="wd-link" data-tuto="skip">Passer les explications</button>'}
      <button type="button" class="wd-link" data-section="top">Je préfère la version classique</button>
    </footer>`, '[data-tuto]');
  S.panel.dataset.kind = 'tuto';
}

function showList(){
  const items = PLACES.slice().sort((a, b) => TUTO_ORDER(a) - TUTO_ORDER(b)).map(p => `
    <li><button type="button" class="wd-place${S.seen.has(p.id) ? ' seen' : ''}" data-go="${p.id}">
      <span class="wd-place-ico" aria-hidden="true">${p.ico}</span>
      <span><b>${esc(p.tag)}</b><small>${esc(p.name)}</small></span>
      <i>${S.seen.has(p.id) ? '<span class="wd-sr">déjà visité</span><span aria-hidden="true">✓</span>' : '<span class="wd-sr">pas encore visité</span>'}</i></button></li>`).join('');
  showPanel(`
    ${head('🧭', 'Accès direct', 'Tous les lieux', 'Choisissez un lieu : vous y êtes aussitôt.')}
    <div class="wd-p-body"><ul class="wd-places">${items}</ul></div>
    <footer class="wd-p-foot">
      <button type="button" class="wd-link" data-tuto="0">Revoir le mode d'emploi</button>
      <button type="button" class="wd-link" data-section="top">Passer à la version classique</button>
    </footer>`, '.wd-place');
  S.panel.dataset.kind = 'list';
}
const TUTO_ORDER = (p) => TOUR.indexOf(p.id);

function showEnd(){
  showPanel(`
    ${head('🏆', 'Visite terminée', 'Vous avez tout vu, merci !', `${PLACES.length} lieux sur ${PLACES.length}`)}
    <div class="wd-p-body">
      <p class="wd-lead">Vous connaissez maintenant mon parcours. Une question ? Je serais ravi d'en parler avec vous.</p>
      <div class="wd-acts">
        <button type="button" class="btn btn-primary btn-mini" data-app="contact">✉️ Me contacter</button>
        <button type="button" class="btn btn-ghost btn-mini" data-app="cv">📄 Voir mon CV</button>
      </div>
    </div>
    <footer class="wd-p-foot">
      <button type="button" class="wd-link" data-back>Continuer à me promener</button>
      <button type="button" class="wd-link" data-section="top">Voir la version classique</button>
    </footer>`, '[data-app]');
  S.panel.dataset.kind = 'end';
}

function teleport(p){
  S.player.x = p.ix; S.player.y = p.iy; S.player.dir = 'up';
  S.route = null;
}

function wireUI(){
  const { root, panel } = S;
  const on = (el, ev, fn, opt) => { el.addEventListener(ev, fn, opt); S.cleanups.push(() => el.removeEventListener(ev, fn, opt)); };

  on($('#wd-places', root), 'click', showList);
  on($('#wd-help', root), 'click', () => showTutorial(0));
  on($('#wd-settings', root), 'click', () => K.launch('settings'));
  on($('#wd-classic', root), 'click', () => K.toClassic('top'));
  on($('#wd-go', root), 'click', goNext);
  on(S.enter, 'click', () => { if(S.room) roomInteract(roomNear()); else if(S.near) openPlace(S.near); });

  on(panel, 'click', (e) => {
    const b = e.target.closest('button, a');
    if(!b) return;
    if(b.classList.contains('wd-p-x') || b.hasAttribute('data-back')) return closePanel();
    if(b.hasAttribute('data-next')){ closePanel(); goNext(); return; }
    if(b.dataset.section){ K.toClassic(b.dataset.section); return; }
    if(b.hasAttribute('data-gallery')){ closePanel(); return; }
    if(b.dataset.exhibit){ showExhibit(exhibitById(b.dataset.exhibit)); return; }
    if(b.dataset.tuto !== undefined){
      const v = b.dataset.tuto;
      if(v === 'go' || v === 'skip'){ store.set('expo.tuto', true); closePanel(); say('Visite guidée : utilisez le bouton « Y aller ».'); $('#wd-go', root).focus({ preventScroll: true }); return; }
      showTutorial(+v); return;
    }
    if(b.dataset.go){ const p = byId(b.dataset.go); closePanel(); if(S.room) leaveRoom(); teleport(p); openPlace(p); return; }
    if(b.dataset.app){ e.stopPropagation(); K.launch(b.dataset.app); return; }
    if(b.dataset.act !== undefined){
      const p = exhibitById(panel.dataset.place), a = p && p.actions[+b.dataset.act];
      if(!a) return;
      if(a.app) K.launch(a.app);
      else if(a.copy) K.copy(a.copy);
    }
  });

  // --- clavier ---
  const DIRS = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
  on(window, 'keydown', (e) => {
    // une fenêtre (CV, terminal, fiche…) ouverte par-dessus garde son clavier
    const a = document.activeElement;
    if(a && a.closest && a.closest('.win, .cmdk')) return;
    if(e.ctrlKey || e.metaKey || e.altKey) return;
    if(e.key === 'Tab') return trapTab(e);
    const onCtl = a && (a.tagName === 'BUTTON' || a.tagName === 'A');
    if(e.key === 'Escape'){
      e.preventDefault(); e.stopPropagation();
      if(S.panelOpen) closePanel(); else if(S.room) leaveRoom(); else showList();
      return;
    }
    if(S.panelOpen){
      if(!onCtl && (e.key === 'Enter' || e.key === ' ')){ e.preventDefault(); closePanel(); }
      e.stopPropagation();
      return;
    }
    if(DIRS[e.code]){
      e.preventDefault(); S.keys.add(DIRS[e.code]); S.route = null;
    } else if(!onCtl && (e.key === 'Enter' || e.key === ' ' || e.code === 'KeyE')){
      e.preventDefault();
      if(S.room) roomInteract(roomNear()); else if(S.near) openPlace(S.near); else goNext();
    }
    // les raccourcis du site (T, P, M…) ne se déclenchent pas pendant la visite
    e.stopPropagation();
  }, true);
  on(window, 'keyup', (e) => { if(DIRS[e.code]) S.keys.delete(DIRS[e.code]); });
  on(window, 'blur', () => S.keys.clear());
  on(window, 'bkos:theme', readAccent);

  // --- souris / tactile : on marche jusqu'au point touché ---
  on(S.cv, 'pointerdown', (e) => {
    S.cv.focus({ preventScroll: true });
    if(S.panelOpen){ closePanel(); return; }
    const r = S.cv.getBoundingClientRect();
    const wx = e.clientX - r.left + S.cam.x, wy = e.clientY - r.top + S.cam.y;
    if(S.room){roomClick(wx,wy);return;}
    const hit = PLACES.find(p => wx >= p.x * T - 6 && wx <= (p.x + p.w) * T + 6 && wy >= p.y * T - 34 && wy <= (p.doorY + 1) * T);
    if(hit) return walkTo(hit);
    const t = nearestWalkable(Math.floor(wx / T), Math.floor(wy / T));
    if(t) walkToTile(t[0], t[1], null);
  });
  $$('.wd-pad button', root).forEach(b => {
    const d = b.dataset.dir;
    on(b, 'pointerdown', (e) => { e.preventDefault(); if(!S.panelOpen){ S.keys.add(d); S.route = null; } });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => on(b, ev, () => S.keys.delete(d)));
  });
}

// Tab reste dans le village (ou dans le panneau ouvert)
function trapTab(e){
  const scope = S.panelOpen ? S.panel : S.root;
  const items = $$('button:not([hidden]):not([tabindex="-1"]), a[href], canvas[tabindex="0"]', scope)
    .filter(el => el.offsetParent !== null || el === S.cv);
  if(!items.length) return;
  const i = items.indexOf(document.activeElement);
  let n = e.shiftKey ? i - 1 : i + 1;
  if(i === -1) n = e.shiftKey ? items.length - 1 : 0;
  e.preventDefault();
  items[(n + items.length) % items.length].focus();
  e.stopPropagation();
}

/* ---------- 5. Déplacements ---------- */
const feetTile = () => [Math.floor(S.player.x / T), Math.floor((S.player.y - 4) / T)];

function walkTo(p){
  if(S.panelOpen) closePanel();
  const [tx, ty] = feetTile();
  if(tx === p.doorX && ty === p.doorY){ S.player.dir = 'up'; openPlace(p); return; }
  if(S.reduced){ teleport(p); openPlace(p); return; }
  walkToTile(p.doorX, p.doorY, p);
  if(!S.route) { teleport(p); openPlace(p); return; }
  say(`En route vers : ${p.name}.`);
}
function walkToTile(gx, gy, place){
  const [sx, sy] = feetTile();
  const path = findPath(sx, sy, gx, gy);
  if(!path){ S.route = null; return; }
  const pts = path.map(([x, y]) => ({ x: (x + .5) * T, y: (y + .5) * T + 6 }));
  if(place) pts.push({ x: place.ix, y: place.iy });
  S.route = { pts, i: 0, place, fast: !!place };
}

const HB = { w: 16, h: 10 };   // boîte de collision, aux pieds
const blocked = (x, y) => {
  const l = x - HB.w / 2, r = x + HB.w / 2, t = y - HB.h, b = y;
  return solidAt(l, t) || solidAt(r, t) || solidAt(l, b) || solidAt(r, b);
};

function update(dt){
  if(S.room){roomUpdate(dt);return;}
  const P = S.player;
  let vx = 0, vy = 0;
  if(S.keys.has('left')) vx -= 1;
  if(S.keys.has('right')) vx += 1;
  if(S.keys.has('up')) vy -= 1;
  if(S.keys.has('down')) vy += 1;
  if(vx || vy){
    const len = Math.hypot(vx, vy), sp = 160 * dt;
    vx = vx / len * sp; vy = vy / len * sp;
    if(Math.abs(vx) > Math.abs(vy)) P.dir = vx < 0 ? 'left' : 'right'; else P.dir = vy < 0 ? 'up' : 'down';
    if(!blocked(P.x + vx, P.y)) P.x += vx;
    if(!blocked(P.x, P.y + vy)) P.y += vy;
    P.moving = true; P.step += dt * 9;
    return;
  }
  const R = S.route;
  if(R){
    let budget = (R.fast ? 300 : 190) * dt;
    while(budget > 0 && R.i < R.pts.length){
      const pt = R.pts[R.i], dx = pt.x - P.x, dy = pt.y - P.y, d = Math.hypot(dx, dy);
      if(d <= budget){ P.x = pt.x; P.y = pt.y; budget -= d; R.i++; continue; }
      P.x += dx / d * budget; P.y += dy / d * budget; budget = 0;
      if(Math.abs(dx) > Math.abs(dy)) P.dir = dx < 0 ? 'left' : 'right'; else P.dir = dy < 0 ? 'up' : 'down';
    }
    P.moving = true; P.step += dt * 11;
    if(R.i >= R.pts.length){
      S.route = null; P.moving = false;
      if(R.place){ P.dir = 'up'; openPlace(R.place); }
    }
    return;
  }
  P.moving = false;
}

/* ---------- 6. Rendu ---------- */
function drawPlayer(ctx, x, y){
  const P = S.player, f = P.moving ? Math.floor(P.step) % 2 : 0;
  ctx.fillStyle = '#00000050';
  ctx.beginPath(); ctx.ellipse(x, y, 9, 3.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1f2633';
  ctx.fillRect(x - 6, y - 9 - (f ? 1 : 0), 5, 9 - (f ? 0 : 1));
  ctx.fillRect(x + 1, y - 9 - (f ? 0 : 1), 5, 9 - (f ? 1 : 0));
  ctx.fillStyle = S.accent; ctx.fillRect(x - 8, y - 22, 16, 14);
  ctx.fillStyle = '#00000030'; ctx.fillRect(x - 8, y - 10, 16, 2);
  ctx.fillStyle = '#c68b5f';
  ctx.fillRect(x - 10, y - 20 + (f ? 1 : 0), 3, 9); ctx.fillRect(x + 7, y - 20 + (f ? 0 : 1), 3, 9);
  ctx.fillRect(x - 6, y - 33, 12, 12);
  ctx.fillStyle = '#1b1715'; ctx.fillRect(x - 7, y - 35, 14, 5);
  if(P.dir === 'left') ctx.fillRect(x + 2, y - 33, 5, 6);
  if(P.dir === 'right') ctx.fillRect(x - 7, y - 33, 5, 6);
  if(P.dir === 'up') ctx.fillRect(x - 7, y - 33, 14, 9);
  if(P.dir !== 'up'){
    const ox = P.dir === 'left' ? -2 : P.dir === 'right' ? 2 : 0;
    ctx.fillRect(x - 3 + ox, y - 27, 2, 2); ctx.fillRect(x + 2 + ox, y - 27, 2, 2);
  }
}

function roundRect(ctx, x, y, w, h, r){
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

// étiquette au-dessus de chaque lieu : ce qu'on y trouve, en clair
function tagOf(ctx, p, t, goal){
  const seen = S.seen.has(p.id);
  const bob = (goal && !S.reduced) ? Math.sin(t / 220) * 3 : 0;
  const cx = (p.x + p.w / 2) * T - S.cam.x;
  const top = p.kind === 'tower' ? p.y * T - 40 : p.kind === 'sign' ? p.y * T - 4 : p.y * T - 6;
  const y = top - S.cam.y + bob;
  const text = `${seen ? '✓ ' : ''}${p.tag}`;
  ctx.font = '600 12px Inter, system-ui, sans-serif';
  const w = Math.ceil(ctx.measureText(text).width) + 36, h = 22;
  const x = Math.round(cx - w / 2), yy = Math.round(y - h);
  ctx.fillStyle = '#00000066'; roundRect(ctx, x + 1, yy + 2, w, h, 11); ctx.fill();
  ctx.fillStyle = goal ? S.accent : seen ? '#0b1118e6' : '#f4f1e8';
  roundRect(ctx, x, yy, w, h, 11); ctx.fill();
  ctx.fillStyle = goal ? S.onAccent : seen ? '#c9d3df' : '#11161f';
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  ctx.font = '13px system-ui, "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
  ctx.fillText(p.ico, x + 7, yy + h / 2 + 1);
  ctx.font = '600 12px Inter, system-ui, sans-serif';
  ctx.fillText(text, x + 28, yy + h / 2 + 1);
  // petite pointe vers le bâtiment
  ctx.fillStyle = goal ? S.accent : seen ? '#0b1118e6' : '#f4f1e8';
  ctx.beginPath(); ctx.moveTo(cx - 5, yy + h); ctx.lineTo(cx + 5, yy + h); ctx.lineTo(cx, yy + h + 5); ctx.fill();
  ctx.textBaseline = 'alphabetic';
}

// flèche au bord de l'écran quand l'étape suivante est hors champ
function edgeArrow(ctx, p, t){
  const { view, cam } = S;
  const tx = p.ix - cam.x, ty = p.y * T + (p.h * T) / 2 - cam.y;
  const m = 46;
  if(tx > m && tx < view.w - m && ty > 70 && ty < view.h - m) return;
  const cx = view.w / 2, cy = view.h / 2, dx = tx - cx, dy = ty - cy;
  const k = Math.min((view.w / 2 - m) / Math.abs(dx || 1e-6), (view.h / 2 - m - 30) / Math.abs(dy || 1e-6));
  const ax = cx + dx * k, ay = cy + dy * k + 15, ang = Math.atan2(dy, dx);
  const pulse = S.reduced ? 0 : Math.sin(t / 200) * 3;
  ctx.save();
  ctx.translate(ax, ay);
  ctx.fillStyle = '#0b1118cc'; ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = S.accent; ctx.lineWidth = 2; ctx.stroke();
  ctx.font = '16px system-ui, "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(p.ico, 0, 1);
  ctx.rotate(ang);
  ctx.fillStyle = S.accent;
  ctx.beginPath(); ctx.moveTo(26 + pulse, 0); ctx.lineTo(19 + pulse, -7); ctx.lineTo(19 + pulse, 7); ctx.fill();
  ctx.restore();
}

function drawRoute(ctx){
  const R = S.route;
  if(!R || !R.pts.length) return;
  ctx.fillStyle = S.accent;
  ctx.globalAlpha = .55;
  for(let i = R.i; i < R.pts.length; i += 1){
    const p = R.pts[i];
    ctx.beginPath(); ctx.arc(p.x - S.cam.x, p.y - 6 - S.cam.y, 2.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function render(t){
  if(S.room){roomRender();return;}
  const { ctx, view, cam, world, dpr, player } = S;
  const ww = W * T, wh = H * T;
  // panneau ouvert sur grand écran : le personnage reste visible à gauche du panneau
  const fx = S.panelOpen && view.w > 760 ? (view.w - 484) / 2 : view.w / 2;
  const tx = ww <= view.w ? (ww - view.w) / 2 : Math.max(0, Math.min(ww - view.w, player.x - fx));
  // sur mobile le panneau occupe le bas : le personnage remonte dans la partie visible
  const fy = S.panelOpen && view.w <= 760 ? view.h * .16 : view.h / 2;
  const ty = wh <= view.h ? (wh - view.h) / 2 : Math.max(0, Math.min(wh - view.h, player.y - fy));
  cam.x = Math.round(tx); cam.y = Math.round(ty);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = '#1d4a2a'; ctx.fillRect(0, 0, view.w, view.h);
  const s = world.scale;
  ctx.drawImage(world.off, Math.max(0, cam.x) * s, Math.max(0, cam.y) * s, view.w * s, view.h * s,
    Math.max(0, -cam.x), Math.max(0, -cam.y), view.w, view.h);
  drawRoute(ctx);
  const goal = nextPlace();
  PLACES.forEach(p => tagOf(ctx, p, t, p === goal));
  drawPlayer(ctx, Math.round(player.x - cam.x), Math.round(player.y - cam.y));
  if(goal && !S.panelOpen) edgeArrow(ctx, goal, t);

  // lieu tout proche : bouton « Entrer »
  const near = S.panelOpen ? null : PLACES.find(p => Math.hypot(p.ix - player.x, p.iy - player.y) < 34) || null;
  if(near !== S.near){
    S.near = near;
    if(near){
      S.enter.innerHTML = `${near.kind === 'sign' ? 'Lire' : 'Entrer'} : ${near.ico} ${esc(near.name)}${S.touch ? '' : ' <kbd>Entrée</kbd>'}`;
      say(`Vous êtes devant : ${near.name}. Appuyez sur Entrée pour ${near.kind === 'sign' ? 'lire' : 'entrer'}.`);
    }
    S.enter.hidden = !near;
  }

  // mini-carte
  const { mctx, mini } = S;
  const k = (mini.width / dpr) / ww;
  mctx.setTransform(1, 0, 0, 1, 0, 0);
  mctx.drawImage(S.miniBase, 0, 0);
  mctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  mctx.strokeStyle = '#ffffffcc'; mctx.lineWidth = 1;
  mctx.strokeRect(Math.max(0, cam.x) * k + .5, Math.max(0, cam.y) * k + .5, Math.min(view.w, ww) * k - 1, Math.min(view.h, wh) * k - 1);
  PLACES.forEach(p => {
    if(S.seen.has(p.id) && p !== goal) return;
    mctx.fillStyle = p === goal ? S.accent : '#f4f1e8';
    mctx.fillRect(p.ix * k - 2.5, p.iy * k - 5, 5, 5);
  });
  mctx.fillStyle = '#fff'; mctx.strokeStyle = '#0b1118';
  mctx.beginPath(); mctx.arc(player.x * k, player.y * k, 3, 0, Math.PI * 2); mctx.fill(); mctx.stroke();
}

function loop(t){
  if(!S) return;
  S.raf = requestAnimationFrame(loop);
  const dt = Math.min(.05, (t - (S.last || t)) / 1000);
  S.last = t;
  if(!S.panelOpen) update(dt);
  render(t);
}

/* aperçu pour la carte « Monde » de la version classique */
function preview(cv){
  const world = build();
  const r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
  const c = cv.getContext('2d');
  c.imageSmoothingEnabled = true;
  const s = world.scale, zoom = .5, sw = r.width / zoom, sh = r.height / zoom;
  const home = PLACES[0];
  const sx = Math.max(0, Math.min(W * T - sw, home.ix - sw / 2));
  const sy = Math.max(0, Math.min(H * T - sh, home.iy - sh / 2));
  c.drawImage(world.off, sx * s, sy * s, sw * s, sh * s, 0, 0, cv.width, cv.height);
}

window.BKWorld = { open, close, preview, isOpen: () => !!S, count: PLACES.length };
})();
