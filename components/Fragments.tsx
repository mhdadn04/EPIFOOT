'use client';

import Link from 'next/link';
import { useApp } from '@/lib/context';
import { DAYS, LOGO, MEMBERS, NOW, dayLabel, hm, level, locked, rankOf, sess, type Member, type Session } from '@/lib/data';

export function FormDots({ form }: { form: string }) {
  return (
    <div className="form-dots">
      {[...form].map((c, i) => (
        <i key={i} className={c}>{c === 'p' ? 'P' : c === 'a' ? 'A' : '–'}</i>
      ))}
    </div>
  );
}

export function StatusChip({ s }: { s: Session }) {
  if (s.cancelled) return <span className="chip c-red">Annulée</span>;
  if (s.moved) return <span className="chip c-violet">Reprogrammée</span>;
  if (s.start.getDate() === NOW.getDate()) return <span className="chip c-gold">Aujourd&apos;hui</span>;
  return <span className="chip c-blue">Entraînement</span>;
}

export function PlayerCard({ m, gold = true }: { m: Member; gold?: boolean }) {
  const L = level(m.xp);
  return (
    <div className={`player-card ${gold ? '' : 'blue'}`}>
      <div className="top"><div className="lvl">{L.lvl}<small>NIV.</small></div><img className="logo" src={LOGO} alt="" /></div>
      <div className="pname">{m.first}{m.last ? ` ${m.last[0]}.` : ''}</div>
      <div className="pinfo">{m.id} · {m.promo}</div>
      <div className="pstats">
        <div><b>{m.pres}</b>PRÉ</div>
        <div><b>{m.xp}</b>XP</div>
        <div><b>{m.buts}</b>BUT</div>
        <div><b>{m.passes}</b>PAS</div>
      </div>
      <div className="xpbar"><i style={{ width: `${L.pct}%` }} /></div>
      <div className="pinfo" style={{ marginTop: 6 }}>{100 - L.pct} XP avant niv. {L.lvl + 1} · {rankOf(m)}e du club</div>
    </div>
  );
}

export function FixtureRow({ s, staff = false }: { s: Session; staff?: boolean }) {
  const { modal, closeModal, toast } = useApp();
  const lock = locked(s);
  let act;
  if (staff) {
    act = s.cancelled
      ? <span className="muted" style={{ fontSize: 13 }}>→ {dayLabel(sess(s.movedTo))}</span>
      : <>
          {s.start.getDate() === NOW.getDate() && <Link className="btn sm gold" href="/app/presence">Lancer la présence</Link>}
          <button className="btn sm" onClick={() => modal(<ListModal />)}>Inscrits</button>
          <button className="btn sm" onClick={() => modal(<MoveModal id={s.id} onClose={closeModal} onDone={() => { closeModal(); toast('Séance reprogrammée, inscrits prévenus'); }} />)}>Reprogrammer</button>
          <button className="btn sm danger" onClick={() => modal(<CancelModal id={s.id} onClose={closeModal} onSwitch={() => modal(<MoveModal id={s.id} onClose={closeModal} onDone={() => { closeModal(); toast('Séance reprogrammée, inscrits prévenus'); }} />)} onDone={() => { closeModal(); toast('Séance annulée, inscrits prévenus'); }} />)}>Annuler</button>
        </>;
  } else if (s.cancelled) {
    act = <span className="muted" style={{ fontSize: 13 }}>→ reprogrammée {dayLabel(sess(s.movedTo))}</span>;
  } else if (s.me) {
    act = <><span className="chip c-green">Inscrit ✓</span>{lock ? '' : <button className="btn sm danger" onClick={() => modal(<SessionModal s={s} me onClose={closeModal} onDone={() => { closeModal(); toast('Désinscription prise en compte'); }} />)}>Me désinscrire</button>}</>;
  } else {
    act = lock ? <span className="chip">Inscriptions closes</span> : <button className="btn sm primary" onClick={() => modal(<SessionModal s={s} me={false} onClose={closeModal} onDone={() => { closeModal(); toast('Inscrit ! Rendez-vous sur le terrain'); }} />)}>M&apos;inscrire</button>;
  }
  return (
    <div className={`fix-row ${s.cancelled ? 'cancel' : s.moved ? 'moved' : ''}`} style={staff ? { gridTemplateColumns: '110px 1fr 170px auto' } : undefined}>
      <div className="date"><small>{DAYS[s.start.getDay()]}</small><b>{s.start.getDate()}</b><span>janv.</span></div>
      <div><StatusChip s={s} /><div className="t">{hm(s.start)} – {hm(s.end)}</div><div className="p">{s.place}</div></div>
      <div>{s.cancelled ? '' : <><small className="muted">{s.inscrits}/{s.cap} inscrits{staff && lock ? ' · liste close' : ''}</small><div className="fill"><i style={{ width: `${(s.inscrits / s.cap) * 100}%` }} /></div></>}</div>
      <div className="acts">{act}</div>
    </div>
  );
}

function ModalFooter({ onClose, children }: { onClose: () => void; children?: React.ReactNode }) {
  return <div className="modal-actions"><button className="btn ghost" onClick={onClose}>Fermer</button>{children}</div>;
}

