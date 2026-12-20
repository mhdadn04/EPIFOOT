// Maquette EpiFoot FC — données fictives, rien n'est enregistré.
// Moment simulé : jeudi 14 janvier 2027, 15h30 (30 min avant la séance de 16h).

const $ = (s) => document.querySelector(s);
const root = $('#root');
const LOGO = 'assets/logo-dark.png';
const NOW = new Date(2027, 0, 14, 15, 30);
const H24 = 24 * 3600 * 1000;

const ROLES = {
  membre:    { label: 'Membre',          admin: false, roles: false, pub: false },
  president: { label: 'Président',       admin: true,  roles: true,  pub: true },
  vp:        { label: 'Vice-président',  admin: true,  roles: true,  pub: true },
  tech:      { label: 'Chargé tech',     admin: true,  roles: false, pub: true, until: '28/02/2027' },
  com:       { label: 'Chargé com',      admin: false, roles: false, pub: true },
};
const ME = { membre: 'EPI-014', president: 'EPI-001', vp: 'EPI-002', tech: 'EPI-004', com: 'EPI-003' };
let role = localStorage.getItem('epifoot-role') || 'membre';

// XP : +10 présence, +5 bonus inscrit et présent, -5 inscrit absent, +3 but, +2 passe D.
const MEMBERS = [
  ['EPI-001', 'Mohamed', 'ALASSANE', 'Tek 3', 'PGE', 18, 17, 0, 6, 9, 'ppppa'],
  ['EPI-002', 'Tehronne', 'TIGRI', 'Tek 3', 'PGE', 17, 15, 1, 11, 4, 'ppapp'],
  ['EPI-003', 'Godsave', 'ABALLO', 'Tek 2', 'PGE', 14, 12, 1, 2, 5, 'pappp'],
  ['EPI-004', 'Rayann', '', 'Tek 3', 'PGE', 15, 15, 0, 4, 6, 'ppppp'],
  ['EPI-007', 'Fiacre', 'HOUNSOU', 'Tek 1 PSE', 'PGE', 16, 16, 0, 14, 3, 'ppppp'],
  ['EPI-009', 'Brice', 'DOSSOU', 'Tek 2', 'BTP', 12, 10, 2, 7, 8, 'pappa'],
  ['EPI-011', 'Ange', 'KPADONOU', 'Tek 1 PSO', 'PGE', 9, 9, 0, 1, 2, 'xxppp'],
  ['EPI-014', 'Koffi', 'AGBO', 'Tek 2', 'PGE', 14, 12, 1, 5, 7, 'ppapp'],
  ['EPI-016', 'Yanis', 'ZINSOU', 'Master 1', 'PGE', 11, 8, 3, 3, 1, 'apapp'],
  ['EPI-019', 'Ismaël', 'SOULÉ', 'Tek 1 PSE', 'BTP', 13, 13, 0, 9, 2, 'ppppp'],
  ['EPI-022', 'Pierre', 'AHOUANDJINOU', 'Tek 3', 'PGE', 7, 5, 2, 0, 3, 'aapap'],
  ['EPI-025', 'Samuel', 'GBAGUIDI', 'Tek 2', 'BTP', 10, 10, 0, 2, 6, 'pxppp'],
].map(([id, first, last, promo, parcours, pres, bonus, noshow, buts, passes, form]) => ({
  id, first, last, name: `${first} ${last}`.trim(), promo, parcours, pres, buts, passes, form,
  num: Number(id.slice(4)), xp: pres * 10 + bonus * 5 - noshow * 5 + buts * 3 + passes * 2,
}));
const byId = (id) => MEMBERS.find((m) => m.id === id);
const me = () => byId(ME[role]);
const level = (xp) => ({ lvl: Math.floor(xp / 100) + 1, pct: xp % 100 });
const rankOf = (m) => [...MEMBERS].sort((a, b) => b.xp - a.xp).indexOf(m) + 1;

// Séances (horaires provisoires repris de l'an dernier : jeudi 16h-17h30, dimanche 15h30-17h)
const d = (day, h, min = 0) => new Date(2027, 0, day, h, min);
const SESSIONS = [
  { id: 'S-0412', start: d(14, 16), end: d(14, 17, 30), place: 'Terrain synthétique campus', cap: 30, inscrits: 22, me: true },
  { id: 'S-0413b', start: d(16, 15, 30), end: d(16, 17), place: 'Stade de l\'Amitié, terrain B', cap: 30, inscrits: 14, me: false, moved: true },
  { id: 'S-0413', start: d(17, 15, 30), end: d(17, 17), place: 'Terrain synthétique campus', cap: 30, inscrits: 0, cancelled: true, movedTo: 'S-0413b' },
  { id: 'S-0414', start: d(21, 16), end: d(21, 17, 30), place: 'Terrain synthétique campus', cap: 30, inscrits: 6, me: false },
  { id: 'S-0415', start: d(24, 15, 30), end: d(24, 17), place: 'Terrain synthétique campus', cap: 30, inscrits: 3, me: true },
];
const sess = (id) => SESSIONS.find((s) => s.id === id);
const DAYS = ['DIM', 'LUN', 'MAR', 'MER', 'JEU', 'VEN', 'SAM'];
const DAYS_L = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
const hm = (t) => `${t.getHours()}h${String(t.getMinutes()).padStart(2, '0')}`;
const dayLabel = (s) => `${DAYS_L[s.start.getDay()]} ${s.start.getDate()}/01`;
const locked = (s) => s.start - NOW < H24; // inscriptions et désinscriptions fermées 24 h avant

