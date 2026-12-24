'use client';

import { LOGO, byId } from '@/lib/data';
import { PlayerCard } from '@/components/Fragments';

export function Scan() {
  const m = byId('EPI-014');
  return (
    <div className="phone">
      <div className="phone-top"><img src={LOGO} alt="" />EpiFoot FC</div>
      <div className="goal-banner pitch">
        <div style={{ font: 'italic 800 16px var(--cond)', textTransform: 'uppercase', letterSpacing: '.1em' }}>Jeudi 14/01 · 16h00</div>
        <h2>Présent !</h2>
        <div className="xp">+15 XP</div>
      </div>
      <div className="phone-body">
        <p>Bien joué {m.first}. <small className="muted">(+10 présence, +5 inscrit et présent)</small></p>
        <div style={{ display: 'flex', justifyContent: 'center', transform: 'scale(.8)', margin: '-30px 0 -40px' }}>
          <PlayerCard m={{ ...m, xp: m.xp + 15, pres: m.pres + 1 }} />
        </div>
        <hr style={{ borderColor: 'var(--line)', margin: '20px 0' }} />
        <p className="muted" style={{ fontSize: 13 }}>Caméra en panne ? Tape le code affiché sous le QR :</p>
        <div className="code-input">{[0, 1, 2, 3, 4, 5].map((i) => <input key={i} maxLength={1} />)}</div>
        <button className="btn primary" style={{ width: '100%', justifyContent: 'center' }}>Valider le code</button>
        <p style={{ fontSize: 12, marginTop: 16, color: '#ff8a8c' }}>Pas inscrit à la séance ? Le pointage est refusé, va voir le staff.</p>
      </div>
    </div>
  );
}
