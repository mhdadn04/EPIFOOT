import { redirect } from 'next/navigation';
import { Onboarding } from '@/components/pages/Onboarding';
import { getViewer } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function OnboardingPage() {
  const viewer = await getViewer();
  if (!viewer) redirect('/login');
  if (viewer.rulesAccepted) redirect('/app/dashboard');
  return <Onboarding viewer={viewer} />;
}
