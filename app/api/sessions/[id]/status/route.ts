import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { notify } from '@/lib/queries';
import { one, run, table, type SessionRow } from '@/lib/db';

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireRole('admin');
    const { id } = await params;
    const { status, reason, movedTo } = await request.json().catch(() => ({}));
    const s = one<SessionRow>('SELECT * FROM sessions WHERE id = ?', id);
    if (!s) return NextResponse.json({ error: 'Séance introuvable.' }, { status: 404 });
    if (!['open', 'live', 'closed', 'cancelled'].includes(status)) {
      return NextResponse.json({ error: 'Statut invalide.' }, { status: 400 });
    }
    run('UPDATE sessions SET status = ?, cancel_reason = ?, moved_to_session_id = ? WHERE id = ?',
      status, reason ? String(reason).slice(0, 500) : s.cancel_reason, movedTo || s.moved_to_session_id, id);
    const registered = table<{ user_id: string }>('SELECT user_id FROM registrations WHERE session_id = ? AND cancelled_at IS NULL', id);
    const label = new Date(s.starts_at).toLocaleDateString('fr-FR');
    const msg = status === 'cancelled' ? `Séance du ${label} annulée${reason ? ` : ${reason}` : ''}.`
      : status === 'closed' ? `Séance du ${label} clôturée.`
      : status === 'live' ? `La séance du ${label} est ouverte au pointage.` : `Séance du ${label} réouverte.`;
    for (const r of registered) notify(r.user_id, 'session', msg);
    return NextResponse.json({ ok: true, notified: registered.length });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: (e as Error).message === 'FORBIDDEN' ? 403 : 401 });
  }
}
