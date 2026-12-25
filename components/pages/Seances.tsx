'use client';

import { useApp } from '@/lib/context';
import { FixtureRow, NewSessionModal, RecurModal } from '@/components/Fragments';

export function Seances() {
  const { data, modal } = useApp();
  if (!data) return null;
  return (
    <>
      <div className="page-head">
        <div><div className="sub">Staff</div><h1>Séances</h1></div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn" onClick={() => modal(<RecurModal />)}>Créneaux fixes</button>
          <button className="btn primary" onClick={() => modal(<NewSessionModal />)}>+ Nouvelle séance</button>
        </div>
      </div>
      {data.sessions.map((s) => <FixtureRow s={s} data={data} staff key={s.id} />)}
    </>
  );
}
