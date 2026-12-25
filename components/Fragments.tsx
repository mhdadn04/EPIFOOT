'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useApp } from '@/lib/context';
import { LOGO, level, rankOf } from '@/lib/data';
import type { ClubData, MemberStats, SessionView } from '@/lib/types';

const LOCK_MS = 24 * 3600 * 1000;
export const isLocked = (s: SessionView) => new Date(s.starts_at).getTime() - Date.now() < LOCK_MS;
export const fmtDay = (iso: string) => {
  const d = new Date(iso);
  return `${['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'][d.getDay()]} ${d.getDate()}/${String(d.getMonth() + 1).padStart(2, '0')}`;
};
export const fmtTime = (iso: string) => {
  const d = new Date(iso);
  return `${d.getHours()}h${String(d.getMinutes()).padStart(2, '0')}`;
};
export const fmtShort = (iso: string) => {
  const d = new Date(iso);
  return `${['DIM', 'LUN', 'MAR', 'MER', 'JEU', 'VEN', 'SAM'][d.getDay()]} ${d.getDate()}`;
};

export function FormDots({ form }: { form: string }) {
  return (
    <div className="form-dots">
      {[...form].map((c, i) => <i key={i} className={c}>{c === 'p' ? 'P' : c === 'a' ? 'A' : '–'}</i>)}
    </div>
  );
}

export function StatusChip({ s }: { s: SessionView }) {
  if (s.status === 'cancelled') return <span className="chip c-red">Annulée</span>;
  if (s.moved_to_session_id) return <span className="chip c-violet">Reprogrammée</span>;
  if (s.status === 'live') return <span className="chip c-green">En cours</span>;
  if (s.status === 'closed') return <span className="chip">Clôturée</span>;
  if (new Date(s.starts_at).toDateString() === new Date().toDateString()) return <span className="chip c-gold">Aujourd&apos;hui</span>;
  return <span className="chip c-blue">{s.kind}</span>;
}

export function PlayerCard({ m, list }: { m: MemberStats; list?: MemberStats[] }) {
  const L = level(m.xp);
  return (
    <div className="player-card">
      <div className="top"><div className="lvl">{L.lvl}<small>NIV.</small></div><img className="logo" src={LOGO} alt="" /></div>
      <div className="pname">{m.firstName}{m.lastName ? ` ${m.lastName[0]}.` : ''}</div>
      <div className="pinfo">{m.code} · {m.promo}</div>
      <div className="pstats">
        <div><b>{m.pres}</b>PRÉ</div>
        <div><b>{m.xp}</b>XP</div>
        <div><b>{m.buts}</b>BUT</div>
        <div><b>{m.passes}</b>PAS</div>
      </div>
      <div className="xpbar"><i style={{ width: `${L.pct}%` }} /></div>
      <div className="pinfo" style={{ marginTop: 6 }}>{100 - L.pct} XP avant niv. {L.lvl + 1} · {rankOf(m, list)}e du club</div>
    </div>
  );
}

