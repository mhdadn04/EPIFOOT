'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { useApp } from '@/lib/context';
import { LOGO, ROLES, me, type Role, type RoleKey } from '@/lib/data';

export type ClubPage = 'dashboard' | 'calendrier' | 'classement' | 'stats' | 'seances' | 'presence' | 'buts' | 'effectif' | 'publications' | 'acces';

type NavLink = [ClubPage, string, string] | [ClubPage, string, string, keyof Role];

const NAV: [string, NavLink[]][] = [
  ['Mon espace', [['dashboard', '🏟️', 'Vestiaire'], ['calendrier', '📅', 'Calendrier'], ['classement', '🏆', 'Classement'], ['stats', '🪪', 'Ma carte joueur']]],
  ['Communication', [['publications', '📣', 'Publications', 'pub']]],
  ['Staff', [['seances', '📋', 'Séances', 'admin'], ['buts', '⚽', 'Buts', 'admin'], ['effectif', '👥', 'Effectif', 'admin'], ['acces', '🔑', 'Rôles & accès', 'roles']]],
];

const GUARD: Partial<Record<ClubPage, keyof Role>> = {
  seances: 'admin',
  presence: 'admin',
  buts: 'admin',
  effectif: 'admin',
  acces: 'roles',
  publications: 'pub',
};

export function AppShell({ page, children }: { page: ClubPage; children: ReactNode }) {
  const { role } = useApp();
  const r = ROLES[role as RoleKey];
  const m = me(role as RoleKey);
  const groups = NAV.map(([h, links]) => {
    const visible = links.filter((l) => !l[3] || r[l[3]]);
    if (!visible.length) return null;
    return (
      <div key={h}>
        <div className="side-h">{h}</div>
        {visible.map(([k, icon, label]) => (
          <Link className={`side-link ${k === page ? 'active' : ''}`} href={`/app/${k}`} key={k}>
            <span className="ico">{icon}</span>{label}
          </Link>
        ))}
      </div>
    );
  });
  const note = r.until ? <div className="side-note">Accès staff temporaire jusqu&apos;au <b>{r.until}</b>, ensuite accès membre.</div> : null;

  return (
    <>
      <div className="topbar">
        <Link className="brand" href="/"><img src={LOGO} alt="" />EpiFoot FC</Link>
        <div className="search">🔍 Chercher un joueur, une séance…</div>
        <span className="bell">🔔</span>
        <div className="user"><div className="num">{m.num}</div>{m.name} <span className="chip c-gold">{r.label}</span></div>
      </div>
      <aside className="sidebar">{groups}{note}</aside>
      <main className="main">{children}</main>
    </>
  );
}

export function useGuardedPage(page: ClubPage) {
  const { role } = useApp();
  const guard = GUARD[page];
  return !guard || Boolean(ROLES[role as RoleKey][guard]);
}
