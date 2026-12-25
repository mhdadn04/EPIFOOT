import { Vitrine } from '@/components/pages/Vitrine';
import { getViewer } from '@/lib/auth';
import { loadVitrine } from '@/lib/load';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const viewer = await getViewer();
  return <Vitrine data={loadVitrine(viewer)} />;
}
