// BK/OS · Ville de Billal — carte, interactions et visite guidée
import { paintIsland, paintRoom, actor, furniture, building, skyline, connections, packets } from './ile.js?v=12';

const K = window.BKOS;

const { store, esc } = K;
const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

const T = 32, W = 39, H = 25;

/* ---------- 1. Contenu des lieux ----------
   tag : ce que le lieu présente, en un mot, affiché au-dessus du bâtiment
   html : le contenu ; clair : l'explication pour les non-informaticiens */
const bar = (label, v, note = '') =>
  `<div class="wd-bar"><span>${label}${note ? ` <small>${note}</small>` : ''}</span><i><b style="width:${v}%"></b></i></div>`;
const gloss = (rows) => `<dl class="wd-gloss">${rows.map(([t, d]) => `<dt>${t}</dt><dd>${d}</dd>`).join('')}</dl>`;

const EXHIBITS = [
  { id: 'maison', name: 'Chez Billal', tag: 'Qui suis-je ?', sub: 'Sevran (93) · Île-de-France', ico: '🏠', section: 'top',
    html: `<p class="wd-lead">Je m'appelle <b>Billal Kaamouchi</b>. Je suis en 2<sup>e</sup> année de <b>BTS SIO, option SISR</b>, au lycée Voillaume d'Aulnay-sous-Bois.</p>
      <ul class="wd-facts">
        <li><span>📍</span><span>J'habite à Sevran (93), en Île-de-France.</span></li>
        <li><span>🚗</span><span>Permis B et véhicule personnel.</span></li>
        <li><span>🏅</span><span>2 certifications Cisco, 4 projets réalisés, 3 langues parlées.</span></li>
      </ul>`,
    clair: "Mon futur métier, en une phrase : faire en sorte que les ordinateurs, le réseau et la connexion internet d'une entreprise fonctionnent bien, et en sécurité.",
    actions: [{ label: '✉️ Me contacter', app: 'contact' }, { label: '📄 Voir mon CV', app: 'cv' }] },

  { id: 'serveurs', name: 'Salle des serveurs', tag: 'Compétences', sub: 'ce que je sais faire', ico: '🖧', section: 'competences',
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

  { id: 'netscan', name: 'Labo NetScan', tag: 'Projet phare', sub: 'en ligne · BTS SIO', ico: '📡', section: 'projets',
    html: `<p class="wd-lead"><b>NetScan, le « Photomath du réseau ».</b> On photographie un switch, un routeur ou un schéma de TP : l'application dessine le schéma réseau avec le nom des ports, propose la configuration, pose le diagnostic et explique son raisonnement étape par étape.</p>
      <div class="wd-shots">
        <button data-zoom aria-expanded="false"><img src="img/projets/netscan-schema.jpg" alt="Écran de NetScan : schéma réseau généré à partir d'une photo" width="546" height="1092" loading="lazy" decoding="async"><span>Agrandir</span></button>
        <button data-zoom aria-expanded="false"><img src="img/projets/netscan-diagnostic.jpg" alt="Écran de NetScan : diagnostic de la configuration" width="546" height="1092" loading="lazy" decoding="async"><span>Agrandir</span></button>
      </div>
      <ul class="wd-facts">
        <li><span>🗺️</span><span><b>Schéma</b> : les ports sont nommés à chaque bout des câbles.</span></li>
        <li><span>⚙️</span><span><b>Configuration</b> : lue sur la photo ou proposée, avec les explications.</span></li>
        <li><span>🩺</span><span><b>Diagnostic</b> : ce qui manque, ce qui est faux, comment corriger.</span></li>
        <li><span>📄</span><span>Calcul IP et export du compte rendu de TP en PDF ou Word.</span></li>
      </ul>
      <p class="wd-tags">JavaScript · API Claude · Cloudflare Workers · Stripe · PWA</p>`,
    clair: "Comme l'appli Photomath qui résout un exercice de maths à partir d'une photo : ici, on photographie du matériel réseau et l'appli explique comment le brancher et le configurer. Le site est en ligne, vous pouvez l'essayer.",
    actions: [{ label: 'Essayer NetScan →', href: 'https://grfz9.github.io/NetScan/' }, { label: '📡 Fiche détaillée', app: 'proj-netscan' }, { label: 'Code source →', href: 'https://github.com/grfz9/NetScan' }] },

  { id: 'cisco', name: 'Tour Cisco', tag: 'Certifications', sub: 'Cisco Networking Academy', ico: '🛡️', section: 'certifications',
    html: `<p>Deux certifications obtenues à la <b>Cisco Networking Academy</b>, vérifiables en ligne :</p>
      <div class="wd-badges">
        <a href="https://www.credly.com/badges/1866a347-dddb-42da-af25-bceb4869fcae/public_url" target="_blank" rel="noopener"><span>🛡️</span><span><b>Introduction to Cybersecurity</b><small>vérifier le badge →</small></span></a>
        <a href="https://www.credly.com/badges/05a6007b-a505-4af3-9598-4345756c97c1/public_url" target="_blank" rel="noopener"><span>⚡</span><span><b>Ethical Hacker</b><small>vérifier le badge →</small></span></a>
      </div>`,
    clair: "Cisco est le n° 1 mondial du matériel réseau, et sa Networking Academy forme et certifie dans le monde entier. « Ethical Hacker » : apprendre comment attaquent les pirates, pour savoir mieux protéger une entreprise.",
    actions: [] },

  { id: 'lycee', name: 'Lycée Voillaume', tag: 'Formation', sub: 'Aulnay-sous-Bois', ico: '🎓', section: 'parcours',
    html: `<ol class="wd-time">
        <li><small>2025 – aujourd'hui</small><b>BTS SIO, option SISR</b><span>Administration de serveurs (Windows Server, Linux), configuration de réseaux, virtualisation et bases de la cybersécurité.</span></li>
        <li><small>2023</small><b>Baccalauréat STI2D</b><span>Sciences et technologies de l'industrie et du développement durable.</span></li>
      </ol>`,
    clair: `BTS SIO veut dire « Services informatiques aux organisations » : un diplôme bac+2, en deux ans. L'option SISR forme aux réseaux, aux serveurs et à la sécurité.`,
    actions: [] },

  { id: 'iut', name: 'IUT de Montreuil', tag: 'Formation', sub: '1re année de BUT Informatique', ico: '🏛️', section: 'parcours',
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

  { id: 'atelier', name: 'Atelier PC', tag: 'Projet perso', sub: 'depuis 2022', ico: '🔧', section: 'projets',
    html: `<p>Depuis 2022, je monte, répare et fais évoluer des ordinateurs pour mon entourage : assemblage, installation de Windows et des pilotes, réglages du BIOS/UEFI, recherche de pannes.</p>
      <p>Ma méthode : isoler le problème, tester, et ne changer qu'une seule chose à la fois.</p>`,
    clair: "Monter un PC, c'est choisir et brancher soi-même chaque pièce (processeur, mémoire, carte graphique…), puis installer le système. Le BIOS/UEFI est le petit programme qui démarre l'ordinateur.",
    actions: [{ label: '🔧 Fiche montage PC', app: 'proj-montage' }] },

  { id: 'arcade', name: "Salle d'arcade", tag: 'Mini-applis', sub: 'à essayer dans le navigateur', ico: '🕹️', section: 'labo',
    html: `<p>Ces programmes tournent directement dans votre navigateur. Je les ai codés moi-même pour ce portfolio :</p>
      <ul class="wd-facts">
        <li><span>▶_</span><span><b>Terminal</b> : une fenêtre de commandes comme sur un serveur. Tapez <code>help</code> pour commencer.</span></li>
        <li><span>🖧</span><span><b>Calculateur IP</b> : découpe un réseau en sous-réseaux, un calcul de tous les jours en SISR.</span></li>
        <li><span>♟️</span><span><b>Puissance 4</b> contre une intelligence artificielle, en 3 niveaux.</span></li>
        <li><span>👾</span><span><b>Space Invaders</b>, pour la pause.</span></li>
      </ul>`,
    clair: "Un terminal est une fenêtre où l'on tape des commandes au lieu de cliquer : c'est l'outil de base pour administrer un serveur à distance.",
    actions: [{ label: '▶_ Terminal', app: 'terminal' }, { label: '🖧 Calculateur IP', app: 'subnet' }, { label: '♟️ Puissance 4', app: 'puissance4' }, { label: '👾 Space Invaders', app: 'invaders' }] },

  { id: 'dhl', name: 'Entrepôt DHL', tag: 'Expérience', sub: 'Tremblay-en-France', ico: '📦', section: 'parcours',
    html: `<ol class="wd-time">
        <li><small>Mai – juin 2024</small><b>Stage : technicien de maintenance</b><span>Entretien des machines, dépannage et amélioration des équipements de production. Un vrai apprentissage du diagnostic méthodique.</span></li>
      </ol>`,
    clair: "Un technicien de maintenance garde les machines en état de marche et les répare quand elles tombent en panne. C'est la même logique que pour un réseau : observer, trouver la cause, corriger.",
    actions: [] },

  { id: 'chantier', name: 'Chantier Moncocol', tag: 'Expérience', sub: 'Aubervilliers', ico: '🚧', section: 'parcours',
    html: `<ol class="wd-time">
        <li><small>Juillet – août 2026</small><b>Manœuvre (intérim)</b><span>Ouvrier polyvalent sur des chantiers de voirie et de travaux routiers : maçonnerie, conduite d'engins.</span></li>
      </ol>`,
    clair: "Un emploi d'été hors de l'informatique, où comptent la rigueur, la sécurité et le travail en équipe.",
    actions: [] },

  { id: 'bureau', name: "Bureau d'études", tag: 'Expérience', sub: 'Bobigny', ico: '📐', section: 'parcours',
    html: `<ol class="wd-time">
        <li><small>2019</small><b>Stage de découverte : ingénierie du bâtiment</b><span>Conception, planification et suivi de travaux de construction et de rénovation.</span></li>
      </ol>`,
    clair: "Mon tout premier contact avec le monde de l'entreprise.",
    actions: [] },

  { id: 'langues', name: 'Panneau des langues', tag: 'Langues', sub: '3 langues', ico: '🗣️', section: 'certifications',
    html: `<div class="wd-skills one">${bar('Français', 100, 'C2 · langue maternelle')}${bar('Arabe', 75, 'B2 · avancé')}${bar('Anglais', 55, 'B1 · intermédiaire')}</div>`,
    clair: "Les niveaux vont de A1 (débutant) à C2 (maîtrise complète). B1 en anglais : je comprends la documentation technique et je me débrouille à l'oral.",
    actions: [] },

  { id: 'cv', name: 'Bibliothèque', tag: 'Mon CV', sub: 'tout mon parcours sur une page', ico: '📄', section: 'top',
    html: `<p>Mon CV résume tout ce que vous venez de voir sur une seule page, au format PDF : à lire ici, ou à télécharger pour le garder.</p>`,
    clair: "Le PDF s'ouvre dans une fenêtre, sans rien installer.",
    actions: [{ label: '📄 Lire le CV', app: 'cv' }, { label: '⬇ Télécharger (PDF)', href: K.profile.cv, download: true }] },

  { id: 'poste', name: 'Bureau de poste', tag: 'Contact', sub: 'pour me joindre', ico: '✉️', section: 'contact',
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
  { id:'accueil', name:'Accueil & profil', tag:'Accueil', sub:'Profil, CV, langues et contact', room:'Bureau de Billal', x:7,y:3,
    palette:['#e55840','#ff9670','#963847'], exhibits:['maison','cv','langues','poste'],
    guide:'Inès', line:'Besoin du CV de Billal ?', intro:'Le bureau de Billal est à gauche. À droite, tu trouveras son CV et de quoi lui écrire. Par quoi veux-tu commencer ?' },
  { id:'competences', name:'Compétences', tag:'Compétences', sub:'Systèmes, réseaux et certifications', room:'Salle réseau', x:25,y:3,
    palette:['#3187b0','#73f0fa','#234c7a'], exhibits:['serveurs','cisco'],
    guide:'Malik', line:'Les serveurs sont en ligne !', intro:'À gauche, les baies présentent les compétences techniques de Billal. À droite, le diplôme rassemble ses certifications Cisco.' },
  { id:'projets', name:'Projets', tag:'Projets', sub:'NetScan, montage PC et démos', room:'Atelier numérique', x:7,y:15,
    palette:['#8852c1','#e4a1f4','#513782'], exhibits:['netscan','atelier','iut','arcade'],
    guide:'Zoé', line:'Une partie à la borne ?', intro:'Tu peux essayer les démos sur les bornes ou explorer les réalisations de Billal. Mon coin préféré, c’est le labo NetScan.' },
  { id:'experiences', name:'Expériences', tag:'Expériences', sub:'Formations, stages et emplois', room:'Galerie du parcours', x:25,y:15,
    palette:['#d78031','#ffcf69','#944538'], exhibits:['lycee','iut','dhl','chantier','bureau'],
    guide:'Noé', line:'On remonte le temps ?', intro:'Les études sont au fond de la salle. Les colis, les cônes et les plans racontent trois expériences professionnelles. Laquelle t’intéresse ?' }
];
const byId=id=>PLACES.find(p=>p.id===id);
const TOUR=PLACES.map(p=>p.id);
PLACES.forEach((p,i)=>{
  Object.assign(p,{ico:'0'+(i+1), w:7,h:5,doorX:p.x+3,doorY:p.y+5});
  p.ix=(p.doorX+.5)*T; p.iy=(p.doorY+.75)*T;
});
const hero=['#ff5850','#b22f49','#472d37','#75403a','#ffbf86','cap'];
const outfits=[
  ['#f59043','#a55636','#502c3a','#854744','#b56c47','bun'],
  ['#4dacea','#23528a','#28263d','#4b4055','#c48560','glasses'],
  ['#ce83f9','#953ea5','#573698','#9852ca','#ffd2a5','cap'],
  ['#53d58d','#2d8668','#573536','#855145','#efae75','hat']
];
const guides=[
  ['#63d6c6','#208d95','#86393e','#cd674b','#f5b889','glasses'],
  ['#96e4fc','#4b73ae','#382b31','#553e31','#7d4938','headset'],
  ['#ffb641','#b44d5b','#734498','#cd76e8','#f4ac89','bun'],
  ['#de7853','#9e4034','#53414c','#815953','#c88356','cap']
];
const prompts=[
  ['Où trouver le CV ?', 'Le CV est sur la pile de feuilles à droite, à l’accueil. Tu peux le lire sur place ou télécharger le PDF.'],
  ['Par où commencer ?', 'Les baies de gauche donnent accès au terminal. Tape « help » pour découvrir les commandes du portfolio.'],
  ['C’est quoi, NetScan ?', 'Billal a créé une application qui transforme une photo de matériel réseau en schéma commenté. Regarde les deux écrans au fond à gauche.'],
  ['Son premier stage ?', 'C’était en 2019, dans un bureau d’études à Bobigny. Les plans en bas à gauche racontent cette première expérience.']
];
const residents=[
  ['Lina',16,13,'Suis la ligne rouge !','Ici, c’est la place du Réseau. Suis la ligne rouge vers le bureau de Billal, en haut à gauche. Tu peux y lire son profil, récupérer son CV ou lui écrire.'],
  ['Sam',24,10,'Cap sur le réseau ?','Tu vois les antennes au nord-est ? Malik y présente les réseaux, les systèmes et les certifications de Billal.'],
  ['Mia',14,21,'Joue à l’atelier !','Les bornes de démo se trouvent dans l’atelier violet. Tu y trouveras aussi NetScan et le montage de PC.'],
  ['Yanis',24,21,'Par ici pour les stages !','Sous l’horloge, au sud-est, découvre les formations de Billal, son passage chez DHL et ses autres expériences.']
].map(([name,x,y,line,story],i)=>({
  name,line,story,style:outfits[i],place:PLACES[i],x:x*T+16,y:y*T+20,
  stops:[x*T+16,[13,27,11,27][i]*T+16],next:1,pause:3+i*1.6,step:0
}));

/* ---------- 2. Carte et dessin ---------- */
function rng(seed){
  return () => {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

let cache=null;
function build(){
  if(cache)return cache;
  const g=new Uint8Array(W*H).fill(3);
  const at=(x,y)=>x<0||y<0||x>=W||y>=H?3:g[y*W+x];
  const set=(x,y,t)=>g[y*W+x]=t;
  // 0 dalle, 1 rue, 3 vide, 4 mur, 5 arbre, 6 bac, 7 borne Wi-Fi, 8 banc
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
    const a=Math.abs(x-19),b=Math.abs(y-12);
    if(a+b>25||a===18&&b>4)continue;
    const road=(a<=1 || (a<=15&&(y>=10&&y<=12||y>=21&&y<=22)) ||
      (a>=8&&a<=10&&y>=8&&y<=22) || (a<=4&&b<=2) || (a<=3&&y>=7&&y<=13));
    set(x,y,road?1:0);
    if((at(x-1,y)===3||y<3||x>35||y===23)&&!road)set(x,y,5);
    if((a===5&&[4,5,8,15,16,19].includes(y))||(a===14&&[6,8,14,16,19].includes(y)))set(x,y,5);
    if((a===2&&[4,5,6,16,17,18,19].includes(y))||(a>=11&&a<=13&&[9,13,20].includes(y)))set(x,y,6);
    if((a===3&&[7,16,20].includes(y))||(a===7&&[9,20].includes(y)))set(x,y,7);
    if(a===4&&[4,17].includes(y))set(x,y,8);
    if(a<=1&&y>=8&&y<=10)set(x,y,4);
  }
  PLACES.forEach(p=>{
    for(let y=p.y;y<p.doorY;y++)for(let x=p.x;x<p.x+p.w;x++)set(x,y,4);
  });
  const off=document.createElement('canvas');
  off.width=W*T;off.height=H*T;
  const links=connections(PLACES),backdrop=skyline(rng(384));
  paintIsland(off.getContext('2d'),PLACES,at,rng(2027),links,backdrop);
  return cache={off,at,links,backdrop};
}
const walkable=(x,y)=>build().at(x,y)<3;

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
let S = null;   // état de la partie en cours, null quand la visite est fermée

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
      aria-label="Une ville connectée en pixel art : chaque bâtiment présente une partie du parcours de Billal. Le plan permet de rejoindre chaque guide et d’accéder à toutes les fiches."></canvas>
    <header class="wd-top">
      <div class="wd-brand"><svg width="26" height="30" viewBox="0 0 24 24" fill="#ff7461" aria-hidden="true"><path d="M12 23C8 18 3 13 3 9a9 9 0 0 1 18 0c0 4-5 9-9 14"/><circle cx="12" cy="9" r="3.3" fill="#19273a"/></svg>
        <div><small>Ville de Billal</small><b id="wd-location"></b></div></div>
      <div class="wd-prog" aria-live="polite"><span id="wd-count"></span><i aria-hidden="true"><b id="wd-progbar"></b></i></div>
      <nav class="wd-tools" aria-label="Menu de la visite">
        <button type="button" class="wd-tool" id="wd-places"><svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2" aria-hidden="true"><path d="M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17M15 5v17"/></svg><span id="wd-map-label">Plan</span></button>
        <button class="wd-tool" id="wd-book" aria-keyshortcuts="J">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
            <path d="M2 3q4-1 8 2 4-3 8-2v13q-4-1-8 2-4-3-8-2zM10 5v13"/>
          </svg>
          <span>Carnet</span><small id="wd-pages"></small>
        </button>
        <button type="button" class="wd-tool" id="wd-help" aria-label="Aide">?</button>
        <button type="button" class="wd-tool" id="wd-settings" aria-label="Thèmes et effets" title="Thèmes et effets">◐</button>
        <button type="button" class="wd-tool wd-classic" id="wd-classic"><span class="wd-l">Version </span>classique</button>
      </nav>
    </header>
    <div class="wd-goal" id="wd-goal">
      <div class="wd-goal-t"><small id="wd-goal-k">Prochaine étape</small><b id="wd-goal-name"></b></div>
      <button type="button" class="wd-go" id="wd-go">Y aller <span aria-hidden="true">➜</span></button>
    </div>
    <button type="button" class="wd-enter" id="wd-enter" hidden></button>
    <button class="wd-map" aria-label="Ouvrir le plan de la ville"><canvas class="wd-mini" width="390" height="250" aria-hidden="true"></canvas></button>
    <div class="wd-hint">Clique sur un lieu ou une bulle · <kbd>↑↓←→</kbd> Marcher · <kbd>E</kbd> Interagir</div>
    <div class="wd-pad" aria-hidden="true">
      <button type="button" tabindex="-1" data-dir="up">↑</button><button type="button" tabindex="-1" data-dir="left">←</button>
      <button type="button" tabindex="-1" data-dir="down">↓</button><button type="button" tabindex="-1" data-dir="right">→</button>
    </div>
    <section class="wd-panel" id="wd-panel" role="dialog" aria-labelledby="wd-p-title" hidden></section>
    <p class="wd-sr" aria-live="polite" id="wd-live"></p>`;
  document.body.appendChild(root);

  // le reste de la page devient inerte : clavier et lecteurs d'écran restent dans la visite
  const keep = new Set(['world', 'win-layer', 'win-overlay']);
  const inerted = [...document.body.children].filter(el => !keep.has(el.id) && !el.classList.contains('toast') && !el.classList.contains('cmdk') && !el.inert && el.tagName !== 'SCRIPT');
  inerted.forEach(el => { el.inert = true; });
  document.body.classList.add('in-world');
  window.dispatchEvent(new Event('bkos:world'));

  const seen = savedSet('expo.vus', byId);
  const opened = savedSet('ile.fiches', exhibitById);
  const saved = store.get('ile.pos', null);
  const player = {x:624,y:435,dir:'down',step:0,moving:false};
  if(saved&&Number.isFinite(saved.x)&&Number.isFinite(saved.y)&&!blocked(saved.x,saved.y)){
    player.x=saved.x;player.y=saved.y;
  }
  S = {
    root, world, seen, opened, player,
    residents:residents.map(n=>({...n})),
    cv: $('.wd-cv', root), mini: $('.wd-mini', root), panel: $('#wd-panel', root),
    enter: $('#wd-enter', root), live: $('#wd-live', root),
    keys: new Set(), route: null, near: null, panelOpen: false, view: { w: 0, h: 0 },
    cam: { x: 0, y: 0, zoom: 1 }, hits: [], raf: 0, last: 0,
    dpr: Math.min(2, window.devicePixelRatio || 1),
    touch: window.matchMedia('(pointer: coarse)').matches,
    reduced: K.reduced() || document.body.classList.contains('no-fx'),
    inerted,
    cleanups: []
  };
  S.ctx = S.cv.getContext('2d');
  S.sky=S.ctx.createPattern(world.backdrop,'repeat');
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(root);
  S.cleanups.push(() => ro.disconnect());

  wireUI();
  updateProgress();
  updateBook();
  S.raf = requestAnimationFrame(loop);
  S.cv.focus({ preventScroll: true });

  const returning=Boolean(saved || seen.size || opened.size);
  if(!store.get('ile.tuto',returning)){
    store.set('ile.tuto',false);
    return showIntro();
  }
  say('Bienvenue dans la ville de Billal. Sélectionnez une bulle pour parler ou un bâtiment pour le visiter.');
}

function savePosition(){
  const {x,y}=S.room ? S.room.outside : S.player;
  store.set('ile.pos', {x:Math.round(x),y:Math.round(y)});
}

function close(){
  if(!S) return;
  cancelAnimationFrame(S.raf);
  savePosition();
  S.cleanups.forEach(f => { try { f(); } catch {} });
  S.inerted.forEach(el => { el.inert = false; });
  document.body.classList.remove('in-world');
  window.dispatchEvent(new Event('bkos:world'));
  S.root.remove();
  S = null;
}

/* ---------- 4. Interface ---------- */
function say(msg){ if(S) S.live.textContent = msg; }

function resize(){
  if(!S)return;
  const r = S.root.getBoundingClientRect();
  S.view = { w: Math.max(200, r.width), h: Math.max(160, r.height) };
  const { cv, dpr, view } = S;
  cv.width = Math.round(view.w * dpr); cv.height = Math.round(view.h * dpr);
  cv.style.width = view.w + 'px'; cv.style.height = view.h + 'px';
  S.mapPos=null;S.repaint=true;
}

const nextPlace = () => { const id = TOUR.find(i => !S.seen.has(i)); return id ? byId(id) : null; };

function updateProgress(){
  const n = S.seen.size, tot = PLACES.length;
  $('#wd-count', S.root).textContent = `${n} lieu${n > 1 ? 'x' : ''} visité${n > 1 ? 's' : ''} sur ${tot}`;
  $('#wd-progbar', S.root).style.width = (n / tot * 100) + '%';
  const nx = nextPlace();
  $('#wd-goal-k', S.root).textContent = nx ? (n ? 'Prochaine étape' : 'Pour commencer') : '4 lieux visités';
  $('#wd-goal-name', S.root).textContent = nx ? `${nx.ico} · ${nx.name}` : 'Une question ?';
  $('#wd-go', S.root).innerHTML = nx ? 'Y aller <span aria-hidden="true">➜</span>' : 'Me contacter <span aria-hidden="true">➜</span>';
}

function goNext(){
  if(S.panelOpen)closePanel();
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

/* Le panneau suspend les déplacements et prend le focus. */
function showPanel(html, focusSel){
  const { panel } = S;
  S.cv.tabIndex=-1;
  $('.wd-top',S.root).inert=true;
  panel.innerHTML = html;
  panel.hidden = false; S.panelOpen = true;
  S.keys.clear(); S.route = null;
  S.player.moving=false;
  S.root.classList.add('panel-open');
  S.enter.hidden=true;S.near=null;
  panel.scrollTop = 0;
  const f = $(focusSel || '.wd-p-x', panel);
  if(f) f.focus({ preventScroll: true });
}
function closePanel(){
  if(!S || !S.panelOpen) return;
  if(S.panel.dataset.kind==='intro')store.set('ile.tuto',true);
  S.panel.hidden = true; S.panelOpen = false; S.repaint=true;
  S.panel.dataset.kind = '';
  S.panel.removeAttribute('data-place');
  S.speaker = null;
  S.chapter = null;
  S.cv.tabIndex=0;
  $('.wd-top',S.root).inert=false;
  S.root.classList.remove('panel-open');
  S.cv.focus({ preventScroll: true });

}

const head = (ico, kicker, title, sub) => `
  <header class="wd-p-head">
    <span class="wd-p-ico" aria-hidden="true">${ico}</span>
    <div><small>${kicker}</small><h2 id="wd-p-title">${title}</h2>${sub ? `<p>${sub}</p>` : ''}</div>
    <button type="button" class="wd-p-x" aria-label="Fermer et revenir à la visite" title="Fermer (Échap)">✕</button>
  </header>`;

// Le carnet peut être consulté sans déplacer le personnage. Le BUT figure dans
// deux salles, mais sa fiche ne compte qu’une seule fois dans le total.
function savedSet(key, valid){
  const values = store.get(key, []);
  return new Set(Array.isArray(values) ? values.filter(valid) : []);
}
const openedIn = place => place.exhibits.filter(id => S.opened.has(id)).length;
const complete = place => openedIn(place) === place.exhibits.length;
const bookCount = () => `${S.opened.size} / ${EXHIBITS.length}`;

function updateBook(){
  const place = S.room?.place;
  const book = $('#wd-book', S.root);
  book.title = `Carnet de voyage · ${bookCount()} fiches (J)`;
  book.setAttribute('aria-label', book.title);
  $('#wd-pages', S.root).textContent = bookCount();
  if(place){
    $('#wd-goal-k', S.root).textContent = complete(place) ? 'Toutes les fiches vues' :
      `Fiches vues · ${openedIn(place)} / ${place.exhibits.length}`;
  }
}

function showBook(place = S.room?.place || PLACES.find(p => !complete(p)) || PLACES[0]){
  S.chapter = place;
  const tabs = PLACES.map(p => `
    <button data-chapter="${p.id}" style="--tab:${p.palette[1]}" aria-pressed="${p===place}">
      <canvas width="268" height="208" aria-hidden="true"></canvas>
      <b>${p.tag}</b>
      <small>${complete(p) ? '✓ ' : ''}${openedIn(p)} / ${p.exhibits.length}</small>
    </button>`).join('');
  const pages = place.exhibits.map(id => `
    <button data-exhibit="${id}">
      <canvas width="200" height="132" aria-hidden="true"></canvas>
      <span><b>${EXPO_LABELS[id]}</b><small>${esc(exhibitById(id).sub)}</small></span>
      <i aria-label="${S.opened.has(id)?'Fiche consultée':'Ouvrir la fiche'}">${S.opened.has(id)?'✓':'→'}</i>
    </button>`).join('');
  S.panel.dataset.kind = 'book';
  S.panel.style.setProperty('--binding',place.palette[2]);
  S.panel.style.setProperty('--ribbon',place.palette[1]);
  showPanel(`
    <header class="journal-cover">
      <div><small>Ville de Billal</small><h2 id="wd-p-title">Carnet de voyage</h2></div>
      <strong>${bookCount()} fiches</strong>
      <button class="wd-p-x" aria-label="Fermer le carnet">×</button>
    </header>
    <div class="wd-p-body">
      <div class="book-tabs">${tabs}</div>
      <div class="book-title">
        <h3>${place.room}</h3>
        ${place===S.room?.place?'<span>Tu es ici</span>':`<button data-go="${place.id}">Entrer →</button>`}
      </div>
      <div class="book-pages">${pages}</div>
    </div>
    <footer class="journal-foot">
      <button data-map>Plan de la ville</button>
      <button data-gallery>Retour au jeu</button>
    </footer>`, '[data-chapter][aria-pressed=true]');
  $$('.book-tabs canvas', S.panel).forEach((el,i) => {
    const p = PLACES[i];
    const c = el.getContext('2d');
    c.translate(134 - p.ix, 187 - p.doorY*T);
    building(c,p);
  });
  $$('.book-pages canvas', S.panel).forEach((el,i) => drawObject(el,place,place.exhibits[i]));
  say(`${place.room}, ${openedIn(place)} fiches vues sur ${place.exhibits.length}.`);
}

function drawObject(canvas,place,id){
  furniture(canvas.getContext('2d'),{id,x:100,y:91,w:stationWidth(place)},place);
}
const stationWidth = place => place.id==='competences'?172:144;


function toggleShot(button){
  const expand=button.getAttribute('aria-expanded')!=='true';
  button.setAttribute('aria-expanded',String(expand));
  $('span',button).textContent=expand?'Réduire':'Agrandir';
  button.scrollIntoView({block:'start',behavior:'instant'});
  button.focus({preventScroll:true});
}

function changePage(delta){
  const ids = S.chapter.exhibits;
  const i = ids.indexOf(S.panel.dataset.place);
  showExhibit(exhibitById(ids[(i + delta + ids.length) % ids.length]));
  if(!S.reduced){
    $('.wd-p-body',S.panel).animate([
      {transform:'translateX('+delta*24+'px)', opacity:.45},
      {transform:'none',opacity:1}
    ],{duration:165,easing:'ease-out'});
  }
}

function showExhibit(p, explanation=false){
  const place = S.chapter;
  const guide = place.guide;
  const index = place.exhibits.indexOf(p.id);
  if(!S.opened.has(p.id)){
    S.opened.add(p.id);
    store.set('ile.fiches',[...S.opened]);
    updateBook();
  }
  const actions = p.actions.map((a,i)=>{
    const label = esc(a.label.replace(/^[^\p{L}]+/u,'').replace(/ →$/,''));
    return a.href
      ? `<a href="${esc(a.href)}"${a.download?' download':' target="_blank" rel="noopener"'}>${label}</a>`
      : `<button data-act="${i}">${label}</button>`;
  }).join('');
  const note = p.clair.startsWith('<dl') ? p.clair : `<p>${p.clair}</p>`;
  const detail = explanation
    ? `<div class="journal-note"><strong>${guide}</strong>${note}</div>`
    : p.html + (actions ? `<div class="journal-actions">${actions}</div>` : '');

  S.panel.dataset.kind = 'exhibit';
  S.panel.dataset.place = p.id;
  S.panel.style.setProperty('--binding',place.palette[2]);
  S.panel.style.setProperty('--ribbon',place.palette[1]);
  showPanel(`
    <header class="journal-cover">
      <canvas width="200" height="132" aria-hidden="true"></canvas>
      <div><small>${place.room}</small>
        <h2 id="wd-p-title">${esc(p.name)}</h2><p>${esc(p.sub)}</p>
      </div>
      <button class="wd-p-x" aria-label="Fermer la fiche" title="Fermer (Échap)">×</button>
    </header>
    <div class="journal-tabs">
      <button data-note="0" aria-pressed="${!explanation}">Fiche</button>
      <button data-note="1" aria-pressed="${explanation}">${guide} explique</button>
      <button data-book>Sommaire</button>
    </div>
    <div class="wd-p-body" tabindex="0">${detail}</div>
    <footer class="journal-foot">
      <button data-turn="-1" aria-label="Fiche précédente">←</button>
      <span>${index+1} / ${place.exhibits.length}</span>
      <button data-turn="1" aria-label="Fiche suivante">→</button>
      <button data-gallery>Retour au jeu</button>
    </footer>`,explanation?'[data-note="1"]':'.wd-p-body');
  const canvas = $('.journal-cover canvas',S.panel);
  if(explanation){
    const c = canvas.getContext('2d');
    c.scale(2.4,2.4);
    actor(c,42,52,guides[PLACES.indexOf(place)]);
  }else{
    drawObject(canvas,place,p.id);
  }
  say(`${p.name}, fiche ${index+1} sur ${place.exhibits.length}.`);
}
/* Chaque salle possède sa propre grille de déplacement. */
const ROOM_W=768, ROOM_H=576;
const EXPO_LABELS={maison:'Profil',cv:'Curriculum vitae',langues:'Langues',poste:'Contact',serveurs:'Compétences techniques',cisco:'Certifications Cisco',netscan:'NetScan',atelier:'Montage PC',iut:'Développement / BUT',arcade:'Démonstrations',lycee:'BTS SIO et bac',dhl:'DHL · Maintenance',chantier:'Moncocol',bureau:"Bureau d’études"};
const layouts={
  accueil:[[170,211],[598,211],[170,399],[598,399]],
  competences:[[168,296],[600,296]],
  projets:[[190,211],[578,211],[146,407],[622,407]],
  experiences:[[156,183],[612,183],[156,319],[612,319],[156,455]]
};
function openPlace(p){
  if(S.room)leaveRoom(false);
  if(S.panelOpen)closePanel();
  markSeen(p);
  const stations=p.exhibits.map((id,i)=>{
    const [x,y]=layouts[p.id][i];
    return {id,name:EXPO_LABELS[id],x,y,w:stationWidth(p),h:52};
  });
  const guide={id:'guide',name:p.guide,x:384,y:208,w:42,h:26,style:guides[PLACES.indexOf(p)],line:p.line};
  const exit={id:'exit',name:'Sortie',x:384,y:550,w:112,h:22};
  const floor=document.createElement('canvas');
  floor.width=ROOM_W;floor.height=ROOM_H;
  paintRoom(floor.getContext('2d'),p,stations);
  S.repaint=true;
  S.room={place:p,entered:performance.now(),outside:{x:p.ix,y:p.iy},stations,guide,floor,objects:[guide,...stations,exit]};
  Object.assign(S.player,{x:384,y:426,dir:'up',moving:false});
  S.keys.clear(); S.route=null; S.near=null;
  S.root.classList.add('in-museum');
  S.enter.hidden=true; S.cv.focus({preventScroll:true});
  updateBook();
  $('#wd-goal-name',S.root).textContent=p.room;
  $('#wd-go',S.root).textContent='Sortir';
  $('#wd-map-label',S.root).textContent='Guide';
  say(p.room+'. '+p.guide+' vous accueille. Choisissez un objet ou ouvrez le guide.');
}
function leaveRoom(celebrate=true){
  if(!S.room)return;
  S.repaint=true;
  const pos=S.room.outside;
  S.room=null; Object.assign(S.player,{x:pos.x,y:pos.y+24,dir:'down',moving:false});
  S.keys.clear();S.route=null;S.near=null; S.enter.hidden=true;
  S.root.classList.remove('in-museum');
  $('#wd-map-label',S.root).textContent='Plan';
  updateProgress();
  S.cv.focus({preventScroll:true});
  if(celebrate&&S.seen.size===PLACES.length&&!store.get('expo.fini',false)){
    store.set('expo.fini',true);showEnd();
  }
}
function roomObjects(){return S.room.objects;}
function roomNear(){
  return roomObjects().find(o=>Math.abs(S.player.x-o.x)<o.w/2+22 && Math.abs(S.player.y-(o.y+o.h/2))<49)||null;
}
function talk(n,answer=false){
  const indoor=n.id==='guide',p=indoor?S.room.place:n.place;
  const [question,reply]=prompts[PLACES.indexOf(p)];
  S.speaker=n;
  S.panel.dataset.kind='dialogue';
  const choices=indoor?S.room.stations.map(s=>`<button class="wd-place" data-exhibit="${s.id}">${esc(s.name)} ${S.opened.has(s.id)?'✓':'→'}</button>`).join(''):
    `<button class="wd-place" data-walk="${p.id}">Aller à ${p.tag} →</button>`;
  showPanel(`${head('<canvas width="68" height="70"></canvas>',indoor?p.room:'Habitant de la ville',n.name)}
    <div class="wd-p-body"><p class="wd-speech">${esc(answer?reply:indoor?p.intro:n.story)}</p>
    <div class="wd-places">${choices}
    <button class="wd-place" data-answer="${answer?'back':'ask'}">${answer?'Revenir au dialogue':question}</button></div></div>
    <footer class="wd-p-foot"><button class="wd-link" data-map>Plan de la ville</button>
    <button class="btn btn-primary btn-mini" data-back>Merci !</button></footer>`);
  actor($('canvas',S.panel).getContext('2d'),34,63,n.style);
}
function interact(o){
  if(!o)return;
  S.route=null;S.keys.clear();
  if(o===hub)return showNetwork();
  if(o.story)return talk(o);
  if(!S.room)return openPlace(o);
  if(o.id==='exit')return leaveRoom();
  if(o.id==='guide')return talk(o);
  S.chapter=S.room.place;
  showExhibit(exhibitById(o.id));
}
function roomBlocked(x,y){
  if(x<48||x>720||y<120||y>558)return true;
  return roomObjects().some(o=>o.id!=='exit'&&Math.abs(x-o.x)<o.w/2+9&&y>o.y-o.h/2-4&&y<o.y+o.h/2+12);
}
function roomClick(x,y){
  const o=roomObjects().find(o=>Math.abs(x-o.x)<o.w/2+8&&y>=o.y-(o.id==='guide'?54:83)&&y<=o.y+56);
  if(o&&S.reduced)return interact(o);
  const target=o?{x:o.x,y:o.id==='exit'?548:o.y+o.h/2+36}:{x:Math.max(48,Math.min(720,x)),y:Math.max(120,Math.min(558,y))};

  // Chercher un trajet praticable entre les meubles.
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
  if(S.reduced){Object.assign(S.player,route.at(-1));S.route=null;return;}
  S.route={pts:route,i:0,place:o,fast:false};
}

function journalHeader(kicker,title){
  return `<header class="journal-cover">
    <div><small>${esc(kicker)}</small><h2 id="wd-p-title">${esc(title)}</h2></div>
    <button class="wd-p-x" aria-label="Fermer">×</button></header>`;
}

function showIntro(step=0){
  const touch=S.touch;
  const steps=[
    ['Bienvenue en ville !', 'Ton personnage porte une <b>casquette rouge</b>. Sélectionne le globe pour voir comment les quatre bâtiments sont reliés.',
      touch?'Touche le sol pour marcher ou utilise les flèches à l’écran.':'Clique sur le sol pour marcher ou utilise les flèches du clavier, ZQSD ou WASD.'],
    ['Parle et explore', 'Lina connaît bien la ville. '+(touch?'Touche sa bulle pour lui parler.':'Clique sur sa bulle ou approche-toi et appuie sur <kbd>E</kbd>.'),
      touch?'Touche un bâtiment pour y entrer, puis un objet marqué de crochets dorés pour lire sa fiche.':'Clique sur un bâtiment pour y entrer. Près d’un objet marqué de crochets dorés, appuie sur <kbd>E</kbd> pour lire sa fiche.'],
    ['À toi de jouer !', 'Le <b>Plan</b>'+(touch?'':' <kbd>M</kbd>')+' te guide vers les quatre bâtiments. Le <b>Carnet</b>'+(touch?'':' <kbd>J</kbd>')+' garde la trace des 14 fiches que tu découvres.',
      'Pour commencer, rejoins la tour rouge en haut à gauche. Tu y trouveras le profil et le CV de Billal.']
  ];
  const [title,lead,tip]=steps[step];
  S.panel.dataset.kind='intro';
  showPanel(`
    <div class="tour-art" aria-hidden="true">
      <canvas width="360" height="112"></canvas>
      ${step===1?'<b>Salut, moi c’est Lina !</b>':''}
    </div>
    <div class="tour-copy" aria-live="polite">
      <small>Premiers pas · ${step+1} / 3</small>
      <h2 id="wd-p-title">${title}</h2>
      <p>${lead}</p><p>${tip}</p>
    </div>
    <footer class="journal-foot">
      <button data-gallery>Passer</button>
      ${step?`<button data-intro="${step-1}" aria-label="Étape précédente">←</button>`:''}
      <button data-intro="${step+1}">${step===2?'Explorer':'Suivant'} →</button>
    </footer>`, '[data-intro="'+(step+1)+'"]');
  const c=$('canvas',S.panel).getContext('2d');
  c.imageSmoothingEnabled=false;
  if(step===2){
    const house=PLACES[0];
    c.drawImage(S.world.off,house.ix-216,house.iy-134,432,134,0,0,360,112);
  }else{
    c.drawImage(S.world.off,444,356,360,112,0,0,360,112);
    actor(c,step?140:180,87,hero,step?'right':'down');
    if(step)actor(c,216,87,residents[0].style,'left');
  }
}

function showTutorial(){
  S.panel.dataset.kind='help';
  showPanel(`${journalHeader('Ville de Billal','Comment explorer ?')}
    <div class="wd-p-body" tabindex="0">
      <div class="journal-actions"><button data-intro="0">Revoir le tutoriel</button></div><p>Ton personnage porte une casquette rouge. Sur le plan, suis le point rouge.</p>
      <p><b>Marcher</b> — Touche le sol ou utilise les flèches, ZQSD ou WASD.</p>
      <p><b>Discuter</b> — Sélectionne une bulle ou approche-toi et appuie sur <kbd>E</kbd> ou <kbd>Entrée</kbd>.</p>
      <p><b>Explorer</b> — Touche un bâtiment, puis un objet dans la salle. Les crochets dorés indiquent ce que tu peux examiner avec <kbd>E</kbd>.</p>
      <p><b>Carnet</b> — <kbd>J</kbd> ouvre le sommaire. Utilise ← et → ou glisse le doigt sur le texte pour changer de page. Une coche indique les fiches déjà vues.</p>
      <p><b>Réseau</b> — Sélectionne le globe lumineux au centre pour afficher les connexions de la ville.</p>
      <p><b>Se repérer</b> — <kbd>M</kbd> ouvre le plan. Choisis une destination pour y entrer immédiatement ou suis le chemin à pied.</p>
      <p><kbd>Échap</kbd> ferme une fiche ou quitte un bâtiment.</p>
    </div><footer class="journal-foot"><button data-map>Plan de la ville</button><button data-gallery>Reprendre</button></footer>`,'.wd-p-body');
}

const hub={x:624,y:268};
function showNetwork(){
  S.panel.dataset.kind='network';
  const nodes=PLACES.map((p,i)=>`
    <button data-go="${p.id}" style="--wire:${p.palette[1]}">
      <b>${p.tag}</b><small>192.168.1.${(i+1)*10}</small>
    </button>`).join('');
  showPanel(`${journalHeader('Place du Réseau','Le réseau de la ville')}
    <div class="wd-p-body">
      <div class="city-net">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          ${PLACES.map((p,i)=>`<path d="M${i%2?75:25} ${i<2?20:80} V50 H50" stroke="${p.palette[1]}" />`).join('')}
        </svg>
        <span>Commutateur</span>
        ${nodes}
      </div>
      <p>Dans ce réseau en étoile, le commutateur relie les quatre bâtiments. Chaque adresse IP fictive représente un ordinateur du quartier. Choisis un bâtiment pour le visiter.</p>
    </div>
    <footer class="journal-foot"><button data-map>Plan</button><button data-gallery>Reprendre</button></footer>`,'[data-go]');
}


function showList(){
  const target = nextPlace() || PLACES[0];
  const items = PLACES.map(p=>`<li>
    <button class="wd-place" data-go="${p.id}" aria-label="Entrer · ${p.tag}">
      <span class="wd-place-ico" style="background:${p.palette[1]}">${p.ico}</span>
      <span><b>${p.tag} ${S.seen.has(p.id)?'✓':''}</b>
      <small>${openedIn(p)} / ${p.exhibits.length} fiches vues</small></span>
    </button>
    <button class="atlas-walk" data-walk="${p.id}" aria-label="À pied · ${p.tag}">À pied</button>
    </li>`).join('');
  S.panel.dataset.kind='list';
  showPanel(`${journalHeader('Plan de la ville',locationName())}
    <div class="wd-p-body">
      <div class="atlas-layout">
        <div>
          <canvas class="wd-atlas" width="936" height="600" aria-hidden="true"></canvas>
          <div class="atlas-key"><span>Ta position</span><span id="wd-itinerary"></span></div>
        </div>
        <ul class="wd-places">${items}</ul>
      </div>
      <p>Chaque ligne rejoint un bâtiment. Sélectionne son nom pour entrer ou « À pied » pour suivre les pointillés.</p>
    </div>
    <footer class="journal-foot">
      <button data-network>Réseau</button>
      <button data-book>Carnet</button>
      <button data-gallery>Reprendre</button>
    </footer>`,`[data-go="${target.id}"]`);
  previewRoute(target);
}

function previewRoute(p){
  const pos=S.room?S.room.outside:S.player;
  const path=findPath(Math.floor(pos.x/T),Math.floor((pos.y-4)/T),p.doorX,p.doorY);
  mapOn($('.wd-atlas',S.panel),true,path);
  $$('[data-go]',S.panel).forEach(b=>b.classList.toggle('route-target',b.dataset.go===p.id));
  $('#wd-itinerary',S.panel).textContent=p.tag;
}

function showEnd(){
  S.panel.dataset.kind='end';
  showPanel(`${journalHeader('Ville de Billal','Les quatre lieux sont visités !')}
    <div class="wd-p-body">
      <p>Tu as consulté ${S.opened.size} des ${EXHIBITS.length} fiches. ${S.opened.size===EXHIBITS.length?'Ton carnet est complet !':'Tu peux retrouver les autres dans ton carnet.'}</p>
      <div class="journal-actions">
        <button data-book>Ouvrir mon carnet</button>
        <button data-app="contact">Me contacter</button>
        <button data-app="cv">Voir mon CV</button>
      </div>
    </div>
    <footer class="journal-foot">
      <button data-section="top">Version classique</button>
      <button data-back data-gallery>Reprendre</button>
    </footer>`, '[data-book]');
}


function wireUI(){
  const { root, panel } = S;
  const on = (el, ev, fn, opt) => { el.addEventListener(ev, fn, opt); S.cleanups.push(() => el.removeEventListener(ev, fn, opt)); };

  on($('#wd-places', root), 'click', ()=>S.room?talk(S.room.guide):showList());
  on($('.wd-map', root), 'click', showList);
  on($('#wd-book', root), 'click', () => showBook());
  on($('#wd-help', root), 'click', showTutorial);
  on($('#wd-settings', root), 'click', () => K.launch('settings'));
  on($('#wd-classic', root), 'click', () => K.toClassic('top'));
  on($('#wd-go', root), 'click', goNext);
  on(S.enter, 'click', () => interact(S.near));

  const showPath = e => {
    if(panel.dataset.kind!=='list')return;
    const b=e.target.closest('[data-go],[data-walk]');
    if(b)previewRoute(byId(b.dataset.go||b.dataset.walk));
  };
  on(panel,'focusin',showPath);
  on(panel,'pointerover',showPath);
  // Laisser le défilement vertical et le zoom à deux doigts au navigateur.
  let swipe;
  on(panel,'touchstart',e=>{
    swipe=panel.dataset.kind==='exhibit' && e.touches.length===1 &&
      !e.target.closest('button,a') ? e.touches[0] : null;
  },{passive:true});
  on(panel,'touchmove',e=>{
    if(!swipe)return;
    const dx=Math.abs(e.touches[0].clientX-swipe.clientX);
    const dy=Math.abs(e.touches[0].clientY-swipe.clientY);
    if(dy>12 && dy>dx)swipe=null;
    else if(dx>12 && dx>2*dy && e.cancelable)e.preventDefault();
  },{passive:false});
  on(panel,'touchcancel',()=>{swipe=null;});
  on(panel,'touchend',e=>{
    if(!swipe)return;
    const touch=e.changedTouches[0];
    const dx=touch.clientX-swipe.clientX, dy=touch.clientY-swipe.clientY;
    swipe=null;
    if(panel.dataset.kind==='exhibit' && Math.abs(dx)>55 && Math.abs(dx)>2*Math.abs(dy)){
      if(e.cancelable)e.preventDefault();
      changePage(dx<0?1:-1);
    }
  },{passive:false});
  on(panel, 'click', (e) => {
    if(e.target.classList.contains('wd-atlas')){
      const r=e.target.getBoundingClientRect();
      const x=(e.clientX-r.left)*W*T/r.width,y=(e.clientY-r.top)*H*T/r.height;
      const p=PLACES.find(o=>Math.abs(o.ix-x)<154&&Math.abs(o.iy-100-y)<122);
      if(p)openPlace(p);
      return;
    }
    const b = e.target.closest('button, a');
    if(!b) return;
    if(b.hasAttribute('data-intro')){
      const step=Number(b.dataset.intro);
      return step===3?closePanel():showIntro(step);
    }
    if(b.classList.contains('wd-p-x') || b.hasAttribute('data-back')) return closePanel();
    if(b.dataset.section){ K.toClassic(b.dataset.section); return; }
    if(b.hasAttribute('data-gallery')){ closePanel(); return; }
    if(b.hasAttribute('data-zoom'))return toggleShot(b);
    if(b.dataset.turn)return changePage(Number(b.dataset.turn));
    if(b.dataset.note)return showExhibit(exhibitById(panel.dataset.place),b.dataset.note==='1');
    if(b.dataset.chapter)return showBook(byId(b.dataset.chapter));
    if(b.hasAttribute('data-book'))return showBook(S.chapter || undefined);
    if(b.dataset.exhibit){
      if(panel.dataset.kind==='dialogue')S.chapter=S.room.place;
      return showExhibit(exhibitById(b.dataset.exhibit));
    }
    if(b.dataset.answer)return talk(S.speaker,b.dataset.answer==='ask');
    if(b.hasAttribute('data-network'))return showNetwork();
    if(b.hasAttribute('data-map'))return showList();
    if(b.dataset.walk){
      closePanel();
      if(S.room)leaveRoom(false);
      return walkTo(byId(b.dataset.walk));
    }
    if(b.dataset.go)return openPlace(byId(b.dataset.go));
    if(b.dataset.app){ e.stopPropagation(); K.launch(b.dataset.app); return; }
    if(b.dataset.act !== undefined){
      const p = exhibitById(panel.dataset.place), a = p && p.actions[+b.dataset.act];
      if(!a) return;
      if(a.app) K.launch(a.app);
      else if(a.copy) K.copy(a.copy);
    }
  });

  // --- clavier ---
  const DIRS = { ArrowUp: 'up', KeyW: 'up', KeyZ: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', KeyQ: 'left', ArrowRight: 'right', KeyD: 'right' };
  on(window, 'keydown', (e) => {
    // une fenêtre (CV, terminal, fiche…) ouverte par-dessus garde son clavier
    const a = document.activeElement;
    if(a && a.closest && a.closest('.win, .cmdk')) return;
    if(e.ctrlKey || e.metaKey || e.altKey) return;
    if(e.key === 'Tab') return trapTab(e);
    const onCtl = a && (a.tagName === 'BUTTON' || a.tagName === 'A');
    if(panel.dataset.kind==='intro'){
      e.stopPropagation();
      if(e.key==='Escape'){ e.preventDefault(); closePanel(); }
      if(e.repeat && e.key==='Enter')e.preventDefault();
      return;
    }
    if(e.code==='KeyM'){
      e.preventDefault(); e.stopPropagation();
      if(!e.repeat){
        if(panel.dataset.kind==='list')closePanel();
        else showList();
      }
      return;
    }
    if(e.code==='KeyJ'){
      e.preventDefault(); e.stopPropagation();
      if(e.repeat)return;
      if(panel.dataset.kind==='book')closePanel();
      else showBook(panel.dataset.kind==='exhibit'?S.chapter:undefined);
      return;
    }
    if(e.key === 'Escape'){
      e.preventDefault(); e.stopPropagation();
      const zoomed=S.panelOpen && $('[data-zoom][aria-expanded=true]',panel);
      if(zoomed)toggleShot(zoomed);
      else if(S.panelOpen)closePanel();
      else if(S.room)leaveRoom();
      else showList();
      return;
    }
    if(S.panelOpen){
      if(panel.dataset.kind==='book' && ['ArrowLeft','ArrowRight'].includes(e.key)){
        e.preventDefault(); e.stopPropagation();
        const i = PLACES.indexOf(S.chapter);
        if(!e.repeat)showBook(PLACES[(i+(e.key==='ArrowRight'?1:-1)+PLACES.length)%PLACES.length]);
        return;
      }
      if(panel.dataset.kind==='exhibit'){
        e.stopPropagation();
        if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
          e.preventDefault();
          if(!e.repeat)changePage(e.key==='ArrowLeft'?-1:1);
        }else if(e.code==='KeyE'&&!e.repeat){
          e.preventDefault();
          closePanel();
        }
        return;
      }
      if(!onCtl && e.key === 'Enter'){ e.preventDefault(); closePanel(); }
      e.stopPropagation();
      return;
    }
    if(DIRS[e.code]){
      S.cv.focus({preventScroll:true});e.preventDefault(); S.keys.add(DIRS[e.code]); S.route = null;
    } else if(!onCtl && (e.key === 'Enter' || e.key === ' ' || e.code === 'KeyE')){
      e.preventDefault();
      if(!e.repeat)interact(S.near);
    }
    // les raccourcis du site (T, P, M…) ne se déclenchent pas pendant la visite
    e.stopPropagation();
  }, true);
  on(window, 'keyup', (e) => { if(DIRS[e.code]) S.keys.delete(DIRS[e.code]); });
  on(window, 'blur', () => S.keys.clear());
  on(window, 'pagehide', savePosition);
  function updateMotion(){
    S.reduced=K.reduced() || document.body.classList.contains('no-fx');
    S.repaint=true;
    if(S.reduced)S.residents.forEach(n=>{n.moving=false;});
  }
  on(window.matchMedia('(prefers-reduced-motion: reduce)'), 'change', updateMotion);
  on(window,'bkos:effects',updateMotion);
  on(document.fonts,'loadingdone',()=>{S.repaint=true;});


  // --- souris / tactile : on marche jusqu'au point touché ---
  on(S.cv, 'pointerdown', (e) => {
    S.repaint=true;
    if(S.panelOpen){ if(panel.dataset.kind!=='intro')closePanel(); return; }
    S.cv.focus({ preventScroll: true });
    const r = S.cv.getBoundingClientRect();
    const x=e.clientX-r.left,y=e.clientY-r.top;
    const wx=x/S.cam.zoom+S.cam.x,wy=y/S.cam.zoom+S.cam.y;
    const label=[...S.hits].reverse().find(h=>x>=h.x&&x<=h.x+h.w&&y>=h.y&&y<=h.y+h.h)?.n;
    if(S.room)return label?roomClick(label.x,label.y):roomClick(wx,wy);
    if(label===hub || (!label && Math.abs(wx-hub.x)<52 && Math.abs(wy-hub.y)<78))return showNetwork();
    const npc=S.residents.find(n=>Math.abs(wx-n.x)<25&&wy>=n.y-55&&wy<n.y+8);
    const hit=label||npc||PLACES.find(p=>Math.abs(wx-p.ix)<124&&wy>=p.y*T&&wy<=p.iy);
    if(hit)return walkTo(hit);
    const t = nearestWalkable(Math.floor(wx / T), Math.floor(wy / T));
    if(t) walkToTile(t[0], t[1], null);
  });
  $$('.wd-pad button', root).forEach(b => {
    const d = b.dataset.dir;
    on(b, 'pointerdown', (e) => { e.preventDefault(); if(!S.panelOpen){ S.keys.add(d); S.route = null; } });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => on(b, ev, () => S.keys.delete(d)));
  });
}

// Tab reste dans la visite (ou dans le panneau ouvert)
function trapTab(e){
  const scope = S.panelOpen ? S.panel : S.root;
  const items = $$('.wd-p-body[tabindex], button:not([hidden]):not([tabindex="-1"]), a[href], canvas[tabindex="0"]', scope)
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
  S.keys.clear();
  const [tx, ty] = feetTile();
  if(p.story){
    if(S.reduced||Math.hypot(S.player.x-p.x,S.player.y-p.y)<76)return talk(p);
    walkToTile(Math.floor(p.x/T),Math.floor(p.y/T),p);
    if(!S.route)return talk(p);
    say('En route vers '+p.name+'.');
    return;
  }
  if(tx === p.doorX && ty === p.doorY){ S.player.dir = 'up'; openPlace(p); return; }
  if(S.reduced)return openPlace(p);
  walkToTile(p.doorX, p.doorY, p);
  if(!S.route) { openPlace(p); return; }
  say(`En route vers : ${p.name}.`);
}
function walkToTile(gx, gy, place){
  const [sx, sy] = feetTile();
  const path = findPath(sx, sy, gx, gy);
  if(!path){ S.route = null; return; }
  // Rejoindre le centre de départ avant le premier virage évite de couper les coins.
  if(path.length)path.unshift([sx,sy]);
  const pts = path.map(([x, y]) => ({ x: (x + .5) * T, y: (y + .5) * T + 6 }));
  if(place?.story)pts.pop();
  else if(place)pts.push({x:place.ix,y:place.iy});
  if(S.reduced){Object.assign(S.player,pts.at(-1));S.route=null;return;}
  S.route = { pts, i: 0, place, fast: !!place };
}

const HB = { w: 16, h: 10 };   // boîte de collision, aux pieds
const blocked = (x, y) => {
  const l = x - HB.w / 2, r = x + HB.w / 2, t = y - HB.h, b = y;
  return solidAt(l, t) || solidAt(r, t) || solidAt(l, b) || solidAt(r, b);
};

// Chaque habitant reste sur son allée. Lorsqu’on le vise, le trajet garde
// une destination stable jusqu’au début du dialogue.
function updateResidents(dt){
  if(S.room || S.reduced)return;
  for(const n of S.residents){
    n.moving=false;
    if(S.route?.place===n || Math.hypot(n.x-S.player.x,n.y-S.player.y)<122)continue;
    if(n.pause>0){n.pause-=dt;continue;}
    const goal=n.stops[n.next];
    const distance=goal-n.x;
    const dx=Math.sign(distance)*Math.min(Math.abs(distance),dt*38);
    n.x+=dx;
    n.dir=dx<0?'left':'right';
    n.moving=true;
    n.step+=dt*6;
    if(n.x===goal){
      n.next=1-n.next;
      n.pause=4;
    }
  }
}

function nearby(){
  if(S.panelOpen||S.route)return null;
  if(S.room)return roomNear();
  const {x,y}=S.player;
  if(Math.abs(x-hub.x)<82 && Math.abs(y-hub.y)<117)return hub;
  return S.residents.find(n=>Math.hypot(n.x-x,n.y-y)<61) ||
    PLACES.find(p=>Math.abs(p.ix-x)<48&&Math.abs(p.iy-y)<44) || null;
}

function promptInteraction(){
  const target=nearby();
  if(S.near===target)return;
  S.near=target;
  S.enter.hidden=!target;
  if(!target)return;
  const action=target===hub?'Voir le réseau':target.style?'Parler à '+target.name:target.id==='exit'?'Sortir':
    (S.room?'Voir · ':'Entrer · ')+target.name;
  S.enter.textContent=action+(S.touch?'':' · E');
  say(action);
}

// Les crochets suivent l’objet ciblé, même si le personnage masque le nom.
function highlight(c,x,y,width,height,t){
  const offset=2*Math.sin(t/280);
  for(const sx of [-1,1])for(const sy of [-1,1]){
    c.save();
    c.translate(x+sx*(width/2+offset),y+sy*(height/2+offset));
    c.scale(-sx,-sy);
    c.beginPath();c.moveTo(0,13);c.lineTo(0,0);c.lineTo(13,0);
    c.strokeStyle='#263045';c.lineWidth=7;c.stroke();
    c.strokeStyle='#ffdc59';c.lineWidth=4;c.stroke();
    c.restore();
  }
}


function update(dt){
  updateResidents(dt);
  const collision=S.room?roomBlocked:blocked;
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
    if(!collision(P.x + vx, P.y)) P.x += vx;
    if(!collision(P.x, P.y + vy)) P.y += vy;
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
      if(R.place){ P.dir = 'up'; interact(R.place); }
    }
    return;
  }
  P.moving = false;
}

/* ---------- 6. Rendu ---------- */
function roundRect(ctx, x, y, w, h, r){
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

// Une seule transformation pour le dessin, les étiquettes et les clics.
function camera(){
  const {view:{w,h},player,cam,room,touch}=S;
  const ww=room?ROOM_W:W*T,wh=room?ROOM_H:H*T;
  const top=h<500?62:78,bottom=h<500?52:touch&&h>570?171:82;
  const z=room?Math.min(1.7,w/665,Math.max(.45,Math.min((w-32)/ww,(h-top-bottom)/wh))):
    Math.min(1.85,Math.max(.88,Math.min(w/1080,h/831)));
  const axis=(v,start,end,size,margin)=>{
    const span=(end-start)/z;
    const min=-margin,max=size+margin-span;
    return (min>max?(size-span)/2:Math.min(max,Math.max(min,v-span/2)))-start/z;
  };
  cam.zoom=z;
  cam.x=Math.round(axis(player.x,0,w,ww,room?20:50));
  cam.y=Math.round(axis(player.y,top,h-bottom,wh,room?10:12));
  if(room&&w<680)cam.x=Math.round((ww-w/z)/2);
  if(!room&&h>=620){
    // Garde les façades sous le bandeau tant que le joueur reste sur la place.
    const north=82-104/z, south=player.y-(h-(touch?218:123))/z;
    cam.y=Math.round(Math.max(south,Math.min(cam.y,north)));
  }
}
const screen=(x,y)=>[(x-S.cam.x)*S.cam.zoom,(y-S.cam.y)*S.cam.zoom];
function badge(x,y,label,p,object){
  const c=S.ctx;
  const compact=S.view.w<680||S.view.h<510;
  c.font='800 '+(compact?(p?12:11):(p?15:13))+'px Inter, sans-serif';
  c.textAlign='center';c.textBaseline='middle';
  const w=Math.ceil(c.measureText(label).width)+(p?54:compact?13:24),h=p?34:compact?21:27;
  if(p){
    if(x<w/2)label='← '+label;
    if(x>S.view.w-w/2)label+=' →';
  }
  // Si les deux destinations pointent vers le même bord, séparer les panneaux.
  if(p){
    const east=p.x>W/2;
    const min=east?Math.min(S.view.w/2+w/2+3,Math.max(w/2+7,170+w/2)):w/2+7;
    const max=east?S.view.w-w/2-7:Math.max(S.view.w/2-w/2-3,S.view.w-206-w/2);
    x=Math.max(min,Math.min(max,x));
  }else x=Math.max(w/2+7,Math.min(S.view.w-w/2-7,x));
  const a=Math.round(x-w/2),b=Math.round(y-h/2);
  function rect(x,y,w,h,r,color){
    c.fillStyle=color;roundRect(c,x,y,w,h,r);c.fill();
  }
  rect(a-2,b-2,w+4,h+6,10,'#19273a');
  const selected=S.near && (S.near===object||S.near===p);
  rect(a,b,w,h,8,selected?'#ffda63':p?'#fff7dd':'#19273a');
  if(p){
    rect(a+4,b+4,29,26,6,p.palette[1]);
    c.fillStyle='#19273a';c.fillText(S.seen.has(p.id)?'✓':p.ico,a+18,b+18);
  }
  c.fillStyle=p||selected?'#19273a':'#fff7dd';
  c.fillText(label,x+(p?15:0),y+1,w-(p?40:8));
  if(object&&S.opened.has(object.id)){
    rect(a+w-12,b-6,17,17,8,'#19273a');
    c.font='900 12px Inter,sans-serif';c.fillStyle='#78ffb5';c.fillText('✓',a+w-3,b+3);
  }
  return {x:a,y:b,w,h};
}
function roomLine(n,t){
  if(!S.room){
    const i=PLACES.indexOf(n.place);
    if(complete(n.place))return ['Un mot pour Billal ?', 'Bien joué !', 'Quelle démo as-tu préférée ?', 'Un beau parcours, hein ?'][i];
    if(S.seen.has(n.place.id))return ['Tu as vu le CV ?', 'Essaie le terminal !', 'Alors, ce labo ?', 'Tu as trouvé les plans ?'][i];
    if(t%12000>7200)return ['La tour rouge, là-haut !', 'Suis les antennes !', 'Les bornes sont à gauche.', 'Repère la grande horloge.'][i];
    return n.line;
  }
  if(complete(S.room.place))return 'Tu as vu toutes mes fiches !';
  if(!t||(t-S.room.entered)%10000<5500)return n.line;
  return ['Le globe parle trois langues.', 'Essaie le terminal à gauche.', 'NetScan est sur les écrans.', 'Repère les colis de DHL.'][PLACES.indexOf(S.room.place)];
}
function bubble(n,t){
  const c=S.ctx,[x,y]=screen(n.x,n.y);
  if(x<0||x>S.view.w||y<0||y>S.view.h)return;
  const active=S.room||Math.hypot(n.x-S.player.x,n.y-S.player.y)<170;
  const message=active?roomLine(n,t):'•••';
  c.font='700 13px Inter,sans-serif';c.textAlign='center';c.textBaseline='middle';
  const w=Math.ceil(c.measureText(message).width)+22;
  const a=Math.max(6,Math.min(S.view.w-w-6,x-w/2));
  const b=y-53*S.cam.zoom-39+2*Math.sin(t/460);
  if(!active&&S.hits.some(h=>a<h.x+h.w&&a+w>h.x&&b<h.y+h.h&&b+36>h.y))return;
  c.fillStyle='#fffef3';c.strokeStyle='#263045';c.lineWidth=2;
  roundRect(c,a,b,w,30,10);c.fill();c.stroke();
  const tip=Math.max(a+8,Math.min(a+w-8,x));
  c.beginPath();c.moveTo(tip-6,b+29);c.lineTo(tip,b+36);c.lineTo(tip+6,b+29);c.fill();c.stroke();
  c.fillStyle='#263045';c.fillText(message,a+w/2,b+16);
  S.hits.push({x:a,y:b,w,h:36,n});
}
function mapOn(canvas,large=false,path=null){
  const c=canvas.getContext('2d'),k=canvas.width/(W*T);
  c.setTransform(k,0,0,k,0,0);
  c.fillStyle='#287f9e';c.fillRect(0,0,W*T,H*T);
  c.drawImage(S.world.off,0,0);
  function dot(x,y,r,fill){
    c.fillStyle=fill;c.strokeStyle='#18273a';c.lineWidth=large?6:11;
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();c.stroke();
  }
  for(const p of PLACES){
    dot(p.ix,p.iy-107,large?41:64,p.palette[1]);
    c.fillStyle='#122136';c.textAlign='center';c.textBaseline='middle';
    c.font='900 '+(large?48:82)+'px Inter,sans-serif';c.fillText(p.ico,p.ix,p.iy-106);
  }
  const pos=S.room?S.room.outside:S.player;
  if(path?.length){
    c.save();
    c.beginPath();
    c.moveTo(pos.x,pos.y);
    for(const [x,y] of path)c.lineTo((x+.5)*T,(y+.5)*T);
    c.lineJoin='round';
    c.strokeStyle='#1b2942';c.lineWidth=17;c.stroke();
    c.setLineDash([17,11]);
    c.strokeStyle='#ffdc59';c.lineWidth=9;c.stroke();
    c.restore();
  }
  dot(pos.x,pos.y,large?28:40,'#fff');
  dot(pos.x,pos.y,large?18:26,'#ff5650');
}
function locationName(){
  if(S.room)return S.room.place.room;
  const {x,y}=S.player;
  const closest=PLACES.find(p=>Math.abs(p.ix-x)<200&&y>=p.y*T-32&&y<p.iy+70);
  if(closest)return 'Devant · '+closest.tag;
  if(y<216)return 'Terrasse nord';
  if(y>654)return 'Boulevard sud';
  if(x<465)return 'Avenue ouest';
  if(x>783)return 'Avenue est';
  return y>490?'Avenue centrale':'Place du Réseau';
}
function render(time){
  camera();
  const t=S.reduced?0:time;
  const {ctx:c,view,cam,world,dpr,player,room,route}=S;
  S.hits=[];
  promptInteraction();
  const loc=locationName();
  if(S.loc!==loc){
    S.loc=loc;$('#wd-location',S.root).textContent=loc;
    if(!S.panelOpen)say(loc);
  }
  c.setTransform(dpr,0,0,dpr,0,0);
  c.imageSmoothingEnabled=false;
  c.fillStyle=room?'#132336':'#101932';c.fillRect(0,0,view.w,view.h);
  c.save();
  c.scale(cam.zoom,cam.zoom);c.translate(-cam.x,-cam.y);
  if(room){
    c.fillStyle='#1b2f45';
    for(let i=0;i<5;i++){
      c.fillRect(-24-i*26,-24-i*26,816+i*52,624+i*52);
      c.fillStyle='rgba(15,27,45,.13)';
    }
    c.drawImage(room.floor,0,0);
    if(room.place.id==='competences'){
      for(let i=0;i<6;i++){
        c.fillStyle=Math.sin(t/360+i)>0?'#99ffdb':'#45698b';
        c.fillRect(123+i%3*51,221+i*12,5,4);
      }
    }
  }else{
    c.fillStyle=S.sky;
    c.fillRect(cam.x,cam.y,view.w/cam.zoom+1,view.h/cam.zoom+1);
    c.drawImage(world.off,0,0);
    packets(c,world.links,t);
  }
  if(route){
    for(let i=route.i;i<route.pts.length;i++){
      const pt=route.pts[i];
      c.fillStyle='#263850';c.fillRect(pt.x-5,pt.y-5,10,10);
      c.fillStyle='#fff6b8';c.fillRect(pt.x-3,pt.y-3,6,6);
    }
  }
  const focus=route?.place||S.near;
  if(focus && !S.panelOpen){
    if(focus===hub)highlight(c,hub.x,hub.y,105,154,t);
    else if(focus.style)highlight(c,focus.x,focus.y-23,48,54,t);
    else if(!room)highlight(c,focus.ix,focus.iy-49,65,66,t);
    else if(focus.id==='exit')highlight(c,384,549,127,39,t);
    else highlight(c,focus.x,focus.y-26,focus.w+12,115,t);
  }
  const people=room?[room.guide]:S.residents;
  for(const n of people){
    const dir=player.x<n.x-30?'left':player.x>n.x+30?'right':'down';
    const step=n.moving?[-1,0,1,0][Math.floor(n.step)%4]:0;
    actor(c,n.x,n.y,n.style,n.moving?n.dir:dir,step,t&&(t+n.y*12)%3850<130);
  }

  c.restore();
  if(room){
    for(const o of room.stations){
      const [x,y]=screen(o.x,o.y+41);
      S.hits.push({...badge(x,y,o.name,null,o),n:o});
    }
  }else{
    for(const p of PLACES){
      const [x,y]=screen(p.ix,p.doorY*T-174);
      if(y > -130*cam.zoom && y<view.h-58)
        S.hits.push({...badge(x,Math.max(view.w<760?86:104,y),p.tag,p),n:p});
    }
    const [hx,hy]=screen(hub.x,158);
    if(!S.panelOpen&&hx>52&&hx<view.w-52&&hy>122&&hy<view.h-80){
      S.hits.push({...badge(hx,hy,'Réseau',null,hub),n:hub});
    }
    if(!S.panelOpen&&S.mini.offsetWidth&&(!S.mapPos||Math.hypot(player.x-S.mapPos.x,player.y-S.mapPos.y)>3)){
      mapOn(S.mini);S.mapPos={x:player.x,y:player.y};
    }
  }
  // Le personnage reste visible lorsqu’il passe devant une étiquette.
  c.save();
  c.scale(cam.zoom,cam.zoom);c.translate(-cam.x,-cam.y);
  actor(c,player.x,player.y,hero,player.dir,player.moving?[-1,0,1,0][Math.floor(player.step)%4]:0);
  c.restore();
  if(!S.panelOpen){
    for(const n of people)bubble(n,t);
    const [x,y]=screen(player.x,player.y-54);
    const b=y-7+Math.sin(t/290)*3;
    c.fillStyle='#ff534c';c.strokeStyle='#fff';c.lineWidth=2;
    c.beginPath();c.moveTo(x-8,b-8);c.lineTo(x+8,b-8);c.lineTo(x,b);c.closePath();c.fill();c.stroke();
  }
}

function loop(t){
  if(!S) return;
  S.raf = requestAnimationFrame(loop);
  const dt = Math.min(.08, (t - (S.last || t)) / 1000);
  S.last = t;
  if(!S.panelOpen)update(dt);
  // Les panneaux suspendent la simulation et les animations du décor.
  const idle=S.reduced&&!S.route&&!S.keys.size&&!S.player.moving;
  if(S.repaint||(!S.panelOpen&&(!idle||!S.idle))||S.lastPanel!==(S.panelOpen?S.panel.dataset.kind:null))render(t);
  S.idle=idle;
  S.lastPanel=S.panelOpen?S.panel.dataset.kind:null;
  S.repaint=false;
}

/* aperçu pour la carte « Monde » de la version classique */
function preview(cv){
  const world = build();
  const r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
  const c = cv.getContext('2d');
  c.imageSmoothingEnabled = true;
  const zoom=Math.max(cv.width/world.off.width,cv.height/world.off.height);
  c.drawImage(world.off,(cv.width-world.off.width*zoom)/2,(cv.height-world.off.height*zoom)/2,world.off.width*zoom,world.off.height*zoom);
}

window.BKWorld = { open, close, preview, isOpen: () => !!S, count: PLACES.length };
