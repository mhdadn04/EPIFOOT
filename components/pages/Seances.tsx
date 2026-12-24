'use client';

import { useApp } from '@/lib/context';
import { SESSIONS } from '@/lib/data';
import { FixtureRow, NewSessionModal, RecurModal } from '@/components/Fragments';

export function Seances() {
  const { modal } = useApp();
  return (
    <>
      <div className="page-head">
        <div><div className="sub">Staff</div><h1>Séances</h1></div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn" onClick={() => modal(<RecurModal />)}>Créneaux fixes</button>
          <button className="btn primary" onClick={() => modal(<NewSessionModal />)}>+ Nouvelle séance</button>
        </div>
      </div>
      {SESSIONS.map((s) => <FixtureRow s={s} staff key={s.id} />)}
    </>
  );
}