function SessionModal({ s, me: isMe, onClose, onDone }: { s: Session; me: boolean; onClose: () => void; onDone: () => void }) {
  const deadline = new Date(s.start.getTime() - 24 * 3600 * 1000);
  return <>
    <StatusChip s={s} />
    <h3>{dayLabel(s)} · {hm(s.start)} – {hm(s.end)}</h3>
    <p className="muted">{s.place} · {s.inscrits}/{s.cap} inscrits</p>
    <div className="warn">{isMe ? 'Désinscription' : 'Inscription'} possible jusqu&apos;au {dayLabel({ ...s, start: deadline })} à {hm(deadline)}. Présence par QR le jour J, réservée aux inscrits.</div>
    <div className="modal-actions">
      <button className="btn ghost" onClick={onClose}>Fermer</button>
      <button className={isMe ? 'btn danger' : 'btn primary'} onClick={onDone}>{isMe ? 'Me désinscrire' : "M'inscrire"}</button>
    </div>
  </>;
}

function MoveModal({ id, onClose, onDone }: { id: string; onClose: () => void; onDone: () => void }) {
  const s = sess(id);
  return <>
    <span className="chip c-violet">Reprogrammer</span>
    <h3>{dayLabel(s)} · {hm(s.start)}</h3>
    <div className="grid-2" style={{ gap: 10 }}>
      <div className="field"><label>Nouvelle date</label><input className="input" type="date" defaultValue="2027-01-23" /></div>
      <div className="field"><label>Début</label><input className="input" type="time" defaultValue="15:30" /></div>
    </div>
    <div className="field"><label>Lieu</label><input className="input" defaultValue={s.place} /></div>
    <label style={{ fontSize: 14 }}><input type="checkbox" defaultChecked /> Garder les inscrits et les prévenir</label>
    <div className="modal-actions">
      <button className="btn ghost" onClick={onClose}>Retour</button>
      <button className="btn primary" onClick={onDone}>Reprogrammer</button>
    </div>
  </>;
}

function CancelModal({ id, onClose, onSwitch, onDone }: { id: string; onClose: () => void; onSwitch: () => void; onDone: () => void }) {
  const s = sess(id);
  return <>
    <span className="chip c-red">Annulation</span>
    <h3>Annuler {dayLabel(s)} ?</h3>
    <div className="field"><label>Motif envoyé aux inscrits</label><textarea className="input" rows={3} defaultValue="Terrain indisponible." /></div>
    <p className="muted" style={{ fontSize: 13 }}>Aucun XP n&apos;est retiré aux inscrits d&apos;une séance annulée.</p>
    <div className="modal-actions">
      <button className="btn ghost" onClick={onClose}>Retour</button>
      <button className="btn" onClick={onSwitch}>Plutôt reprogrammer</button>
      <button className="btn danger" onClick={onDone}>Annuler la séance</button>
    </div>
  </>;
}

export function ListModal() {
  const { closeModal } = useApp();
  return <>
    <h3>Inscrits · pointage manuel</h3>
    <p className="muted" style={{ fontSize: 13 }}>En dernier recours (pas de réseau, téléphone déchargé), le staff peut pointer à la main.</p>
    <div style={{ maxHeight: 300, overflow: 'auto' }}>
      {MEMBERS.slice(0, 9).map((m, i) => (
        <div className="goal" key={m.id}>
          <span className="who"><b>{m.name}</b> <small className="muted">{m.id}</small></span>
          {i < 5
            ? <span className="chip c-green">QR ✓ 15:5{i}</span>
            : <button className="btn sm" onClick={(e) => { e.currentTarget.outerHTML = '<span class="chip c-gold">Manuel ✓</span>'; }}>Pointer</button>}
        </div>
      ))}
    </div>
    <ModalFooter onClose={closeModal} />
  </>;
}

export function NewSessionModal() {
  const { closeModal, toast } = useApp();
  return <>
    <h3>Nouvelle séance</h3>
    <div className="field"><label>Type</label><select className="input"><option>Entraînement</option><option>Classico / match</option><option>Tournoi</option></select></div>
    <div className="grid-2" style={{ gap: 10 }}><div className="field"><label>Date</label><input className="input" type="date" defaultValue="2027-01-28" /></div><div className="field"><label>Places</label><input className="input" defaultValue="30" /></div></div>
    <div className="grid-2" style={{ gap: 10 }}><div className="field"><label>Début</label><input className="input" type="time" defaultValue="16:00" /></div><div className="field"><label>Fin</label><input className="input" type="time" defaultValue="17:30" /></div></div>
    <div className="field"><label>Lieu</label><input className="input" defaultValue="Terrain synthétique campus" /></div>
    <div className="modal-actions">
      <button className="btn ghost" onClick={closeModal}>Annuler</button>
      <button className="btn primary" onClick={() => { closeModal(); toast('Séance créée, membres prévenus'); }}>Créer</button>
    </div>
  </>;
}

export function RecurModal() {
  const { closeModal } = useApp();
  return <>
    <h3>Créneaux fixes</h3>
    <p style={{ fontSize: 14 }}>Les séances de chaque semaine sont créées automatiquement à partir de ces créneaux. Horaires provisoires.</p>
    <table className="table"><tr><th>Jour</th><th>Horaire</th><th>Lieu</th></tr><tr><td>Jeudi</td><td>16h00 – 17h30</td><td>Terrain campus</td></tr><tr><td>Dimanche</td><td>15h30 – 17h00</td><td>Terrain campus</td></tr></table>
    <ModalFooter onClose={closeModal}><button className="btn primary" onClick={() => { closeModal(); }}>Enregistrer</button></ModalFooter>
  </>;
}
