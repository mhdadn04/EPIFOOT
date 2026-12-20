// Maquette EPIFOOT FC — données fictives, aucune persistance serveur.
// Date simulée : jeudi 14 janvier 2027, 17h20 (rappel 30 min avant la séance de 18h déjà parti... presque).

const $ = (s) => document.querySelector(s);
const root = $('#root');

const ROLES = {
  membre:    { label: 'Membre permanent',     admin: false, roles: false, pub: false },
  president: { label: 'Président',            admin: true,  roles: true,  pub: true },
  vp:        { label: 'Vice-président',       admin: true,  roles: true,  pub: true },
  tech:      { label: 'Chargé tech',          admin: true,  roles: false, pub: true, until: '31/03/2027' },
  com:       { label: 'Chargé de communication', admin: false, roles: false, pub: true },
};
const ME = {
  membre:    { name: 'Koffi AGBO', first: 'KOFFI', id: 'EPI-014', promo: 'Tek 2', campus: 'Cotonou' },
  president: { name: 'Mohamed ALASSANE', first: 'MOHAMED', id: 'EPI-001', promo: 'Tek 3', campus: 'Cotonou' },
  vp:        { name: 'Tehronne TIGRI', first: 'TEHRONNE', id: 'EPI-002', promo: 'Tek 3', campus: 'Cotonou' },
  tech:      { name: 'Rayann', first: 'RAYANN', id: 'EPI-004', promo: 'Tek 3', campus: 'Cotonou' },
  com:       { name: 'Godsave ABALLO', first: 'GODSAVE', id: 'EPI-003', promo: 'Tek 2', campus: 'Cotonou' },
};
let role = localStorage.getItem('epifoot-role') || 'membre';

// XP : +10 présence, +5 bonus si inscrit et présent, -5 inscrit absent, +3 but, +2 passe D.
const MEMBERS = [
  ['EPI-001', 'Mohamed ALASSANE', 'Tek 3', 'PGE', 18, 17, 0, 6, 9],
  ['EPI-002', 'Tehronne TIGRI', 'Tek 3', 'PGE', 17, 15, 1, 11, 4],
  ['EPI-003', 'Godsave ABALLO', 'Tek 2', 'PGE', 14, 12, 1, 2, 5],
  ['EPI-004', 'Rayann', 'Tek 3', 'PGE', 15, 15, 0, 4, 6],
  ['EPI-007', 'Fiacre HOUNSOU', 'Tek 1 — PSE', 'PGE', 16, 16, 0, 14, 3],
  ['EPI-009', 'Brice DOSSOU', 'Tek 2', 'BTP', 12, 10, 2, 7, 8],
  ['EPI-011', 'Ange KPADONOU', 'Tek 1 — PSO', 'PGE', 9, 9, 0, 1, 2],
  ['EPI-014', 'Koffi AGBO', 'Tek 2', 'PGE', 14, 12, 1, 5, 7],
  ['EPI-016', 'Yanis ZINSOU', 'Master 1', 'PGE', 11, 8, 3, 3, 1],
  ['EPI-019', 'Ismaël SOULé', 'Tek 1 — PSE', 'BTP', 13, 13, 0, 9, 2],
  ['EPI-022', 'Pierre AHOUANDJINOU', 'Tek 3', 'PGE', 7, 5, 2, 0, 3],
  ['EPI-025', 'Samuel GBAGUIDI', 'Tek 2', 'BTP', 10, 10, 0, 2, 6],
].map(([id, name, promo, parcours, pres, bonus, noshow, buts, passes]) => ({
  id, name, promo, parcours, pres, buts, passes,
  xp: pres * 10 + bonus * 5 - noshow * 5 + buts * 3 + passes * 2,
}));
const meData = () => MEMBERS.find((m) => m.id === ME[role].id);
const level = (xp) => ({ lvl: Math.floor(xp / 100) + 1, pct: xp % 100 });

// Semaine du lundi 11 au dimanche 17 janvier 2027 — jour index 0 = lundi
const WEEK = ['lun. 11/01', 'mar. 12/01', 'mer. 13/01', 'jeu. 14/01', 'ven. 15/01', 'sam. 16/01', 'dim. 17/01'];
const TODAY = 3;
const SESSIONS = [
  { id: 'S-0412', day: 3, start: 18, end: 20, title: 'Séance — Jeudi', place: 'Terrain synthétique campus', cap: 30, inscrits: 22, me: true, kind: 's-blue' },
  { id: 'S-0413', day: 6, start: 9, end: 11, title: 'Séance — Dimanche', place: 'Terrain synthétique campus', cap: 30, inscrits: 0, cancelled: true, kind: 's-cancel', movedTo: 'S-0413b' },
  { id: 'S-0413b', day: 5, start: 10, end: 12, title: 'Séance — Samedi (reprogrammée)', place: 'Stade de l\'Amitié, terrain B', cap: 30, inscrits: 14, me: false, kind: 's-moved' },
];

// ---------- utilitaires ----------
function toast(msg) {
  const t = document.createElement('div');
  t.className = 'toast'; t.textContent = msg;
  document.body.appendChild(t); setTimeout(() => t.remove(), 2600);
}
function modal(html) { $('#modal-box').innerHTML = html; $('#modal').classList.remove('hidden'); }
function closeModal() { $('#modal').classList.add('hidden'); }
$('#modal').addEventListener('click', (e) => { if (e.target.id === 'modal') closeModal(); });
const initials = (n) => n.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();

