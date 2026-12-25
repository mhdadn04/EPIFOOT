'use client';

import { useState } from 'react';
import { useApp } from '@/lib/context';
import { FixtureRow } from '@/components/Fragments';

export function Calendrier() {
  const { data } = useApp();
  const [mine, setMine] = useState(false);
  if (!data) return null;
  const list = mine ? data.sessions.filter((s) => s.meInscrit) : data.sessions;
  return (
    <>
      <div className="page-head">
        <div><div className="sub">Programme des séances</div><h1>Calendrier</h1></div>
        <label style={{ fontSize: 14 }}><input type="checkbox" checked={mine} onChange={(e) => setMine(e.target.checked)} /> Mes séances uniquement</label>
      </div>
      {list.map((s) => <FixtureRow s={s} data={data} key={s.id} />)}
      <p className="rule-note">Inscription et désinscription possibles jusqu&apos;à 24 h avant la séance. Inscrit et absent sans désinscription : −5 XP.</p>
    </>
  );
}
