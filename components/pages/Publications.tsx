'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useApp } from '@/lib/context';

export function Publications() {
  const { data, mutate, toast } = useApp();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  if (!data) return null;
  const save = async (status: 'draft' | 'published') => {
    if (!title.trim() || !body.trim()) { toast('Titre et texte requis', 'error'); return; }
    const r = await mutate('/api/posts', { title, body, status });
    if (r.ok) { toast(status === 'published' ? 'Actu publiée sur la vitrine' : 'Brouillon enregistré'); setTitle(''); setBody(''); }
  };
  return (
    <>
      <div className="page-head"><div><div className="sub">Actus de la vitrine</div><h1>Publications</h1></div><Link className="btn" href="/">Voir la vitrine ↗</Link></div>
      <div className="grid-2">
        <div className="card">
          <div className="block-title" style={{ marginTop: 0 }}><h2>Nouvelle actu</h2></div>
          <div className="field"><label>Titre</label><input className="input" placeholder="Ex : Résultats du Classico" value={title} onChange={(e) => setTitle(e.target.value)} /></div>
          <div className="field"><label>Texte</label><textarea className="input" rows={6} placeholder="Le contenu de l'actu…" value={body} onChange={(e) => setBody(e.target.value)} /></div>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <button className="btn ghost" onClick={() => save('draft')}>Brouillon</button>
            <button className="btn primary" onClick={() => save('published')}>Publier</button>
          </div>
        </div>
        <div>
          <div className="block-title" style={{ marginTop: 0 }}><h2>Déjà publiées</h2></div>
          {data.posts.length ? data.posts.map((p) => (
            <div className="notif" key={p.id}>
              <div className="txt"><div className="when">{p.published_at ? new Date(p.published_at).toLocaleDateString('fr-FR') : 'Brouillon'}</div><b>{p.title}</b></div>
              <span className={`chip ${p.status === 'published' ? 'c-green' : ''}`}>{p.status === 'published' ? 'Publiée' : 'Brouillon'}</span>
              <button className="btn sm" onClick={() => mutate('/api/posts', { id: p.id, status: p.status === 'published' ? 'draft' : 'published' }, 'PATCH')}>{p.status === 'published' ? 'Dépublier' : 'Publier'}</button>
            </div>
          )) : <p className="muted">Aucune publication.</p>}
        </div>
      </div>
    </>
  );
}
