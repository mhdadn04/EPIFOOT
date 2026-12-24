'use client';

import { useApp } from '@/lib/context';
import { GOALS, MEMBERS, byId } from '@/lib/data';

export function Buts() {
  const { toast } = useApp();
  const opts = MEMBERS.map((m) => m.name);
  const scorers: Record<string, number> = {};
  GOALS.forEach(([b]) => { scorers[b] = (scorers[b] || 0) + 1; });
  const [topId, topN] = Object.entries(scorers).sort((a, b) => b[1] - a[1])[0];
  return (
    <>
      <div className="page-head">
        <div><div className="sub">Staff</div><h1>Buts</h1></div>
        <select className="input" style={{ width: 280 }}><option>Dimanche 10/01 · 15h30</option><option>Jeudi 07/01 · 16h00</option></select>
      </div>
      <div className="grid-2">
        <div>
          <div className="card">
            <div className="block-title" style={{ marginTop: 0 }}><h2>Ajouter un but</h2></div>
            <div className="form-row">
              <div className="field" style={{ margin: 0 }}><label>Buteur</label><select className="input">{opts.map((n) => <option key={n}>{n}</option>)}</select></div>
              <div className="field" style={{ margin: 0 }}><label>Passeur décisif</label><select className="input"><option>— aucun —</option>{opts.map((n) => <option key={n}>{n}</option>)}</select></div>
              <button className="btn primary" onClick={() => toast('But ! +3 XP buteur, +2 XP passeur')}>Ajouter</button>
            </div>
            <p className="muted" style={{ fontSize: 13, marginBottom: 0 }}>Seuls les joueurs présents à la séance sont proposés. Les XP arrivent tout de suite sur leur carte joueur.</p>
          </div>
          <div className="scoreline" style={{ gridTemplateColumns: 'repeat(3,1fr)', marginTop: 14 }}>
            <div><b>{GOALS.length}</b><span>Buts</span></div>
            <div><b>{GOALS.filter((g) => g[1]).length}</b><span>Passes D.</span></div>
            <div><b>{topN}</b><span>{byId(topId).first}, top buteur</span></div>
          </div>
        </div>
        <div>
          <div className="card" style={{ padding: 0 }}>
            <div className="block-title" style={{ margin: '16px 16px 6px' }}><h2>Feuille de buts</h2></div>
            {GOALS.map(([b, p], i) => (
              <div className="goal" key={i}>⚽<span className="who"><b>{byId(b).name}</b>{p && <span className="muted"> · passe de {byId(p).name}</span>}</span><button className="btn sm ghost">✕</button></div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