// ---------- VITRINE ----------
function vitrine() {
  const bureau = [['Mohamed ALASSANE', 'Président'], ['Tehronne TIGRI', 'Vice-président'], ['Godsave ABALLO', 'Chargé de communication'], ['Rayann', 'Chargé technique']];
  return `
  <header class="site-nav">
    <a href="#/"><img src="assets/logo-dark.png" alt="EpiFoot FC"></a>
    <nav><a href="#club">Le club</a><a href="#seances">Séances</a><a href="#bureau">Bureau</a><a href="#actus">Actus</a><a href="#reglement">Règlement</a></nav>
    <div style="display:flex;gap:10px"><a class="btn ghost" href="#/login">Se connecter</a><a class="btn primary" href="#/login">Rejoindre le club</a></div>
  </header>
  <section class="hero"><div class="hero-inner">
    <div>
      <div class="kicker mono">&lt; EPITECH Bénin · Cotonou · Saison 2026-2027 /&gt;</div>
      <h1>Le foot entre<br>deux rushs<span class="cursor">_</span></h1>
      <p>EpiFoot FC, c'est le club de foot officiel d'EPITECH Bénin. Deux séances par semaine, des classicos, des tournois inter-promos, et un classement qui se joue sur le terrain.</p>
      <div class="ctas"><a class="btn light" href="#/login">Rejoindre le club →</a><a class="btn" href="#seances">Voir les séances</a></div>
    </div>
    <img class="hero-logo" src="assets/logo-dark.png" alt="">
  </div></section>
  <div class="section" id="club">
    <div class="stats-strip">
      <div><b>${MEMBERS.length + 36}</b><span>Membres inscrits_</span></div>
      <div><b>34</b><span>Séances jouées_</span></div>
      <div><b>${MEMBERS.reduce((s, m) => s + m.buts, 0) + 41}</b><span>Buts marqués_</span></div>
      <div><b>2</b><span>Séances / semaine_</span></div>
    </div>
  </div>
  <div class="section" id="seances" style="padding-top:0">
    <div class="section-title"><h2>Prochaines séances</h2></div>
    <div class="grid-3">
      ${SESSIONS.filter((s) => !s.cancelled).map((s) => `<div class="card"><span class="tag ${s.kind === 's-moved' ? 't-pink' : 't-blue'}">${s.kind === 's-moved' ? 'Reprogrammée' : 'Entraînement'}</span>
        <h3>${WEEK[s.day]} · ${s.start}h00 – ${s.end}h00</h3><div class="t-muted">${s.place}</div>
        <div class="fill"><i style="width:${(s.inscrits / s.cap) * 100}%"></i></div><small class="mono t-muted">${s.inscrits}/${s.cap} inscrits</small></div>`).join('')}
      <div class="card"><span class="tag t-orange">Événement</span><h3>Classico Tek 2 vs Tek 3</h3><div class="t-muted">Samedi 30/01 · 15h00</div><p style="font-size:13px">Le derby de la saison. Inscriptions ouvertes dans l'espace club.</p></div>
    </div>
  </div>
  <div class="section" id="bureau" style="padding-top:0">
    <div class="section-title"><h2>Le bureau</h2></div>
    <div class="grid-3" style="grid-template-columns:repeat(4,1fr)">
      ${bureau.map(([n, r]) => `<div class="card person"><div class="avatar">${initials(n)}</div><h3>${n}</h3><span class="mono t-muted" style="font-size:12px">${r}</span></div>`).join('')}
    </div>
  </div>
  <div class="section" id="actus" style="padding-top:0">
    <div class="section-title"><h2>Actus du club</h2></div>
    <div class="grid-3">
      ${[['10/01/2027', 'Reprise des séances après les fêtes', 'Retour sur le terrain dès jeudi. Pensez à vous inscrire depuis votre espace.'],
         ['18/12/2026', 'Fiacre termine la phase aller meilleur buteur', '14 buts en 16 séances. Qui va le rattraper ?'],
         ['02/12/2026', 'Le Classico est programmé', 'Tek 2 contre Tek 3 le 30 janvier. Les équipes seront tirées au sort.']]
        .map(([d, t, x]) => `<div class="card news"><div class="img"><img src="assets/logo-dark.png" alt=""></div><div class="date">${d}</div><h3>${t}</h3><p style="font-size:14px;margin:0">${x}</p></div>`).join('')}
    </div>
  </div>
  <div class="section" id="reglement" style="padding-top:0">
    <div class="section-title"><h2>Tenue obligatoire</h2></div>
    <div class="rules">
      <div class="rule ok"><b>✓ Maillot complet</b><br><small>Haut + short</small></div>
      <div class="rule ok"><b>✓ Crampons</b><br><small>Obligatoires à chaque séance</small></div>
      <div class="rule no"><b>✕ Pantalons</b><br><small>Non autorisés</small></div>
      <div class="rule no"><b>✕ Baskets / pieds nus</b><br><small>Strictement interdits</small></div>
    </div>
  </div>
  <div class="cta-band"><h2>Prêt à jouer ?</h2><p>Connecte-toi avec ton adresse @epitech.eu et inscris-toi à ta première séance.</p><a class="btn light" href="#/login">Rejoindre EpiFoot FC →</a></div>
  <footer class="site"><span>© 2027 EpiFoot FC · EPITECH Bénin</span><span class="mono">epifoot.vercel.app</span></footer>`;
}

