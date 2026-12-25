import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { getViewer, requireRole } from '@/lib/auth';
import { notify } from '@/lib/queries';
import { run, table } from '@/lib/db';
import { getClubStats } from '@/lib/queries';

export async function GET() {
  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ error: 'Non connecté.' }, { status: 401 });
  return NextResponse.json(getClubStats());
}

export async function POST(request: Request) {
  try {
    const staff = await requireRole('admin');
    const body = await request.json().catch(() => ({}));
    const startsAt = new Date(body.startsAt);
    const endsAt = new Date(body.endsAt);
    if (Number.isNaN(startsAt.getTime()) || Number.isNaN(endsAt.getTime()) || endsAt <= startsAt) {
      return NextResponse.json({ error: 'Horaires invalides.' }, { status: 400 });
    }
    const id = `S-${randomUUID().slice(0, 8).toUpperCase()}`;
    run(
      `INSERT INTO sessions (id, slot_id, kind, starts_at, ends_at, place, capacity, status, qr_secret)
       VALUES (?, NULL, ?, ?, ?, ?, ?, 'open', ?)`,
      id, String(body.kind || 'Entraînement').slice(0, 80), startsAt.toISOString(), endsAt.toISOString(),
      String(body.place || 'Terrain synthétique campus').slice(0, 160), Number(body.capacity) || 30,
      randomUUID() + randomUUID(),
    );
    const members = table<{ user_id: string }>('SELECT user_id FROM profiles');
    for (const m of members) {
      notify(m.user_id, 'session', `Nouvelle séance le ${startsAt.toLocaleDateString('fr-FR')} à ${startsAt.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}.`);
    }
    return NextResponse.json({ ok: true, id, notified: members.length, staff: staff.id }, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: (e as Error).message === 'FORBIDDEN' ? 403 : 401 });
  }
}
