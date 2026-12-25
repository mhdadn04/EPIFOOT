'use client';

import { useState } from 'react';
import { useApp } from '@/lib/context';
import { ROLES, type RoleKey } from '@/lib/data';

const ROLE_LABEL: Record<RoleKey, string> = {
  membre: 'Membre', president: 'Président', vp: 'Vice-président', tech: 'Chargé tech', com: 'Chargé com',
};
const rows: [string, keyof (typeof ROLES)['membre']][] = [
  ['Vestiaire, calendrier, inscriptions, pointage, classement', 'admin'],
  ['Publier des actus sur la vitrine', 'pub'],
  ['Créer, annuler, reprogrammer des séances', 'admin'],
  ['Lancer la présence QR, pointer à la main', 'admin'],
  ['Saisir buteurs et passeurs', 'admin'],
  ["Gérer l'effectif (fiches, import, export)", 'admin'],
  ['Attribuer les rôles et leurs dates de fin', 'roles'],
];
const ORDER: RoleKey[] = ['membre', 'com', 'tech', 'vp', 'president'];

export function Acces() {
  const { data, modal, closeModal, mutate, toast } = useApp();
  if (!data) return null;
  return (
    <>
      <div className="page-head"><div><div className="sub">Staff</div><h1>Rôles & accès</h1></div><button className="btn primary" onClick={() => modal(<AssignModal />)}>+ Attribuer un rôle</button></div>
      <table className="table matrix"><tr><th>Droit</th>{ORDER.map((r) => <th key={r}>{ROLE_LABEL[r]}</th>)}</tr>
        {rows.map(([l, flag]) => (
          <tr key={l}><td>{l}</td>{ORDER.map((r) => <td className={ROLES[r][flag] ? 'yes' : 'no'} key={r}>{ROLES[r][flag] ? '✓' : '—'}</td>)}</tr>
        ))}
      </table>
      <p className="muted" style={{ fontSize: 13 }}>* Chargé tech : accès staff jusqu&apos;à la date de fin, puis retour automatique au rôle membre.</p>
      <div className="block-title"><h2>Attributions</h2></div>
      <table className="table"><tr><th>Membre</th><th>Rôle</th><th>Depuis</th><th>Fin</th><th></th></tr>
        {data.roleAssignments.map((r) => (
          <tr key={r.user_id}><td><b style={{ color: '#fff' }}>{r.full_name}</b> <small className="muted">{r.member_code}</small></td><td><span className="chip c-gold">{ROLE_LABEL[r.role]}</span></td><td>{new Date(r.starts_at).toLocaleDateString('fr-FR')}</td><td style={{ color: r.expires_at ? 'var(--gold)' : undefined }}>{r.expires_at ? new Date(r.expires_at).toLocaleDateString('fr-FR') : '—'}</td>
            <td><button className="btn sm" onClick={() => mutate('/api/roles', { userId: r.user_id, role: 'membre' }).then((x) => x.ok && toast('Rôle retiré'))}>Retirer</button></td></tr>
        ))}
      </table>
    </>
  );

  function AssignModal() {
    const [userId, setUserId] = useState('');
    const [role, setRole] = useState<RoleKey>('tech');
    const [expiresAt, setExpiresAt] = useState('');
    return (
      <>
        <h3>Attribuer un rôle</h3>
        <div className="field"><label>Membre</label><select className="input" value={userId} onChange={(e) => setUserId(e.target.value)}><option value="">— choisir —</option>{data!.stats.map((m) => <option key={m.id} value={m.id}>{m.name} ({m.code})</option>)}</select></div>
        <div className="field"><label>Rôle</label><select className="input" value={role} onChange={(e) => setRole(e.target.value as RoleKey)}>{ORDER.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}</select></div>
        <div className="field"><label>Date de fin (optionnelle)</label><input className="input" type="date" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} /></div>
        <div className="modal-actions">
          <button className="btn ghost" onClick={closeModal}>Annuler</button>
          <button className="btn primary" onClick={async () => {
            if (!userId) { toast('Choisis un membre', 'error'); return; }
            const r = await mutate('/api/roles', { userId, role, expiresAt: expiresAt || null });
            if (r.ok) { closeModal(); toast('Rôle attribué'); }
          }}>Enregistrer</button>
        </div>
      </>
    );
  }
}