// ---------- utilitaires ----------
function toast(msg) {
  const t = document.createElement('div');
  t.className = 'toast'; t.textContent = msg;
  document.body.appendChild(t); setTimeout(() => t.remove(), 2600);
}
function modal(html) { $('#modal-box').innerHTML = html; $('#modal').classList.remove('hidden'); }
function closeModal() { $('#modal').classList.add('hidden'); }
$('#modal').addEventListener('click', (e) => { if (e.target.id === 'modal') closeModal(); });
const formDots = (f) => `<div class="form-dots">${[...f].map((c) => `<i class="${c}">${c === 'p' ? 'P' : c === 'a' ? 'A' : '–'}</i>`).join('')}</div>`;
const statusChip = (s) => s.cancelled ? '<span class="chip c-red">Annulée</span>'
  : s.moved ? '<span class="chip c-violet">Reprogrammée</span>'
  : s.start.getDate() === NOW.getDate() ? '<span class="chip c-gold">Aujourd\'hui</span>' : '<span class="chip c-blue">Entraînement</span>';

// ---------- VITRINE ----------
function vitrine() {
  const staff = [['Mohamed ALASSANE', 'Président', 1], ['Tehronne TIGRI', 'Vice-président', 2], ['Godsave ABALLO', 'Communication', 3], ['Rayann', 'Technique', 4]];
  const top = [...MEMBERS].sort((a, b) => b.buts - a.buts)[0];
  return `
  <header class="site-nav">
    <a href="#/"><img src="${LOGO}" alt="EpiFoot FC"></a>
    <nav><a href="#club">Le club</a><a href="#seances">Séances</a><a href="#bureau">Le staff</a><a href="#actus">Actus</a><a href="#reglement">Tenue</a></nav>
    <div style="display:flex;gap:10px"><a class="btn ghost" href="#/login">Se connecter</a><a class="btn primary" href="#/login">Rejoindre le club</a></div>
  </header>
  <section class="hero"><div class="hero-inner">
    <div>
      <div class="kicker"><span class="stripes"><i></i><i></i><i></i></span>EPITECH Bénin · Saison 2026-2027</div>
      <h1>Ici on joue,<br><em>on ne code pas.</em></h1>
      <p>EpiFoot FC, le club de foot d'EPITECH Bénin. Deux séances par semaine, des matchs en rotation, des classicos et un classement qui se gagne sur le terrain.</p>
      <div class="ctas"><a class="btn gold" href="#/login">Rejoindre l'équipe</a><a class="btn chalk" href="#seances">Prochaines séances</a></div>
    </div>
    <img class="hero-logo" src="${LOGO}" alt="">
  </div></section>
  <div class="ticker"><span>Prochaine séance jeudi 16h00 <b>●</b> Meilleur buteur : ${top.name} (${top.buts} buts) <b>●</b> Classico Tek 2 vs Tek 3 le 30 janvier <b>●</b> Crampons obligatoires <b>●</b> ${MEMBERS.length + 36} membres cette saison</span></div>
  <div class="section" id="club">
    <div class="scoreline">
      <div><b>${MEMBERS.length + 36}</b><span>Membres</span></div>
      <div><b>34</b><span>Séances jouées</span></div>
      <div><b>${MEMBERS.reduce((s, m) => s + m.buts, 0) + 41}</b><span>Buts marqués</span></div>
      <div><b>2</b><span>Séances / semaine</span></div>
    </div>
  </div>
  <div class="section" id="seances" style="padding-top:0">
    <div class="section-title"><h2>Prochaines séances</h2></div>
    <div class="grid-3">
      ${SESSIONS.filter((s) => !s.cancelled).slice(0, 3).map((s) => `<div class="card fixture">${statusChip(s)}
        <div class="when" style="margin-top:12px">${dayLabel(s)}</div><div class="hour">${hm(s.start)} – ${hm(s.end)}</div>
        <div class="muted" style="font-size:14px">${s.place}</div>
        <div class="bar"><i style="width:${(s.inscrits / s.cap) * 100}%"></i></div><small class="muted">${s.inscrits}/${s.cap} inscrits</small></div>`).join('')}
    </div>
  </div>
  <div class="section" id="bureau" style="padding-top:0">
    <div class="section-title"><h2>Le staff</h2></div>
    <div class="grid-4">
      ${staff.map(([n, r, k]) => `<div class="card jersey"><div class="shirt">${k}</div><h3>${n}</h3><div class="role">${r}</div></div>`).join('')}
    </div>
  </div>
  <div class="section" id="actus" style="padding-top:0">
    <div class="section-title"><h2>Actus du club</h2></div>
    <div class="grid-3">
      ${[['10 janv. 2027', 'Reprise après les fêtes', 'Retour sur le terrain jeudi. Inscris-toi depuis ton espace, au plus tard la veille.'],
         ['18 déc. 2026', `${top.first} termine meilleur buteur de la phase aller`, `${top.buts} buts en ${top.pres} séances. Qui va le rattraper ?`],
         ['02 déc. 2026', 'Le Classico est programmé', 'Tek 2 contre Tek 3 le 30 janvier.']]
        .map(([dt, t, x]) => `<div class="card news"><div class="img pitch"><img src="${LOGO}" alt=""></div><div class="date">${dt}</div><h3>${t}</h3><p style="font-size:14px;margin:0">${x}</p></div>`).join('')}
    </div>
  </div>
  <div class="section" id="reglement" style="padding-top:0">
    <div class="section-title"><h2>Tenue obligatoire</h2></div>
    <div class="rules">
      <div class="rule ok"><b>✓ Maillot complet</b>Haut + short</div>
      <div class="rule ok"><b>✓ Crampons</b>À chaque séance</div>
      <div class="rule no"><b>✕ Pantalons</b>Non autorisés</div>
      <div class="rule no"><b>✕ Baskets, pieds nus</b>Interdits</div>
    </div>
  </div>
  <div class="cta-band pitch"><h2>Prêt à jouer ?</h2><p>Connecte-toi avec ton adresse @epitech.eu et inscris-toi à ta première séance.</p><a class="btn gold" href="#/login">Rejoindre EpiFoot FC</a></div>
  <footer class="site"><span>© 2027 EpiFoot FC · EPITECH Bénin</span><span>epifoot.vercel.app</span></footer>`;
}