// ---------- CONNEXION ----------
function login() {
  return `<div class="login"><div class="login-box">
    <img src="assets/logo-dark.png" alt="">
    <h1>ESPACE CLUB</h1>
    <p class="t-muted" style="font-size:14px">Connexion sans mot de passe : tu reçois un lien sur ton email EPITECH.</p>
    <div class="field"><label>Email EPITECH</label><input class="input" placeholder="prenom.nom@epitech.eu"></div>
    <button class="btn primary" style="width:100%;justify-content:center" onclick="toast('Lien de connexion envoyé ✉'); setTimeout(()=>location.hash='#/app/dashboard',900)">Recevoir mon lien de connexion</button>
    <p class="t-muted" style="font-size:12px;margin-top:18px">Pas encore membre ? La première connexion crée ta fiche (promo, parcours, WhatsApp, règlement).</p>
  </div></div>`;
}

// ---------- SHELL ----------
const NAV = [
  ['Vue d\'ensemble', [['dashboard', '◉', 'Tableau de bord'], ['planning', '▦', 'Planning'], ['classement', '♛', 'Classement']]],
  ['Mon profil', [['stats', '◔', 'Mes statistiques']]],
  ['Communication', [['publications', '✎', 'Publications vitrine', 'pub']]],
  ['Administration', [['seances', '⏱', 'Séances & présence', 'admin'], ['matchs', '⚽', 'Matchs & buteurs', 'admin'], ['membres', '☰', 'Membres', 'admin'], ['roles', '⚿', 'Rôles & accès', 'roles']]],
];
function shell(page, content) {
  const r = ROLES[role], me = ME[role];
  const groups = NAV.map(([h, links]) => {
    const visible = links.filter((l) => !l[3] || r[l[3]]);
    if (!visible.length) return '';
    return `<div class="side-h">&lt; ${h} /&gt;</div>` + visible.map(([k, i, label]) =>
      `<a class="side-link ${k === page ? 'active' : ''}" href="#/app/${k}"><span class="ico">${i}</span>${label}</a>`).join('');
  }).join('');
  const note = r.until ? `<div class="side-note">Accès admin temporaire jusqu'au <b>${r.until}</b>. Ensuite : accès membre.</div>` : '';
  return `
  <div class="topbar">
    <a class="brand" href="#/"><img src="assets/logo-dark.png" alt="">{EPIFOOT}</a>
    <div class="search">⌕ Rechercher un membre, une séance… (CTRL + K)</div>
    <span class="bell">🔔</span>
    <div class="user"><div class="avatar">${initials(me.name)}</div>${me.name.toUpperCase()} <span class="tag t-blue">${r.label}</span></div>
  </div>
  <aside class="sidebar">${groups}${note}</aside>
  <main class="main">${content}</main>`;
}

// ---------- DASHBOARD MEMBRE ----------
function dashboard() {
  const m = meData(), me = ME[role], L = level(m.xp);
  const rank = [...MEMBERS].sort((a, b) => b.xp - a.xp).findIndex((x) => x.id === m.id) + 1;
  return `
  <div class="welcome">
    <div class="pixels"><i></i><i></i><i></i><i></i><i></i><i></i></div>
    <div class="kicker">&lt; ${me.campus} · ${me.promo} · ${m.id} · Saison 2026-2027 /&gt;</div>
    <h1>Salut, ${me.first}<span class="c">_</span></h1>
    <p>Tes stats de la saison. Prochaine séance ce soir à 18h00, tu es inscrit.</p>
    <a class="btn light" href="#/app/planning">Voir le planning →</a>
    <div class="kpis">
      <div><small>Présences_</small><b>${m.pres}</b><span>sur 18 séances</span></div>
      <div><small>XP · niveau ${L.lvl}_</small><b>${m.xp}</b><div class="xpbar"><i style="width:${L.pct}%"></i></div><span>${100 - L.pct} XP avant niv. ${L.lvl + 1} · ${rank}e du club</span></div>
      <div><small>Buts_</small><b>${m.buts}</b><span>+3 XP par but</span></div>
      <div><small>Passes décisives_</small><b>${m.passes}</b><span>+2 XP par passe</span></div>
    </div>
  </div>
  <div class="grid-2">
    <div>
      <div class="block-title"><h2>Vos notifications</h2></div>
      <div class="notif" style="border-left-color:var(--orange)"><div class="ico t-orange">⏰</div><div class="txt"><div class="when">il y a 2 min</div><b>Rappel :</b> la séance du jeudi commence dans 30 min (18h00, terrain campus).</div><a class="btn sm" href="#/app/planning">Voir</a></div>
      <div class="notif" style="border-left-color:var(--pink)"><div class="ico t-pink">↻</div><div class="txt"><div class="when">il y a 1 jour</div><b>Séance déplacée :</b> dimanche 17/01 annulée, reprogrammée samedi 16/01 à 10h00.</div><a class="btn sm" href="#/app/planning">Voir</a></div>
      <div class="notif" style="border-left-color:var(--green)"><div class="ico t-green">⚽</div><div class="txt"><div class="when">il y a 4 jours</div><b>+3 XP :</b> but enregistré lors de la séance du dimanche 10/01.</div></div>
      <div class="notif"><div class="ico t-blue">✓</div><div class="txt"><div class="when">il y a 5 jours</div>Tu es inscrit à la séance <b>Jeudi 14/01</b>.</div></div>
    </div>
    <div>
      <div class="block-title pink"><h2>Séances & événements</h2><span class="right">SEMAINE 02</span></div>
      <div class="event"><div class="day"><small>AUJOURD'HUI_</small><b>J0</b></div><div class="info"><span class="tag t-blue">Séance</span><b>Jeudi · 18h00 – 20h00</b><span>Terrain synthétique campus · 22/30 inscrits</span></div><span class="tag t-green">Inscrit ✓</span></div>
      <div class="event" style="border-left-color:var(--pink)"><div class="day"><small>SAMEDI_</small><b>J-2</b></div><div class="info"><span class="tag t-pink">Reprogrammée</span><b>Samedi · 10h00 – 12h00</b><span>Stade de l'Amitié, terrain B · 14/30 inscrits</span></div><button class="btn sm primary" onclick="this.outerHTML='<span class=&quot;tag t-green&quot;>Inscrit ✓</span>';toast('Inscription confirmée')">S'inscrire</button></div>
      <div class="event" style="border-left-color:var(--orange)"><div class="day"><small>30 JANV._</small><b>J-16</b></div><div class="info"><span class="tag t-orange">Événement</span><b>Classico Tek 2 vs Tek 3</b><span>15h00 · inscriptions ouvertes</span></div><button class="btn sm">Détails</button></div>
    </div>
  </div>`;
}

