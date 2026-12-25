'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useApp } from '@/lib/context';
import { LOGO } from '@/lib/data';

export function QrLanding({ sessionId, token }: { sessionId: string; token: string }) {
  const { data, refresh } = useApp();
  const [state, setState] = useState<'loading' | 'ok' | 'error'>('loading');
  const [message, setMessage] = useState('');
  const done = useRef(false);

  useEffect(() => {
    if (done.current) return;
    done.current = true;
    if (!token) { setState('error'); setMessage('QR invalide : demande un nouveau code au staff.'); return; }
    fetch('/api/checkin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
    })
      .then(async (res) => {
        const json = await res.json().catch(() => ({}));
        if (res.status === 401) { window.location.replace(`/login?next=${encodeURIComponent(`/p/${sessionId}?t=${token}`)}`); return; }
        if (res.ok || res.status === 409) { setState('ok'); setMessage(res.status === 409 ? 'Tu as déjà pointé pour cette séance.' : 'Présence validée : +15 XP !'); await refresh(); }
        else { setState('error'); setMessage(json.error || 'Pointage refusé.'); }
      })
      .catch(() => { setState('error'); setMessage('Réseau indisponible.'); });
  }, [sessionId, token, refresh]);

  return (
    <div className="phone">
      <div className="phone-top"><img src={LOGO} alt="" />EpiFoot FC</div>
      <div className="phone-body" style={{ paddingTop: 40 }}>
        {state === 'loading' ? <p>Validation du QR en cours…</p> : <>
          <h2 style={{ color: state === 'ok' ? 'var(--green)' : 'var(--red)' }}>{state === 'ok' ? 'Présent !' : 'Pointage refusé'}</h2>
          <p>{message}</p>
          <div style={{ display: 'flex', gap: 8, flexDirection: 'column', marginTop: 20 }}>
            <Link className="btn primary" style={{ justifyContent: 'center' }} href={data ? '/app/dashboard' : '/scan'}>{data ? 'Mon vestiaire' : 'Taper le code manuellement'}</Link>
            <Link className="btn ghost" style={{ justifyContent: 'center' }} href="/login">Changer de compte</Link>
          </div>
        </>}
      </div>
    </div>
  );
}
