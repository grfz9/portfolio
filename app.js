/* =====================================================================
   BK/OS — moteur du portfolio
   Billal Kaamouchi
   1. Utilitaires        5. Gestionnaire de fenêtres
   2. Démarrage          6. Applications
   3. Décor animé        7. Raccourcis clavier
   4. Animations page
   ===================================================================== */
(() => {
'use strict';

/* ---------- 1. Utilitaires ---------- */
const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const isMobile = () => window.matchMedia('(max-width:760px)').matches;
const reduced  = () => window.matchMedia('(prefers-reduced-motion:reduce)').matches;
const esc = (s) => String(s).replace(/[&<>"']/g, c =>
  ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));

const store = {
  get(k, d){ try { const v = localStorage.getItem('bkos.' + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v){ try { localStorage.setItem('bkos.' + k, JSON.stringify(v)); } catch {} }
};

const PROFILE = {
  mail:  'billalkaamouchi@gmail.com',
  tel:   '+33 7 71 17 91 24',
  ville: 'Sevran (93) · Île-de-France',
  cv:    'CV_Billal_KAAMOUCHI.pdf'
};

/* ---------- 2. Séquence de démarrage ---------- */
function boot(){
  const el = $('#boot'), log = $('#bootlog'), bar = $('#bootbar'), skip = $('#bootskip');
  if(!el) return;
  const seen = store.get('booted', false);
  const end = () => {
    el.classList.add('done');
    setTimeout(() => el.remove(), 600);
    store.set('booted', true);
  };
  if(seen || reduced()){ el.remove(); return; }

  const steps = [
    'init bkos kernel 2.6 ................ <b>ok</b>',
    'mount /home/billal .................. <b>ok</b>',
    'load profil: BTS SIO · SISR ......... <b>ok</b>',
    'check certifications cisco (2) ...... <b>ok</b>',
    'start window-manager ................ <b>ok</b>',
    'status stage 8 semaines ............. <b>ouvert</b>'
  ];
  let i = 0;
  const tick = () => {
    if(i >= steps.length){ setTimeout(end, 380); return; }
    log.insertAdjacentHTML('beforeend', `<div>${steps[i]}</div>`);
    bar.style.width = Math.round(((i + 1) / steps.length) * 100) + '%';
    i++;
    setTimeout(tick, 210);
  };
  setTimeout(tick, 250);
  el.addEventListener('click', end);
  skip.addEventListener('click', end);
}

/* ---------- 3. Décor animé : maillage réseau ---------- */
function networkBackground(){
  const cv = $('#bg-canvas');
  if(!cv || reduced()) return;
  const ctx = cv.getContext('2d');
  let w, h, nodes = [], raf = null;

  const accent = () => getComputedStyle(document.documentElement).getPropertyValue('--c1').trim() || '#2ee6b6';

  function size(){
    w = cv.width  = window.innerWidth;
    h = cv.height = window.innerHeight;
    const count = Math.min(64, Math.round(w * h / 26000));
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - .5) * .28, vy: (Math.random() - .5) * .28,
      r: Math.random() * 1.6 + .9
    }));
  }

  function frame(){
    ctx.clearRect(0, 0, w, h);
    if(document.documentElement.dataset.theme === 'minimal'){ raf = null; return; }
    const col = accent();
    for(const n of nodes){
      n.x += n.vx; n.y += n.vy;
      if(n.x < 0 || n.x > w) n.vx *= -1;
      if(n.y < 0 || n.y > h) n.vy *= -1;
    }
    ctx.lineWidth = 1;
    for(let i = 0; i < nodes.length; i++){
      for(let j = i + 1; j < nodes.length; j++){
        const a = nodes[i], b = nodes[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if(d < 138){
          ctx.strokeStyle = col;
          ctx.globalAlpha = (1 - d / 138) * .22;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
    }
    ctx.globalAlpha = .55;
    ctx.fillStyle = col;
    for(const n of nodes){
      ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    raf = requestAnimationFrame(frame);
  }

  size();
  frame();
  window.addEventListener('resize', size);
  window.addEventListener('bkos:theme', () => { if(!raf && !document.hidden && !document.body.classList.contains('no-fx')) frame(); });
  document.addEventListener('visibilitychange', () => {
    if(document.hidden){ cancelAnimationFrame(raf); raf = null; }
    else if(!raf && !document.body.classList.contains('no-fx')) frame();
  });
}

function spotlight(){
  if(isMobile()) return;
  window.addEventListener('pointermove', (e) => {
    document.documentElement.style.setProperty('--mx', e.clientX + 'px');
    document.documentElement.style.setProperty('--my', e.clientY + 'px');
  }, { passive: true });
}

/* ---------- 4. Animations de page ---------- */
function revealOnScroll(){
  const io = new IntersectionObserver((entries) => {
    entries.forEach(en => {
      if(!en.isIntersecting) return;
      en.target.classList.add('visible');
      io.unobserve(en.target);
    });
  }, { threshold: .12, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal').forEach(el => io.observe(el));

  // décalage progressif des enfants d'un conteneur .stagger
  const so = new IntersectionObserver((entries) => {
    entries.forEach(en => {
      if(!en.isIntersecting) return;
      Array.from(en.target.children).forEach((c, i) => { c.style.transitionDelay = (i * 85) + 'ms'; });
      en.target.classList.add('visible');
      so.unobserve(en.target);
    });
  }, { threshold: .1 });
  $$('.stagger').forEach(el => so.observe(el));
}

function animateMeters(){
  // on observe la barre et non le remplissage : en anneau, le remplissage est masqué et ne serait jamais « visible »
  const io = new IntersectionObserver((entries) => {
    entries.forEach(en => {
      if(!en.isIntersecting) return;
      const i = $('i[data-fill]', en.target);
      setTimeout(() => {
        i.style.width = i.dataset.fill + '%';
        const m = i.closest('.meter');
        if(m) m.style.setProperty('--v', i.dataset.fill);
      }, 120);
      io.unobserve(en.target);
    });
  }, { threshold: .4 });
  $$('.meter-bar').forEach(el => { if($('i[data-fill]', el)) io.observe(el); });
}

function animateCounters(){
  const io = new IntersectionObserver((entries) => {
    entries.forEach(en => {
      if(!en.isIntersecting) return;
      const el = en.target, target = +el.dataset.count;
      let cur = 0;
      const step = Math.max(1, Math.round(target / 22));
      const t = setInterval(() => {
        cur = Math.min(target, cur + step);
        el.textContent = cur;
        if(cur >= target) clearInterval(t);
      }, 45);
      io.unobserve(el);
    });
  }, { threshold: .5 });
  $$('[data-count]').forEach(el => io.observe(el));
}

function typeRoles(){
  const el = $('#roletext');
  if(!el) return;
  const roles = [
    'Administrateur réseau en devenir',
    'Étudiant en cybersécurité',
    'Technicien systèmes & support',
    'Ethical Hacker certifié Cisco'
  ];
  if(reduced()){ el.textContent = roles[0]; return; }
  let r = 0, i = 0, deleting = false;
  (function tick(){
    const full = roles[r];
    i += deleting ? -1 : 1;
    el.innerHTML = esc(full.slice(0, i)).replace(/(réseau|cybersécurité|systèmes|Hacker)/, '<b>$1</b>');
    let delay = deleting ? 35 : 58;
    if(!deleting && i === full.length){ delay = 1700; deleting = true; }
    else if(deleting && i === 0){ deleting = false; r = (r + 1) % roles.length; delay = 320; }
    setTimeout(tick, delay);
  })();
}

function trackTabs(){
  $$('.track-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      $$('.track-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      $$('.tl-panel').forEach(p => p.classList.remove('active'));
      $('#track-' + tab.dataset.track).classList.add('active');
    });
  });
}

const FORM_RULES = {
  name:    { min: 2,  max: 80,   label: 'votre nom ou celui de votre entreprise' },
  subject: { min: 0,  max: 100,  label: "l'objet" },
  message: { min: 10, max: 1000, label: 'votre message' }
};

function fieldError(v, rule){
  if(rule.min && !v) return `Merci d'indiquer ${rule.label}.`;
  if(v.length < rule.min) return `${rule.label[0].toUpperCase() + rule.label.slice(1)} doit faire au moins ${rule.min} caractères.`;
  if(v.length > rule.max) return `${rule.max} caractères maximum (actuellement ${v.length}).`;
  return '';
}

/* fields : { name: input, subject: input, message: textarea } — valide puis ouvre la messagerie */
function mailtoForm(form, fields, defaultSubject){
  form.noValidate = true;
  const errs = {};
  for(const [key, input] of Object.entries(fields)){
    const err = document.createElement('small');
    err.className = 'field-err';
    err.id = input.id + '-err';
    (input.closest('label') || input).after(err);
    errs[key] = err;
    input.setAttribute('aria-describedby', err.id);
    input.addEventListener('input', () => {
      if(input.getAttribute('aria-invalid') === 'true') check(key, input);
    });
  }
  function check(key, input){
    const msg = fieldError(input.value.trim(), FORM_RULES[key]);
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    errs[key].textContent = msg;
    return !msg;
  }
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const bad = Object.entries(fields).filter(([k, i]) => !check(k, i));
    if(bad.length){ bad[0][1].focus(); return; }
    const subj = fields.subject.value.trim() || defaultSubject;
    const body = `${fields.message.value.trim()}\n\n— ${fields.name.value.trim()}`;
    window.location.href = `mailto:${PROFILE.mail}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(body)}`;
  });
}

function contactForm(){
  const f = $('#contact-form');
  if(!f) return;
  mailtoForm(f, { name: $('#cf-name'), subject: $('#cf-subject'), message: $('#cf-message') }, 'Contact depuis le portfolio');
}

/* ---------- 5. Gestionnaire de fenêtres ---------- */
const WM = (() => {
  const layer   = $('#win-layer');
  const overlay = $('#win-overlay');
  const open = new Map();          // id -> { el, app, cleanup }
  let z = 100, cascade = 0;

  function syncDock(){
    $$('.dock-item').forEach(d => d.classList.toggle('running', open.has(d.dataset.app)));
    overlay.classList.toggle('show', isMobile() && open.size > 0);
  }

  function focus(id){
    const w = open.get(id);
    if(!w) return;
    w.el.style.zIndex = ++z;
    w.el.classList.remove('minimized');
  }

  function close(id){
    const w = open.get(id);
    if(!w) return;
    try { w.cleanup && w.cleanup(); } catch {}
    w.el.classList.add('closing');
    setTimeout(() => w.el.remove(), 200);
    open.delete(id);
    syncDock();
  }

  function place(el, width, height){
    const vw = window.innerWidth, vh = window.innerHeight;
    const w = Math.min(width, vw - 40);
    const h = Math.min(height, vh - 150);
    const off = (cascade++ % 5) * 30;
    el.style.width  = w + 'px';
    el.style.height = h + 'px';
    el.style.left   = Math.max(16, Math.round((vw - w) / 2) + off - 60) + 'px';
    el.style.top    = Math.max(74, Math.round((vh - h) / 2) + off - 40) + 'px';
  }

  function makeDraggable(el, handle){
    let sx, sy, sl, st, dragging = false;
    handle.addEventListener('pointerdown', (e) => {
      // les boutons de la barre ne doivent pas déclencher le glisser : la capture
      // du pointeur leur volerait le clic
      if(e.target.closest('.win__dots, .win__x') || isMobile() || el.classList.contains('maximized')) return;
      dragging = true;
      sx = e.clientX; sy = e.clientY;
      sl = el.offsetLeft; st = el.offsetTop;
      handle.setPointerCapture(e.pointerId);
    });
    handle.addEventListener('pointermove', (e) => {
      if(!dragging) return;
      const nl = sl + (e.clientX - sx);
      const nt = st + (e.clientY - sy);
      el.style.left = Math.min(window.innerWidth - 80, Math.max(-el.offsetWidth + 110, nl)) + 'px';
      el.style.top  = Math.min(window.innerHeight - 60, Math.max(4, nt)) + 'px';
    });
    const stop = (e) => {
      if(!dragging) return;
      dragging = false;
      try { handle.releasePointerCapture(e.pointerId); } catch {}
    };
    handle.addEventListener('pointerup', stop);
    handle.addEventListener('pointercancel', stop);
  }

  function makeResizable(el, grip){
    let sx, sy, sw, sh, active = false;
    grip.addEventListener('pointerdown', (e) => {
      if(isMobile()) return;
      active = true; sx = e.clientX; sy = e.clientY;
      sw = el.offsetWidth; sh = el.offsetHeight;
      grip.setPointerCapture(e.pointerId);
      e.preventDefault();
    });
    grip.addEventListener('pointermove', (e) => {
      if(!active) return;
      el.style.width  = Math.max(290, sw + (e.clientX - sx)) + 'px';
      el.style.height = Math.max(180, sh + (e.clientY - sy)) + 'px';
      el.dispatchEvent(new CustomEvent('win:resize'));
    });
    const stop = (e) => { active = false; try { grip.releasePointerCapture(e.pointerId); } catch {} };
    grip.addEventListener('pointerup', stop);
    grip.addEventListener('pointercancel', stop);
  }

  function launch(id){
    if(open.has(id)){ focus(id); return open.get(id).el; }
    const app = APPS[id];
    if(!app) return null;
    const cfg = typeof app === 'function' ? app() : app;

    const el = document.createElement('section');
    el.className = 'win';
    el.dataset.win = id;   // pas « app » : réservé aux lanceurs, sinon tout clic dans la fenêtre la relance
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', cfg.title);
    if(cfg.accent) el.style.setProperty('--ac', cfg.accent);
    el.innerHTML = `
      <header class="win__bar">
        <div class="win__dots">
          <button class="wd-close" title="Fermer" aria-label="Fermer la fenêtre">✕</button>
          <button class="wd-min"   title="Réduire" aria-label="Réduire la fenêtre">–</button>
          <button class="wd-max"   title="Agrandir" aria-label="Agrandir la fenêtre">▢</button>
        </div>
        <div class="win__title">${cfg.icon || ''} <b>${esc(cfg.title)}</b></div>
        <button class="win__x" title="Fermer la fenêtre (ou touche Échap)" aria-label="Fermer la fenêtre">✕</button>
      </header>
      <div class="win__body${cfg.flush ? ' flush' : ''}"></div>
      <div class="win__resize" title="Redimensionner"></div>`;

    place(el, cfg.w || 620, cfg.h || 480);
    el.style.zIndex = ++z;
    layer.appendChild(el);

    const body = $('.win__body', el);
    const cleanup = cfg.render(body, { close: () => close(id), el }) || null;
    open.set(id, { el, cleanup });

    $('.wd-close', el).addEventListener('click', () => close(id));
    $('.win__x',   el).addEventListener('click', () => close(id));
    $('.wd-min',   el).addEventListener('click', () => el.classList.add('minimized'));
    $('.wd-max',   el).addEventListener('click', () => {
      el.classList.toggle('maximized');
      el.dispatchEvent(new CustomEvent('win:resize'));
    });
    el.addEventListener('pointerdown', () => focus(id), true);
    makeDraggable(el, $('.win__bar', el));
    makeResizable(el, $('.win__resize', el));
    syncDock();
    return el;
  }

  overlay.addEventListener('click', () => { [...open.keys()].forEach(close); });
  window.addEventListener('keydown', (e) => {
    if(e.key === 'Escape' && open.size){
      const last = [...open.entries()].sort((a, b) => +b[1].el.style.zIndex - +a[1].el.style.zIndex)[0];
      if(last && !last[1].el.dataset.keepEsc) close(last[0]);
    }
  });

  return { launch, close, focus, isOpen: (id) => open.has(id) };
})();

/* ---------- 6. Applications ---------- */

/* --- 6.a Terminal --- */
function terminalApp(){
  return {
    title: 'billal@bkos: ~', icon: '▶_', w: 660, h: 440, flush: true, accent: 'var(--c1)',
    render(body){
      body.innerHTML = `
        <div class="term">
          <div class="term-body" id="t-body"></div>
          <div class="term-chips">
            ${['whoami','skills','projets','stage','ping 8.8.8.8','neofetch','help'].map(c =>
              `<button class="term-chip" data-cmd="${c}">${c}</button>`).join('')}
          </div>
          <div class="term-inrow">
            <span class="term-prompt"><span class="u">billal</span>@bkos:~$</span>
            <input id="t-input" type="text" autocomplete="off" spellcheck="false" aria-label="Ligne de commande">
          </div>
        </div>`;

      const out = $('#t-body', body), input = $('#t-input', body);
      const history = []; let hIdx = -1;

      const print = (html, cls = '') => {
        const d = document.createElement('div');
        d.className = 'term-line ' + cls;
        d.innerHTML = html;
        out.appendChild(d);
        out.scrollTop = out.scrollHeight;
      };
      const say = (html) => print(`<div class="term-out">${html}</div>`);

      const CMD = {
        // « jeu » n'est volontairement listé nulle part : c'est l'easter egg
        help: () => say(`commandes : ${Object.keys(CMD).concat(['ping','open','theme','echo'])
          .sort().map(c => `<b>${c}</b>`).join(' · ')}`),
        whoami: () => say(`<b>Billal Kaamouchi</b> — étudiant BTS SIO option SISR.<br>
          Objectif : administrateur réseau / analyste cybersécurité.<br>
          <span class="ok">●</span> disponible pour un stage de 8 semaines dès janvier 2027.`),
        skills: () => say(`<b>réseaux</b>    Windows Server · Active Directory · TCP/IP · VLAN · DHCP/DNS<br>
          <b>sécurité</b>   TryHackMe · ethical hacking · durcissement · pare-feu<br>
          <b>dev</b>        Java · SQL · HTML/CSS/JS · Git<br>
          <b>matériel</b>   montage PC · diagnostic · déploiement d'OS`),
        monde: () => { say('🗺️ ouverture du monde BK/OS…'); WM.launch('monde'); },
        projets: () => say(`<span class="ok">bts-sio/</span><br>
          ★ <b>NetScan</b> — le Photomath du réseau, en ligne → <i>open netscan</i><br>
          <span class="ok">but-info/</span><br>
          · <b>Puissance 4 en Java</b> — POO, détection d'alignements → <i>open puissance4</i><br>
          · <b>Site vitrine Wix Studio</b> — conception + mise en ligne<br>
          <span class="ok">perso/</span><br>
          · <b>Montage &amp; maintenance PC</b> — depuis 2022<br>
          <span class="warn">astuce :</span> <b>open p4</b> pour jouer contre l'IA.`),
        stage: () => say(`🔎 <b>recherche : stage de 8 semaines</b><br>
          domaine ... réseau / cybersécurité<br>
          période ... à partir de janvier 2027<br>
          zone ...... Île-de-France (permis B + véhicule)<br>
          contact ... <b>${PROFILE.mail}</b>`),
        contact: () => say(`📧 ${PROFILE.mail}<br>☎️ ${PROFILE.tel}<br>📍 ${PROFILE.ville}`),
        certifs: () => say(`<span class="ok">✔</span> Introduction to Cybersecurity — Cisco<br>
          <span class="ok">✔</span> Ethical Hacker — Cisco`),
        langues: () => say(`français C2 · arabe B2 · anglais B1`),
        cv: () => { window.open(PROFILE.cv, '_blank', 'noopener'); say(`ouverture de <b>${PROFILE.cv}</b>…`); },
        ls: () => say(`competences/  projets/  parcours/  certifications/  cv.pdf  contact.txt`),
        date: () => say(new Date().toLocaleString('fr-FR')),
        neofetch: () => say(`<pre style="margin:0;color:var(--c1)">   ____  _  __  ____  _____
  | __ )| |/ / / __ \\/ ___/
  |  _ \\| ' / / / / /\\__ \\
  | |_) | . \\/ /_/ /___/ /
  |____/|_|\\_\\____//____/ </pre>
          <b>user</b> ...... billal@bkos<br>
          <b>formation</b> . BTS SIO · SISR — Lycée Voillaume<br>
          <b>shell</b> ..... bksh 1.0<br>
          <b>thème</b> ..... ${document.documentElement.dataset.theme}<br>
          <b>uptime</b> .... en formation depuis 2023`),
        sudo: () => say(`<span class="err">billal n'est pas dans le fichier sudoers. Cet incident sera signalé.</span> 😉`),
        clear: () => { out.innerHTML = ''; },
        exit: () => WM.close('terminal')
      };

      function ping(host){
        const target = host || '8.8.8.8';
        say(`PING ${esc(target)} : 56 octets de données`);
        let n = 0;
        const t = setInterval(() => {
          const ms = (Math.random() * 18 + 6).toFixed(1);
          print(`<div class="term-out">64 octets depuis ${esc(target)} : icmp_seq=${++n} ttl=117 temps=${ms} ms</div>`);
          if(n === 4){
            clearInterval(t);
            say(`--- statistiques ${esc(target)} ---<br>4 paquets transmis, 4 reçus, <span class="ok">0% de perte</span>`);
          }
        }, 380);
      }

      function run(raw){
        const line = raw.trim();
        print(`<span class="term-prompt"><span class="u">billal</span>@bkos:~$</span> ${esc(raw)}`);
        if(!line) return;
        history.unshift(line); hIdx = -1;
        const [cmd, ...args] = line.split(/\s+/);
        const c = cmd.toLowerCase();

        if(CMD[c]) return CMD[c]();
        if(c === 'ping')  return ping(args[0]);
        if(c === 'echo')  return say(esc(args.join(' ')));
        if(c === 'theme') return applyTheme(args[0]) ? say(`thème <b>${esc(args[0])}</b> appliqué`) :
                                 say(`<span class="err">thèmes : ${THEMES.map(t => t.id).join(' · ')}</span>`);
        if(c === 'jeu' || c === 'invaders'){ say('🎮 lancement de Space Invaders…'); return WM.launch('invaders'); }
        if(c === 'open'){
          const alias = { p4: 'puissance4', puissance4: 'puissance4', ip: 'subnet', subnet: 'subnet',
                          cv: 'cv', contact: 'contact', reglages: 'settings', settings: 'settings',
                          netscan: 'proj-netscan', wix: 'proj-wix', montage: 'proj-montage', monde: 'monde', world: 'monde' };
          const app = alias[(args[0] || '').toLowerCase()];
          if(app){ WM.launch(app); return say(`ouverture de <b>${esc(args[0])}</b>…`); }
          return say(`<span class="err">cible inconnue.</span> essayez : p4 · subnet · cv · contact · settings`);
        }
        say(`<span class="err">commande introuvable : ${esc(cmd)}</span> — tapez <b>help</b>`);
      }

      input.addEventListener('keydown', (e) => {
        if(e.key === 'Enter'){ const v = input.value; input.value = ''; run(v); }
        else if(e.key === 'ArrowUp'){ e.preventDefault(); if(hIdx < history.length - 1) input.value = history[++hIdx]; }
        else if(e.key === 'ArrowDown'){ e.preventDefault(); input.value = hIdx > 0 ? history[--hIdx] : (hIdx = -1, ''); }
        else if(e.key === 'Tab'){
          e.preventDefault();
          const all = Object.keys(CMD).concat(['ping','open','theme','echo']);
          const m = all.filter(c => c.startsWith(input.value.toLowerCase()));
          if(m.length === 1) input.value = m[0];
          else if(m.length > 1) say(m.join('  '));
        }
        e.stopPropagation();
      });
      $$('.term-chip', body).forEach(b => b.addEventListener('click', () => { run(b.dataset.cmd); input.focus(); }));
      body.addEventListener('click', (e) => { if(!e.target.closest('button')) input.focus(); });

      say(`<b>BK/OS shell 1.0</b> — tapez <b>help</b> pour la liste des commandes.`);
      CMD.whoami();
      setTimeout(() => input.focus(), 60);
    }
  };
}

/* --- 6.b Calculateur IP / CIDR --- */
function subnetApp(){
  return {
    title: 'Calculateur IP / CIDR', icon: '🖧', w: 580, h: 520, accent: 'var(--c2)',
    render(body){
      body.innerHTML = `
        <p style="margin-bottom:16px">Entrez une adresse IPv4 et un préfixe. L'outil calcule l'adresse réseau,
        le broadcast, la plage utilisable et le type d'adresse — comme en TP de réseau.</p>
        <div class="tool-form">
          <label class="field">Adresse IPv4
            <input type="text" id="sn-ip" value="192.168.10.42" placeholder="192.168.1.1" inputmode="decimal">
          </label>
          <label class="field">Préfixe (CIDR)
            <select id="sn-cidr"></select>
          </label>
          <button class="btn btn-primary" id="sn-go" type="button">Calculer</button>
        </div>
        <div id="sn-err" style="color:var(--c-danger);font-family:var(--mono);font-size:.8rem;margin-top:12px"></div>
        <div class="res-grid" id="sn-res"></div>`;

      const sel = $('#sn-cidr', body);
      for(let i = 8; i <= 32; i++){
        const o = document.createElement('option');
        o.value = i; o.textContent = `/${i}  (${cidrToMask(i)})`;
        if(i === 24) o.selected = true;
        sel.appendChild(o);
      }

      function cidrToMask(c){
        const m = (0xffffffff << (32 - c)) >>> 0;
        return [24, 16, 8, 0].map(s => (m >>> s) & 255).join('.');
      }
      const toInt = (ip) => ip.split('.').reduce((a, o) => (a << 8 >>> 0) + (+o), 0) >>> 0;
      const toIp  = (n) => [24, 16, 8, 0].map(s => (n >>> s) & 255).join('.');

      function kind(ip){
        const [a, b] = ip.split('.').map(Number);
        if(a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168)) return ['Privée (RFC 1918)', 'var(--c1)'];
        if(a === 127) return ['Loopback', 'var(--c4)'];
        if(a === 169 && b === 254) return ['APIPA / lien-local', 'var(--c4)'];
        if(a >= 224 && a <= 239) return ['Multicast', 'var(--c5)'];
        return ['Publique', 'var(--c3)'];
      }
      const klass = (a) => a < 128 ? 'A' : a < 192 ? 'B' : a < 224 ? 'C' : a < 240 ? 'D' : 'E';

      function calc(){
        const ip = $('#sn-ip', body).value.trim();
        const cidr = +sel.value;
        const err = $('#sn-err', body), res = $('#sn-res', body);
        const parts = ip.split('.');
        const valid = parts.length === 4 && parts.every(p => /^\d{1,3}$/.test(p) && +p <= 255);
        if(!valid){ err.textContent = '✕ adresse IPv4 invalide (ex. 192.168.1.10)'; res.innerHTML = ''; return; }
        err.textContent = '';

        const maskInt = (0xffffffff << (32 - cidr)) >>> 0;
        const net  = (toInt(ip) & maskInt) >>> 0;
        const bcast = (net | (~maskInt >>> 0)) >>> 0;
        const total = Math.pow(2, 32 - cidr);
        const usable = cidr >= 31 ? (cidr === 32 ? 1 : 2) : total - 2;
        const [type, col] = kind(ip);
        const rows = [
          ['Adresse réseau', toIp(net)],
          ['Broadcast', cidr >= 31 ? '—' : toIp(bcast)],
          ['Masque', cidrToMask(cidr)],
          ['Masque générique', toIp(~maskInt >>> 0)],
          ['Premier hôte', cidr >= 31 ? toIp(net) : toIp(net + 1)],
          ['Dernier hôte', cidr >= 31 ? toIp(bcast) : toIp(bcast - 1)],
          ['Hôtes utilisables', usable.toLocaleString('fr-FR')],
          ['Adresses totales', total.toLocaleString('fr-FR')],
          ['Classe historique', klass(+parts[0])],
          ['Type', `<span style="color:${col}">${type}</span>`]
        ];
        res.innerHTML = rows.map(([k, v]) => `<div class="res-item"><b>${k}</b><span>${v}</span></div>`).join('');
      }

      $('#sn-go', body).addEventListener('click', calc);
      $('#sn-ip', body).addEventListener('keydown', (e) => { e.stopPropagation(); if(e.key === 'Enter') calc(); });
      sel.addEventListener('change', calc);
      calc();
    }
  };
}