export function FixtureRow({ s, data, staff = false }: { s: SessionView; data: ClubData; staff?: boolean }) {
  const { mutate, modal, closeModal, toast } = useApp();
  const lock = isLocked(s);
  const closed = s.status === 'closed' || s.status === 'cancelled';
  let act;
  if (staff) {
    act = s.status === 'cancelled'
      ? <span className="muted" style={{ fontSize: 13 }}>{s.cancel_reason}</span>
      : <>
          {s.status === 'live' && <Link className="btn sm gold" href={`/app/presence?session=${s.id}`}>Présence</Link>}
          <button className="btn sm" onClick={() => modal(<ListModal data={data} s={s} />)}>Inscrits</button>
          {s.status !== 'closed' && <button className="btn sm danger" onClick={() => modal(<StatusModal s={s} onClose={closeModal} onDone={async (status, reason) => { await mutate(`/api/sessions/${s.id}/status`, { status, reason }); closeModal(); toast(status === 'cancelled' ? 'Séance annulée, inscrits prévenus' : 'Statut mis à jour'); }} />)}>Annuler / clôturer</button>}
        </>;
  } else if (s.status === 'cancelled') {
    act = <span className="muted" style={{ fontSize: 13 }}>Annulée{s.cancel_reason ? ` · ${s.cancel_reason}` : ''}</span>;
  } else if (s.meInscrit) {
    act = <><span className="chip c-green">Inscrit ✓</span>{!lock && s.status === 'open' && <button className="btn sm danger" onClick={() => mutate('/api/registrations', { sessionId: s.id, action: 'leave' }).then((r) => r.ok && toast('Désinscription prise en compte'))}>Me désinscrire</button>}</>;
  } else {
    act = lock || closed || s.inscrits >= s.capacity
      ? <span className="chip">{s.inscrits >= s.capacity ? 'Complète' : 'Inscriptions closes'}</span>
      : <button className="btn sm primary" onClick={() => mutate('/api/registrations', { sessionId: s.id, action: 'join' }).then((r) => r.ok && toast('Inscrit ! Rendez-vous sur le terrain'))}>M&apos;inscrire</button>;
  }
  return (
    <div className={`fix-row ${s.status === 'cancelled' ? 'cancel' : s.moved_to_session_id ? 'moved' : ''}`} style={staff ? { gridTemplateColumns: '110px 1fr 170px auto' } : undefined}>
      <div className="date"><small>{fmtShort(s.starts_at).split(' ')[0]}</small><b>{new Date(s.starts_at).getDate()}</b><span>{new Date(s.starts_at).toLocaleDateString('fr-FR', { month: 'short' })}</span></div>
      <div><StatusChip s={s} /><div className="t">{fmtTime(s.starts_at)} – {fmtTime(s.ends_at)}</div><div className="p">{s.place}</div></div>
      <div>{s.status !== 'cancelled' && <><small className="muted">{s.inscrits}/{s.capacity} inscrits{staff && lock ? ' · liste close' : ''}</small><div className="fill"><i style={{ width: `${Math.min(100, (s.inscrits / s.capacity) * 100)}%` }} /></div></>}</div>
      <div className="acts">{act}</div>
    </div>
  );
}

function StatusModal({ s, onClose, onDone }: { s: SessionView; onClose: () => void; onDone: (status: string, reason?: string) => void }) {
  return (
    <>
      <h3>{fmtDay(s.starts_at)} · {fmtTime(s.starts_at)}</h3>
      <p className="muted" style={{ fontSize: 14 }}>Les inscrits sont prévenus automatiquement.</p>
      <div className="field"><label>Motif (en cas d&apos;annulation)</label><textarea className="input" rows={3} placeholder="Terrain indisponible…" id="cancel-reason" /></div>
      <div className="modal-actions">
        <button className="btn ghost" onClick={onClose}>Retour</button>
        <button className="btn" onClick={() => onDone('live')}>Ouvrir le pointage</button>
        <button className="btn danger" onClick={() => onDone('cancelled', (document.getElementById('cancel-reason') as HTMLTextAreaElement)?.value)}>Annuler</button>
        <button className="btn primary" onClick={() => onDone('closed')}>Clôturer</button>
      </div>
    </>
  );
}

export function ListModal({ data, s }: { data: ClubData; s: SessionView }) {
  const { mutate, toast } = useApp();
  const [regs, setRegs] = useState<{ user_id: string }[]>([]);
  const [scans, setScans] = useState<{ user_id: string; method: string; recorded_by: string | null }[]>([]);
  useEffect(() => {
    fetch(`/api/sessions/${s.id}/attendances`, { cache: 'no-store' })
      .then((r) => r.ok ? r.json() : null)
      .then((j) => {
        if (!j) return;
        setRegs(j.registrations.filter((r: { cancelled_at: string | null }) => !r.cancelled_at));
        setScans(j.scans);
      });
  }, [s.id]);
  return (
    <>
      <h3>Inscrits · pointage manuel</h3>
      <p className="muted" style={{ fontSize: 13 }}>En dernier recours (pas de réseau, téléphone déchargé), le staff peut pointer à la main.</p>
      <div style={{ maxHeight: 300, overflow: 'auto' }}>
        {data.stats.map((m) => {
          const reg = regs.some((r) => r.user_id === m.id);
          const scan = scans.find((x) => x.user_id === m.id);
          return (
            <div className="goal" key={m.id}>
              <span className="who"><b>{m.name}</b> <small className="muted">{m.code}</small></span>
              {scan ? <span className="chip c-green">{scan.method === 'manual' ? 'Manuel ✓' : 'QR ✓'}</span>
                : !reg ? <span className="chip c-red">Non inscrit</span>
                : <button className="btn sm" onClick={async () => {
                  const r = await mutate('/api/checkin', { sessionId: s.id, userId: m.id, manual: true });
                  if (r.ok) { setScans((prev) => [...prev, { user_id: m.id, method: 'manual', recorded_by: data.viewer.id }]); toast(`${m.name} pointé manuellement`); }
                }}>Pointer</button>}
            </div>
          );
        })}
      </div>
    </>
  );
}

