'use client';

import { AppShell, useGuardedPage, type ClubPage } from '@/components/AppShell';
import { Dashboard } from '@/components/pages/Dashboard';
import { Calendrier } from '@/components/pages/Calendrier';
import { Classement } from '@/components/pages/Classement';
import { Stats } from '@/components/pages/Stats';
import { Seances } from '@/components/pages/Seances';
import { Presence } from '@/components/pages/Presence';
import { Buts } from '@/components/pages/Buts';
import { Effectif } from '@/components/pages/Effectif';
import { Publications } from '@/components/pages/Publications';
import { Acces } from '@/components/pages/Acces';

function PageContent({ page }: { page: ClubPage }) {
  switch (page) {
    case 'dashboard': return <Dashboard />;
    case 'calendrier': return <Calendrier />;
    case 'classement': return <Classement />;
    case 'stats': return <Stats />;
    case 'seances': return <Seances />;
    case 'presence': return <Presence />;
    case 'buts': return <Buts />;
    case 'effectif': return <Effectif />;
    case 'publications': return <Publications />;
    case 'acces': return <Acces />;
  }
}

export function ClubPageHost({ page }: { page: ClubPage }) {
  const allowed = useGuardedPage(page);
  const active: ClubPage = allowed ? page : 'dashboard';
  return (
    <AppShell page={active === 'presence' ? 'seances' : active}>
      <PageContent page={active} />
    </AppShell>
  );
}
