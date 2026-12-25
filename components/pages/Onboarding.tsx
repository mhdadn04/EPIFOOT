'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useApp } from '@/lib/context';
import { LOGO } from '@/lib/data';
import type { Viewer } from '@/lib/types';

export function Onboarding({ viewer }: { viewer: Viewer }) {
  const { toast } = useApp();
  const router = useRouter();
  const [firstName, setFirstName] = useState(viewer.firstName);
  const [lastName, setLastName] = useState(viewer.lastName);
  const [whatsapp, setWhatsapp] = useState(viewer.whatsapp || '');
  const [promo, setPromo] = useState(viewer.promo || '');
  const [parcours, setParcours] = useState(viewer.parcours || '');
  const [rules, setRules] = useState(false);
  const [busy, setBusy] = useState(false);
  return (
    <div className="login pitch"><div className="login-box">
      <img src={LOGO} alt="" />
      <h1>Fiche joueur</h1>
      <p className="muted" style={{ fontSize: 14 }}>Bienvenue {viewer.email}. Complète ta fiche pour recevoir ton numéro EPI et accéder au club.</p>
      <div className="grid-2" style={{ gap: 10 }}>
        <div className="field"><label>Prénom</label><input className="input" value={firstName} onChange={(e) => setFirstName(e.target.value)} /></div>
        <div className="field"><label>Nom</label><input className="input" value={lastName} onChange={(e) => setLastName(e.target.value)} /></div>
      </div>
      <div className="field"><label>WhatsApp</label><input className="input" placeholder="+229 …" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} /></div>
      <div className="grid-2" style={{ gap: 10 }}>
        <div className="field"><label>Promo</label><input className="input" placeholder="Promo 2027" value={promo} onChange={(e) => setPromo(e.target.value)} /></div>
        <div className="field"><label>Parcours</label><input className="input" placeholder="Tek 2" value={parcours} onChange={(e) => setParcours(e.target.value)} /></div>
      </div>
      <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: 13, margin: '14px 0' }}>
        <input type="checkbox" checked={rules} onChange={(e) => setRules(e.target.checked)} />
        <span>J&apos;accepte le règlement du club : maillot complet et crampons obligatoires, inscription avant la séance, respect des joueurs et du staff.</span>
      </label>
      <button className="btn primary" style={{ width: '100%', justifyContent: 'center' }} disabled={busy || !rules || !firstName.trim()} onClick={async () => {
        setBusy(true);
        const res = await fetch('/api/profile', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ firstName, lastName, whatsapp, promo, parcours, rulesAccepted: rules }),
        });
        const json = await res.json().catch(() => ({}));
        setBusy(false);
        if (!res.ok) { toast(json.error || 'Erreur.', 'error'); return; }
        toast('Fiche enregistrée');
        router.push('/app/dashboard');
        router.refresh();
      }}>Valider ma fiche</button>
    </div></div>
  );
}
