'use client';

import { useState } from 'react';
import { useApp } from '@/lib/context';
import { ME, MEMBERS } from '@/lib/data';
import { FormDots } from '@/components/Fragments';

type RankKey = 'xp' | 'buts' | 'passes' | 'pres';

const LABELS: Record<RankKey, string> = { xp: 'XP', buts: 'Buteurs', passes: 'Passeurs', pres: 'Assiduité' };

export function Classement() {
  const [rankTab, setRankTab] = useState<RankKey>('xp');
  const { role } = useApp();
  const key = rankTab;
  const sorted = [...MEMBERS].sort((a, b) => b[key] - a[key]);
  const t = sorted.slice(0, 3);
  return (
    <>
      <div className="page-head"><div><div className="sub">Saison 2026-2027 · après 18 séances</div><h1>Classement</h1></div></div>
      <div className="tabs">{(Object.keys(LABELS) as RankKey[]).map((k) => (
        <button key={k} className={k === key ? 'on' : ''} onClick={() => setRankTab(k)}>{LABELS[k]}</button>
      ))}</div>
      <div className="podium">
        {[[1, 's2', '🥈'], [0, 's1', '🥇'], [2, 's3', '🥉']].map(([i, c, md]) => (
          <div className={`step ${c}`} key={c}>
            <div className="medal">{md}</div><h3>{t[i as number].name}</h3><b>{t[i as number][key]}</b>
            <span className="muted cond" style={{ fontWeight: 700 }}>{LABELS[key].toUpperCase()}</span>
          </div>
        ))}
      </div>
      <table className="table"><tr><th>Pos</th><th>Joueur</th><th>Promo</th><th>Séances</th><th>Buts</th><th>Passes D.</th><th>Forme</th><th>XP</th></tr>
        {sorted.map((m, i) => (
          <tr className={`${i === 0 ? 'top1' : i < 4 ? 'top4' : ''} ${m.id === ME[role] ? 'me' : ''}`} key={m.id}>
            <td className="pos">{i + 1}</td><td><b style={{ color: '#fff' }}>{m.name}</b></td><td>{m.promo}</td><td>{m.pres}</td><td>{m.buts}</td><td>{m.passes}</td><td><FormDots form={m.form} /></td><td className="big">{m.xp}</td>
          </tr>
        ))}
      </table>
    </>
  );
}