/* --- 6.c Puissance 4 contre une IA minimax --- */
function puissance4App(){
  const R = 6, C = 7;
  return {
    title: 'Puissance 4 — vs IA', icon: '♟️', w: 520, h: 610, accent: 'var(--c4)',
    render(body, win){
      body.innerHTML = `
        <div class="p4-bar" style="margin-bottom:14px">
          <label class="field" style="flex-direction:row;align-items:center;gap:8px">Niveau
            <select id="p4-level" style="width:auto">
              <option value="1">facile</option>
              <option value="3" selected>moyen</option>
              <option value="5">difficile</option>
            </select>
          </label>
          <button class="btn btn-ghost btn-mini" id="p4-new" type="button">↻ Nouvelle partie</button>
        </div>
        <div class="p4-board" id="p4-board"></div>
        <div class="p4-status" id="p4-status" style="margin-top:14px"></div>
        <div class="p4-status" id="p4-note" style="color:var(--text-faint);font-size:.78rem;min-height:1.4em"></div>
        <p style="font-size:.8rem;text-align:center;margin-top:8px">
          Vous jouez les <b style="color:var(--c4)">jaunes</b>, l'IA les <b style="color:var(--c5)">roses</b>.
          Portage web de mon projet Java — même logique de détection d'alignements.
        </p>`;

      const boardEl = $('#p4-board', body), statusEl = $('#p4-status', body), noteEl = $('#p4-note', body);
      let grid, over, busy, closeTimer = null;

      // en fin de partie la fenêtre se referme seule ; ↻ annule le décompte
      function cancelAutoClose(){
        if(closeTimer){ clearInterval(closeTimer); closeTimer = null; }
        noteEl.textContent = '';
      }

      function scheduleAutoClose(){
        cancelAutoClose();
        let n = 5;
        noteEl.innerHTML = `la fenêtre se ferme dans <b id="p4-cd">${n}</b> s · ↻ pour rejouer`;
        const cd = $('#p4-cd', noteEl);
        closeTimer = setInterval(() => {
          if(--n <= 0){ cancelAutoClose(); win.close(); return; }
          cd.textContent = n;
        }, 1000);
      }

      function reset(){
        cancelAutoClose();
        grid = Array.from({ length: R }, () => Array(C).fill(0));
        over = false; busy = false;
        draw();
        statusEl.innerHTML = 'À vous de jouer — choisissez une colonne.';
      }

      function draw(highlight){
        boardEl.innerHTML = '';
        for(let r = 0; r < R; r++){
          for(let c = 0; c < C; c++){
            const d = document.createElement('div');
            d.className = 'p4-cell' + (grid[r][c] ? ' p' + grid[r][c] : '');
            d.dataset.col = c;
            if(highlight && highlight.some(([hr, hc]) => hr === r && hc === c)) d.classList.add('win');
            boardEl.appendChild(d);
          }
        }
      }

      const freeRow = (g, c) => { for(let r = R - 1; r >= 0; r--) if(!g[r][c]) return r; return -1; };
      const moves = (g) => { const m = []; for(let c = 0; c < C; c++) if(!g[0][c]) m.push(c); return m; };

      function winCells(g, p){
        const dirs = [[0,1],[1,0],[1,1],[1,-1]];
        for(let r = 0; r < R; r++) for(let c = 0; c < C; c++){
          if(g[r][c] !== p) continue;
          for(const [dr, dc] of dirs){
            const cells = [[r, c]];
            for(let k = 1; k < 4; k++){
              const nr = r + dr * k, nc = c + dc * k;
              if(nr < 0 || nr >= R || nc < 0 || nc >= C || g[nr][nc] !== p) break;
              cells.push([nr, nc]);
            }
            if(cells.length === 4) return cells;
          }
        }
        return null;
      }

      function score(g, p){
        const opp = p === 1 ? 2 : 1;
        let s = 0;
        const windows = [];
        for(let r = 0; r < R; r++) for(let c = 0; c < C; c++){
          if(c + 3 < C) windows.push([[r,c],[r,c+1],[r,c+2],[r,c+3]]);
          if(r + 3 < R) windows.push([[r,c],[r+1,c],[r+2,c],[r+3,c]]);
          if(r + 3 < R && c + 3 < C) windows.push([[r,c],[r+1,c+1],[r+2,c+2],[r+3,c+3]]);
          if(r + 3 < R && c - 3 >= 0) windows.push([[r,c],[r+1,c-1],[r+2,c-2],[r+3,c-3]]);
        }
        for(const w of windows){
          const vals = w.map(([r, c]) => g[r][c]);
          const me = vals.filter(v => v === p).length;
          const him = vals.filter(v => v === opp).length;
          const empty = vals.filter(v => v === 0).length;
          if(me && him) continue;
          if(me === 3 && empty === 1) s += 60;
          else if(me === 2 && empty === 2) s += 8;
          else if(him === 3 && empty === 1) s -= 75;
          else if(him === 2 && empty === 2) s -= 9;
        }
        for(let r = 0; r < R; r++) if(g[r][3] === p) s += 4;
        return s;
      }

      function minimax(g, depth, alpha, beta, maximizing){
        if(winCells(g, 2)) return [null,  100000 + depth];
        if(winCells(g, 1)) return [null, -100000 - depth];
        const opts = moves(g);
        if(!opts.length) return [null, 0];
        if(depth === 0) return [null, score(g, 2)];

        let best = opts[Math.floor(Math.random() * opts.length)];
        if(maximizing){
          let val = -Infinity;
          for(const c of opts){
            const r = freeRow(g, c);
            g[r][c] = 2;
            const v = minimax(g, depth - 1, alpha, beta, false)[1];
            g[r][c] = 0;
            if(v > val){ val = v; best = c; }
            alpha = Math.max(alpha, val);
            if(alpha >= beta) break;
          }
          return [best, val];
        }
        let val = Infinity;
        for(const c of opts){
          const r = freeRow(g, c);
          g[r][c] = 1;
          const v = minimax(g, depth - 1, alpha, beta, true)[1];
          g[r][c] = 0;
          if(v < val){ val = v; best = c; }
          beta = Math.min(beta, val);
          if(alpha >= beta) break;
        }
        return [best, val];
      }

      function finish(p, cells){
        over = true;
        draw(cells);
        statusEl.innerHTML = p === 1
          ? '🏆 <b style="color:var(--c1)">Gagné !</b> Vous avez battu l\'IA.'
          : '💀 <b style="color:var(--c5)">L\'IA remporte la partie.</b> Réessayez en montant d\'un cran.';
        scheduleAutoClose();
      }

      function play(col){
        if(over || busy) return;
        const r = freeRow(grid, col);
        if(r < 0) return;
        grid[r][col] = 1;
        draw();
        const w1 = winCells(grid, 1);
        if(w1) return finish(1, w1);
        if(!moves(grid).length){ over = true; statusEl.textContent = '🤝 Match nul — plateau plein.'; scheduleAutoClose(); return; }

        busy = true;
        statusEl.innerHTML = '<span style="color:var(--c5)">L\'IA réfléchit…</span>';
        setTimeout(() => {
          const depth = +$('#p4-level', body).value;
          const [col2] = minimax(grid, depth, -Infinity, Infinity, true);
          const r2 = freeRow(grid, col2 ?? moves(grid)[0]);
          grid[r2][col2 ?? moves(grid)[0]] = 2;
          draw();
          busy = false;
          const w2 = winCells(grid, 2);
          if(w2) return finish(2, w2);
          if(!moves(grid).length){ over = true; statusEl.textContent = '🤝 Match nul — plateau plein.'; scheduleAutoClose(); return; }
          statusEl.innerHTML = 'À vous de jouer.';
        }, 260);
      }

      boardEl.addEventListener('click', (e) => {
        const cell = e.target.closest('.p4-cell');
        if(cell) play(+cell.dataset.col);
      });
      $('#p4-new', body).addEventListener('click', reset);
      reset();
      return cancelAutoClose;
    }
  };
}

