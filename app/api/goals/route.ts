import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { run } from '@/lib/db';

export async function POST(request: Request) {
  try {
    await requireRole('admin');
    const { sessionId, scorerId, assistId } = await request.json().catch(() => ({}));
    if (!sessionId || !scorerId) return NextResponse.json({ error: 'Buteur requis.' }, { status: 400 });
    if (assistId && assistId === scorerId) return NextResponse.json({ error: 'Le buteur ne peut pas être son propre passeur.' }, { status: 400 });
    run('INSERT INTO goals (session_id, scorer_id, assist_id, created_at) VALUES (?, ?, ?, ?)',
      sessionId, String(scorerId).toLowerCase(), assistId ? String(assistId).toLowerCase() : null, new Date().toISOString());
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: (e as Error).message === 'FORBIDDEN' ? 403 : 401 });
  }
}
