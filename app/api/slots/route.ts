import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { requireRole } from '@/lib/auth';
import { run } from '@/lib/db';

export async function POST(request: Request) {
  try {
    await requireRole('admin');
    const body = await request.json().catch(() => ({}));
    const weekday = Number(body.weekday);
    if (!Number.isInteger(weekday) || weekday < 0 || weekday > 6) {
      return NextResponse.json({ error: 'Jour invalide.' }, { status: 400 });
    }
    run('INSERT INTO slots (weekday, start_time, end_time, place, capacity, active) VALUES (?, ?, ?, ?, ?, 1)',
      weekday, String(body.startTime || '16:00'), String(body.endTime || '17:30'),
      String(body.place || 'Terrain synthétique campus'), Number(body.capacity) || 30);
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: (e as Error).message === 'FORBIDDEN' ? 403 : 401 });
  }
}
