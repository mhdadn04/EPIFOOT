'use client';

import { useEffect, useState } from 'react';
import { useApp } from '@/lib/context';
import { fmtDay, fmtTime } from '@/components/Fragments';

export function Buts() {
  const { data, mutate, toast } = useApp();
  const [sessionId, setSessionId] = useState('');
  const [scorer, setScorer] = useState('');
  const [assist, setAssist] = useState('');
  const [present, setPresent] = useState<string[]>([]);

  useEffect(() => {
    if (!data || !sessionId) return;
    fetch(`/api/sessions/${sessionId}/attendances`, { cache: 'no-store' })
      .then((r) => r.ok ? r.json() : null)
      .then((j) => setPresent(j ? j.scans.map((s: { user_id: string }) => s.user_id) : []))
      .catch(() => setPresent([]));
  }, [data, sessionId]);

  if (!data) return null;
  const sessions = data.sessions;
  const activeId = sessionId || sessions[0]?.id || '';
  const goals = data.goals.filter((g) => g.session_id === activeId);
  const byName = (id: string) => data.stats.find((m) => m.id === id)?.firstName ?? id;
  const opts = present.length ? data.stats.filter((m) => present.includes(m.id)) : data.stats;
  const scorers: Record<string, number> = {};
  goals.forEach((g) => { scorers[g.scorer_id] = (scorers[g.scorer_id] || 0) + 1; });
  const [topId, topN] = Object.entries(scorers).sort((a, b) => b[1] - a[1])[0] ?? ['', 0];

  return (
    <>
      <div className="page-head">
        <div><div className="sub">Staff</div><h1>Buts</h1></div>
        <select className="input" style={{ width: 280 }} value={activeId} onChange={(e) => setSessionId(e.target.value)}>
          {sessions.map((s) => <option key={s.id} value={s.id}>{fmtDay(s.starts_at)} · {fmtTime(s.starts_at)}</option>)}
        </select>
      </div>
      <div className="grid-2">
        <div>
          <div className="card">
            <div className="block-title" style={{ marginTop: 0 }}><h2>Ajouter un but</h2></div>
            <div className="form-row">
              <div className="field" style={{ margin: 0 }}><label>Buteur</label><select className="input" value={scorer} onChange={(e) => setScorer(e.target.value)}><option value="">— choisir —</option>{opts.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</select></div>
              <div className="field" style={{ margin: 0 }}><label>Passeur décisif</label><select className="input" value={assist} onChange={(e) => setAssist(e.target.value)}><option value="">— aucun —</option>{opts.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</select></div>
              <button className="btn primary" onClick={async () => {
                if (!scorer) { toast('Choisis un buteur', 'error'); return; }
                const r = await mutate('/api/goals', { sessionId: activeId, scorerId: scorer, assistId: assist || null });
                if (r.ok) { toast('But ! +3 XP buteur, +2 XP passeur'); setScorer(''); setAssist(''); }
              }}>Ajouter</button>
            </div>
            <p className="muted" style={{ fontSize: 13, marginBottom: 0 }}>Seuls les joueurs présents à la séance sont proposés. Les XP arrivent tout de suite sur leur carte joueur.</p>
          </div>
          <div className="scoreline" style={{ gridTemplateColumns: 'repeat(3,1fr)', marginTop: 14 }}>
            <div><b>{goals.length}</b><span>Buts</span></div>
            <div><b>{goals.filter((g) => g.assist_id).length}</b><span>Passes D.</span></div>
            <div><b>{topN}</b><span>{topId ? `${byName(topId)}, top buteur` : 'Top buteur'}</span></div>
          </div>
        </div>
        <div>
          <div className="card" style={{ padding: 0 }}>
            <div className="block-title" style={{ margin: '16px 16px 6px' }}><h2>Feuille de buts</h2></div>
            {goals.length ? goals.map((g) => (
              <div className="goal" key={g.id}>⚽<span className="who"><b>{g.scorer_name}</b>{g.assist_name && <span className="muted"> · passe de {g.assist_name}</span>}</span><button className="btn sm ghost" onClick={() => mutate(`/api/goals/${g.id}`, undefined, 'DELETE')}>✕</button></div>
            )) : <p className="muted" style={{ padding: 16 }}>Aucun but enregistré pour cette séance.</p>}
          </div>
        </div>
      </div>
    </>
  );
}
