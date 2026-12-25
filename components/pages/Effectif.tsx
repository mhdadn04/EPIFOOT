'use client';

import { useState } from 'react';
import { useApp } from '@/lib/context';

export function Effectif() {
  const { data } = useApp();
  const [q, setQ] = useState('');
  if (!data) return null;
  const list = data.stats.filter((m) => `${m.name} ${m.code} ${m.promo} ${m.parcours}`.toLowerCase().includes(q.toLowerCase()));
  const closed = data.sessions.filter((s) => s.status === 'closed').length;
  const exportCsv = () => {
    const rows = [['N°', 'Code', 'Nom', 'Promo', 'Parcours', 'Présences', 'Buts', 'Passes', 'XP'],
      ...list.map((m) => [m.num, m.code, m.name, m.promo, m.parcours, m.pres, m.buts, m.passes, m.xp])];
    const csv = rows.map((r) => r.map((v) => `"${String(v).replaceAll('"', '""')}"`).join(';')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }));
    a.download = 'epifoot-effectif.csv';
    a.click();
    URL.revokeObjectURL(a.href);
  };
  return (
    <>
      <div className="page-head">
        <div><div className="sub">{data.stats.length} membres</div><h1>Effectif</h1></div>
        <div style={{ display: 'flex', gap: 8 }}>
          <input className="input" placeholder="Rechercher…" style={{ width: 220 }} value={q} onChange={(e) => setQ(e.target.value)} />
          <button className="btn" onClick={exportCsv}>Exporter CSV</button>
        </div>
      </div>
      <table className="table"><tr><th>N°</th><th>Joueur</th><th>Promotion</th><th>Parcours</th><th>Présences</th><th>Assiduité</th><th>Buts</th><th>XP</th></tr>
        {list.map((m) => (
          <tr key={m.id}>
            <td><div className="num">{m.num}</div></td>
            <td><b style={{ color: '#fff' }}>{m.name}</b><br /><small className="muted">{m.code}</small></td>
            <td>{m.promo}</td><td>{m.parcours}</td><td>{m.pres}</td>
            <td>{closed ? Math.round((m.pres / closed) * 100) : 0}%</td><td>{m.buts}</td><td className="big">{m.xp}</td>
          </tr>
        ))}
      </table>
    </>
  );
}