/* --- 6.d Space Invaders --- */
function invadersApp(){
  return {
    title: 'Space Invaders', icon: '👾', w: 560, h: 500, flush: true, accent: 'var(--c5)',
    render(body, ctxWin){
      body.innerHTML = `
        <div class="game-wrap">
          <canvas class="game" id="inv-cv" width="520" height="340" tabindex="0"
                  aria-label="Space Invaders — flèches pour bouger, espace pour tirer"></canvas>
          <div class="p4-bar">
            <button class="btn btn-ghost btn-mini" id="inv-left" type="button">◀</button>
            <button class="btn btn-primary btn-mini" id="inv-fire" type="button">TIR</button>
            <button class="btn btn-ghost btn-mini" id="inv-right" type="button">▶</button>
            <button class="btn btn-ghost btn-mini" id="inv-restart" type="button">↻</button>
          </div>
          <div class="game-hint">← → pour bouger · Espace pour tirer · les boutons marchent aussi au doigt</div>
          <div class="game-hint" id="inv-note" style="min-height:1.3em"></div>
        </div>`;

      const cv = $('#inv-cv', body), ctx = cv.getContext('2d');
      const W = cv.width, H = cv.height;
      const css = getComputedStyle(document.documentElement);
      const C1 = css.getPropertyValue('--c1').trim() || '#2ee6b6';
      const C4 = css.getPropertyValue('--c4').trim() || '#ffb340';
      const C5 = css.getPropertyValue('--c5').trim() || '#ff5c93';

      const noteEl = $('#inv-note', body);
      let player, bullets, foes, foeShots, score, lives, state, frame, raf;
      let offX, offY, dir, speed, closeTimer = null;
      const keys = {};

      // la partie terminée, la fenêtre se referme seule ; ↻ annule le décompte
      function cancelAutoClose(){
        if(closeTimer){ clearInterval(closeTimer); closeTimer = null; }
        noteEl.textContent = '';
      }

      function scheduleAutoClose(){
        cancelAutoClose();
        let n = 5;
        noteEl.innerHTML = `la fenêtre se ferme dans <b id="inv-cd">${n}</b> s · ↻ pour rejouer`;
        const cd = $('#inv-cd', noteEl);
        closeTimer = setInterval(() => {
          if(--n <= 0){ cancelAutoClose(); ctxWin.close(); return; }
          cd.textContent = n;
        }, 1000);
      }

      function reset(){
        cancelAutoClose();
        player = { x: W / 2 - 16, y: H - 26, w: 32, h: 12, s: 5 };
        bullets = []; foeShots = []; foes = [];
        const cols = 8, rows = 4;
        for(let r = 0; r < rows; r++)
          for(let c = 0; c < cols; c++)
            foes.push({ bx: 34 + c * 56, by: 34 + r * 38, w: 26, h: 18, alive: true });
        offX = 0; offY = 0; dir = 1; speed = 1;
        score = 0; lives = 3; frame = 0; state = 'ready';
        drawReady();
      }

      function drawFoe(x, y, w, h){
        ctx.fillStyle = C1;
        ctx.fillRect(x + w * .15, y, w * .7, h * .45);
        ctx.fillRect(x, y + h * .45, w, h * .35);
        ctx.fillRect(x + w * .05, y + h * .8, w * .18, h * .2);
        ctx.fillRect(x + w * .77, y + h * .8, w * .18, h * .2);
        ctx.fillStyle = '#04060c';
        ctx.fillRect(x + w * .26, y + h * .15, w * .16, h * .16);
        ctx.fillRect(x + w * .58, y + h * .15, w * .16, h * .16);
      }

      function drawReady(){
        ctx.fillStyle = '#04060c'; ctx.fillRect(0, 0, W, H);
        ctx.textAlign = 'center';
        ctx.fillStyle = C1; ctx.font = 'bold 22px "JetBrains Mono", monospace';
        ctx.fillText('SPACE INVADERS', W / 2, 120);
        ctx.fillStyle = '#8d9ab6'; ctx.font = '13px "JetBrains Mono", monospace';
        ctx.fillText('← →  bouger   ·   ESPACE  tirer', W / 2, 168);
        ctx.fillText('cliquez ou appuyez sur une touche', W / 2, 200);
        ctx.textAlign = 'left';
      }

      function begin(){
        if(state !== 'ready') return;
        state = 'playing';
        loop();
      }

      function shoot(){
        if(state === 'ready') return begin();
        if(state === 'playing' && bullets.length < 3)
          bullets.push({ x: player.x + player.w / 2 - 2, y: player.y, w: 4, h: 10 });
      }

      function update(){
        frame++;
        if(keys.ArrowLeft)  player.x -= player.s;
        if(keys.ArrowRight) player.x += player.s;
        player.x = Math.max(0, Math.min(W - player.w, player.x));

        bullets.forEach(b => b.y -= 7);
        bullets = bullets.filter(b => b.y > -12);
        foeShots.forEach(b => b.y += 4);
        foeShots = foeShots.filter(b => b.y < H + 12);

        const alive = foes.filter(f => f.alive);
        speed = 1 + (1 - alive.length / foes.length) * 2.4;

        let minX = Infinity, maxX = -Infinity;
        alive.forEach(f => { minX = Math.min(minX, f.bx + offX); maxX = Math.max(maxX, f.bx + offX + f.w); });
        const step = dir * speed;
        if(minX + step < 8 || maxX + step > W - 8){ dir *= -1; offY += 13; }
        else offX += step;

        if(alive.length && frame % Math.max(16, 66 - (foes.length - alive.length)) === 0){
          const s = alive[Math.floor(Math.random() * alive.length)];
          foeShots.push({ x: s.bx + offX + s.w / 2 - 2, y: s.by + offY + s.h, w: 4, h: 10 });
        }

        bullets.forEach(b => foes.forEach(f => {
          if(!f.alive) return;
          const fx = f.bx + offX, fy = f.by + offY;
          if(b.x < fx + f.w && b.x + b.w > fx && b.y < fy + f.h && b.y + b.h > fy){
            f.alive = false; b.y = -100; score += 10;
          }
        }));
        foeShots.forEach(b => {
          if(b.x < player.x + player.w && b.x + b.w > player.x && b.y < player.y + player.h && b.y + b.h > player.y){
            b.y = H + 100; lives--;
            if(lives <= 0) state = 'over';
          }
        });
        if(alive.some(f => f.by + offY + f.h >= player.y)) state = 'over';
        if(foes.every(f => !f.alive)) state = 'win';
      }

      function render(){
        ctx.fillStyle = '#04060c'; ctx.fillRect(0, 0, W, H);
        foes.forEach(f => { if(f.alive) drawFoe(f.bx + offX, f.by + offY, f.w, f.h); });
        ctx.fillStyle = '#e8edf8';
        ctx.fillRect(player.x + player.w * .4, player.y, player.w * .2, player.h * .5);
        ctx.fillRect(player.x, player.y + player.h * .5, player.w, player.h * .5);
        ctx.fillStyle = C4; bullets.forEach(b => ctx.fillRect(b.x, b.y, b.w, b.h));
        ctx.fillStyle = C5; foeShots.forEach(b => ctx.fillRect(b.x, b.y, b.w, b.h));
        ctx.fillStyle = '#e8edf8'; ctx.font = 'bold 14px "JetBrains Mono", monospace';
        ctx.fillText('SCORE ' + score, 10, 20);
        ctx.fillStyle = C5; ctx.fillText('♥'.repeat(Math.max(0, lives)), W - 70, 20);
      }

      function endScreen(){
        ctx.fillStyle = 'rgba(4,6,12,.82)'; ctx.fillRect(0, 0, W, H);
        ctx.textAlign = 'center';
        ctx.fillStyle = state === 'win' ? C1 : C5;
        ctx.font = 'bold 26px "JetBrains Mono", monospace';
        ctx.fillText(state === 'win' ? 'VICTOIRE !' : 'GAME OVER', W / 2, H / 2 - 8);
        ctx.fillStyle = '#e8edf8'; ctx.font = '15px "JetBrains Mono", monospace';
        ctx.fillText('score : ' + score, W / 2, H / 2 + 22);
        ctx.fillStyle = '#8d9ab6'; ctx.font = '12px "JetBrains Mono", monospace';
        ctx.fillText('↻ pour rejouer', W / 2, H / 2 + 48);
        ctx.textAlign = 'left';
      }

      function loop(){
        if(state !== 'playing'){ endScreen(); return; }
        update(); render();
        if(state !== 'playing'){ endScreen(); scheduleAutoClose(); return; }
        raf = requestAnimationFrame(loop);
      }

      const onKeyDown = (e) => {
        if(!ctxWin.el.isConnected) return;
        if(['ArrowLeft','ArrowRight',' '].includes(e.key)) e.preventDefault();
        if(e.key === ' ') shoot();
        else if(state === 'ready') begin();
        keys[e.key] = true;
      };
      const onKeyUp = (e) => { keys[e.key] = false; };
      document.addEventListener('keydown', onKeyDown);
      document.addEventListener('keyup', onKeyUp);

      const hold = (el, key) => {
        el.addEventListener('pointerdown', (e) => { e.preventDefault(); keys[key] = true; if(state === 'ready') begin(); });
        ['pointerup','pointerleave','pointercancel'].forEach(ev => el.addEventListener(ev, () => { keys[key] = false; }));
      };
      hold($('#inv-left', body), 'ArrowLeft');
      hold($('#inv-right', body), 'ArrowRight');
      $('#inv-fire', body).addEventListener('click', shoot);
      $('#inv-restart', body).addEventListener('click', () => { cancelAnimationFrame(raf); reset(); });
      cv.addEventListener('click', () => { if(state === 'ready') begin(); else if(state !== 'playing'){ cancelAnimationFrame(raf); reset(); } });

      reset();
      // on retire le clavier au terminal, sinon son champ intercepte tout
      if(document.activeElement && document.activeElement.blur) document.activeElement.blur();
      cv.focus({ preventScroll: true });

      return () => {
        cancelAnimationFrame(raf);
        cancelAutoClose();
        document.removeEventListener('keydown', onKeyDown);
        document.removeEventListener('keyup', onKeyUp);
      };
    }
  };
}

