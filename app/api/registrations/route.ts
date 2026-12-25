import { NextResponse } from 'next/server';
import { getViewer } from '@/lib/auth';
import { one, run } from '@/lib/db';
import { notify } from '@/lib/queries';
import type { SessionRow } from '@/lib/db';

const LOCK_MS = 24 * 3600 * 1000;

export async function POST(request: Request) {
  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ error: 'Connecte-toi d’abord.' }, { status: 401 });
  const { sessionId, action } = await request.json().catch(() => ({}));
  const s = one<SessionRow>('SELECT * FROM sessions WHERE id = ?', sessionId);
  if (!s || s.status === 'cancelled' || s.status === 'closed') {
    return NextResponse.json({ error: 'Séance indisponible.' }, { status: 404 });
  }
  if (new Date(s.starts_at).getTime() - Date.now() < LOCK_MS) {
    return NextResponse.json({ error: 'Inscriptions et désinscriptions fermées 24 h avant la séance.' }, { status: 400 });
  }
  if (action === 'join') {
    const existing = one<{ user_id: string; cancelled_at: string | null }>(
      'SELECT user_id, cancelled_at FROM registrations WHERE session_id = ? AND user_id = ?', s.id, viewer.id,
    );
    const count = (one<{ n: number }>('SELECT COUNT(*) AS n FROM registrations WHERE session_id = ? AND cancelled_at IS NULL', s.id)?.n ?? 0);
    if (existing && !existing.cancelled_at) return NextResponse.json({ ok: true });
    if (count >= s.capacity) return NextResponse.json({ error: 'Séance complète.' }, { status: 400 });
    run('INSERT OR REPLACE INTO registrations (session_id, user_id, created_at, cancelled_at) VALUES (?, ?, ?, NULL)',
      s.id, viewer.id, new Date().toISOString());
    notify(viewer.id, 'registration', `Inscription confirmée pour la séance du ${new Date(s.starts_at).toLocaleDateString('fr-FR')}.`);
    return NextResponse.json({ ok: true });
  }
  if (action === 'leave') {
    run('UPDATE registrations SET cancelled_at = ? WHERE session_id = ? AND user_id = ?',
      new Date().toISOString(), s.id, viewer.id);
    return NextResponse.json({ ok: true });
  }
  return NextResponse.json({ error: 'Action invalide.' }, { status: 400 });
}
