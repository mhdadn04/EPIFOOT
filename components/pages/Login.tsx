'use client';

import { useState } from 'react';
import { useApp } from '@/lib/context';
import { LOGO } from '@/lib/data';

export function Login() {
  const { toast } = useApp();
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [devLink, setDevLink] = useState<string | null>(null);
  return (
    <div className="login pitch"><div className="login-box">
      <img src={LOGO} alt="" />
      <h1>Entrée des joueurs</h1>
      <p className="muted" style={{ fontSize: 14 }}>Pas de mot de passe : tu reçois un lien de connexion sur ton email EPITECH (alumni compris).</p>
      <div className="field"><label>Email EPITECH</label><input className="input" placeholder="prenom.nom@epitech.eu" value={email} onChange={(e) => setEmail(e.target.value)} type="email" /></div>
      <button
        className="btn primary"
        style={{ width: '100%', justifyContent: 'center' }}
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          setDevLink(null);
          const res = await fetch('/api/auth/request-link', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email }),
          });
          const json = await res.json().catch(() => ({}));
          setBusy(false);
          if (!res.ok) { toast(json.error || 'Erreur.', 'error'); return; }
          toast('Lien envoyé, regarde tes mails');
          if (json.devLink) setDevLink(json.devLink);
        }}
      >Recevoir mon lien</button>
      {devLink && <p style={{ fontSize: 13, marginTop: 14 }}>Mode local (sans Resend) : <a href={devLink} style={{ color: 'var(--gold)' }}>cliquer ici pour se connecter</a></p>}
      <p className="muted" style={{ fontSize: 13, marginTop: 18 }}>Première fois ? Tu complètes ta fiche joueur (promo, parcours, WhatsApp, règlement) et tu reçois ton numéro EPI.</p>
    </div></div>
  );
}
