'use client';

import { useState } from 'react';
import { useApp } from '@/lib/context';
import { LOGO } from '@/lib/data';
import { PlayerCard } from '@/components/Fragments';

export function Scan() {
  const { data, refresh, toast } = useApp();
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [result, setResult] = useState<'ok' | 'error' | null>(null);
  const code = digits.join('');

  const submit = async () => {
    const res = await fetch('/api/checkin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code }),
    });
    const json = await res.json().catch(() => ({}));
    if (res.ok || res.status === 409) {
      setResult('ok');
      await refresh();
      toast('Présence validée : +15 XP');
    } else {
      setResult('error');
      toast(json.error || 'Code invalide', 'error');
    }
  };

  const me = data?.stats.find((m) => m.id === data.viewer.id) ?? data?.stats[0];
  return (
    <div className="phone">
      <div className="phone-top"><img src={LOGO} alt="" />EpiFoot FC</div>
      {!data ? (
        <div className="phone-body"><p>Connecte-toi avec ton adresse @epitech.eu pour pointer ta présence.</p><a className="btn primary" href="/login">Se connecter</a></div>
      ) : (
        <>
          <div className="goal-banner pitch">
            <div style={{ font: 'italic 800 16px var(--cond)', textTransform: 'uppercase', letterSpacing: '.1em' }}>Pointage de présence</div>
            <h2>{result === 'ok' ? 'Présent !' : result === 'error' ? 'Code refusé' : 'Entre ton code'}</h2>
            <div className="xp">{result === 'ok' ? '+15 XP' : '25 s'}</div>
          </div>
          <div className="phone-body">
            {result === 'ok' ? (
              <>
                <p>Bien joué {me?.firstName}. <small className="muted">(+10 présence, +5 inscrit et présent)</small></p>
                {me && <div style={{ display: 'flex', justifyContent: 'center', transform: 'scale(.8)', margin: '-30px 0 -40px' }}>
                  <PlayerCard m={me} list={data.stats} />
                </div>}
                <a className="btn ghost" style={{ width: '100%', justifyContent: 'center' }} href="/app/dashboard">Retour au vestiaire</a>
              </>
            ) : (
              <>
                <p className="muted" style={{ fontSize: 13 }}>Tape le code à 6 chiffres affiché sous le QR du staff (renouvelé toutes les 25 s) ou scanne le QR avec l&apos;appareil photo.</p>
                <div className="code-input">{digits.map((d, i) => <input key={i} inputMode="numeric" maxLength={1} value={d} onChange={(e) => {
                  const v = e.target.value.replace(/\D/g, '');
                  setDigits((prev) => prev.map((x, j) => j === i ? v.slice(-1) : x));
                  if (v && i < 5) (e.target.parentElement?.children[i + 1] as HTMLInputElement | undefined)?.focus();
                }} />)}</div>
                <button className="btn primary" style={{ width: '100%', justifyContent: 'center' }} disabled={code.length !== 6} onClick={submit}>Valider le code</button>
                <p style={{ fontSize: 12, marginTop: 16, color: '#ff8a8c' }}>Pas inscrit à la séance ? Le pointage est refusé, va voir le staff.</p>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}
