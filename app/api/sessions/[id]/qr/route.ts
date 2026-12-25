import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { one, table, type SessionRow } from '@/lib/db';
import { sessionQrState } from '@/lib/qr';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireRole('admin');
    const { id } = await params;
    const session = one<SessionRow>('SELECT * FROM sessions WHERE id = ?', id);
    if (!session) return NextResponse.json({ error: 'Séance introuvable.' }, { status: 404 });
    const qr = sessionQrState(session);
    const scans = table<{ user_id: string; full_name: string; method: string; scanned_at: string }>(
      `SELECT a.user_id, p.full_name, a.method, a.scanned_at FROM attendances a
       JOIN profiles p ON p.user_id = a.user_id WHERE a.session_id = ? ORDER BY a.scanned_at DESC`, id,
    );
    const refused = table<{ user_id: string; full_name: string; reason: string; scanned_at: string }>(
      `SELECT s.user_id, p.full_name, s.reason, s.scanned_at FROM scan_attempts s
       JOIN profiles p ON p.user_id = s.user_id WHERE s.session_id = ? ORDER BY s.scanned_at DESC LIMIT 20`, id,
    );
    const registered = one<{ n: number }>('SELECT COUNT(*) AS n FROM registrations WHERE session_id = ? AND cancelled_at IS NULL', id)?.n ?? 0;
    return NextResponse.json({
      status: session.status,
      startsAt: session.starts_at,
      endsAt: session.ends_at,
      qr: { code: qr.code, payload: qr.payload, left: qr.left },
      registered,
      scans,
      refused,
    });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: (e as Error).message === 'FORBIDDEN' ? 403 : 401 });
  }
}