/* --- 6.e CV, contact, réglages --- */
const cvApp = () => ({
  title: 'CV — Billal Kaamouchi', icon: '📄', w: 720, h: 640, flush: true, accent: 'var(--c3)',
  render(body){
    body.innerHTML = `
      <div style="display:flex;gap:10px;padding:12px 16px;border-bottom:1px solid var(--border);flex-wrap:wrap">
        <a class="btn btn-primary btn-mini" href="${PROFILE.cv}" download>⬇ Télécharger</a>
        <a class="btn btn-ghost btn-mini" href="${PROFILE.cv}" target="_blank" rel="noopener">Ouvrir dans un onglet ↗</a>
      </div>
      <iframe src="${PROFILE.cv}" title="CV de Billal Kaamouchi"
        style="width:100%;height:calc(100% - 58px);border:none;background:#fff"></iframe>`;
  }
});

const contactApp = () => ({
  title: 'Nouveau message', icon: '✉️', w: 540, h: 540, accent: 'var(--c1)',
  render(body){
    body.innerHTML = `
      <p>Un stage, une question, une mission ? Ce formulaire prépare simplement l'e-mail dans votre messagerie.</p>
      <form id="wc-form" style="margin-top:16px">
        <label class="field">De la part de<input type="text" id="wc-name" placeholder="Nom / entreprise" required></label>
        <label class="field">Objet<input type="text" id="wc-subject" value="Proposition de stage — réseau / cybersécurité"></label>
        <label class="field">Message<textarea id="wc-msg" placeholder="Bonjour Billal, …" required></textarea></label>
        <button class="btn btn-primary" type="submit" style="align-self:flex-start">Ouvrir dans ma messagerie →</button>
      </form>
      <div class="callout" style="margin-top:18px">
        <b>Direct :</b> ${PROFILE.mail} · ${PROFILE.tel}<br>${PROFILE.ville}
      </div>`;
    mailtoForm($('#wc-form', body),
      { name: $('#wc-name', body), subject: $('#wc-subject', body), message: $('#wc-msg', body) }, 'Contact');
    body.addEventListener('keydown', e => e.stopPropagation());
  }
});

const THEMES = [
  { id: 'minimal', name: 'Minimal', sw: ['#2ee6b6','#4d9dff','#a1a1aa','#0a0e14'] },
  { id: 'cyber',  name: 'Cyber',  sw: ['#2ee6b6','#8b6cff','#4d9dff','#06080f'] },
  { id: 'aurora', name: 'Aurora', sw: ['#41e5ff','#b06bff','#ff5fa8','#080614'] },
  { id: 'solar',  name: 'Solar',  sw: ['#ffb340','#ff7a5c','#ffd166','#0d0704'] },
  { id: 'light',  name: 'Clair',  sw: ['#00654f','#5a30c4','#1a5dbc','#eef1f8'] }
];

function applyTheme(id, remember = true){
  if(!THEMES.some(t => t.id === id)) return false;
  document.documentElement.dataset.theme = id;
  if(remember) store.set('theme.choisi', id);
  window.dispatchEvent(new CustomEvent('bkos:theme', { detail: id }));
  const meta = document.querySelector('meta[name="theme-color"]');
  if(meta) meta.content = THEMES.find(t => t.id === id).sw[3];
  return true;
}

const settingsApp = () => ({
  title: 'Apparence & réglages', icon: '◐', w: 480, h: 500, accent: 'var(--c2)',
  render(body){
    body.innerHTML = `
      <h4 style="margin-top:0">Thème</h4>
      <div class="theme-grid">
        ${THEMES.map(t => `
          <button class="theme-opt${document.documentElement.dataset.theme === t.id ? ' active' : ''}" data-theme="${t.id}" type="button">
            <span class="theme-swatch">${t.sw.map(c => `<i style="background:${c}"></i>`).join('')}</span>
            <b>${t.name}</b>
          </button>`).join('')}
      </div>
      <h4>Effets</h4>
      <div class="switch-row">
        <div><b>Animations de fond</b><p>Maillage réseau, halos colorés et halo de souris.</p></div>
        <div class="switch${document.body.classList.contains('no-fx') ? '' : ' on'}" id="sw-fx" role="switch" tabindex="0"></div>
      </div>
      <h4>Raccourcis clavier</h4>
      <div style="font-family:var(--mono);font-size:.8rem;color:var(--text-dim);display:grid;gap:7px">
        <div><b style="color:var(--c1)">T</b> — ouvrir le terminal</div>
        <div><b style="color:var(--c1)">I</b> — calculateur IP</div>
        <div><b style="color:var(--c1)">C</b> — écrire un message</div>
        <div><b style="color:var(--c1)">Échap</b> — fermer la fenêtre active</div>
      </div>`;

    const syncThemes = () => $$('.theme-opt', body).forEach(x =>
      x.classList.toggle('active', x.dataset.theme === document.documentElement.dataset.theme));
    $$('.theme-opt', body).forEach(b => b.addEventListener('click', () => applyTheme(b.dataset.theme)));
    window.addEventListener('bkos:theme', syncThemes);
    const sw = $('#sw-fx', body);
    const toggle = () => {
      const off = document.body.classList.toggle('no-fx');
      sw.classList.toggle('on', !off);
      store.set('fx', !off);
    };
    sw.addEventListener('click', toggle);
    sw.addEventListener('keydown', e => { if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); toggle(); } });
    return () => window.removeEventListener('bkos:theme', syncThemes);
  }
});

/* --- 6.f Fiches projet --- */
const PROJECTS = {
  netscan: {
    title: 'NetScan', icon: '📡', accent: 'var(--c1)',
    tags: ['JavaScript', 'API Claude', 'Cloudflare Workers', 'Stripe', 'PWA'],
    live: 'https://grfz9.github.io/NetScan/',
    repo: 'https://github.com/grfz9/NetScan',
    html: `
      <p><b>Contexte —</b> NetScan est le « Photomath du réseau » : on photographie un équipement réseau,
      un écran de configuration ou un schéma de TP, et l'appli explique ce qu'elle voit. Elle est en ligne
      et utilisable depuis un téléphone (installable comme une appli).</p>
      <h4>Ce que fait l'appli</h4>
      <ul>
        <li>Schéma réseau avec le nom des ports à chaque bout des câbles</li>
        <li>Façade de chaque équipement : ports branchés, libres ou inconnus, avec le détail au toucher</li>
        <li>Configuration lue sur la photo ou proposée, avec explications et bouton « Copier »</li>
        <li>Diagnostic : ce qui fonctionne, ce qui manque ou est faux, et comment le corriger</li>
        <li>Raisonnement détaillé étape par étape, jusqu'à 10 photos par analyse</li>
        <li>Calcul IP / VLSM hors ligne et export du compte rendu de TP en PDF ou Word</li>
      </ul>
      <h4>Sous le capot</h4>
      <ul>
        <li>Analyse d'image par l'API Claude, avec une réponse JSON imposée puis dessinée par l'appli</li>
        <li>Relais Cloudflare Worker et base D1 pour les crédits, paiement par Stripe Checkout</li>
        <li>Clé API gardée dans le navigateur de l'utilisateur, jamais dans le code</li>
        <li>Déployé sur GitHub Pages, code source ouvert</li>
      </ul>
      <h4>Ce que j'en retiens</h4>
      <p>Partir d'un besoin vécu en BTS SIO (comprendre vite un schéma ou une config de TP) et aller jusqu'à un
      produit complet : interface, sécurité des clés, paiement, déploiement.</p>
      <div class="callout"><b>Compétence clé :</b> réseaux (VLAN, adressage, VLSM), développement web, déploiement.</div>`
  },
  puissance4: {
    title: 'Puissance 4 en Java', icon: '♟️', accent: 'var(--c4)', page: 'puissance4.html',
    tags: ['Java', 'IntelliJ', 'POO', 'IUT Montreuil'],
    html: `
      <p><b>Contexte —</b> projet de première année de BUT Informatique à l'IUT de Montreuil.
      L'objectif : mettre en pratique la programmation orientée objet sur un jeu complet, sans interface graphique.</p>
      <h4>Fonctionnalités</h4>
      <ul>
        <li>Plateau 7×6 entièrement géré en ligne de commande</li>
        <li>Alternance des tours et validation de chaque coup joué</li>
        <li>Détection automatique des alignements horizontaux, verticaux et diagonaux</li>
        <li>Gestion du match nul et des saisies invalides</li>
        <li>Découpage en classes : <code>Plateau</code>, <code>Joueur</code>, <code>Jeu</code></li>
      </ul>
      <h4>Ce que j'en retiens</h4>
      <p>La séparation des responsabilités entre classes, et surtout la logique de détection d'alignements
      dans les quatre directions — que j'ai reprise telle quelle pour la version jouable de ce site.</p>
      <div class="callout"><b>Compétence clé :</b> conception orientée objet, gestion d'états de jeu, algorithmique.</div>`
  },
  wix: {
    title: 'Site vitrine Wix Studio', icon: '🌐', accent: 'var(--c3)', page: 'wix-studio.html',
    tags: ['Wix Studio', 'Web design', 'Responsive', 'IUT Montreuil'],
    live: 'https://kleyerfinn.wixstudio.com/inspirationjo2028la',
    html: `
      <p><b>Contexte —</b> conception et mise en ligne d'un site vitrine complet avec Wix Studio,
      de la maquette jusqu'à la publication. Le site est en ligne et consultable.</p>
      <h4>Ce que j'ai fait</h4>
      <ul>
        <li>Structure des pages et arborescence de navigation</li>
        <li>Choix graphiques : typographies, palette, hiérarchie visuelle</li>
        <li>Adaptation responsive mobile / tablette / desktop</li>
        <li>Mise en ligne, nom de domaine et réglages de référencement de base</li>
      </ul>
      <h4>Ce que j'en retiens</h4>
      <p>Un site ne se juge pas à son apparence sur grand écran : la contrainte du mobile et la clarté
      du message comptent davantage. Une leçon que j'ai appliquée à ce portfolio.</p>
      <div class="callout"><b>Compétence clé :</b> conception web, design responsive, mise en production.</div>`
  },
  montage: {
    title: 'Montage & maintenance PC', icon: '🔧', accent: 'var(--c1)', page: 'montage-pc.html',
    tags: ['Hardware', 'Windows', 'Diagnostic', 'BIOS/UEFI'],
    html: `
      <p><b>Contexte —</b> depuis 2022, je monte, répare et fais évoluer des PC pour mon entourage.
      C'est là qu'est née mon envie de travailler dans l'informatique.</p>
      <h4>Interventions courantes</h4>
      <ul>
        <li>Assemblage complet : carte mère, CPU, refroidissement, RAM, stockage, alimentation</li>
        <li>Installation et configuration de Windows, pilotes et outils</li>
        <li>Diagnostic de pannes : écran noir, surchauffe, corruption de disque, RAM défectueuse</li>
        <li>Upgrades ciblés (SSD, RAM, GPU) et optimisation thermique</li>
        <li>Réglages BIOS/UEFI, ordre de démarrage, XMP</li>
      </ul>
      <h4>Ce que j'en retiens</h4>
      <p>Une méthode : isoler, tester composant par composant, ne changer qu'une variable à la fois.
      C'est exactement la démarche que j'applique aujourd'hui au dépannage réseau.</p>
      <div class="callout"><b>Compétence clé :</b> diagnostic méthodique, support utilisateur, matériel.</div>`
  }
};

