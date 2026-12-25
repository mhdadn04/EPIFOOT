import { QrLanding } from '@/components/pages/QrLanding';

export const dynamic = 'force-dynamic';

export default async function QrPage({
  params,
  searchParams,
}: {
  params: Promise<{ sessionId: string }>;
  searchParams: Promise<{ t?: string }>;
}) {
  const { sessionId } = await params;
  const { t } = await searchParams;
  return <QrLanding sessionId={sessionId} token={t || ''} />;
}
