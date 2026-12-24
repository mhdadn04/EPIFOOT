'use client';

import { MEMBERS } from '@/lib/data';

export function Effectif() {
  return (
    <>
      <div className="page-head">
        <div><div className="sub">{MEMBERS.length + 36} membres</div><h1>Effectif</h1></div>
        <div style={{ display: 'flex', gap: 8 }}>
          <input className="input" placeholder="Rechercher…" style={{ width: 220 }} />
          <button className="btn">Exporter Excel</button>
          <button className="btn">Importer l&apos;ancien classeur</button>
        </div>
      </div>
      <table className="table"><tr><th>N°</th><th>Joueur</th><th>Promotion</th><th>Parcours</th><th>Présences</th><th>Assiduité</th><th>Buts</th><th>XP</th><th></th></tr>
        {MEMBERS.map((m) => (
          <tr key={m.id}>
            <td><div className="num">{m.num}</div></td>
            <td><b style={{ color: '#fff' }}>{m.name}</b><br /><small className="muted">{m.id}</small></td>
            <td>{m.promo}</td><td>{m.parcours}</td><td>{m.pres}</td>
            <td>{Math.round((m.pres / 18) * 100)}%</td><td>{m.buts}</td><td className="big">{m.xp}</td>
            <td><button className="btn sm">Fiche</button></td>
          </tr>
        ))}
      </table>
    </>
  );
}
