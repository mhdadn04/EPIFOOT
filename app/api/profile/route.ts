import { NextResponse } from 'next/server';
import { getViewer } from '@/lib/auth';
import { run } from '@/lib/db';

export async function POST(request: Request) {
  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ error: 'Non connecté.' }, { status: 401 });
  const body = await request.json().catch(() => ({}));
  if (!body.rulesAccepted) return NextResponse.json({ error: 'Tu dois accepter le règlement.' }, { status: 400 });
  const first = String(body.firstName || '').trim();
  const last = String(body.lastName || '').trim();
  if (!first) return NextResponse.json({ error: 'Prénom requis.' }, { status: 400 });
  const now = new Date().toISOString();
  run(
    `UPDATE profiles SET first_name = ?, last_name = ?, full_name = ?, whatsapp = ?, promo = ?, parcours = ?, rules_accepted_at = ?
     WHERE user_id = ?`,
    first, last, `${first} ${last}`.trim(),
    body.whatsapp ? String(body.whatsapp).slice(0, 40) : null,
    body.promo ? String(body.promo).slice(0, 40) : null,
    body.parcours ? String(body.parcours).slice(0, 40) : null,
    now, viewer.id,
  );
  return NextResponse.json({ ok: true });
}
