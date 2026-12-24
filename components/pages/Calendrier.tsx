'use client';

import { useState } from 'react';
import { SESSIONS } from '@/lib/data';
import { FixtureRow } from '@/components/Fragments';

export function Calendrier() {
  const [mine, setMine] = useState(false);
  const list = mine ? SESSIONS.filter((s) => s.me) : SESSIONS;
  return (
    <>
      <div className="page-head">
        <div><div className="sub">Programme des séances</div><h1>Calendrier</h1></div>
        <label style={{ fontSize: 14 }}><input type="checkbox" checked={mine} onChange={(e) => setMine(e.target.checked)} /> Mes séances uniquement</label>
      </div>
      <div className="week-nav"><button className="btn sm">‹</button><div className="range">14 – 24 janvier 2027</div><button className="btn sm">›</button></div>
      {list.map((s) => <FixtureRow s={s} key={s.id} />)}
      <p className="rule-note">Inscription et désinscription possibles jusqu&apos;à 24 h avant la séance. Inscrit et absent sans désinscription : −5 XP.</p>
    </>
  );
}
