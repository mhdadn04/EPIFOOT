'use client';

import { useRouter } from 'next/navigation';
import { useApp } from '@/lib/context';
import { LOGO } from '@/lib/data';

export function Login() {
  const { toast } = useApp();
  const router = useRouter();
  return (
    <div className="login pitch"><div className="login-box">
      <img src={LOGO} alt="" />
      <h1>Entrée des joueurs</h1>
      <p className="muted" style={{ fontSize: 14 }}>Pas de mot de passe : tu reçois un lien de connexion sur ton email EPITECH (alumni compris).</p>
      <div className="field"><label>Email EPITECH</label><input className="input" placeholder="prenom.nom@epitech.eu" /></div>
      <button
        className="btn primary"
        style={{ width: '100%', justifyContent: 'center' }}
        onClick={() => {
          toast('Lien envoyé, regarde tes mails');
          window.setTimeout(() => router.push('/app/dashboard'), 900);
        }}
      >Recevoir mon lien</button>
      <p className="muted" style={{ fontSize: 13, marginTop: 18 }}>Première fois ? Tu complètes ta fiche joueur (promo, parcours, WhatsApp, règlement) et tu reçois ton numéro EPI.</p>
    </div></div>
  );
}
