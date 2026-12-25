'use client';

import { useApp } from '@/lib/context';
import { rankOf } from '@/lib/data';
import { PlayerCard } from '@/components/Fragments';

export function Stats() {
  const { data } = useApp();
  if (!data) return null;
  const m = data.stats.find((x) => x.id === data.viewer.id) ?? data.stats[0];
  const closed = data.sessions.filter((s) => s.status === 'closed').length;
  return (
    <>
      <div className="page-head"><div><div className="sub">{m.code} · {m.promo} · {m.parcours}</div><h1>Ma carte joueur</h1></div></div>
      <div className="hello">
        <PlayerCard m={m} list={data.stats} />
        <div style={{ flex: 1 }}>
          <div className="scoreline" style={{ gridTemplateColumns: 'repeat(2,1fr)' }}>
            <div><b>{closed ? Math.round((m.pres / closed) * 100) : 0}%</b><span>Assiduité</span></div><div><b>{rankOf(m, data.stats)}e</b><span>Au classement XP</span></div>
            <div><b>{m.pres ? (m.buts / m.pres).toFixed(2) : '0.00'}</b><span>Buts par séance</span></div><div><b>{m.buts + m.passes}</b><span>Buts + passes</span></div>
          </div>
          <div className="card" style={{ marginTop: 14, fontSize: 14 }}><b style={{ color: '#fff' }}>Barème XP</b> · présence +10 · inscrit et présent +5 · inscrit absent sans désinscription −5 · but +3 · passe décisive +2 · 100 XP = 1 niveau</div>
        </div>
      </div>
      <div className="block-title"><h2>Mes séances</h2></div>
      <table className="table"><tr><th>Séance</th><th>Présence</th><th>Buts</th><th>Passes D.</th><th>XP</th></tr>
        {data.history.map((h) => (
          <tr key={h.session_id}><td>{new Date(h.starts_at).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })}</td><td>{h.present ? <span className="chip c-green">Présent</span> : <span className="chip c-red">Absent</span>}</td><td>{h.buts}</td><td>{h.passes}</td><td className="big">{h.present ? `+${h.xp}` : '−5'}</td></tr>
        ))}
      </table>
    </>
  );
}
