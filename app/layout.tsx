import type { Metadata } from 'next';
import { AppProvider } from '@/lib/context';
import { getViewer } from '@/lib/auth';
import { loadClubData } from '@/lib/load';
import './globals.css';

export const metadata: Metadata = {
  title: 'EpiFoot FC — plateforme du club',
  description: 'Site vitrine et espace club d’EpiFoot FC, le club de foot d’EPITECH Bénin.',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const viewer = await getViewer();
  const initialData = viewer ? loadClubData(viewer) : null;
  return (
    <html lang="fr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link href="https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600;700&family=Barlow+Condensed:ital,wght@0,600;0,700;0,800;1,700;1,800&display=swap" rel="stylesheet" />
      </head>
      <body>
        <AppProvider initialData={initialData}>{children}</AppProvider>
      </body>
    </html>
  );
}