// ---------- PLANNING ----------
function planning() {
  const H0 = 8, HN = 21, PX = 44;
  const cols = WEEK.map((_, d) => `<div class="cal-col ${d === TODAY ? 'today' : ''}" style="height:${(HN - H0) * PX}px">${
    SESSIONS.filter((s) => s.day === d).map((s) => `<div class="slot ${s.kind}" style="top:${(s.start - H0) * PX + 2}px;height:${(s.end - s.start) * PX - 4}px" onclick="sessionModal('${s.id}')">
      ${s.start}:00 – ${s.end}:00<b>${s.cancelled ? 'Annulée' : s.title}</b>${s.place}<br>👥 ${s.inscrits}/${s.cap}${s.me ? '<span class="ok">✓ Inscrit</span>' : ''}</div>`).join('')}</div>`).join('');
  return `
  <div class="page-head"><h1>Planning</h1><label class="mono" style="font-size:12px"><input type="checkbox"> Séances où je suis inscrit uniquement</label></div>
  <div class="cal">
    <div class="cal-bar"><div><button class="btn sm">‹</button> <button class="btn sm">Aujourd'hui</button> <button class="btn sm">›</button></div><div class="range">11 – 17 janv. 2027</div><div><button class="btn sm">Mois</button> <button class="btn sm primary">Semaine</button></div></div>
    <div class="cal-grid">
      <div class="cal-head mono">S 02</div>${WEEK.map((w, d) => `<div class="cal-head ${d === TODAY ? 'today' : ''}">${w}</div>`).join('')}
      <div class="cal-hours">${Array.from({ length: HN - H0 }, (_, i) => `<div>${String(H0 + i).padStart(2, '0')} h</div>`).join('')}</div>
      ${cols}
    </div>
  </div>
  <p class="t-muted" style="font-size:13px">Clique sur une séance pour t'inscrire ou te désinscrire. Les séances annulées restent visibles barrées, avec leur nouvelle date.</p>`;
}
function sessionModal(id) {
  const s = SESSIONS.find((x) => x.id === id);
  if (s.cancelled) {
    const n = SESSIONS.find((x) => x.id === s.movedTo);
    return modal(`<span class="tag t-red">Annulée</span><h3>${WEEK[s.day]}</h3><p>Cette séance a été annulée par le bureau et reprogrammée <b>${WEEK[n.day]} à ${n.start}h00</b> (${n.place}).</p><div class="modal-actions"><button class="btn" onclick="closeModal()">Fermer</button><button class="btn primary" onclick="sessionModal('${n.id}')">Voir la nouvelle séance</button></div>`);
  }
  modal(`<span class="tag t-blue">Séance</span><h3>${s.title}</h3>
    <p class="mono t-muted" style="font-size:13px">${WEEK[s.day]} · ${s.start}h00 – ${s.end}h00<br>${s.place}<br>${s.inscrits}/${s.cap} inscrits · ${s.id}</p>
    <p style="font-size:14px">Présence par QR code le jour J : il faut être inscrit pour pouvoir pointer. Rappel envoyé 30 min avant.</p>
    <div class="modal-actions"><button class="btn" onclick="closeModal()">Fermer</button>${s.me
      ? `<button class="btn danger" onclick="closeModal();toast('Désinscription prise en compte')">Me désinscrire</button>`
      : `<button class="btn primary" onclick="closeModal();toast('Inscription confirmée ✓')">M'inscrire</button>`}</div>`);
}

// ---------- CLASSEMENT ----------
let rankTab = 'xp';
function classement() {
  const key = rankTab, sorted = [...MEMBERS].sort((a, b) => b[key] - a[key]);
  const lbl = { xp: 'XP', buts: 'Buts', passes: 'Passes D.', pres: 'Présences' };
  const top = sorted.slice(0, 3);
  return `
  <div class="page-head"><h1>Classement</h1><span class="mono t-muted" style="font-size:12px">Saison 2026-2027 · mis à jour après chaque séance</span></div>
  <div class="tabs">${Object.entries(lbl).map(([k, v]) => `<button class="${k === key ? 'on' : ''}" onclick="rankTab='${k}';route()">${v}</button>`).join('')}</div>
  <div class="podium">
    ${[1, 0, 2].map((i) => `<div class="card p${i + 1}"><div class="avatar">${initials(top[i].name)}</div><h3>${top[i].name}</h3><b class="big">${top[i][key]}</b><span class="mono t-muted" style="font-size:11px">${lbl[key]} · ${i + 1}${i ? 'e' : 'er'}</span></div>`).join('')}
  </div>
  <table class="table"><tr><th>#</th><th>Membre</th><th>Promo</th><th>Présences</th><th>Buts</th><th>Passes D.</th><th>XP</th></tr>
    ${sorted.map((m, i) => `<tr class="${m.id === ME[role].id ? 'me' : ''}"><td class="rank r${i + 1}">${i + 1}</td><td><b style="color:#fff">${m.name}</b> <span class="mono t-muted" style="font-size:11px">${m.id}</span></td><td>${m.promo}</td><td>${m.pres}</td><td>${m.buts}</td><td>${m.passes}</td><td><b style="color:#fff">${m.xp}</b></td></tr>`).join('')}
  </table>`;
}

// ---------- MES STATS ----------
function stats() {
  const m = meData();
  const hist = [['Jeu. 07/01', true, 1, 0], ['Dim. 10/01', true, 1, 2], ['Jeu. 17/12', false, 0, 0], ['Dim. 13/12', true, 0, 1], ['Jeu. 10/12', true, 2, 0], ['Dim. 06/12', true, 0, 1]];
  return `
  <div class="page-head"><h1>Mes statistiques</h1><span class="mono t-muted">${m.id} · ${m.promo} · ${m.parcours}</span></div>
  <div class="stats-strip" style="margin-bottom:20px">
    <div><b>${m.pres}</b><span>Présences_</span></div><div><b>${Math.round((m.pres / 18) * 100)}%</b><span>Assiduité_</span></div>
    <div><b>${m.buts}</b><span>Buts_</span></div><div><b>${m.passes}</b><span>Passes décisives_</span></div>
  </div>
  <div class="block-title blue"><h2>Historique des séances</h2></div>
  <table class="table"><tr><th>Séance</th><th>Présence</th><th>Buts</th><th>Passes D.</th><th>XP gagnés</th></tr>
  ${hist.map(([d, p, b, a]) => `<tr><td>${d}</td><td>${p ? '<span class="tag t-green">Présent</span>' : '<span class="tag t-red">Absent (inscrit)</span>'}</td><td>${b}</td><td>${a}</td><td><b style="color:#fff">${p ? 15 + b * 3 + a * 2 : -5}</b></td></tr>`).join('')}
  </table>
  <div class="card" style="margin-top:16px;font-size:13px"><b style="color:#fff">Barème XP</b> · présence +10 · inscrit et présent +5 · inscrit mais absent sans se désinscrire −5 · but +3 · passe décisive +2 · 100 XP = 1 niveau</div>`;
}

// ---------- ADMIN : SÉANCES ----------
function seances() {
  const rows = [
    { d: 'JEU 14', h: '18h00 – 20h00', t: 'Séance — Jeudi', p: 'Terrain synthétique campus', n: 22, state: 'today' },
    { d: 'SAM 16', h: '10h00 – 12h00', t: 'Séance — Samedi (reprogrammée)', p: 'Stade de l\'Amitié, terrain B', n: 14, state: 'moved' },
    { d: 'DIM 17', h: '09h00 – 11h00', t: 'Séance — Dimanche', p: '—', n: 0, state: 'cancel' },
    { d: 'JEU 21', h: '18h00 – 20h00', t: 'Séance — Jeudi', p: 'Terrain synthétique campus', n: 6, state: 'open' },
    { d: 'DIM 24', h: '09h00 – 11h00', t: 'Séance — Dimanche', p: 'Terrain synthétique campus', n: 3, state: 'open' },
  ];
  const tag = { today: '<span class="tag t-orange">Aujourd\'hui</span>', moved: '<span class="tag t-pink">Reprogrammée</span>', cancel: '<span class="tag t-red">Annulée</span>', open: '<span class="tag t-blue">Ouverte</span>' };
  return `
  <div class="page-head"><h1>Séances & présence</h1><div style="display:flex;gap:8px"><button class="btn" onclick="recurModal()">Créneaux récurrents</button><button class="btn primary" onclick="newSessionModal()">+ Nouvelle séance</button></div></div>
  ${rows.map((r) => `<div class="session-row" style="${r.state === 'cancel' ? 'opacity:.5' : ''}">
    <div class="d"><b>${r.d}</b><small>${r.h}</small></div>
    <div>${tag[r.state]} <b style="color:#fff">${r.t}</b><br><small class="t-muted">${r.p}</small></div>
    <div><small class="mono t-muted">${r.n}/30 inscrits</small><div class="fill"><i style="width:${(r.n / 30) * 100}%"></i></div></div>
    <div class="acts">${r.state === 'cancel' ? '<span class="mono t-muted" style="font-size:12px">→ reprogrammée sam. 16</span>' : `
      ${r.state === 'today' ? '<a class="btn sm primary" href="#/app/qr">▣ Lancer le QR</a>' : ''}
      <button class="btn sm" onclick="listModal()">Inscrits</button>
      <button class="btn sm" onclick="moveModal('${r.d}')">Reprogrammer</button>
      <button class="btn sm danger" onclick="cancelModal('${r.d}')">Annuler</button>`}</div>
  </div>`).join('')}`;
}
function newSessionModal() {
  modal(`<h3>Nouvelle séance</h3>
  <div class="field"><label>Type</label><select class="input"><option>Entraînement</option><option>Match / Classico</option><option>Tournoi</option></select></div>
  <div class="grid-2" style="gap:10px"><div class="field"><label>Date</label><input class="input" type="date" value="2027-01-28"></div><div class="field"><label>Places</label><input class="input" value="30"></div></div>
  <div class="grid-2" style="gap:10px"><div class="field"><label>Début</label><input class="input" type="time" value="18:00"></div><div class="field"><label>Fin</label><input class="input" type="time" value="20:00"></div></div>
  <div class="field"><label>Lieu</label><input class="input" value="Terrain synthétique campus"></div>
  <div class="modal-actions"><button class="btn" onclick="closeModal()">Annuler</button><button class="btn primary" onclick="closeModal();toast('Séance créée, membres notifiés')">Créer</button></div>`);
}
function recurModal() {
  modal(`<h3>Créneaux récurrents</h3><p style="font-size:14px">Les séances de la semaine sont générées automatiquement à partir de ces créneaux.</p>
  <table class="table"><tr><th>Jour</th><th>Horaire</th><th>Lieu</th></tr><tr><td>Jeudi</td><td>18h00 – 20h00</td><td>Terrain campus</td></tr><tr><td>Dimanche</td><td>09h00 – 11h00</td><td>Terrain campus</td></tr></table>
  <div class="modal-actions"><button class="btn" onclick="closeModal()">Fermer</button><button class="btn primary" onclick="closeModal()">Enregistrer</button></div>`);
}
function moveModal(d) {
  modal(`<span class="tag t-pink">Reprogrammer</span><h3>Séance ${d}</h3>
  <div class="grid-2" style="gap:10px"><div class="field"><label>Nouvelle date</label><input class="input" type="date" value="2027-01-23"></div><div class="field"><label>Début</label><input class="input" type="time" value="10:00"></div></div>
  <div class="field"><label>Lieu</label><input class="input" value="Terrain synthétique campus"></div>
  <label style="font-size:14px"><input type="checkbox" checked> Garder les inscrits et les prévenir (email + notification)</label>
  <div class="modal-actions"><button class="btn" onclick="closeModal()">Annuler</button><button class="btn primary" onclick="closeModal();toast('Séance reprogrammée, inscrits prévenus')">Reprogrammer</button></div>`);
}
function cancelModal(d) {
  modal(`<span class="tag t-red">Annulation</span><h3>Annuler la séance ${d} ?</h3>
  <div class="field"><label>Motif (envoyé aux inscrits)</label><textarea class="input" rows="3">Terrain indisponible.</textarea></div>
  <p style="font-size:13px" class="t-muted">Aucun XP n'est retiré aux inscrits d'une séance annulée.</p>
  <div class="modal-actions"><button class="btn" onclick="closeModal()">Retour</button><button class="btn" onclick="moveModal('${d}')">Plutôt reprogrammer</button><button class="btn danger" onclick="closeModal();toast('Séance annulée, inscrits prévenus')">Annuler la séance</button></div>`);
}
function listModal() {
  modal(`<h3>Inscrits · pointage manuel</h3><p class="t-muted" style="font-size:13px">En dernier recours (téléphone déchargé, pas de réseau), un admin peut pointer à la main.</p>
  <div style="max-height:300px;overflow:auto">${MEMBERS.slice(0, 9).map((m, i) => `<div class="goal-line"><span style="flex:1"><b style="color:#fff">${m.name}</b> <small class="mono t-muted">${m.id}</small></span>${i < 5 ? '<span class="tag t-green">QR ✓ 18:0' + i + '</span>' : '<button class="btn sm" onclick="this.outerHTML=\'<span class=&quot;tag t-teal&quot;>Manuel ✓</span>\'">Pointer</button>'}</div>`).join('')}</div>
  <div class="modal-actions"><button class="btn" onclick="closeModal()">Fermer</button></div>`);
}

// ---------- ADMIN : QR ----------
let qrTimer = null;
function qr() {
  return `
  <div class="page-head"><h1>Présence · Jeudi 14/01</h1><div style="display:flex;gap:8px"><a class="btn" href="#/app/seances">← Séances</a><button class="btn danger" onclick="location.hash='#/app/seances';toast('Présence clôturée : 19 présents, 3 absents')">Clôturer la présence</button></div></div>
  <div class="qr-stage">
    <div class="qr-card">
      <div class="mono t-muted" style="font-size:12px">&lt; Scanne avec ton téléphone · connecté à ton compte EpiFoot /&gt;</div>
      <div style="margin-top:16px"><div class="qr-box" id="qr"></div></div>
      <div class="qr-code" id="qr-code">------</div>
      <div class="mono t-muted" style="font-size:12px">ou saisis ce code sur epifoot.vercel.app/p · nouveau code dans <b id="qr-left" style="color:#fff">25</b> s</div>
      <div class="ring"><i id="qr-ring" style="width:100%"></i></div>
    </div>
    <div class="card live-list">
      <div class="block-title green" style="margin-top:0"><h2>En direct</h2></div>
      <div class="stats-strip" style="grid-template-columns:1fr 1fr;margin-bottom:12px"><div><b id="qr-count">5</b><span>Présents_</span></div><div><b>22</b><span>Inscrits_</span></div></div>
      <div id="qr-list">${MEMBERS.slice(0, 5).map((m, i) => `<div class="item"><span>${m.name}</span><span class="mono t-muted">18:0${4 - i}</span></div>`).join('')}</div>
      <p class="t-muted" style="font-size:12px;margin-top:12px">Un scan d'un membre non inscrit est refusé et apparaît ici en rouge pour que l'admin décide.</p>
    </div>
  </div>`;
}
function startQr() {
  const extra = MEMBERS.slice(5, 11); let n = 5;
  const tick = () => {
    const now = Date.now(), win = Math.floor(now / 25000), left = 25 - Math.floor((now % 25000) / 1000);
    const code = String((win * 7919) % 1000000).padStart(6, '0');
    if ($('#qr-code').dataset.win !== String(win)) {
      const q = qrcode(0, 'M'); q.addData(`https://epifoot.vercel.app/p/S-0412?t=${win.toString(36)}${code}`); q.make();
      $('#qr').innerHTML = q.createSvgTag({ cellSize: 8, margin: 0, scalable: true });
      $('#qr-code').textContent = code.slice(0, 3) + ' ' + code.slice(3);
      $('#qr-code').dataset.win = win;
    }
    $('#qr-left').textContent = left; $('#qr-ring').style.width = (left / 25) * 100 + '%';
    if (left % 6 === 0 && extra.length) {
      const m = extra.shift(); n++;
      $('#qr-count').textContent = n;
      $('#qr-list').insertAdjacentHTML('afterbegin', `<div class="item"><span>${m.name}</span><span class="mono t-muted">18:${String(4 + n).padStart(2, '0')}</span></div>`);
    }
  };
  tick(); qrTimer = setInterval(tick, 1000);
}

// ---------- ADMIN : MATCHS & BUTEURS ----------
function matchs() {
  const opts = MEMBERS.map((m) => `<option>${m.name}</option>`).join('');
  return `
  <div class="page-head"><h1>Matchs & buteurs</h1><select class="input" style="width:300px"><option>Séance du dimanche 10/01 · match interne</option><option>Séance du jeudi 07/01</option></select></div>
  <div class="scoreboard"><div class="team">Équipe Bleue</div><div class="score">4 – 3</div><div class="team">Équipe Blanche</div></div>
  <div class="grid-2" style="margin-top:20px">
    <div class="card">
      <div class="block-title" style="margin-top:0"><h2>Ajouter un but</h2></div>
      <div class="form-row">
        <div class="field" style="margin:0"><label>Buteur</label><select class="input">${opts}</select></div>
        <div class="field" style="margin:0"><label>Passeur décisif</label><select class="input"><option>— aucun —</option>${opts}</select></div>
        <div class="field" style="margin:0"><label>Minute</label><input class="input" value="62"></div>
        <button class="btn primary" onclick="toast('But ajouté · +3 XP buteur, +2 XP passeur')">Ajouter</button>
      </div>
      <div class="field"><label>Équipe</label><select class="input"><option>Équipe Bleue</option><option>Équipe Blanche</option></select></div>
      <p class="t-muted" style="font-size:12px">Les XP et les stats des membres sont mis à jour tout de suite sur leur tableau de bord.</p>
    </div>
    <div class="card" style="padding:0">
      <div class="block-title pink" style="margin:16px"><h2>Feuille de match</h2></div>
      ${[['12\'', 'Fiacre HOUNSOU', 'Koffi AGBO', 'Bleue'], ['20\'', 'Tehronne TIGRI', 'Mohamed ALASSANE', 'Blanche'], ['34\'', 'Fiacre HOUNSOU', '—', 'Bleue'], ['41\'', 'Koffi AGBO', 'Brice DOSSOU', 'Bleue'], ['55\'', 'Ismaël SOULé', 'Samuel GBAGUIDI', 'Blanche'], ['58\'', 'Brice DOSSOU', 'Rayann', 'Bleue'], ['70\'', 'Tehronne TIGRI', '—', 'Blanche']]
        .map(([mi, b, p, t]) => `<div class="goal-line"><span class="min">${mi}</span>⚽ <b style="color:#fff">${b}</b><span class="t-muted" style="flex:1">${p !== '—' ? '· passe de ' + p : ''}</span><span class="tag ${t === 'Bleue' ? 't-blue' : 't-muted'}">${t}</span><button class="btn sm ghost">✕</button></div>`).join('')}
    </div>
  </div>`;
}

// ---------- ADMIN : MEMBRES ----------
function membres() {
  return `
  <div class="page-head"><h1>Membres</h1><div style="display:flex;gap:8px"><input class="input" placeholder="Rechercher…" style="width:220px"><button class="btn">Exporter Excel</button><button class="btn">Importer depuis l'ancien classeur</button></div></div>
  <table class="table"><tr><th>ID</th><th>Nom & Prénom</th><th>Promotion</th><th>Parcours</th><th>Présences</th><th>Taux</th><th>Buts</th><th>XP</th><th></th></tr>
  ${MEMBERS.map((m) => `<tr><td class="mono">${m.id}</td><td><b style="color:#fff">${m.name}</b></td><td>${m.promo}</td><td>${m.parcours}</td><td>${m.pres}</td><td>${Math.round((m.pres / 18) * 100)}%</td><td>${m.buts}</td><td>${m.xp}</td><td><button class="btn sm">Fiche</button></td></tr>`).join('')}
  </table>`;
}

// ---------- PUBLICATIONS ----------
function publications() {
  return `
  <div class="page-head"><h1>Publications vitrine</h1><a class="btn" href="#/">Voir la vitrine ↗</a></div>
  <div class="grid-2">
    <div class="card">
      <div class="block-title" style="margin-top:0"><h2>Nouvelle actu</h2></div>
      <div class="field"><label>Titre</label><input class="input" placeholder="Ex : Résultats du Classico"></div>
      <div class="field"><label>Texte</label><textarea class="input" rows="6" placeholder="Le contenu de l'actu…"></textarea></div>
      <div class="field"><label>Image</label><input class="input" type="file"></div>
      <div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn">Enregistrer le brouillon</button><button class="btn primary" onclick="toast('Actu publiée sur la vitrine')">Publier</button></div>
    </div>
    <div>
      <div class="block-title pink" style="margin-top:0"><h2>Publiées</h2></div>
      ${[['Reprise des séances après les fêtes', '10/01/2027', 'Publiée'], ['Fiacre termine la phase aller meilleur buteur', '18/12/2026', 'Publiée'], ['Le Classico est programmé', '02/12/2026', 'Publiée'], ['Photos du tournoi inter-promos', '—', 'Brouillon']]
        .map(([t, d, s]) => `<div class="notif"><div class="txt"><div class="when">${d}</div><b>${t}</b></div><span class="tag ${s === 'Publiée' ? 't-green' : 't-muted'}">${s}</span><button class="btn sm">Modifier</button></div>`).join('')}
    </div>
  </div>`;
}

// ---------- RÔLES ----------
function roles() {
  const rows = [
    ['Voir son tableau de bord, s\'inscrire, pointer', 1, 1, 1, 1, 1],
    ['Publier des actus sur la vitrine', 0, 1, 1, 1, 1],
    ['Créer / annuler / reprogrammer des séances', 0, 0, 1, 1, 1],
    ['Lancer le QR de présence, pointer à la main', 0, 0, 1, 1, 1],
    ['Saisir buteurs et passeurs', 0, 0, 1, 1, 1],
    ['Gérer les membres (fiches, import, export)', 0, 0, 1, 1, 1],
    ['Attribuer les rôles et les dates d\'expiration', 0, 0, 0, 1, 1],
  ];
  return `
  <div class="page-head"><h1>Rôles & accès</h1><button class="btn primary">+ Attribuer un rôle</button></div>
  <table class="table matrix"><tr><th>Droit</th><th>Membre</th><th>Chargé com</th><th>Chargé tech*</th><th>Vice-président</th><th>Président</th></tr>
    ${rows.map(([l, ...v]) => `<tr><td>${l}</td>${v.map((x) => `<td class="${x ? 'yes' : 'no'}">${x ? '✓' : '—'}</td>`).join('')}</tr>`).join('')}
  </table>
  <p class="t-muted" style="font-size:13px">* Chargé tech : accès admin pendant la phase d'implémentation, avec une date d'expiration. À cette date, le compte repasse automatiquement en membre.</p>
  <div class="block-title blue"><h2>Attributions</h2></div>
  <table class="table"><tr><th>Membre</th><th>Rôle</th><th>Depuis</th><th>Expire</th><th></th></tr>
    <tr><td><b style="color:#fff">Mohamed ALASSANE</b></td><td><span class="tag t-blue">Président</span></td><td>01/10/2026</td><td>—</td><td></td></tr>
    <tr><td><b style="color:#fff">Tehronne TIGRI</b></td><td><span class="tag t-blue">Vice-président</span></td><td>01/10/2026</td><td>—</td><td><button class="btn sm">Modifier</button></td></tr>
    <tr><td><b style="color:#fff">Rayann</b></td><td><span class="tag t-orange">Chargé tech</span></td><td>20/12/2026</td><td class="t-orange">31/03/2027</td><td><button class="btn sm">Modifier</button></td></tr>
    <tr><td><b style="color:#fff">Godsave ABALLO</b></td><td><span class="tag t-pink">Chargé com</span></td><td>01/10/2026</td><td>—</td><td><button class="btn sm">Modifier</button></td></tr>
  </table>`;
}

// ---------- SCAN MOBILE ----------
function scan() {
  return `<div class="phone">
    <div class="phone-top"><img src="assets/logo-dark.png" alt=""><b style="color:#fff">EpiFoot FC</b></div>
    <div class="phone-body" id="scan-body">
      <div class="mono t-muted" style="font-size:12px">&lt; Séance jeudi 14/01 · 18h00 /&gt;</div>
      <div class="check">✓</div>
      <h2 class="anton" style="color:#fff;font-size:30px;margin:0">PRÉSENCE ENREGISTRÉE</h2>
      <p>Bien joué Koffi. <b style="color:#fff">+15 XP</b><br><small class="t-muted">(+10 présence, +5 inscrit et présent)</small></p>
      <div class="card" style="text-align:left;margin-top:20px"><small class="mono t-muted">TON XP_</small><b class="anton" style="display:block;font-size:30px;color:#fff">${MEMBERS.find((m) => m.id === 'EPI-014').xp + 15} XP</b><div class="fill"><i style="width:60%;background:var(--blue-soft)"></i></div></div>
      <hr style="border-color:var(--line);margin:26px 0">
      <p class="t-muted" style="font-size:13px">Caméra qui ne marche pas ? Saisis le code affiché sous le QR :</p>
      <div class="code-input">${'<input maxlength="1">'.repeat(6)}</div>
      <button class="btn primary" style="width:100%;justify-content:center">Valider le code</button>
      <p style="font-size:12px;margin-top:18px" class="t-red">Pas inscrit à cette séance ? Le pointage est refusé : vois un membre du bureau.</p>
    </div></div>`;
}

// ---------- ROUTEUR ----------
const PAGES = { dashboard, planning, classement, stats, seances, qr, matchs, membres, publications, roles };
const GUARD = { seances: 'admin', qr: 'admin', matchs: 'admin', membres: 'admin', roles: 'roles', publications: 'pub' };
function route() {
  clearInterval(qrTimer); closeModal();
  const h = location.hash || '#/';
  if (h === '#/' || !h.startsWith('#/')) { // ancres de la vitrine (#club, #seances…)
    root.innerHTML = vitrine();
    document.getElementById(h.slice(1))?.scrollIntoView();
    return;
  }
  if (h === '#/login') { root.innerHTML = login(); return; }
  if (h === '#/scan') { root.innerHTML = scan(); return; }
  let page = h.replace('#/app/', '');
  if (!PAGES[page] || (GUARD[page] && !ROLES[role][GUARD[page]])) page = 'dashboard';
  root.innerHTML = shell(page === 'qr' ? 'seances' : page, PAGES[page]());
  window.scrollTo(0, 0);
  if (page === 'qr') startQr();
}
$('#role-select').value = role;
$('#role-select').addEventListener('change', (e) => { role = e.target.value; localStorage.setItem('epifoot-role', role); route(); });
window.addEventListener('hashchange', route);
route();
