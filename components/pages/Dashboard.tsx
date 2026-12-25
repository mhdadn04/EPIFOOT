'use client';

import Link from 'next/link';
import { useApp } from '@/lib/context';
import { fmtDay, fmtTime, FixtureRow, FormDots, PlayerCard } from '@/components/Fragments';

export function Dashboard() {
  const { data } = useApp();
  if (!data) return null;
  const m = data.stats.find((x) => x.id === data.viewer.id) ?? data.stats[0];
  const upcoming = data.sessions.filter((s) => s.status === 'open' && new Date(s.ends_at).getTime() > Date.now());
  const next = upcoming.find((s) => s.meInscrit) ?? upcoming[0];
  const diff = next ? Math.max(0, new Date(next.starts_at).getTime() - Date.now()) : 0;
  const hours = Math.floor(diff / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  return (
    <>
      <div className="page-head"><div><div className="sub">Saison 2026-2027 · espace joueur</div><h1>Salut {m.firstName} !</h1></div><FormDots form={m.form} /></div>
      <div className="hello">
        <PlayerCard m={m} list={data.stats} />
        <div className="next-match pitch">
          {next ? <>
            <div><div className="label">Prochaine séance · {next.meInscrit ? 'tu es inscrit ✓' : 'inscription ouverte'}</div>
              <h2>{fmtDay(next.starts_at)} · {fmtTime(next.starts_at)}</h2><div>{next.place} · {next.inscrits}/{next.capacity} inscrits</div></div>
            <div className="countdown">
              <div><b>{String(hours).padStart(2, '0')}</b><span>heures</span></div>
              <div><b>{String(mins).padStart(2, '0')}</b><span>minutes</span></div>
              <div><b>{next.inscrits}</b><span>joueurs</span></div>
            </div>
            <div className="acts"><Link className="btn chalk" href="/app/calendrier">Voir le calendrier</Link><Link className="btn ghost" href="/scan">Pointer ma présence</Link></div>
          </> : <div><div className="label">Aucune séance programmée</div><h2>À bientôt sur le terrain</h2></div>}
        </div>
      </div>
      <div className="grid-2">
        <div>
          <div className="block-title"><h2>Communiqués</h2></div>
          {data.notifications.length ? data.notifications.slice(0, 6).map((n) => (
            <div className="notif" key={n.id}><div className="ico">{n.kind === 'session' ? '📅' : n.kind === 'xp' ? '⚽' : n.kind === 'post' ? '📣' : '🔔'}</div><div className="txt"><div className="when">{new Date(n.created_at).toLocaleDateString('fr-FR')}</div>{n.payload}</div></div>
          )) : <p className="muted">Aucune notification pour le moment.</p>}
        </div>
        <div>
          <div className="block-title"><h2>À venir</h2><span className="right">Inscription jusqu&apos;à 24 h avant</span></div>
          {upcoming.slice(0, 3).map((s) => <FixtureRow s={s} data={data} key={s.id} />)}
        </div>
      </div>
    </>
  );
}
