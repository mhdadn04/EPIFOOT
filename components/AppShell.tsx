'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { useApp } from '@/lib/context';
import { LOGO, ROLES, type RoleKey } from '@/lib/data';
import type { ClubData, MemberStats } from '@/lib/types';

export type ClubPage = 'dashboard' | 'calendrier' | 'classement' | 'stats' | 'seances' | 'presence' | 'buts' | 'effectif' | 'publications' | 'acces';

type NavLink = [ClubPage, string, string] | [ClubPage, string, string, keyof (typeof ROLES)['membre']];

const NAV: [string, NavLink[]][] = [
  ['Mon espace', [['dashboard', '🏟️', 'Vestiaire'], ['calendrier', '📅', 'Calendrier'], ['classement', '🏆', 'Classement'], ['stats', '🪪', 'Ma carte joueur']]],
  ['Communication', [['publications', '📣', 'Publications', 'pub']]],
  ['Staff', [['seances', '📋', 'Séances', 'admin'], ['buts', '⚽', 'Buts', 'admin'], ['effectif', '👥', 'Effectif', 'admin'], ['acces', '🔑', 'Rôles & accès', 'roles']]],
];

const GUARD: Partial<Record<ClubPage, keyof (typeof ROLES)['membre']>> = {
  seances: 'admin',
  presence: 'admin',
  buts: 'admin',
  effectif: 'admin',
  acces: 'roles',
  publications: 'pub',
};

export function canAccess(role: RoleKey, page: ClubPage) {
  const guard = GUARD[page];
  return !guard || Boolean(ROLES[role][guard]);
}

export function useMe(data: ClubData): MemberStats {
  return data.stats.find((m) => m.id === data.viewer.id) ?? data.stats[0];
}

export function AppShell({ page, children }: { page: ClubPage; children: ReactNode }) {
  const { data } = useApp();
  if (!data) return null;
  const { viewer, stats } = data;
  const r = ROLES[viewer.role];
  const m = stats.find((x) => x.id === viewer.id);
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
  const note = viewer.roleUntil ? (
    <div className="side-note">Accès staff temporaire jusqu&apos;au <b>{new Date(viewer.roleUntil).toLocaleDateString('fr-FR')}</b>, ensuite accès membre.</div>
  ) : null;
  return (
    <>
      <div className="topbar">
        <Link className="brand" href="/"><img src={LOGO} alt="" />EpiFoot FC</Link>
        <div className="search">🔍 {viewer.memberCode} · {viewer.email}</div>
        <span className="bell">🔔</span>
        <div className="user"><div className="num">{m?.num ?? 0}</div>{viewer.name} <span className="chip c-gold">{r.label}</span></div>
        <form action="/auth/logout" method="post"><button className="btn sm ghost" type="submit">Déconnexion</button></form>
      </div>
      <aside className="sidebar">{groups}{note}</aside>
      <main className="main">{children}</main>
    </>
  );
}