export function NewSessionModal() {
  const { closeModal, mutate, toast } = useApp();
  return (
    <>
      <h3>Nouvelle séance</h3>
      <div className="field"><label>Type</label><select className="input" id="ns-kind"><option>Entraînement</option><option>Classico / match</option><option>Tournoi</option></select></div>
      <div className="grid-2" style={{ gap: 10 }}>
        <div className="field"><label>Date</label><input className="input" type="date" id="ns-date" defaultValue={new Date(Date.now() + 86400000).toISOString().slice(0, 10)} /></div>
        <div className="field"><label>Places</label><input className="input" type="number" id="ns-cap" defaultValue="30" /></div>
      </div>
      <div className="grid-2" style={{ gap: 10 }}>
        <div className="field"><label>Début</label><input className="input" type="time" id="ns-start" defaultValue="16:00" /></div>
        <div className="field"><label>Fin</label><input className="input" type="time" id="ns-end" defaultValue="17:30" /></div>
      </div>
      <div className="field"><label>Lieu</label><input className="input" id="ns-place" defaultValue="Terrain synthétique campus" /></div>
      <div className="modal-actions">
        <button className="btn ghost" onClick={closeModal}>Annuler</button>
        <button className="btn primary" onClick={async () => {
          const startsAt = `${(document.getElementById('ns-date') as HTMLInputElement).value}T${(document.getElementById('ns-start') as HTMLInputElement).value}:00`;
          const endsAt = `${(document.getElementById('ns-date') as HTMLInputElement).value}T${(document.getElementById('ns-end') as HTMLInputElement).value}:00`;
          const r = await mutate('/api/sessions', {
            kind: (document.getElementById('ns-kind') as HTMLSelectElement).value,
            startsAt, endsAt,
            place: (document.getElementById('ns-place') as HTMLInputElement).value,
            capacity: Number((document.getElementById('ns-cap') as HTMLInputElement).value),
          });
          if (r.ok) { closeModal(); toast('Séance créée, membres prévenus'); }
        }}>Créer</button>
      </div>
    </>
  );
}

export function RecurModal() {
  const { data, closeModal, mutate, toast } = useApp();
  const [weekday, setWeekday] = useState(4);
  const [startTime, setStartTime] = useState('16:00');
  const [endTime, setEndTime] = useState('17:30');
  const [place, setPlace] = useState('Terrain synthétique campus');
  return (
    <>
      <h3>Créneaux fixes</h3>
      <p style={{ fontSize: 14 }}>Créneaux hebdomadaires de référence pour les séances.</p>
      <table className="table"><tr><th>Jour</th><th>Horaire</th><th>Lieu</th></tr>
        {(data?.slots ?? []).map((s) => (
          <tr key={s.id}><td>{['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'][s.weekday]}</td><td>{s.start_time} – {s.end_time}</td><td>{s.place}</td></tr>
        ))}
      </table>
      <div className="grid-2" style={{ gap: 10, marginTop: 12 }}>
        <div className="field"><label>Jour</label><select className="input" value={weekday} onChange={(e) => setWeekday(Number(e.target.value))}>{['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'].map((d, i) => <option key={d} value={i}>{d}</option>)}</select></div>
        <div className="field"><label>Lieu</label><input className="input" value={place} onChange={(e) => setPlace(e.target.value)} /></div>
        <div className="field"><label>Début</label><input className="input" type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} /></div>
        <div className="field"><label>Fin</label><input className="input" type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} /></div>
      </div>
      <div className="modal-actions">
        <button className="btn ghost" onClick={closeModal}>Fermer</button>
        <button className="btn primary" onClick={async () => {
          const r = await mutate('/api/slots', { weekday, startTime, endTime, place });
          if (r.ok) toast('Créneau ajouté');
        }}>Ajouter le créneau</button>
      </div>
    </>
  );
}