// ---------- CONNEXION ----------
function login() {
  return `<div class="login pitch"><div class="login-box">
    <img src="${LOGO}" alt="">
    <h1>Entrée des joueurs</h1>
    <p class="muted" style="font-size:14px">Pas de mot de passe : tu reçois un lien de connexion sur ton email EPITECH (alumni compris).</p>
    <div class="field"><label>Email EPITECH</label><input class="input" placeholder="prenom.nom@epitech.eu"></div>
    <button class="btn primary" style="width:100%;justify-content:center" onclick="toast('Lien envoyé, regarde tes mails'); setTimeout(()=>location.hash='#/app/dashboard',900)">Recevoir mon lien</button>
    <p class="muted" style="font-size:13px;margin-top:18px">Première fois ? Tu complètes ta fiche joueur (promo, parcours, WhatsApp, règlement) et tu reçois ton numéro EPI.</p>
  </div></div>`;
}

// ---------- SHELL ----------
const NAV = [
  ['Mon espace', [['dashboard', '🏟️', 'Vestiaire'], ['calendrier', '📅', 'Calendrier'], ['classement', '🏆', 'Classement'], ['stats', '🪪', 'Ma carte joueur']]],
  ['Communication', [['publications', '📣', 'Publications', 'pub']]],
  ['Staff', [['seances', '📋', 'Séances', 'admin'], ['terrain', '⚽', 'Terrain & buts', 'admin'], ['effectif', '👥', 'Effectif', 'admin'], ['acces', '🔑', 'Rôles & accès', 'roles']]],
];
function shell(page, content) {
  const r = ROLES[role], m = me();
  const groups = NAV.map(([h, links]) => {
    const visible = links.filter((l) => !l[3] || r[l[3]]);
    if (!visible.length) return '';
    return `<div class="side-h">${h}</div>` + visible.map(([k, i, label]) =>
      `<a class="side-link ${k === page ? 'active' : ''}" href="#/app/${k}"><span class="ico">${i}</span>${label}</a>`).join('');
  }).join('');
  const note = r.until ? `<div class="side-note">Accès staff temporaire jusqu'au <b>${r.until}</b>, ensuite accès membre.</div>` : '';
  return `
  <div class="topbar">
    <a class="brand" href="#/"><img src="${LOGO}" alt="">EpiFoot FC</a>
    <div class="search">🔍 Chercher un joueur, une séance…</div>
    <span class="bell">🔔</span>
    <div class="user"><div class="num">${m.num}</div>${m.name} <span class="chip c-gold">${r.label}</span></div>
  </div>
  <aside class="sidebar">${groups}${note}</aside>
  <main class="main">${content}</main>`;
}

function playerCard(m, gold = true) {
  const L = level(m.xp);
  return `<div class="player-card ${gold ? '' : 'blue'}">
    <div class="top"><div class="lvl">${L.lvl}<small>NIV.</small></div><img class="logo" src="${LOGO}" alt=""></div>
    <div class="pname">${m.first}${m.last ? ' ' + m.last[0] + '.' : ''}</div>
    <div class="pinfo">${m.id} · ${m.promo}</div>
    <div class="pstats"><div><b>${m.pres}</b>PRÉ</div><div><b>${m.xp}</b>XP</div><div><b>${m.buts}</b>BUT</div><div><b>${m.passes}</b>PAS</div></div>
    <div class="xpbar"><i style="width:${L.pct}%"></i></div>
    <div class="pinfo" style="margin-top:6px">${100 - L.pct} XP avant niv. ${L.lvl + 1} · ${rankOf(m)}e du club</div>
  </div>`;
}

// ---------- VESTIAIRE (dashboard membre) ----------
function dashboard() {
  const m = me(), next = sess('S-0412'), mins = Math.round((next.start - NOW) / 60000);
  const upcoming = SESSIONS.filter((s) => s.id !== 'S-0412').slice(0, 3);
  return `
  <div class="page-head"><div><div class="sub">Saison 2026-2027 · Semaine 2</div><h1>Salut ${m.first} !</h1></div>${formDots(m.form)}</div>
  <div class="hello">
    ${playerCard(m)}
    <div class="next-match pitch">
      <div><div class="label">Prochaine séance · tu es inscrit ✓</div>
        <h2>${dayLabel(next)} · ${hm(next.start)}</h2><div>${next.place} · ${next.inscrits}/${next.cap} inscrits</div></div>
      <div class="countdown"><div><b>00</b><span>heures</span></div><div><b>${String(mins).padStart(2, '0')}</b><span>minutes</span></div><div><b>${next.inscrits}</b><span>joueurs</span></div></div>
      <div style="display:flex;gap:10px"><a class="btn chalk" href="#/app/calendrier">Voir le calendrier</a><a class="btn ghost" href="#/scan">Pointer ma présence</a></div>
    </div>
  </div>
  <div class="grid-2">
    <div>
      <div class="block-title"><h2>Communiqués</h2></div>
      <div class="notif"><div class="ico">⏰</div><div class="txt"><div class="when">il y a 1 min</div><b>Rappel :</b> la séance commence dans 30 min (16h00, terrain campus). Crampons !</div></div>
      <div class="notif"><div class="ico">🔁</div><div class="txt"><div class="when">hier</div><b>Séance déplacée :</b> dimanche 17/01 annulée, reprogrammée samedi 16/01 à 15h30.</div><a class="btn sm" href="#/app/calendrier">Voir</a></div>
      <div class="notif"><div class="ico">⚽</div><div class="txt"><div class="when">il y a 4 jours</div><b>+3 XP :</b> ton but de dimanche a été enregistré.</div></div>
    </div>
    <div>
      <div class="block-title"><h2>À venir</h2><span class="right">Inscription jusqu'à la veille, même heure</span></div>
      ${upcoming.map(fixtureRow).join('')}
    </div>
  </div>`;
}

