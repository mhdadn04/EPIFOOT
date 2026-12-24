'use client';

import Link from 'next/link';
import { useApp } from '@/lib/context';

export function Publications() {
  const { toast } = useApp();
  return (
    <>
      <div className="page-head"><div><div className="sub">Actus de la vitrine</div><h1>Publications</h1></div><Link className="btn" href="/">Voir la vitrine ↗</Link></div>
      <div className="grid-2">
        <div className="card">
          <div className="block-title" style={{ marginTop: 0 }}><h2>Nouvelle actu</h2></div>
          <div className="field"><label>Titre</label><input className="input" placeholder="Ex : Résultats du Classico" /></div>
          <div className="field"><label>Texte</label><textarea className="input" rows={6} placeholder="Le contenu de l'actu…" /></div>
          <div className="field"><label>Affiche / photo</label><input className="input" type="file" /></div>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <button className="btn ghost">Brouillon</button>
            <button className="btn primary" onClick={() => toast('Actu publiée sur la vitrine')}>Publier</button>
          </div>
        </div>
        <div>
          <div className="block-title" style={{ marginTop: 0 }}><h2>Déjà publiées</h2></div>
          {[
            ['Reprise après les fêtes', '10/01/2027', 1],
            ['Fiacre meilleur buteur de la phase aller', '18/12/2026', 1],
            ['Le Classico est programmé', '02/12/2026', 1],
            ['Photos du tournoi inter-promos', '—', 0],
          ].map(([t, dt, p]) => (
            <div className="notif" key={t as string}>
              <div className="txt"><div className="when">{dt}</div><b>{t}</b></div>
              <span className={`chip ${p ? 'c-green' : ''}`}>{p ? 'Publiée' : 'Brouillon'}</span>
              <button className="btn sm">Modifier</button>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
