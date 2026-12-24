'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { useApp } from '@/lib/context';
import { MEMBERS } from '@/lib/data';

type ScanEntry = { name: string; time: string; ko?: boolean };

const INITIAL_SCANS: ScanEntry[] = [
  { name: 'Pierre AHOUANDJINOU', time: 'non inscrit', ko: true },
  ...MEMBERS.slice(0, 5).map((m, i) => ({ name: m.name, time: `15:5${4 - i}` })),
];

export function Presence() {
  const { toast } = useApp();
  const router = useRouter();
  const [qr, setQr] = useState('');
  const [code, setCode] = useState('--- ---');
  const [left, setLeft] = useState(25);
  const [count, setCount] = useState(5);
  const [scanList, setScanList] = useState<ScanEntry[]>(INITIAL_SCANS);
  const extraRef = useRef(MEMBERS.slice(5, 11));
  const winRef = useRef(-1);

  useEffect(() => {
    const tick = () => {
      const now = Date.now();
      const win = Math.floor(now / 25000);
      const remaining = 25 - Math.floor((now % 25000) / 1000);
      const six = String((win * 7919) % 1000000).padStart(6, '0');

      if (winRef.current !== win) {
        winRef.current = win;
        const url = `https://epifoot.vercel.app/p/S-0412?t=${win.toString(36)}${six}`;
        QRCode.toDataURL(url, { margin: 0, width: 320 }).then(setQr);
        setCode(`${six.slice(0, 3)} ${six.slice(3)}`);
      }
      setLeft(remaining);

      if (remaining % 6 === 0 && extraRef.current.length) {
        const m = extraRef.current.shift()!;
        setCount((c) => {
          const n = c + 1;
          setScanList((prev) => [{ name: m.name, time: `${15 + Math.floor((54 + n) / 60)}:${String((54 + n) % 60).padStart(2, '0')}` }, ...prev]);
          return n;
        });
      }
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <>
      <div className="page-head">
        <div><div className="sub">Jeudi 14/01 · 16h00 – 17h30</div><h1>Feuille de présence</h1></div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Link className="btn ghost" href="/app/seances">← Séances</Link>
          <button className="btn danger" onClick={() => { router.push('/app/seances'); toast('Présence clôturée : 19 présents, 3 absents'); }}>Clôturer</button>
        </div>
      </div>
      <div className="qr-stage">
        <div className="qr-card pitch">
          <div className="cond" style={{ font: 'italic 800 20px var(--cond)', color: '#fff', textTransform: 'uppercase', marginBottom: 16 }}>Scanne pour valider ta présence</div>
          <div className="qr-box" id="qr">{qr && <img src={qr} alt="QR de présence" />}</div>
          <div><div className="led" id="qr-code">{code}</div></div>
          <div style={{ color: '#fff' }}>ou tape ce code sur <b>epifoot.vercel.app/p</b> · nouveau code dans <b id="qr-left" style={{ color: 'var(--yellow)' }}>{left}</b> s</div>
          <div className="ring"><i id="qr-ring" style={{ width: `${(left / 25) * 100}%` }} /></div>
        </div>
        <div className="card live-list">
          <div className="block-title" style={{ marginTop: 0 }}><h2>En direct</h2></div>
          <div className="scoreline" style={{ gridTemplateColumns: '1fr 1fr', marginBottom: 12 }}><div><b id="qr-count">{count}</b><span>Présents</span></div><div><b>22</b><span>Inscrits</span></div></div>
          <div id="qr-list">
            {scanList.map((e, i) => (
              <div className={`item ${e.ko ? 'ko' : ''}`} key={`${e.name}-${i}`}><span>{e.ko ? '✕' : '✓'} {e.name}</span><span className="muted">{e.time}</span></div>
            ))}
          </div>
          <p className="muted" style={{ fontSize: 12, marginTop: 12 }}>Un scan refusé (non inscrit) s&apos;affiche en rouge : le staff décide sur place s&apos;il pointe à la main.</p>
        </div>
      </div>
    </>
  );
}