// ---------- CALENDRIER ----------
function fixtureRow(s) {
  const lock = locked(s);
  let act;
  if (s.cancelled) act = `<span class="muted" style="font-size:13px">→ reprogrammée ${dayLabel(sess(s.movedTo))}</span>`;
  else if (s.me) act = `<span class="chip c-green">Inscrit ✓</span>${lock ? '' : `<button class="btn sm danger" onclick="sessionModal('${s.id}')">Me désinscrire</button>`}`;
  else act = lock ? '<span class="chip">Inscriptions closes</span>' : `<button class="btn sm primary" onclick="sessionModal('${s.id}')">M'inscrire</button>`;
  return `<div class="fix-row ${s.cancelled ? 'cancel' : s.moved ? 'moved' : ''}">
    <div class="date"><small>${DAYS[s.start.getDay()]}</small><b>${s.start.getDate()}</b><span>janv.</span></div>
    <div>${statusChip(s)}<div class="t">${hm(s.start)} – ${hm(s.end)}</div><div class="p">${s.place}</div></div>
    <div>${s.cancelled ? '' : `<small class="muted">${s.inscrits}/${s.cap} inscrits</small><div class="fill"><i style="width:${(s.inscrits / s.cap) * 100}%"></i></div>`}</div>
    <div class="acts">${act}</div>
  </div>`;
}
function calendrier() {
  return `
  <div class="page-head"><div><div class="sub">Programme des séances</div><h1>Calendrier</h1></div><label style="font-size:14px"><input type="checkbox"> Mes séances uniquement</label></div>
  <div class="week-nav"><button class="btn sm">‹</button><div class="range">14 – 24 janvier 2027</div><button class="btn sm">›</button></div>
  ${SESSIONS.map(fixtureRow).join('')}
  <p class="rule-note">Inscription et désinscription possibles jusqu'à 24 h avant la séance. Inscrit et absent sans désinscription : −5 XP.</p>`;
}
function sessionModal(id) {
  const s = sess(id);
  const deadline = new Date(s.start - H24);
  modal(`${statusChip(s)}<h3>${dayLabel(s)} · ${hm(s.start)} – ${hm(s.end)}</h3>
    <p class="muted">${s.place} · ${s.inscrits}/${s.cap} inscrits</p>
    <div class="warn">${s.me ? 'Désinscription' : 'Inscription'} possible jusqu'au ${dayLabel({ start: deadline })} à ${hm(deadline)}. Présence par QR le jour J, réservée aux inscrits.</div>
    <div class="modal-actions"><button class="btn ghost" onclick="closeModal()">Fermer</button>${s.me
      ? `<button class="btn danger" onclick="closeModal();toast('Désinscription prise en compte')">Me désinscrire</button>`
      : `<button class="btn primary" onclick="closeModal();toast('Inscrit ! Rendez-vous sur le terrain')">M'inscrire</button>`}</div>`);
}

// ---------- CLASSEMENT ----------
let rankTab = 'xp';
function classement() {
  const key = rankTab, sorted = [...MEMBERS].sort((a, b) => b[key] - a[key]);
  const lbl = { xp: 'XP', buts: 'Buteurs', passes: 'Passeurs', pres: 'Assiduité' };
  const t = sorted.slice(0, 3);
  return `
  <div class="page-head"><div><div class="sub">Saison 2026-2027 · après 18 séances</div><h1>Classement</h1></div></div>
  <div class="tabs">${Object.entries(lbl).map(([k, v]) => `<button class="${k === key ? 'on' : ''}" onclick="rankTab='${k}';route()">${v}</button>`).join('')}</div>
  <div class="podium">
    ${[[1, 's2', '🥈'], [0, 's1', '🥇'], [2, 's3', '🥉']].map(([i, c, md]) => `<div class="step ${c}"><div class="medal">${md}</div><h3>${t[i].name}</h3><b>${t[i][key]}</b><span class="muted cond" style="font-weight:700">${lbl[key].toUpperCase()}</span></div>`).join('')}
  </div>
  <table class="table"><tr><th>Pos</th><th>Joueur</th><th>Promo</th><th>Séances</th><th>Buts</th><th>Passes D.</th><th>Forme</th><th>XP</th></tr>
    ${sorted.map((m, i) => `<tr class="${i === 0 ? 'top1' : i < 4 ? 'top4' : ''} ${m.id === ME[role] ? 'me' : ''}"><td class="pos">${i + 1}</td><td><b style="color:#fff">${m.name}</b></td><td>${m.promo}</td><td>${m.pres}</td><td>${m.buts}</td><td>${m.passes}</td><td>${formDots(m.form)}</td><td class="big">${m.xp}</td></tr>`).join('')}
  </table>`;
}

// ---------- MA CARTE JOUEUR ----------
function stats() {
  const m = me();
  const hist = [['Dim. 10/01', true, 1, 2], ['Jeu. 07/01', true, 1, 0], ['Jeu. 17/12', false, 0, 0], ['Dim. 13/12', true, 0, 1], ['Jeu. 10/12', true, 2, 0]];
  return `
  <div class="page-head"><div><div class="sub">${m.id} · ${m.promo} · ${m.parcours}</div><h1>Ma carte joueur</h1></div></div>
  <div class="hello">
    ${playerCard(m)}
    <div style="flex:1">
      <div class="scoreline" style="grid-template-columns:repeat(2,1fr)">
        <div><b>${Math.round((m.pres / 18) * 100)}%</b><span>Assiduité</span></div><div><b>${rankOf(m)}e</b><span>Au classement XP</span></div>
        <div><b>${(m.buts / m.pres).toFixed(2)}</b><span>Buts par séance</span></div><div><b>${m.buts + m.passes}</b><span>Buts + passes</span></div>
      </div>
      <div class="card" style="margin-top:14px;font-size:14px"><b style="color:#fff">Barème XP</b> · présence +10 · inscrit et présent +5 · inscrit absent sans désinscription −5 · but +3 · passe décisive +2 · 100 XP = 1 niveau</div>
    </div>
  </div>
  <div class="block-title"><h2>Mes séances</h2></div>
  <table class="table"><tr><th>Séance</th><th>Présence</th><th>Buts</th><th>Passes D.</th><th>XP</th></tr>
  ${hist.map(([dt, p, b, a]) => `<tr><td>${dt}</td><td>${p ? '<span class="chip c-green">Présent</span>' : '<span class="chip c-red">Absent (inscrit)</span>'}</td><td>${b}</td><td>${a}</td><td class="big">${p ? '+' + (15 + b * 3 + a * 2) : '−5'}</td></tr>`).join('')}
  </table>`;
}

// ---------- STAFF : SÉANCES ----------
function seances() {
  return `
  <div class="page-head"><div><div class="sub">Staff</div><h1>Séances</h1></div><div style="display:flex;gap:8px"><button class="btn" onclick="recurModal()">Créneaux fixes</button><button class="btn primary" onclick="newSessionModal()">+ Nouvelle séance</button></div></div>
  ${SESSIONS.map((s) => `<div class="fix-row ${s.cancelled ? 'cancel' : s.moved ? 'moved' : ''}" style="grid-template-columns:110px 1fr 170px auto">
    <div class="date"><small>${DAYS[s.start.getDay()]}</small><b>${s.start.getDate()}</b><span>janv.</span></div>
    <div>${statusChip(s)}<div class="t">${hm(s.start)} – ${hm(s.end)}</div><div class="p">${s.place}</div></div>
    <div>${s.cancelled ? '' : `<small class="muted">${s.inscrits}/${s.cap} inscrits${locked(s) ? ' · liste close' : ''}</small><div class="fill"><i style="width:${(s.inscrits / s.cap) * 100}%"></i></div>`}</div>
    <div class="acts">${s.cancelled ? `<span class="muted" style="font-size:13px">→ ${dayLabel(sess(s.movedTo))}</span>` : `
      ${s.start.getDate() === NOW.getDate() ? '<a class="btn sm gold" href="#/app/presence">Lancer la présence</a>' : ''}
      <button class="btn sm" onclick="listModal()">Inscrits</button>
      <button class="btn sm" onclick="moveModal('${s.id}')">Reprogrammer</button>
      <button class="btn sm danger" onclick="cancelModal('${s.id}')">Annuler</button>`}</div>
  </div>`).join('')}`;
}
function newSessionModal() {
  modal(`<h3>Nouvelle séance</h3>
  <div class="field"><label>Type</label><select class="input"><option>Entraînement</option><option>Classico / match</option><option>Tournoi</option></select></div>
  <div class="grid-2" style="gap:10px"><div class="field"><label>Date</label><input class="input" type="date" value="2027-01-28"></div><div class="field"><label>Places</label><input class="input" value="30"></div></div>
  <div class="grid-2" style="gap:10px"><div class="field"><label>Début</label><input class="input" type="time" value="16:00"></div><div class="field"><label>Fin</label><input class="input" type="time" value="17:30"></div></div>
  <div class="field"><label>Lieu</label><input class="input" value="Terrain synthétique campus"></div>
  <div class="modal-actions"><button class="btn ghost" onclick="closeModal()">Annuler</button><button class="btn primary" onclick="closeModal();toast('Séance créée, membres prévenus')">Créer</button></div>`);
}
function recurModal() {
  modal(`<h3>Créneaux fixes</h3><p style="font-size:14px">Les séances de chaque semaine sont créées automatiquement à partir de ces créneaux. Horaires provisoires.</p>
  <table class="table"><tr><th>Jour</th><th>Horaire</th><th>Lieu</th></tr><tr><td>Jeudi</td><td>16h00 – 17h30</td><td>Terrain campus</td></tr><tr><td>Dimanche</td><td>15h30 – 17h00</td><td>Terrain campus</td></tr></table>
  <div class="modal-actions"><button class="btn ghost" onclick="closeModal()">Fermer</button><button class="btn primary" onclick="closeModal()">Enregistrer</button></div>`);
}
function moveModal(id) {
  const s = sess(id);
  modal(`<span class="chip c-violet">Reprogrammer</span><h3>${dayLabel(s)} · ${hm(s.start)}</h3>
  <div class="grid-2" style="gap:10px"><div class="field"><label>Nouvelle date</label><input class="input" type="date" value="2027-01-23"></div><div class="field"><label>Début</label><input class="input" type="time" value="15:30"></div></div>
  <div class="field"><label>Lieu</label><input class="input" value="${s.place}"></div>
  <label style="font-size:14px"><input type="checkbox" checked> Garder les inscrits et les prévenir</label>
  <div class="modal-actions"><button class="btn ghost" onclick="closeModal()">Retour</button><button class="btn primary" onclick="closeModal();toast('Séance reprogrammée, inscrits prévenus')">Reprogrammer</button></div>`);
}
function cancelModal(id) {
  const s = sess(id);
  modal(`<span class="chip c-red">Annulation</span><h3>Annuler ${dayLabel(s)} ?</h3>
  <div class="field"><label>Motif envoyé aux inscrits</label><textarea class="input" rows="3">Terrain indisponible.</textarea></div>
  <p class="muted" style="font-size:13px">Aucun XP n'est retiré aux inscrits d'une séance annulée.</p>
  <div class="modal-actions"><button class="btn ghost" onclick="closeModal()">Retour</button><button class="btn" onclick="moveModal('${id}')">Plutôt reprogrammer</button><button class="btn danger" onclick="closeModal();toast('Séance annulée, inscrits prévenus')">Annuler la séance</button></div>`);
}
function listModal() {
  modal(`<h3>Inscrits · pointage manuel</h3><p class="muted" style="font-size:13px">En dernier recours (pas de réseau, téléphone déchargé), le staff peut pointer à la main.</p>
  <div style="max-height:300px;overflow:auto">${MEMBERS.slice(0, 9).map((m, i) => `<div class="goal"><span class="who"><b>${m.name}</b> <small class="muted">${m.id}</small></span>${i < 5 ? `<span class="chip c-green">QR ✓ 15:5${i}</span>` : '<button class="btn sm" onclick="this.outerHTML=\'<span class=&quot;chip c-gold&quot;>Manuel ✓</span>\'">Pointer</button>'}</div>`).join('')}</div>
  <div class="modal-actions"><button class="btn ghost" onclick="closeModal()">Fermer</button></div>`);
}

// ---------- STAFF : PRÉSENCE (QR 25 s) ----------
let qrTimer = null;
function presence() {
  return `
  <div class="page-head"><div><div class="sub">Jeudi 14/01 · 16h00 – 17h30</div><h1>Feuille de présence</h1></div><div style="display:flex;gap:8px"><a class="btn ghost" href="#/app/seances">← Séances</a><button class="btn danger" onclick="location.hash='#/app/seances';toast('Présence clôturée : 19 présents, 3 absents')">Clôturer</button></div></div>
  <div class="qr-stage">
    <div class="qr-card pitch">
      <div class="cond" style="font:italic 800 20px var(--cond);color:#fff;text-transform:uppercase;margin-bottom:16px">Scanne pour valider ta présence</div>
      <div class="qr-box" id="qr"></div>
      <div><div class="led" id="qr-code">--- ---</div></div>
      <div style="color:#fff">ou tape ce code sur <b>epifoot.vercel.app/p</b> · nouveau code dans <b id="qr-left" style="color:var(--yellow)">25</b> s</div>
      <div class="ring"><i id="qr-ring" style="width:100%"></i></div>
    </div>
    <div class="card live-list">
      <div class="block-title" style="margin-top:0"><h2>En direct</h2></div>
      <div class="scoreline" style="grid-template-columns:1fr 1fr;margin-bottom:12px"><div><b id="qr-count">5</b><span>Présents</span></div><div><b>22</b><span>Inscrits</span></div></div>
      <div id="qr-list">
        <div class="item ko"><span>✕ Pierre AHOUANDJINOU</span><span>non inscrit</span></div>
        ${MEMBERS.slice(0, 5).map((m, i) => `<div class="item"><span>✓ ${m.name}</span><span class="muted">15:5${4 - i}</span></div>`).join('')}
      </div>
      <p class="muted" style="font-size:12px;margin-top:12px">Un scan refusé (non inscrit) s'affiche en rouge : le staff décide sur place s'il pointe à la main.</p>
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
      $('#qr-list').insertAdjacentHTML('afterbegin', `<div class="item"><span>✓ ${m.name}</span><span class="muted">${15 + Math.floor((54 + n) / 60)}:${String((54 + n) % 60).padStart(2, '0')}</span></div>`);
    }
  };
  tick(); qrTimer = setInterval(tick, 1000);
}

// ---------- STAFF : TERRAIN (équipes, rotations, buts) ----------
// Les équipes changent à chaque séance et sont désignées par leur rang (Équipe 1, 2, 3…).
// Rotations de 10 min entre deux équipes : le perdant sort, le gagnant reste.
const TEAMS = [
  ['EPI-007', 'EPI-014', 'EPI-001', 'EPI-025', 'EPI-011'],
  ['EPI-002', 'EPI-009', 'EPI-004', 'EPI-022', 'EPI-016'],
  ['EPI-019', 'EPI-003', 'EPI-011', 'EPI-022', 'EPI-025'],
];
const ROTATIONS = [[1, 2, 1], [1, 3, 3], [3, 2, 2], [2, 1, 2]]; // [équipe A, équipe B, gagnante]
const GOALS = [['EPI-007', 'EPI-014'], ['EPI-002', 'EPI-004'], ['EPI-007', null], ['EPI-019', 'EPI-003'], ['EPI-009', 'EPI-002'], ['EPI-014', 'EPI-001']];
function terrain() {
  const opts = MEMBERS.map((m) => `<option>${m.name}</option>`).join('');
  const wins = [1, 2, 3].map((t) => ({ t, w: ROTATIONS.filter((r) => r[2] === t).length })).sort((a, b) => b.w - a.w);
  const scorers = {}; GOALS.forEach(([b]) => { scorers[b] = (scorers[b] || 0) + 1; });
  const topScorer = Object.entries(scorers).sort((a, b) => b[1] - a[1])[0];
  return `
  <div class="page-head"><div><div class="sub">Staff</div><h1>Terrain & buts</h1></div><select class="input" style="width:280px"><option>Dimanche 10/01 · 15h30</option><option>Jeudi 07/01 · 16h00</option></select></div>
  <div class="block-title"><h2>Équipes du jour</h2><span class="right">Facultatif · changent à chaque séance</span></div>
  <div class="teams">
    ${TEAMS.map((t, i) => `<div class="team t${i + 1}"><div class="head">Équipe ${i + 1}<small>${t.length} joueurs</small></div><ul>${t.map((id) => `<li>${byId(id).name}</li>`).join('')}</ul></div>`).join('')}
    <div class="team" style="display:grid;place-items:center;border-style:dashed;min-height:150px"><div style="text-align:center"><button class="btn sm" onclick="toast('Équipes tirées au sort parmi les présents')">🎲 Tirer au sort</button><br><button class="btn sm ghost" style="margin-top:8px">+ Ajouter une équipe</button></div></div>
  </div>
  <div class="grid-2" style="margin-top:6px">
    <div>
      <div class="block-title"><h2>Rotations · 10 min</h2></div>
      <div class="card" style="padding:0">
        ${ROTATIONS.map(([a, b, w], i) => `<div class="rot"><span class="n">Rot. ${i + 1}</span><span class="tm ${w === a ? '' : 'lose'}">Équipe ${a}</span><span class="vs">VS</span><span class="tm ${w === b ? '' : 'lose'}">Équipe ${b}</span><span class="chip c-green">Équipe ${w} reste</span></div>`).join('')}
        <div class="rot" style="grid-template-columns:60px 1fr 40px 1fr 140px"><span class="n">Rot. ${ROTATIONS.length + 1}</span>
          <select class="input"><option>Équipe 2</option><option>Équipe 1</option><option>Équipe 3</option></select><span class="vs">VS</span>
          <select class="input"><option>Équipe 3</option><option>Équipe 1</option><option>Équipe 2</option></select>
          <select class="input"><option>Qui gagne ?</option><option>Équipe 2</option><option>Équipe 3</option></select></div>
      </div>
      <div class="card" style="margin-top:12px;font-size:14px"><b style="color:#fff">Bilan des équipes :</b> ${wins.map((x, i) => `${i ? i + 1 + 'e' : '1re'} Équipe ${x.t} (${x.w} victoire${x.w > 1 ? 's' : ''})`).join(' · ')}</div>
    </div>
    <div>
      <div class="block-title"><h2>Buts de la séance</h2><span class="right">${GOALS.length} buts · meilleur buteur ${byId(topScorer[0]).first}</span></div>
      <div class="card">
        <div class="form-row">
          <div class="field" style="margin:0"><label>Buteur</label><select class="input">${opts}</select></div>
          <div class="field" style="margin:0"><label>Passeur décisif</label><select class="input"><option>— aucun —</option>${opts}</select></div>
          <button class="btn primary" onclick="toast('But ! +3 XP buteur, +2 XP passeur')">Ajouter</button>
        </div>
      </div>
      <div class="card" style="padding:0;margin-top:12px">
        ${GOALS.map(([b, p]) => `<div class="goal">⚽<span class="who"><b>${byId(b).name}</b>${p ? `<span class="muted"> · passe de ${byId(p).name}</span>` : ''}</span><button class="btn sm ghost">✕</button></div>`).join('')}
      </div>
    </div>
  </div>`;
}

// ---------- STAFF : EFFECTIF ----------
function effectif() {
  return `
  <div class="page-head"><div><div class="sub">${MEMBERS.length + 36} membres</div><h1>Effectif</h1></div><div style="display:flex;gap:8px"><input class="input" placeholder="Rechercher…" style="width:220px"><button class="btn">Exporter Excel</button><button class="btn">Importer l'ancien classeur</button></div></div>
  <table class="table"><tr><th>N°</th><th>Joueur</th><th>Promotion</th><th>Parcours</th><th>Présences</th><th>Assiduité</th><th>Buts</th><th>XP</th><th></th></tr>
  ${MEMBERS.map((m) => `<tr><td><div class="num">${m.num}</div></td><td><b style="color:#fff">${m.name}</b><br><small class="muted">${m.id}</small></td><td>${m.promo}</td><td>${m.parcours}</td><td>${m.pres}</td><td>${Math.round((m.pres / 18) * 100)}%</td><td>${m.buts}</td><td class="big">${m.xp}</td><td><button class="btn sm">Fiche</button></td></tr>`).join('')}
  </table>`;
}

// ---------- PUBLICATIONS ----------
function publications() {
  return `
  <div class="page-head"><div><div class="sub">Actus de la vitrine</div><h1>Publications</h1></div><a class="btn" href="#/">Voir la vitrine ↗</a></div>
  <div class="grid-2">
    <div class="card">
      <div class="block-title" style="margin-top:0"><h2>Nouvelle actu</h2></div>
      <div class="field"><label>Titre</label><input class="input" placeholder="Ex : Résultats du Classico"></div>
      <div class="field"><label>Texte</label><textarea class="input" rows="6" placeholder="Le contenu de l'actu…"></textarea></div>
      <div class="field"><label>Affiche / photo</label><input class="input" type="file"></div>
      <div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn ghost">Brouillon</button><button class="btn primary" onclick="toast('Actu publiée sur la vitrine')">Publier</button></div>
    </div>
    <div>
      <div class="block-title" style="margin-top:0"><h2>Déjà publiées</h2></div>
      ${[['Reprise après les fêtes', '10/01/2027', 1], ['Fiacre meilleur buteur de la phase aller', '18/12/2026', 1], ['Le Classico est programmé', '02/12/2026', 1], ['Photos du tournoi inter-promos', '—', 0]]
        .map(([t, dt, p]) => `<div class="notif"><div class="txt"><div class="when">${dt}</div><b>${t}</b></div><span class="chip ${p ? 'c-green' : ''}">${p ? 'Publiée' : 'Brouillon'}</span><button class="btn sm">Modifier</button></div>`).join('')}
    </div>
  </div>`;
}

// ---------- RÔLES & ACCÈS ----------
function acces() {
  const rows = [
    ['Vestiaire, calendrier, inscriptions, pointage, classement', 1, 1, 1, 1, 1],
    ['Publier des actus sur la vitrine', 0, 1, 1, 1, 1],
    ['Créer, annuler, reprogrammer des séances', 0, 0, 1, 1, 1],
    ['Lancer la présence QR, pointer à la main', 0, 0, 1, 1, 1],
    ['Équipes, rotations, buteurs et passeurs', 0, 0, 1, 1, 1],
    ['Gérer l\'effectif (fiches, import, export)', 0, 0, 1, 1, 1],
    ['Attribuer les rôles et leurs dates de fin', 0, 0, 0, 1, 1],
  ];
  return `
  <div class="page-head"><div><div class="sub">Staff</div><h1>Rôles & accès</h1></div><button class="btn primary">+ Attribuer un rôle</button></div>
  <table class="table matrix"><tr><th>Droit</th><th>Membre</th><th>Chargé com</th><th>Chargé tech*</th><th>Vice-président</th><th>Président</th></tr>
    ${rows.map(([l, ...v]) => `<tr><td>${l}</td>${v.map((x) => `<td class="${x ? 'yes' : 'no'}">${x ? '✓' : '—'}</td>`).join('')}</tr>`).join('')}
  </table>
  <p class="muted" style="font-size:13px">* Chargé tech : accès staff pendant le projet. À la date de fin, le compte repasse automatiquement en membre.</p>
  <div class="block-title"><h2>Attributions</h2></div>
  <table class="table"><tr><th>Membre</th><th>Rôle</th><th>Depuis</th><th>Fin</th><th></th></tr>
    <tr><td><b style="color:#fff">Mohamed ALASSANE</b></td><td><span class="chip c-gold">Président</span></td><td>01/10/2026</td><td>—</td><td></td></tr>
    <tr><td><b style="color:#fff">Tehronne TIGRI</b></td><td><span class="chip c-gold">Vice-président</span></td><td>01/10/2026</td><td>—</td><td><button class="btn sm">Modifier</button></td></tr>
    <tr><td><b style="color:#fff">Rayann</b></td><td><span class="chip c-blue">Chargé tech</span></td><td>20/12/2026</td><td style="color:var(--gold)">28/02/2027</td><td><button class="btn sm">Modifier</button></td></tr>
    <tr><td><b style="color:#fff">Godsave ABALLO</b></td><td><span class="chip c-violet">Chargé com</span></td><td>01/10/2026</td><td>—</td><td><button class="btn sm">Modifier</button></td></tr>
  </table>`;
}

// ---------- SCAN MOBILE ----------
function scan() {
  const m = byId('EPI-014');
  return `<div class="phone">
    <div class="phone-top"><img src="${LOGO}" alt="">EpiFoot FC</div>
    <div class="goal-banner pitch">
      <div style="font:italic 800 16px var(--cond);text-transform:uppercase;letter-spacing:.1em">Jeudi 14/01 · 16h00</div>
      <h2>Présent !</h2>
      <div class="xp">+15 XP</div>
    </div>
    <div class="phone-body">
      <p>Bien joué ${m.first}. <small class="muted">(+10 présence, +5 inscrit et présent)</small></p>
      <div style="display:flex;justify-content:center;transform:scale(.8);margin:-30px 0 -40px">${playerCard({ ...m, xp: m.xp + 15, pres: m.pres + 1 })}</div>
      <hr style="border-color:var(--line);margin:20px 0">
      <p class="muted" style="font-size:13px">Caméra en panne ? Tape le code affiché sous le QR :</p>
      <div class="code-input">${'<input maxlength="1">'.repeat(6)}</div>
      <button class="btn primary" style="width:100%;justify-content:center">Valider le code</button>
      <p style="font-size:12px;margin-top:16px;color:#ff8a8c">Pas inscrit à la séance ? Le pointage est refusé, va voir le staff.</p>
    </div></div>`;
}

// ---------- ROUTEUR ----------
const PAGES = { dashboard, calendrier, classement, stats, seances, presence, terrain, effectif, publications, acces };
const GUARD = { seances: 'admin', presence: 'admin', terrain: 'admin', effectif: 'admin', acces: 'roles', publications: 'pub' };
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
  root.innerHTML = shell(page === 'presence' ? 'seances' : page, PAGES[page]());
  window.scrollTo(0, 0);
  if (page === 'presence') startQr();
}
$('#role-select').value = role;
$('#role-select').addEventListener('change', (e) => { role = e.target.value; localStorage.setItem('epifoot-role', role); route(); });
window.addEventListener('hashchange', route);
route();
