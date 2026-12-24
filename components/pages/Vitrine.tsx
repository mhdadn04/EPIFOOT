'use client';

import Link from 'next/link';
import { LOGO, MEMBERS, SESSIONS, dayLabel, hm } from '@/lib/data';
import { StatusChip } from '@/components/Fragments';

export function Vitrine() {
  const staff = [['Mohamed ALASSANE', 'Président', 1], ['Tehronne TIGRI', 'Vice-président', 2], ['Godsave ABALLO', 'Communication', 3], ['Rayann', 'Technique', 4]];
  const top = [...MEMBERS].sort((a, b) => b.buts - a.buts)[0];
  return (
    <>
      <header className="site-nav">
        <Link href="/"><img src={LOGO} alt="EpiFoot FC" /></Link>
        <nav><a href="#club">Le club</a><a href="#seances">Séances</a><a href="#bureau">Le staff</a><a href="#actus">Actus</a><a href="#reglement">Tenue</a></nav>
        <div style={{ display: 'flex', gap: 10 }}><Link className="btn ghost" href="/login">Se connecter</Link><Link className="btn primary" href="/login">Rejoindre le club</Link></div>
      </header>
      <section className="hero"><div className="hero-inner">
        <div>
          <div className="kicker"><span className="stripes"><i /><i /><i /></span>EPITECH Bénin · Saison 2026-2027</div>
          <h1>Ici on joue,<br /><em>on ne code pas.</em></h1>
          <p>EpiFoot FC, le club de foot d&apos;EPITECH Bénin. Deux séances par semaine, des matchs entre potes, des classicos et un classement qui se gagne sur le terrain.</p>
          <div className="ctas"><Link className="btn gold" href="/login">Rejoindre l&apos;équipe</Link><a className="btn chalk" href="#seances">Prochaines séances</a></div>
        </div>
        <img className="hero-logo" src={LOGO} alt="" />
      </div></section>
      <div className="ticker"><span>Prochaine séance jeudi 16h00 <b>●</b> Meilleur buteur : {top.name} ({top.buts} buts) <b>●</b> Classico Tek 2 vs Tek 3 le 30 janvier <b>●</b> Crampons obligatoires <b>●</b> {MEMBERS.length + 36} membres cette saison</span></div>
      <div className="section" id="club">
        <div className="scoreline">
          <div><b>{MEMBERS.length + 36}</b><span>Membres</span></div>
          <div><b>34</b><span>Séances jouées</span></div>
          <div><b>{MEMBERS.reduce((s, m) => s + m.buts, 0) + 41}</b><span>Buts marqués</span></div>
          <div><b>2</b><span>Séances / semaine</span></div>
        </div>
      </div>
      <div className="section" id="seances" style={{ paddingTop: 0 }}>
        <div className="section-title"><h2>Prochaines séances</h2></div>
        <div className="grid-3">
          {SESSIONS.filter((s) => !s.cancelled).slice(0, 3).map((s) => (
            <div className="card fixture" key={s.id}><StatusChip s={s} />
              <div className="when" style={{ marginTop: 12 }}>{dayLabel(s)}</div><div className="hour">{hm(s.start)} – {hm(s.end)}</div>
              <div className="muted" style={{ fontSize: 14 }}>{s.place}</div>
              <div className="bar"><i style={{ width: `${(s.inscrits / s.cap) * 100}%` }} /></div><small className="muted">{s.inscrits}/{s.cap} inscrits</small>
            </div>
          ))}
        </div>
      </div>
      <div className="section" id="bureau" style={{ paddingTop: 0 }}>
        <div className="section-title"><h2>Le staff</h2></div>
        <div className="grid-4">
          {staff.map(([n, r, k]) => <div className="card jersey" key={n}><div className="shirt">{k}</div><h3>{n}</h3><div className="role">{r}</div></div>)}
        </div>
      </div>
      <div className="section" id="actus" style={{ paddingTop: 0 }}>
        <div className="section-title"><h2>Actus du club</h2></div>
        <div className="grid-3">
          {[
            ['10 janv. 2027', 'Reprise après les fêtes', 'Retour sur le terrain jeudi. Inscris-toi depuis ton espace, au plus tard la veille.'],
            ['18 déc. 2026', `${top.first} termine meilleur buteur de la phase aller`, `${top.buts} buts en ${top.pres} séances. Qui va le rattraper ?`],
            ['02 déc. 2026', 'Le Classico est programmé', 'Tek 2 contre Tek 3 le 30 janvier.'],
          ].map(([dt, t, x]) => (
            <div className="card news" key={t}><div className="img pitch"><img src={LOGO} alt="" /></div><div className="date">{dt}</div><h3>{t}</h3><p style={{ fontSize: 14, margin: 0 }}>{x}</p></div>
          ))}
        </div>
      </div>
      <div className="section" id="reglement" style={{ paddingTop: 0 }}>
        <div className="section-title"><h2>Tenue obligatoire</h2></div>
        <div className="rules">
          <div className="rule ok"><b>✓ Maillot complet</b>Haut + short</div>
          <div className="rule ok"><b>✓ Crampons</b>À chaque séance</div>
          <div className="rule no"><b>✕ Pantalons</b>Non autorisés</div>
          <div className="rule no"><b>✕ Baskets, pieds nus</b>Interdits</div>
        </div>
      </div>
      <div className="cta-band pitch"><h2>Prêt à jouer ?</h2><p>Connecte-toi avec ton adresse @epitech.eu et inscris-toi à ta première séance.</p><Link className="btn gold" href="/login">Rejoindre EpiFoot FC</Link></div>
      <footer className="site"><span>© 2027 EpiFoot FC · EPITECH Bénin</span><span>epifoot.vercel.app</span></footer>
    </>
  );
}
