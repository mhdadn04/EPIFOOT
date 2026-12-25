'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { useApp } from '@/lib/context';
import { fmtDay, fmtTime } from '@/components/Fragments';

type QrState = {
  status: string;
  startsAt: string;
  endsAt: string;
  qr: { code: string; payload: string; left: number };
  registered: number;
  scans: { user_id: string; full_name: string; method: string; scanned_at: string }[];
  refused: { user_id: string; full_name: string; reason: string; scanned_at: string }[];
};

export function Presence() {
  const { data, mutate, toast } = useApp();
  const router = useRouter();
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [qr, setQr] = useState('');
  const [state, setState] = useState<QrState | null>(null);
  const lastPayload = useRef('');

  useEffect(() => {
    const param = new URLSearchParams(window.location.search).get('session');
    const live = data?.sessions.find((s) => s.status === 'live');
    setSessionId(param || live?.id || null);
  }, [data]);

  const load = useCallback(async () => {
    if (!sessionId) return;
    const res = await fetch(`/api/sessions/${sessionId}/qr`, { cache: 'no-store' });
    if (!res.ok) return;
    const next: QrState = await res.json();
    setState(next);
    if (next.qr.payload !== lastPayload.current) {
      lastPayload.current = next.qr.payload;
      QRCode.toDataURL(next.qr.payload, { margin: 0, width: 320 }).then(setQr);
    }
  }, [sessionId]);

  useEffect(() => {
    if (!sessionId) return;
    load();
    const timer = window.setInterval(load, 1000);
    return () => window.clearInterval(timer);
  }, [sessionId, load]);

  if (!data) return null;
  if (!sessionId) {
    const open = data.sessions.find((s) => s.status === 'open');
    return (
      <>
        <div className="page-head"><div><div className="sub">Staff</div><h1>Feuille de présence</h1></div></div>
        <div className="card">
          <h3>Aucune séance en cours</h3>
          <p className="muted">Ouvre le pointage sur une séance pour afficher le QR et les codes rotatifs (25 s).</p>
          {open && <button className="btn primary" onClick={async () => {
            const r = await mutate(`/api/sessions/${open.id}/status`, { status: 'live' });
            if (r.ok) { toast('Pointage ouvert'); setSessionId(open.id); }
          }}>Ouvrir le pointage · {fmtDay(open.starts_at)} {fmtTime(open.starts_at)}</button>}
        </div>
      </>
    );
  }

  if (!state) return <p className="muted">Chargement du QR…</p>;
  const code = state.qr.code;
  const left = state.qr.left;
  const entries = [
    ...state.refused.map((e) => ({ name: e.full_name, time: `refusé · ${e.reason}`, ko: true })),
    ...state.scans.map((e) => ({ name: e.full_name, time: new Date(e.scanned_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }), ko: false })),
  ];
  return (
    <>
      <div className="page-head">
        <div><div className="sub">{fmtDay(state.startsAt)} · {fmtTime(state.startsAt)} – {fmtTime(state.endsAt)}</div><h1>Feuille de présence</h1></div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Link className="btn ghost" href="/app/seances">← Séances</Link>
          <button className="btn danger" onClick={async () => {
            const r = await mutate(`/api/sessions/${sessionId}/status`, { status: 'closed' });
            if (r.ok) { toast('Présence clôturée'); router.push('/app/seances'); }
          }}>Clôturer</button>
        </div>
      </div>
      <div className="qr-stage">
        <div className="qr-card pitch">
          <div className="cond" style={{ font: 'italic 800 20px var(--cond)', color: '#fff', textTransform: 'uppercase', marginBottom: 16 }}>Scanne pour valider ta présence</div>
          <div className="qr-box" id="qr">{qr && <img src={qr} alt="QR de présence" />}</div>
          <div><div className="led" id="qr-code">{code.slice(0, 3)} {code.slice(3)}</div></div>
          <div style={{ color: '#fff' }}>ou tape ce code sur <b>epifoot.vercel.app/scan</b> · nouveau code dans <b id="qr-left" style={{ color: 'var(--yellow)' }}>{left}</b> s</div>
          <div className="ring"><i id="qr-ring" style={{ width: `${(left / 25) * 100}%` }} /></div>
        </div>
        <div className="card live-list">
          <div className="block-title" style={{ marginTop: 0 }}><h2>En direct</h2></div>
          <div className="scoreline" style={{ gridTemplateColumns: '1fr 1fr', marginBottom: 12 }}><div><b id="qr-count">{state.scans.length}</b><span>Présents</span></div><div><b>{state.registered}</b><span>Inscrits</span></div></div>
          <div id="qr-list">
            {entries.length ? entries.map((e, i) => (
              <div className={`item ${e.ko ? 'ko' : ''}`} key={`${e.name}-${i}`}><span>{e.ko ? '✕' : '✓'} {e.name}</span><span className="muted">{e.time}</span></div>
            )) : <p className="muted" style={{ fontSize: 13 }}>En attente du premier pointage…</p>}
          </div>
          <p className="muted" style={{ fontSize: 12, marginTop: 12 }}>Un scan refusé (non inscrit) s&apos;affiche en rouge : le staff décide sur place s&apos;il pointe à la main.</p>
        </div>
      </div>
    </>
  );
}
