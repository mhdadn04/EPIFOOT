'use client';

import Link from 'next/link';
import { LOGO, DAYS_L } from '@/lib/data';
import { StatusChip } from '@/components/Fragments';
import { NavShortcuts } from '@/components/NavShortcuts';
import type { VitrineData } from '@/lib/types';

const fmtHm = (iso: string) => {
  const d = new Date(iso);
  return `${d.getHours()}h${String(d.getMinutes()).padStart(2, '0')}`;
};
const fmtDay = (iso: string) => {
  const d = new Date(iso);
  return `${DAYS_L[d.getDay()]} ${d.getDate()}/${String(d.getMonth() + 1).padStart(2, '0')}`;
};
const fmtDate = (iso: string | null) => {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
};

export function Vitrine({ data }: { data: VitrineData }) {
  const staff = [['Mohamed ALASSANE', 'Président', 1], ['Tehronne TIGRI', 'Vice-président', 2], ['Godsave ABALLO', 'Communication', 3], ['Rayann', 'Technique', 4]];
  const top = [...data.stats].sort((a, b) => b.buts - a.buts)[0];
  const next = data.sessions.find((s) => s.status !== 'cancelled' && new Date(s.starts_at).getTime() > Date.now());
  const news = data.posts.slice(0, 3);
  return (
    <>
      <header className="site-nav">
        <Link href="/"><img src={LOGO} alt="EpiFoot FC" /></Link>
        <NavShortcuts />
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
      <div className="ticker"><span>{next ? `Prochaine séance ${fmtDay(next.starts_at)} ${fmtHm(next.starts_at)}` : 'Programme à venir'} <b>●</b> Meilleur buteur : {top?.name ?? '—'} ({top?.buts ?? 0} buts) <b>●</b> Crampons obligatoires <b>●</b> {data.clubStats.membres} membres cette saison</span></div>
      <div className="section" id="club">
        <div className="scoreline">
          <div><b>{data.clubStats.membres}</b><span>Membres</span></div>
          <div><b>{data.clubStats.seances}</b><span>Séances jouées</span></div>
          <div><b>{data.clubStats.buts}</b><span>Buts marqués</span></div>
          <div><b>2</b><span>Séances / semaine</span></div>
        </div>
      </div>
      <div className="section" id="seances" style={{ paddingTop: 0 }}>
        <div className="section-title"><h2>Prochaines séances</h2></div>
        <div className="grid-3">
          {data.sessions.filter((s) => s.status !== 'cancelled').slice(0, 3).map((s) => (
            <div className="card fixture" key={s.id}><StatusChip s={s} />
              <div className="when" style={{ marginTop: 12 }}>{fmtDay(s.starts_at)}</div><div className="hour">{fmtHm(s.starts_at)} – {fmtHm(s.ends_at)}</div>
              <div className="muted" style={{ fontSize: 14 }}>{s.place}</div>
              <div className="bar"><i style={{ width: `${Math.min(100, (s.inscrits / s.capacity) * 100)}%` }} /></div><small className="muted">{s.inscrits}/{s.capacity} inscrits</small>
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
          {news.length ? news.map((p) => (
            <div className="card news" key={p.id}><div className="img pitch"><img src={LOGO} alt="" /></div><div className="date">{fmtDate(p.published_at)}</div><h3>{p.title}</h3><p style={{ fontSize: 14, margin: 0 }}>{p.body}</p></div>
          )) : <p className="muted">Aucune actu publiée pour le moment.</p>}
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
