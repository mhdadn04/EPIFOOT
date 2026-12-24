'use client';

import Link from 'next/link';
import { useApp } from '@/lib/context';
import { NOW, dayLabel, hm, me, sess } from '@/lib/data';
import { FixtureRow, FormDots, PlayerCard } from '@/components/Fragments';

export function Dashboard() {
  const { role } = useApp();
  const m = me(role);
  const next = sess('S-0412');
  const mins = Math.round((next.start.getTime() - NOW.getTime()) / 60000);
  const upcoming = [sess('S-0413b'), sess('S-0414'), sess('S-0415')];
  return (
    <>
      <div className="page-head"><div><div className="sub">Saison 2026-2027 · Semaine 2</div><h1>Salut {m.first} !</h1></div><FormDots form={m.form} /></div>
      <div className="hello">
        <PlayerCard m={m} />
        <div className="next-match pitch">
          <div><div className="label">Prochaine séance · tu es inscrit ✓</div>
            <h2>{dayLabel(next)} · {hm(next.start)}</h2><div>{next.place} · {next.inscrits}/{next.cap} inscrits</div></div>
          <div className="countdown">
            <div><b>00</b><span>heures</span></div>
            <div><b>{String(mins).padStart(2, '0')}</b><span>minutes</span></div>
            <div><b>{next.inscrits}</b><span>joueurs</span></div>
          </div>
          <div className="acts"><Link className="btn chalk" href="/app/calendrier">Voir le calendrier</Link><Link className="btn ghost" href="/scan">Pointer ma présence</Link></div>
        </div>
      </div>
      <div className="grid-2">
        <div>
          <div className="block-title"><h2>Communiqués</h2></div>
          <div className="notif"><div className="ico">⏰</div><div className="txt"><div className="when">il y a 1 min</div><b>Rappel :</b> la séance commence dans 30 min (16h00, terrain campus). Crampons !</div></div>
          <div className="notif"><div className="ico">🔁</div><div className="txt"><div className="when">hier</div><b>Séance déplacée :</b> dimanche 17/01 annulée, reprogrammée samedi 16/01 à 15h30.</div><Link className="btn sm" href="/app/calendrier">Voir</Link></div>
          <div className="notif"><div className="ico">⚽</div><div className="txt"><div className="when">il y a 4 jours</div><b>+3 XP :</b> ton but de dimanche a été enregistré.</div></div>
        </div>
        <div>
          <div className="block-title"><h2>À venir</h2><span className="right">Inscription jusqu&apos;à la veille, même heure</span></div>
          {upcoming.map((s) => <FixtureRow s={s} key={s.id} />)}
        </div>
      </div>
    </>
  );
}
