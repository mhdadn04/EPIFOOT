'use client';

import { useApp } from '@/lib/context';
import { me, rankOf } from '@/lib/data';
import { PlayerCard } from '@/components/Fragments';

export function Stats() {
  const { role } = useApp();
  const m = me(role);
  const hist: [string, boolean, number, number][] = [
    ['Dim. 10/01', true, 1, 2], ['Jeu. 07/01', true, 1, 0], ['Jeu. 17/12', false, 0, 0],
    ['Dim. 13/12', true, 0, 1], ['Jeu. 10/12', true, 2, 0],
  ];
  return (
    <>
      <div className="page-head"><div><div className="sub">{m.id} · {m.promo} · {m.parcours}</div><h1>Ma carte joueur</h1></div></div>
      <div className="hello">
        <PlayerCard m={m} />
        <div style={{ flex: 1 }}>
          <div className="scoreline" style={{ gridTemplateColumns: 'repeat(2,1fr)' }}>
            <div><b>{Math.round((m.pres / 18) * 100)}%</b><span>Assiduité</span></div><div><b>{rankOf(m)}e</b><span>Au classement XP</span></div>
            <div><b>{(m.buts / m.pres).toFixed(2)}</b><span>Buts par séance</span></div><div><b>{m.buts + m.passes}</b><span>Buts + passes</span></div>
          </div>
          <div className="card" style={{ marginTop: 14, fontSize: 14 }}><b style={{ color: '#fff' }}>Barème XP</b> · présence +10 · inscrit et présent +5 · inscrit absent sans désinscription −5 · but +3 · passe décisive +2 · 100 XP = 1 niveau</div>
        </div>
      </div>
      <div className="block-title"><h2>Mes séances</h2></div>
      <table className="table"><tr><th>Séance</th><th>Présence</th><th>Buts</th><th>Passes D.</th><th>XP</th></tr>
        {hist.map(([dt, p, b, a]) => (
          <tr key={dt}><td>{dt}</td><td>{p ? <span className="chip c-green">Présent</span> : <span className="chip c-red">Absent (inscrit)</span>}</td><td>{b}</td><td>{a}</td><td className="big">{p ? `+${15 + b * 3 + a * 2}` : '−5'}</td></tr>
        ))}
      </table>
    </>
  );
}