function projectApp(key){
  const p = PROJECTS[key];
  return {
    title: p.title, icon: p.icon, w: 640, h: 560, accent: p.accent,
    render(body){
      body.innerHTML = `
        <div class="tags" style="margin-bottom:18px">${p.tags.map(t => `<span class="tag">${t}</span>`).join('')}</div>
        ${p.live ? `<a class="btn btn-primary btn-mini" style="margin-bottom:18px" href="${p.live}"
             target="_blank" rel="noopener">Voir le site en ligne ↗</a>` : ''}
        ${p.html}
        <div class="win-actions">
          ${p.live ? `<a class="btn btn-primary btn-mini" href="${p.live}" target="_blank" rel="noopener">Voir le site en ligne ↗</a>` : ''}
          ${p.repo ? `<a class="btn btn-ghost btn-mini" href="${p.repo}" target="_blank" rel="noopener">Code source ↗</a>` : ''}
          ${p.page ? `<a class="btn btn-ghost btn-mini" href="${p.page}">Page complète ↗</a>` : ''}
          <button class="btn btn-ghost btn-mini" data-app="contact" type="button">En parler ✉️</button>
        </div>`;
    }
  };
}

/* --- 6.g Monde ouvert : un petit quartier à explorer --- */
const MONDE = (() => {
  const T = 32, W = 48, H = 35;
  const ROADS_H = [11, 22, 31];   // chaque route fait deux tuiles de haut
  const ROAD_V = 23;              // et deux de large
  const PLACES = [
    { id: 'maison', kind: 'house', name: 'Chez Billal', sub: 'Sevran (93) · Île-de-France', ico: '🏠',
      x: 27, y: 14, w: 6, h: 6, wall: '#e3d3b4', roof: '#b4493a', sign: 'CHEZ BILLAL',
      text: "Billal Kaamouchi, étudiant en BTS SIO option SISR. Je recherche un stage de 8 semaines en réseau ou en cybersécurité, à partir de janvier 2027, en Île-de-France. Permis B et véhicule personnel.",
      actions: [{ label: '✉️ Me contacter', app: 'contact' }, { label: '📄 Voir le CV', app: 'cv' }] },
    { id: 'lycee', kind: 'school', name: 'Lycée Voillaume', sub: 'Aulnay-sous-Bois', ico: '🎓',
      x: 4, y: 3, w: 10, h: 6, wall: '#d8c3a0', roof: '#5b6b8a', sign: 'LYCÉE VOILLAUME',
      text: "2025 – aujourd'hui : BTS SIO option SISR. Administration système (Windows Server, Linux), configuration réseau, virtualisation et fondamentaux de la cybersécurité. En 2023, j'y ai aussi obtenu mon baccalauréat STI2D.",
      actions: [] },
    { id: 'cisco', kind: 'tower', name: 'Tour Cisco', sub: 'Cisco Networking Academy', ico: '🛡️',
      x: 17, y: 1, w: 4, h: 8, wall: '#2a5d9f', roof: '#1b3f6e', sign: 'CISCO',
      text: "Deux badges obtenus à la Cisco Networking Academy : Introduction to Cybersecurity et Ethical Hacker.",
      actions: [
        { label: '🛡️ Badge Cybersecurity ↗', href: 'https://www.credly.com/badges/1866a347-dddb-42da-af25-bceb4869fcae/public_url' },
        { label: '⚡ Badge Ethical Hacker ↗', href: 'https://www.credly.com/badges/05a6007b-a505-4af3-9598-4345756c97c1/public_url' }] },
    { id: 'iut', kind: 'school', name: 'IUT de Montreuil', sub: 'BUT Informatique', ico: '🏛️',
      x: 28, y: 3, w: 10, h: 6, wall: '#cfd6de', roof: '#3f6f73', sign: 'IUT MONTREUIL',
      text: "2024 – juin 2025 : 1re année de BUT Informatique. Développement Java, bases de données (JMerise, PhpMyAdmin) et création de sites web. Deux projets en sont sortis : un Puissance 4 en Java et un site vitrine sous Wix Studio.",
      actions: [{ label: '♟️ Fiche Puissance 4', app: 'proj-puissance4' }, { label: '🌐 Fiche site Wix', app: 'proj-wix' }] },
    { id: 'atelier', kind: 'shop', name: 'Atelier PC', sub: 'depuis 2022', ico: '🔧',
      x: 4, y: 14, w: 6, h: 6, wall: '#c9b08a', roof: '#7a4b2a', sign: 'ATELIER PC',
      text: "Depuis 2022, je monte, répare et fais évoluer des PC pour mon entourage : assemblage, installation de Windows et des pilotes, réglages BIOS/UEFI, diagnostic de pannes. Une méthode : isoler, tester, ne changer qu'une variable à la fois.",
      actions: [{ label: '🔧 Fiche montage PC', app: 'proj-montage' }] },
    { id: 'serveurs', kind: 'dc', name: 'Salle serveurs', sub: 'mes compétences', ico: '🖧',
      x: 13, y: 14, w: 6, h: 6, wall: '#3a4252', roof: '#262c38', sign: 'SALLE SERVEURS',
      text: "Ce que je pratique : Windows Server et Active Directory, TCP/IP et adressage, Linux, VLAN, DHCP/DNS, virtualisation, sécurité réseau et labs TryHackMe. Côté développement : Java, SQL, HTML/CSS/JS et Git.",
      actions: [{ label: '▶_ Ouvrir le terminal', app: 'terminal' }, { label: '🖧 Calculateur IP', app: 'subnet' }] },
    { id: 'netscan', kind: 'lab', name: 'Labo NetScan', sub: 'projet phare · BTS SIO', ico: '📡',
      x: 36, y: 14, w: 8, h: 6, wall: '#16202c', roof: '#0e151d', sign: 'NETSCAN',
      text: "Mon projet phare : le « Photomath du réseau ». On photographie un switch, un routeur ou un schéma de TP, et l'appli dessine le schéma avec le nom des ports, propose la configuration, pose le diagnostic et détaille le raisonnement.",
      actions: [{ label: '📡 Fiche NetScan', app: 'proj-netscan' }, { label: 'Essayer NetScan ↗', href: 'https://grfz9.github.io/NetScan/' }] },
    { id: 'chantier', kind: 'site', name: 'Chantier Moncocol', sub: 'Aubervilliers', ico: '🚧',
      x: 4, y: 25, w: 9, h: 5, sign: 'CHANTIER',
      text: "Juillet – août 2026 : ouvrier travaux publics en intérim. Chantiers de voirie et travaux routiers : maçonnerie, conduite d'engins. Rigueur, sécurité et travail en équipe.",
      actions: [] },
    { id: 'langues', kind: 'sign', name: 'Panneau des langues', sub: '3 langues', ico: '🗣️',
      x: 28, y: 26, w: 3, h: 2,
      text: "Français : C2 (langue natale) · Arabe : B2 (avancé) · Anglais : B1 (intermédiaire).",
      actions: [] },
    { id: 'dhl', kind: 'warehouse', name: 'Entrepôt DHL', sub: 'Tremblay-en-France', ico: '📦',
      x: 34, y: 24, w: 10, h: 6, wall: '#f2c230', roof: '#c8202f', sign: 'DHL',
      text: "Mai – juin 2024 : stage de technicien de maintenance. Entretien des machines, dépannage et optimisation des équipements de production. Un vrai apprentissage du diagnostic méthodique.",
      actions: [] }
  ];
  const LAKE = { cx: 18.5, cy: 27.5, rx: 3.4, ry: 2.6 };

  // point d'interaction : devant la porte (en bas, au centre)
  PLACES.forEach(p => {
    p.doorX = p.x + Math.floor(p.w / 2);
    p.ix = (p.doorX + .5) * T;
    p.iy = (p.y + p.h + .55) * T;
  });

  function rng(seed){
    return () => {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  let cache = null;
  function build(){
    if(cache) return cache;
    const rand = rng(2027);
    // 0 herbe · 1 route · 2 chemin · 3 eau · 4 bâtiment · 5 arbre · 6 décor bloquant · 7 décor praticable
    const g = new Uint8Array(W * H);
    const at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? 5 : g[y * W + x];
    const set = (x, y, v) => { if(x >= 0 && y >= 0 && x < W && y < H) g[y * W + x] = v; };

    ROADS_H.forEach(ry => { for(let x = 1; x < W - 1; x++){ set(x, ry, 1); set(x, ry + 1, 1); } });
    for(let y = 1; y < H - 1; y++){ set(ROAD_V, y, 1); set(ROAD_V + 1, y, 1); }
    for(let y = 0; y < H; y++) for(let x = 0; x < W; x++){
      const dx = (x + .5 - LAKE.cx) / LAKE.rx, dy = (y + .5 - LAKE.cy) / LAKE.ry;
      if(dx * dx + dy * dy <= 1) set(x, y, 3);
    }
    PLACES.forEach(p => {
      for(let y = p.y; y < p.y + p.h; y++) for(let x = p.x; x < p.x + p.w; x++) set(x, y, p.kind === 'sign' ? 7 : 4);
      if(p.kind === 'sign'){ set(p.x + 1, p.y + 1, 6); }
      // chemin de la porte jusqu'à la route la plus proche en dessous
      const road = ROADS_H.find(r => r >= p.y + p.h);
      for(let y = p.y + p.h; y < road; y++) if(at(p.doorX, y) === 0) set(p.doorX, y, 2);
    });
    // réservé : autour des bâtiments, routes, chemins et du point de départ
    const reserved = (x, y) => {
      for(let j = -1; j <= 1; j++) for(let i = -1; i <= 1; i++){ const v = at(x + i, y + j); if(v === 1 || v === 2 || v === 4 || v === 7) return true; }
      const s = PLACES[0];
      return Math.abs(x - s.doorX) < 3 && y >= s.y + s.h && y < s.y + s.h + 3;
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

    const scale = Math.min(1.5, window.devicePixelRatio || 1);
    const off = document.createElement('canvas');
    off.width = W * T * scale; off.height = H * T * scale;
    const c = off.getContext('2d');
    c.scale(scale, scale);
    paint(c, g, at, rand, flowers);
    cache = { grid: g, at, off, scale };
    return cache;
  }

  function paint(c, g, at, rand, flowers){
    // herbe
    for(let y = 0; y < H; y++) for(let x = 0; x < W; x++){
      c.fillStyle = (x * 7 + y * 13) % 5 === 0 ? '#2f6a3c' : (x + y) % 2 ? '#356f41' : '#33703f';
      c.fillRect(x * T, y * T, T, T);
    }
    c.fillStyle = '#3f8150';
    for(let i = 0; i < 900; i++){ const x = rand() * W * T, y = rand() * H * T; c.fillRect(x, y, 2, 4); }
    // fleurs
    const fcol = ['#f2e9d0', '#f0c75e', '#e9879a', '#a9c7f5'];
    flowers.forEach(([x, y, r]) => {
      if(at(Math.floor(x / T), Math.floor(y / T)) !== 0) return;
      c.fillStyle = fcol[Math.floor(r * fcol.length)]; c.fillRect(x, y, 3, 3);
      c.fillStyle = '#ffffff55'; c.fillRect(x + 1, y + 1, 1, 1);
    });
    // routes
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
    // lac
    c.save();
    c.fillStyle = '#d7c391';
    c.beginPath(); c.ellipse(LAKE.cx * T, LAKE.cy * T, LAKE.rx * T + 6, LAKE.ry * T + 6, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#2b6e9b';
    c.beginPath(); c.ellipse(LAKE.cx * T, LAKE.cy * T, LAKE.rx * T - 2, LAKE.ry * T - 2, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#3f87b6';
    c.beginPath(); c.ellipse(LAKE.cx * T - 10, LAKE.cy * T - 8, LAKE.rx * T - 26, LAKE.ry * T - 24, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#9fd0ef88'; c.lineWidth = 2;
    for(let i = 0; i < 6; i++){
      const x = (LAKE.cx - 2 + rand() * 4) * T, y = (LAKE.cy - 1.4 + rand() * 2.8) * T;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + 12, y); c.stroke();
    }
    c.restore();
    // lampadaires le long des routes
    ROADS_H.forEach(ry => {
      for(let x = 3; x < W - 3; x += 6){
        if(at(x, ry - 1) !== 0) continue;
        c.fillStyle = '#00000033'; c.fillRect(x * T + 14, ry * T - 4, 8, 3);
        c.fillStyle = '#2b2f38'; c.fillRect(x * T + 15, ry * T - 26, 3, 24);
        c.fillStyle = '#ffe6a3'; c.fillRect(x * T + 12, ry * T - 30, 9, 5);
      }
    });
    PLACES.forEach(p => drawPlace(c, p));
    // arbres, du haut vers le bas pour que les feuillages se recouvrent bien
    for(let y = 0; y < H; y++) for(let x = 0; x < W; x++) if(g[y * W + x] === 5) tree(c, x * T, y * T, rand);
  }

  function tree(c, x, y, rand){
    const s = .85 + rand() * .3, cx = x + 16, cy = y + 12;
    c.fillStyle = '#00000038'; c.beginPath(); c.ellipse(cx + 2, y + 27, 11 * s, 4, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#5b3a22'; c.fillRect(cx - 2, y + 16, 5, 11);
    const dark = rand() < .5 ? '#1f5130' : '#235a33';
    c.fillStyle = dark; c.beginPath(); c.arc(cx, cy, 12 * s, 0, Math.PI * 2); c.fill();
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
      // engin
      c.fillStyle = '#00000040'; c.fillRect(x + 40, y + 96, 74, 8);
      c.fillStyle = '#f0b429'; c.fillRect(x + 40, y + 62, 56, 34); c.fillRect(x + 62, y + 44, 30, 22);
      c.fillStyle = '#9fd3f0'; c.fillRect(x + 68, y + 49, 18, 12);
      c.fillStyle = '#2b2f38'; c.fillRect(x + 36, y + 92, 64, 10);
      c.strokeStyle = '#f0b429'; c.lineWidth = 6; c.beginPath(); c.moveTo(x + 96, y + 66); c.lineTo(x + 130, y + 40); c.lineTo(x + 150, y + 70); c.stroke();
      c.fillStyle = '#d99a1c'; c.fillRect(x + 142, y + 66, 18, 12);
      // tas de sable et cônes
      c.fillStyle = '#c9a56b'; c.beginPath(); c.ellipse(x + 220, y + 110, 40, 20, 0, Math.PI, 0); c.fill();
      [[x + 190, y + 40], [x + 230, y + 50], [x + 260, y + 30]].forEach(([a, b]) => {
        c.fillStyle = '#ff7a1a'; c.beginPath(); c.moveTo(a, b + 16); c.lineTo(a + 6, b); c.lineTo(a + 12, b + 16); c.fill();
        c.fillStyle = '#fff'; c.fillRect(a + 3, b + 8, 6, 2);
      });
      // barrières, sauf le portail en bas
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
    // ombre
    c.fillStyle = '#00000045'; c.fillRect(x + 8, y + 10, w, h);
    // murs
    c.fillStyle = p.wall; c.fillRect(x, y + roofH - 6, w, h - roofH + 6);
    c.fillStyle = '#00000022'; c.fillRect(x, y + h - 6, w, 6);
    // toit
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
    // fenêtres
    const neon = p.kind === 'lab' ? '#2ee6b6' : p.kind === 'dc' ? '#6fb3ff' : '#a9d6f2';
    const wy0 = y + roofH + 8, wy1 = y + h - 34;
    for(let wy = wy0; wy <= wy1; wy += 26){
      for(let wx = x + 10; wx < x + w - 20; wx += 26){
        if(Math.abs(wx + 8 - (dx + 16)) < 22) continue;
        c.fillStyle = '#00000040'; c.fillRect(wx - 2, wy - 2, 20, 18);
        c.fillStyle = neon; c.fillRect(wx, wy, 16, 14);
        c.fillStyle = '#ffffff55'; c.fillRect(wx + 2, wy + 2, 5, 4);
      }
    }
    if(p.kind === 'warehouse'){
      c.fillStyle = '#8b8f98'; c.fillRect(x + 14, y + h - 46, 52, 46); c.fillRect(x + w - 66, y + h - 46, 52, 46);
      c.fillStyle = '#6f737c'; for(let i = 0; i < 46; i += 7){ c.fillRect(x + 14, y + h - 46 + i, 52, 2); c.fillRect(x + w - 66, y + h - 46 + i, 52, 2); }
    }
    // porte
    c.fillStyle = '#3d2a1e'; c.fillRect(dx + 7, y + h - 30, 18, 30);
    c.fillStyle = '#5a3e2b'; c.fillRect(dx + 9, y + h - 28, 14, 28);
    c.fillStyle = '#e6c46a'; c.fillRect(dx + 19, y + h - 15, 3, 3);
    label(c, p.sign, cx, y + roofH - 26, p.kind === 'lab' ? '#0c2a24' : '#11161f', p.kind === 'lab' ? '#2ee6b6' : '#f4f1e8');
  }

  function solidAt(px, py){
    const { at } = build();
    const v = at(Math.floor(px / T), Math.floor(py / T));
    return v >= 3 && v !== 7;
  }

  return { T, W, H, PLACES, build, solidAt };
})();

function mondeApp(){
  return {
    title: 'Monde BK/OS', icon: '🗺️', w: 920, h: 640, flush: true, accent: 'var(--c1)',
    render(body, ctxWin){
      const { T, W, H, PLACES } = MONDE;
      const world = MONDE.build();
      body.innerHTML = `
        <div class="ow" tabindex="-1">
          <canvas class="ow-cv" tabindex="0" role="img"
                  aria-label="Monde ouvert : un quartier en pixel art dont chaque bâtiment présente une partie du parcours de Billal. Le bouton Lieux donne accès à tous les textes."></canvas>
          <div class="ow-hud">
            <span class="ow-chip" id="ow-count"></span>
            <button class="ow-chip ow-btn" type="button" id="ow-list">🗺️ Lieux</button>
            <button class="ow-chip ow-btn" type="button" id="ow-help" aria-label="Aide">?</button>
          </div>
          <div class="ow-prompt" id="ow-prompt" hidden></div>
          <canvas class="ow-mini" aria-hidden="true"></canvas>
          <div class="ow-pad" aria-hidden="true">
            <button type="button" data-dir="up">▲</button><button type="button" data-dir="left">◀</button>
            <button type="button" data-dir="down">▼</button><button type="button" data-dir="right">▶</button>
          </div>
          <button class="ow-act" type="button" id="ow-act" aria-label="Interagir">E</button>
          <div class="ow-dialog" id="ow-dialog" role="dialog" aria-labelledby="ow-d-title" hidden></div>
        </div>`;

      const root = $('.ow', body), cv = $('.ow-cv', body), ctx = cv.getContext('2d');
      const mini = $('.ow-mini', body), mctx = mini.getContext('2d');
      const miniBase = document.createElement('canvas');
      const dialog = $('#ow-dialog', body), prompt = $('#ow-prompt', body), count = $('#ow-count', body);
      const seen = new Set(store.get('monde.vus', []).filter(id => PLACES.some(p => p.id === id)));
      const home = PLACES[0];
      const player = { x: home.ix, y: home.iy + 34, dir: 'down', step: 0, moving: false };
      const keys = new Set();
      let target = null, near = null, view = { w: 0, h: 0 }, raf = null, last = 0, accent = '#2ee6b6';
      const dpr = Math.min(2, window.devicePixelRatio || 1);

      const readAccent = () => { accent = getComputedStyle(document.documentElement).getPropertyValue('--c1').trim() || '#2ee6b6'; };
      readAccent();

      function resize(){
        const r = root.getBoundingClientRect();
        view = { w: Math.max(200, r.width), h: Math.max(160, r.height) };
        cv.width = Math.round(view.w * dpr); cv.height = Math.round(view.h * dpr);
        cv.style.width = view.w + 'px'; cv.style.height = view.h + 'px';
        const mw = view.w < 520 ? 96 : 144;
        mini.width = mw * dpr; mini.height = Math.round(mw * H / W) * dpr;
        mini.style.width = mw + 'px'; mini.style.height = Math.round(mw * H / W) + 'px';
        miniBase.width = mini.width; miniBase.height = mini.height;
        const b = miniBase.getContext('2d');
        b.imageSmoothingEnabled = true;
        b.drawImage(world.off, 0, 0, miniBase.width, miniBase.height);
      }
      const ro = new ResizeObserver(resize);
      ro.observe(root);
      resize();

      function updateCount(){
        count.textContent = `🧭 ${seen.size}/${PLACES.length} lieux découverts`;
      }
      updateCount();

      // --- boîte de dialogue ---
      let dialogOpen = false;
      function showDialog(html, focusSel){
        dialog.innerHTML = html;
        dialog.hidden = false; dialogOpen = true;
        keys.clear(); target = null;
        const f = $(focusSel || '.ow-d-close', dialog);
        if(f) f.focus({ preventScroll: true });
      }
      function closeDialog(){
        if(!dialogOpen) return;
        dialog.hidden = true; dialogOpen = false;
        cv.focus({ preventScroll: true });
        if(seen.size === PLACES.length && !store.get('monde.fini', false)){
          store.set('monde.fini', true);
          setTimeout(() => showDialog(`
            <div class="ow-d-head"><span class="ow-d-ico">🏆</span><div><b id="ow-d-title">Quartier exploré à 100 %</b><small>${PLACES.length} lieux sur ${PLACES.length}</small></div></div>
            <p>Merci d'avoir fait le tour ! Vous connaissez maintenant tout mon parcours. Une proposition de stage ? Je serais ravi d'en parler.</p>
            <div class="ow-d-actions"><button type="button" class="btn btn-primary btn-mini" data-ow-app="contact">✉️ Me contacter</button>
            <button type="button" class="btn btn-ghost btn-mini" data-ow-app="cv">📄 Voir le CV</button></div>
            <button type="button" class="ow-d-close">Continuer <kbd>E</kbd></button>`), 150);
        }
      }
      function openPlace(p){
        seen.add(p.id);
        store.set('monde.vus', [...seen]);
        updateCount();
        const acts = p.actions.map((a, i) => `<button type="button" class="btn ${i ? 'btn-ghost' : 'btn-primary'} btn-mini" data-ow-i="${i}">${esc(a.label)}</button>`).join('');
        showDialog(`
          <div class="ow-d-head"><span class="ow-d-ico">${p.ico}</span><div><b id="ow-d-title">${esc(p.name)}</b><small>${esc(p.sub)}</small></div></div>
          <p>${esc(p.text)}</p>
          ${acts ? `<div class="ow-d-actions">${acts}</div>` : ''}
          <button type="button" class="ow-d-close">Continuer <kbd>E</kbd></button>`);
        dialog.dataset.place = p.id;
      }
      function showHelp(){
        showDialog(`
          <div class="ow-d-head"><span class="ow-d-ico">🗺️</span><div><b id="ow-d-title">Bienvenue dans mon quartier</b><small>un petit monde ouvert</small></div></div>
          <p>Chaque bâtiment raconte une partie de mon parcours : formation, projets, expériences, certifications. Les lieux marqués d'un <b>!</b> ne sont pas encore visités.</p>
          <ul class="ow-keys">
            <li><kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd>, <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> ou les flèches pour marcher</li>
            <li>un clic (ou un appui) sur la carte pour y aller</li>
            <li><kbd>E</kbd> ou <kbd>Espace</kbd> devant une porte pour entrer</li>
            <li>le bouton <b>Lieux</b> pour s'y rendre directement</li>
          </ul>
          <button type="button" class="ow-d-close">C'est parti <kbd>E</kbd></button>`);
        delete dialog.dataset.place;
      }
      function showList(){
        const items = PLACES.map(p => `<li><button type="button" class="ow-place${seen.has(p.id) ? ' seen' : ''}" data-go="${p.id}">
          <span aria-hidden="true">${p.ico}</span><span><b>${esc(p.name)}</b><small>${esc(p.sub)}</small></span><i>${seen.has(p.id) ? '✓' : '!'}</i></button></li>`).join('');
        showDialog(`
          <div class="ow-d-head"><span class="ow-d-ico">🧭</span><div><b id="ow-d-title">Lieux du quartier</b><small>choisissez un lieu pour vous y rendre</small></div></div>
          <ul class="ow-places">${items}</ul>
          <button type="button" class="ow-d-close">Fermer <kbd>E</kbd></button>`, '.ow-place');
        delete dialog.dataset.place;
      }
      dialog.addEventListener('click', (e) => {
        const b = e.target.closest('button');
        if(!b) return;
        if(b.classList.contains('ow-d-close')) return closeDialog();
        if(b.dataset.go){
          const p = PLACES.find(q => q.id === b.dataset.go);
          player.x = p.ix; player.y = p.iy; player.dir = 'up';
          closeDialog();
          openPlace(p);
          return;
        }
        if(b.dataset.owApp){ closeDialog(); WM.launch(b.dataset.owApp); return; }
        const p = PLACES.find(q => q.id === dialog.dataset.place);
        const a = p && p.actions[+b.dataset.owI];
        if(!a) return;
        if(a.app) WM.launch(a.app);
        else if(a.href) window.open(a.href, '_blank', 'noopener');
      });
      $('#ow-list', body).addEventListener('click', showList);
      $('#ow-help', body).addEventListener('click', showHelp);

      function interact(){
        if(dialogOpen) return closeDialog();
        if(near) openPlace(near);
      }
      $('#ow-act', body).addEventListener('click', interact);

      // --- commandes ---
      const DIRS = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
      const active = () => ctxWin.el.contains(document.activeElement) && !ctxWin.el.classList.contains('minimized');
      const onKeyDown = (e) => {
        if(!active() || e.ctrlKey || e.metaKey || e.altKey) return;
        if(e.key === 'Escape'){
          if(dialogOpen){ e.preventDefault(); e.stopPropagation(); closeDialog(); }
          return;
        }
        if(e.key === 'Tab') return;
        const onButton = document.activeElement && document.activeElement.tagName === 'BUTTON';
        if(dialogOpen){
          if(e.code === 'KeyE' || ((e.key === ' ' || e.key === 'Enter') && !onButton)){ e.preventDefault(); closeDialog(); }
          if(!onButton || e.code === 'KeyE') e.stopPropagation();
          return;
        }
        if(DIRS[e.code]){ e.preventDefault(); keys.add(DIRS[e.code]); target = null; }
        else if(e.code === 'KeyE' || ((e.key === ' ' || e.key === 'Enter') && !onButton)){ e.preventDefault(); interact(); }
        // les raccourcis du site ne se déclenchent pas pendant la partie
        e.stopPropagation();
      };
      const onKeyUp = (e) => { if(DIRS[e.code]) keys.delete(DIRS[e.code]); };
      const releaseAll = () => keys.clear();
      window.addEventListener('keydown', onKeyDown, true);
      window.addEventListener('keyup', onKeyUp);
      window.addEventListener('blur', releaseAll);

      const toWorld = (e) => {
        const r = cv.getBoundingClientRect();
        return { x: e.clientX - r.left + cam.x, y: e.clientY - r.top + cam.y };
      };
      cv.addEventListener('pointerdown', (e) => {
        cv.focus({ preventScroll: true });
        if(dialogOpen) return;
        const w = toWorld(e);
        // clic sur un bâtiment : on marche jusqu'à sa porte
        const hit = PLACES.find(p => w.x >= p.x * T && w.x <= (p.x + p.w) * T && w.y >= p.y * T && w.y <= (p.y + p.h + 1) * T);
        target = hit ? { x: hit.ix, y: hit.iy, place: hit } : w;
      });
      $$('.ow-pad button', body).forEach(b => {
        const d = b.dataset.dir;
        b.addEventListener('pointerdown', (e) => { e.preventDefault(); if(!dialogOpen){ keys.add(d); target = null; } });
        ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, () => keys.delete(d)));
      });

      // --- déplacement ---
      const HB = { w: 16, h: 10 };   // boîte de collision, aux pieds
      const blocked = (x, y) => {
        const l = x - HB.w / 2, r = x + HB.w / 2, t = y - HB.h, b = y;
        return MONDE.solidAt(l, t) || MONDE.solidAt(r, t) || MONDE.solidAt(l, b) || MONDE.solidAt(r, b);
      };
      function update(dt){
        let vx = 0, vy = 0;
        if(keys.has('left')) vx -= 1;
        if(keys.has('right')) vx += 1;
        if(keys.has('up')) vy -= 1;
        if(keys.has('down')) vy += 1;
        if(!vx && !vy && target){
          const dx = target.x - player.x, dy = target.y - player.y, d = Math.hypot(dx, dy);
          if(d < 4){
            const p = target.place; target = null;
            if(p){ player.dir = 'up'; openPlace(p); }
          } else { vx = dx / d; vy = dy / d; }
        }
        player.moving = !!(vx || vy);
        if(!player.moving) return;
        const len = Math.hypot(vx, vy), speed = 150 * dt;
        vx = vx / len * speed; vy = vy / len * speed;
        if(Math.abs(vx) > Math.abs(vy)) player.dir = vx < 0 ? 'left' : 'right'; else player.dir = vy < 0 ? 'up' : 'down';
        const before = { x: player.x, y: player.y };
        if(!blocked(player.x + vx, player.y)) player.x += vx;
        if(!blocked(player.x, player.y + vy)) player.y += vy;
        // bloqué en allant vers une cible : on abandonne
        if(target && player.x === before.x && player.y === before.y) target = null;
        player.step += dt * 9;
      }

      // --- rendu ---
      const cam = { x: 0, y: 0 };
      function drawPlayer(x, y){
        const f = player.moving ? Math.floor(player.step) % 2 : 0;
        ctx.fillStyle = '#00000050';
        ctx.beginPath(); ctx.ellipse(x, y, 9, 3.5, 0, 0, Math.PI * 2); ctx.fill();
        // jambes
        ctx.fillStyle = '#1f2633';
        ctx.fillRect(x - 6, y - 9 - (f ? 1 : 0), 5, 9 - (f ? 0 : 1));
        ctx.fillRect(x + 1, y - 9 - (f ? 0 : 1), 5, 9 - (f ? 1 : 0));
        // corps
        ctx.fillStyle = accent; ctx.fillRect(x - 8, y - 22, 16, 14);
        ctx.fillStyle = '#00000030'; ctx.fillRect(x - 8, y - 10, 16, 2);
        // bras
        ctx.fillStyle = '#c68b5f';
        ctx.fillRect(x - 10, y - 20 + (f ? 1 : 0), 3, 9); ctx.fillRect(x + 7, y - 20 + (f ? 0 : 1), 3, 9);
        // tête
        ctx.fillStyle = '#c68b5f'; ctx.fillRect(x - 6, y - 33, 12, 12);
        ctx.fillStyle = '#1b1715'; ctx.fillRect(x - 7, y - 35, 14, 5);
        if(player.dir === 'left') ctx.fillRect(x + 2, y - 33, 5, 6);
        if(player.dir === 'right') ctx.fillRect(x - 7, y - 33, 5, 6);
        if(player.dir === 'up') ctx.fillRect(x - 7, y - 33, 14, 9);
        if(player.dir !== 'up'){
          ctx.fillStyle = '#1b1715';
          const ox = player.dir === 'left' ? -2 : player.dir === 'right' ? 2 : 0;
          ctx.fillRect(x - 3 + ox, y - 27, 2, 2); ctx.fillRect(x + 2 + ox, y - 27, 2, 2);
        }
      }
      function marker(p, t){
        const x = p.ix - cam.x, y = (p.kind === 'sign' ? p.y * T - 6 : p.y * T + 6) - cam.y + Math.sin(t / 260 + p.ix) * 3;
        if(seen.has(p.id)){
          ctx.fillStyle = '#0b1118cc'; ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = accent; ctx.font = 'bold 10px "JetBrains Mono", monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('✓', x, y + 1);
        } else {
          ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(x, y, 10, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#0b1118'; ctx.font = 'bold 13px "JetBrains Mono", monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('!', x, y + 1);
        }
        ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      }
      function render(t){
        const ww = W * T, wh = H * T;
        cam.x = ww <= view.w ? (ww - view.w) / 2 : Math.max(0, Math.min(ww - view.w, player.x - view.w / 2));
        cam.y = wh <= view.h ? (wh - view.h) / 2 : Math.max(0, Math.min(wh - view.h, player.y - view.h / 2));
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.imageSmoothingEnabled = false;
        ctx.fillStyle = '#1d4a2a'; ctx.fillRect(0, 0, view.w, view.h);
        const s = world.scale;
        ctx.drawImage(world.off, Math.max(0, cam.x) * s, Math.max(0, cam.y) * s, view.w * s, view.h * s,
          Math.max(0, -cam.x), Math.max(0, -cam.y), view.w, view.h);
        PLACES.forEach(p => marker(p, t));
        drawPlayer(Math.round(player.x - cam.x), Math.round(player.y - cam.y));
        // indication du lieu proche
        near = PLACES.find(p => Math.hypot(p.ix - player.x, p.iy - player.y) < 30) || null;
        const label = near && !dialogOpen ? `${touch ? 'E' : 'E · Espace'} — ${near.kind === 'sign' ? 'lire' : 'entrer'} : ${near.name}` : '';
        if(prompt.textContent !== label){ prompt.textContent = label; prompt.hidden = !label; }
        // mini-carte
        const k = (mini.width / dpr) / ww;
        mctx.setTransform(1, 0, 0, 1, 0, 0);
        mctx.drawImage(miniBase, 0, 0);
        mctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        mctx.strokeStyle = '#ffffffcc'; mctx.lineWidth = 1;
        mctx.strokeRect(Math.max(0, cam.x) * k + .5, Math.max(0, cam.y) * k + .5, Math.min(view.w, ww) * k - 1, Math.min(view.h, wh) * k - 1);
        PLACES.forEach(p => { if(!seen.has(p.id)){ mctx.fillStyle = accent; mctx.fillRect(p.ix * k - 2, p.iy * k - 4, 4, 4); } });
        mctx.fillStyle = '#fff'; mctx.beginPath(); mctx.arc(player.x * k, player.y * k, 2.5, 0, Math.PI * 2); mctx.fill();
      }
      const touch = window.matchMedia('(pointer: coarse)').matches;
      function loop(t){
        raf = requestAnimationFrame(loop);
        if(ctxWin.el.classList.contains('minimized')){ last = t; return; }
        const dt = Math.min(.05, (t - (last || t)) / 1000);
        last = t;
        if(!dialogOpen) update(dt);
        render(t);
      }
      raf = requestAnimationFrame(loop);
      window.addEventListener('bkos:theme', readAccent);

      if(document.activeElement && document.activeElement.blur) document.activeElement.blur();
      cv.focus({ preventScroll: true });
      if(!seen.size) showHelp();

      return () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
        window.removeEventListener('keydown', onKeyDown, true);
        window.removeEventListener('keyup', onKeyUp);
        window.removeEventListener('blur', releaseAll);
        window.removeEventListener('bkos:theme', readAccent);
      };
    }
  };
}

/* aperçu du monde sur la carte du labo, dessiné une fois quand il devient visible */
function mondePreview(){
  const cv = $('#world-preview');
  if(!cv) return;
  const io = new IntersectionObserver((en) => {
    if(!en[0].isIntersecting) return;
    io.disconnect();
    const world = MONDE.build();
    const r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
    const c = cv.getContext('2d');
    c.imageSmoothingEnabled = true;
    // cadrage centré sur la maison, à mi-échelle
    const s = world.scale, zoom = .5, sw = r.width / zoom, sh = r.height / zoom;
    const home = MONDE.PLACES[0];
    const sx = Math.max(0, Math.min(MONDE.W * MONDE.T - sw, home.ix - sw / 2));
    const sy = Math.max(0, Math.min(MONDE.H * MONDE.T - sh, home.iy - sh / 2));
    c.drawImage(world.off, sx * s, sy * s, sw * s, sh * s, 0, 0, cv.width, cv.height);
  }, { rootMargin: '200px' });
  io.observe(cv);
}

/* --- Registre des applications --- */
const APPS = {
  terminal:   terminalApp,
  subnet:     subnetApp,
  puissance4: puissance4App,
  invaders:   invadersApp,
  monde:      mondeApp,
  cv:         cvApp,
  contact:    contactApp,
  settings:   settingsApp,
  'proj-netscan':    () => projectApp('netscan'),
  'proj-puissance4': () => projectApp('puissance4'),
  'proj-wix':        () => projectApp('wix'),
  'proj-montage':    () => projectApp('montage')
};

/* ---------- 7. Câblage & raccourcis ---------- */
function wireLaunchers(){
  document.addEventListener('click', (e) => {
    const appBtn = e.target.closest('[data-app]');
    if(appBtn){ WM.launch(appBtn.dataset.app); return; }
    if(e.target.closest('a')) return;
    const proj = e.target.closest('[data-project]');
    if(proj) WM.launch('proj-' + proj.dataset.project);
  });
}

function shortcuts(){
  const map = { t: 'terminal', p: 'puissance4', i: 'subnet', c: 'contact', m: 'monde' };
  window.addEventListener('keydown', (e) => {
    if(e.metaKey || e.ctrlKey || e.altKey) return;
    const tag = document.activeElement && document.activeElement.tagName;
    if(tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    const app = map[e.key.toLowerCase()];
    if(app){ e.preventDefault(); WM.launch(app); }
  });
}

// ↑ ↑ ↓ ↓ ← → ← → B A — l'autre façon de tomber sur Space Invaders
function konami(){
  const seq = ['arrowup','arrowup','arrowdown','arrowdown','arrowleft','arrowright','arrowleft','arrowright','b','a'];
  let i = 0;
  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    i = k === seq[i] ? i + 1 : (k === seq[0] ? 1 : 0);
    if(i === seq.length){ i = 0; WM.launch('invaders'); }
  });
}

function restorePrefs(){
  if(!applyTheme(store.get('theme.choisi', 'minimal'), false)) applyTheme('minimal', false);
  if(store.get('fx', true) === false) document.body.classList.add('no-fx');
}

/* ---------- 8. Interface : navigation, palette, détails ---------- */
function toast(msg){
  let t = $('#toast');
  if(!t){
    t = document.createElement('div');
    t.id = 'toast'; t.className = 'toast';
    t.setAttribute('role', 'status');
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.remove('show'), 1800);
}

async function copyText(text){
  try { await navigator.clipboard.writeText(text); return true; }
  catch {
    const ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  }
}

function copyButtons(){
  $$('[data-copy]').forEach(b => b.addEventListener('click', async () => {
    if(!await copyText(b.dataset.copy)){
      const target = b.previousElementSibling;
      if(target) getSelection().selectAllChildren(target);
      toast("Copie impossible : l'adresse est sélectionnée");
      return;
    }
    b.classList.add('done'); b.textContent = 'Copié ✓';
    toast('Adresse e-mail copiée');
    setTimeout(() => { b.classList.remove('done'); b.textContent = 'Copier'; }, 1800);
  }));
}

function scrollSpy(){
  const bar = $('#scroll-bar');
  const links = $$('.navlinks a');
  const byId = new Map(links.map(a => [a.getAttribute('href').slice(1), a]));
  const sections = $$('section[id]');
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    if(bar) bar.style.setProperty('--p', max > 0 ? Math.min(1, scrollY / max) : 0);
    // la section active est la dernière dont le haut a dépassé le tiers de l'écran
    let current = null;
    for(const sec of sections){
      if(sec.getBoundingClientRect().top < innerHeight / 3) current = sec.id;
    }
    links.forEach(a => {
      const on = a === byId.get(current);
      a.classList.toggle('active', on);
      if(on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  };
  window.addEventListener('scroll', () => { if(!ticking){ ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
}

function cardSpotlight(){
  if(isMobile()) return;
  document.addEventListener('pointermove', (e) => {
    const c = e.target.closest && e.target.closest('.card');
    if(!c) return;
    const r = c.getBoundingClientRect();
    c.style.setProperty('--px', (e.clientX - r.left) + 'px');
    c.style.setProperty('--py', (e.clientY - r.top) + 'px');
  }, { passive: true });
}

function heroTilt(){
  const card = $('#hero-card');
  if(!card || isMobile() || reduced()) return;
  const zone = card.parentElement;
  zone.addEventListener('pointermove', (e) => {
    if(document.body.classList.contains('no-fx')) return;
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    card.classList.add('tilting');
    card.style.setProperty('--ry', (x * 9).toFixed(2) + 'deg');
    card.style.setProperty('--rx', (-y * 7).toFixed(2) + 'deg');
  });
  zone.addEventListener('pointerleave', () => {
    card.classList.remove('tilting');
    card.style.setProperty('--ry', '0deg');
    card.style.setProperty('--rx', '0deg');
  });
}

function lineNumbers(){
  const pre = $('.hc-code');
  if(!pre) return;
  pre.innerHTML = pre.innerHTML.split('\n')
    .map((l, i) => `<span class="ln"><span class="ln-n" aria-hidden="true">${i + 1}</span>${l || ' '}</span>`).join('');
}

function clock(){
  const els = $$('#clock');
  if(!els.length) return;
  const fmt = new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' });
  const tick = () => els.forEach(e => { e.textContent = fmt.format(new Date()); });
  tick();
  setInterval(tick, 20000);
}

function marquee(){
  const track = $('.marquee-track');
  if(!track || reduced()) return;
  // double la liste pour une boucle sans couture ; la copie est ignorée des lecteurs d'écran
  Array.from(track.children).forEach(li => {
    const c = li.cloneNode(true);
    c.setAttribute('aria-hidden', 'true');
    track.appendChild(c);
  });
}

function labTerminal(){
  const el = $('#lab-term');
  if(!el) return;
  const script = [
    ['whoami', 'Billal Kaamouchi — BTS SIO · SISR'],
    ['ping -c 1 8.8.8.8', '64 octets depuis 8.8.8.8 : temps=14.2 ms'],
    ['skills --top 3', 'réseau · systèmes · cybersécurité'],
    ['open netscan', 'ouverture de NetScan…']
  ];
  const prompt = '<span class="u">billal</span><span class="p">@bkos:~$</span> ';
  if(reduced()){
    el.innerHTML = script.map(([c, o]) => prompt + esc(c) + '\n' + esc(o)).join('\n');
    return;
  }
  let lines = [], onScreen = false;
  const render = (typing) => { el.innerHTML = lines.concat(typing === undefined ? [] : [prompt + esc(typing) + '<span class="cur"></span>']).join('\n'); };
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  const idle = () => !onScreen || document.hidden || document.body.classList.contains('no-fx');
  const wait = async (ms) => { await sleep(ms); while(idle()) await sleep(500); };
  async function run(){
    for(;;){
      for(const [cmd, out] of script){
        for(let i = 0; i <= cmd.length; i++){ render(cmd.slice(0, i)); await wait(55 + Math.random() * 45); }
        await wait(260);
        lines.push(prompt + esc(cmd), esc(out));
        if(lines.length > 8) lines = lines.slice(-8);
        render('');
        await wait(900);
      }
      await wait(1400);
      lines = [];
    }
  }
  let started = false;
  new IntersectionObserver((en) => {
    onScreen = en[0].isIntersecting;
    if(onScreen && !started){ started = true; run(); }
  }, { threshold: .3 }).observe(el);
  render('');
}

function themeQuick(){
  const box = $('#theme-quick');
  if(!box) return;
  box.innerHTML = THEMES.map(t => `
    <button class="tq" type="button" data-theme-id="${t.id}" aria-pressed="false">
      <span class="tq-sw" aria-hidden="true">${t.sw.slice(0, 3).map(c => `<i style="background:${c}"></i>`).join('')}</span>${t.name}
    </button>`).join('');
  const sync = () => $$('.tq', box).forEach(b =>
    b.setAttribute('aria-pressed', String(b.dataset.themeId === document.documentElement.dataset.theme)));
  box.addEventListener('click', (e) => {
    const b = e.target.closest('.tq');
    if(b) applyTheme(b.dataset.themeId);
  });
  window.addEventListener('bkos:theme', sync);
  sync();
}

function commandPalette(){
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  if(isMac) $$('.cmdk-kbd').forEach(k => { k.textContent = '⌘ K'; });

  const go = (id) => () => document.getElementById(id).scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth' });
  const app = (id) => () => WM.launch(id);
  const items = [
    { g: 'Sections', ico: '⌂',  label: 'Accueil',               run: go('top') },
    { g: 'Sections', ico: '01', label: 'Compétences',           run: go('competences') },
    { g: 'Sections', ico: '02', label: 'Laboratoire',           run: go('labo') },
    { g: 'Sections', ico: '03', label: 'Projets',               run: go('projets') },
    { g: 'Sections', ico: '04', label: 'Parcours',              run: go('parcours') },
    { g: 'Sections', ico: '07', label: 'Contact',               run: go('contact') },
    { g: 'Applications', ico: '▶_', label: 'Terminal',          hint: 'T', run: app('terminal') },
    { g: 'Applications', ico: '🖧', label: 'Calculateur IP / CIDR', hint: 'I', run: app('subnet') },
    { g: 'Applications', ico: '🗺️', label: 'Explorer le monde BK/OS', hint: 'M', keywords: 'jeu open world carte', run: app('monde') },
    { g: 'Applications', ico: '♟️', label: 'Jouer à Puissance 4', hint: 'P', run: app('puissance4') },
    { g: 'Applications', ico: '📄', label: 'Lire le CV',         run: app('cv') },
    { g: 'Applications', ico: '✉️', label: 'Écrire un message',  hint: 'C', run: app('contact') },
    { g: 'Applications', ico: '◐',  label: 'Thèmes & effets',    run: app('settings') },
    ...Object.entries(PROJECTS).map(([k, p]) =>
      ({ g: 'Projets', ico: p.icon, label: p.title, keywords: p.tags.join(' '), run: app('proj-' + k) })),
    ...THEMES.map(t => ({ g: 'Thèmes', ico: '●', label: 'Thème ' + t.name, color: t.sw[0], run: () => applyTheme(t.id) })),
    { g: 'Liens', ico: '⬇', label: 'Télécharger le CV (PDF)', run: () => window.open(PROFILE.cv, '_blank', 'noopener') },
    { g: 'Liens', ico: '📡', label: 'Ouvrir NetScan',          run: () => window.open('https://grfz9.github.io/NetScan/', '_blank', 'noopener') },
    { g: 'Liens', ico: '⌥',  label: 'Code source sur GitHub',  run: () => window.open('https://github.com/grfz9/portfolio', '_blank', 'noopener') },
    { g: 'Liens', ico: '@',  label: "Copier l'adresse e-mail", keywords: 'mail contact', run: async () => { if(await copyText(PROFILE.mail)) toast('Adresse e-mail copiée'); } }
  ];

  const root = document.createElement('div');
  root.className = 'cmdk';
  root.innerHTML = `
    <div class="cmdk-box" role="dialog" aria-modal="true" aria-label="Palette de commandes">
      <div class="cmdk-head">
        <span class="cmdk-ico" aria-hidden="true">⌕</span>
        <input class="cmdk-input" type="text" placeholder="Rechercher une section, une app, un projet…" autocomplete="off" spellcheck="false"
               role="combobox" aria-expanded="true" aria-controls="cmdk-list" aria-autocomplete="list">
        <kbd>Échap</kbd>
      </div>
      <ul class="cmdk-list" id="cmdk-list" role="listbox" aria-label="Résultats"></ul>
      <div class="cmdk-foot"><span><kbd>↑</kbd> <kbd>↓</kbd> naviguer</span><span><kbd>Entrée</kbd> ouvrir</span><span><kbd>Échap</kbd> fermer</span></div>
    </div>`;
  document.body.appendChild(root);
  const input = $('.cmdk-input', root), list = $('.cmdk-list', root);
  let shown = [], sel = 0, lastFocus = null;

  const norm = (t) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  function render(){
    const q = norm(input.value.trim()).split(/\s+/).filter(Boolean);
    shown = items.filter(it => {
      const hay = norm(`${it.label} ${it.g} ${it.keywords || ''}`);
      return q.every(w => hay.includes(w));
    });
    sel = Math.min(sel, Math.max(0, shown.length - 1));
    if(!shown.length){ list.innerHTML = '<li class="cmdk-empty">Aucun résultat.</li>'; input.removeAttribute('aria-activedescendant'); return; }
    let html = '', group = '';
    shown.forEach((it, i) => {
      if(it.g !== group){ group = it.g; html += `<li class="cmdk-group" role="presentation">${esc(group)}</li>`; }
      const ico = it.color ? `<span class="ci-ico" aria-hidden="true" style="color:${it.color}">●</span>` : `<span class="ci-ico" aria-hidden="true">${esc(it.ico)}</span>`;
      html += `<li class="cmdk-item" id="cmdk-${i}" role="option" data-i="${i}" aria-selected="${i === sel}">${ico}
        <span class="ci-label">${esc(it.label)}</span>${it.hint ? `<kbd>${esc(it.hint)}</kbd>` : ""}</li>`;
    });
    list.innerHTML = html;
    input.setAttribute('aria-activedescendant', 'cmdk-' + sel);
  }
  function move(d){
    if(!shown.length) return;
    sel = (sel + d + shown.length) % shown.length;
    $$('.cmdk-item', list).forEach(li => li.setAttribute('aria-selected', String(+li.dataset.i === sel)));
    input.setAttribute('aria-activedescendant', 'cmdk-' + sel);
    const cur = $(`#cmdk-${sel}`, list);
    if(cur) cur.scrollIntoView({ block: 'nearest' });
  }
  function open(){
    if(root.classList.contains('open')) return;
    lastFocus = document.activeElement;
    input.value = ''; sel = 0; render();
    root.classList.add('open');
    input.focus();
  }
  function close(){
    root.classList.remove('open');
    if(lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function choose(i){
    const it = shown[i];
    if(!it) return;
    close();
    it.run();
  }

  input.addEventListener('input', () => { sel = 0; render(); });
  list.addEventListener('click', (e) => { const li = e.target.closest('.cmdk-item'); if(li) choose(+li.dataset.i); });
  list.addEventListener('pointermove', (e) => {
    const li = e.target.closest('.cmdk-item');
    if(li && +li.dataset.i !== sel){ sel = +li.dataset.i; move(0); }
  });
  root.addEventListener('click', (e) => { if(e.target === root) close(); });
  // capture : la palette passe avant les raccourcis et la fermeture des fenêtres
  window.addEventListener('keydown', (e) => {
    const isOpen = root.classList.contains('open');
    if((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k'){
      e.preventDefault(); e.stopPropagation();
      isOpen ? close() : open();
      return;
    }
    if(!isOpen) return;
    e.stopPropagation();
    if(e.key === 'Escape'){ e.preventDefault(); close(); }
    else if(e.key === 'ArrowDown'){ e.preventDefault(); move(1); }
    else if(e.key === 'ArrowUp'){ e.preventDefault(); move(-1); }
    else if(e.key === 'Enter'){ e.preventDefault(); choose(sel); }
    else if(e.key === 'Tab'){ e.preventDefault(); input.focus(); }
  }, true);
  document.addEventListener('click', (e) => { if(e.target.closest('[data-cmdk]')) open(); });
}

/* ---------- Démarrage ---------- */
restorePrefs();
boot();
networkBackground();
spotlight();
revealOnScroll();
animateMeters();
animateCounters();
typeRoles();
trackTabs();
contactForm();
lineNumbers();
heroTilt();
clock();
marquee();
labTerminal();
themeQuick();
mondePreview();
cardSpotlight();
scrollSpy();
copyButtons();
commandPalette();
wireLaunchers();
shortcuts();
konami();

// lancement direct via ?app=… (utilisé par les pages projet)
const wanted = new URLSearchParams(location.search).get('app');
if(wanted && APPS[wanted]) setTimeout(() => WM.launch(wanted), 700);

console.log('%cBK/OS','background:#2ee6b6;color:#04140f;padding:2px 8px;border-radius:4px;font-weight:bold',
  'Curieux du code ? github.com/grfz9/portfolio — tapez « help » dans le terminal.');

})();
