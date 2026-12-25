import { NextResponse } from 'next/server';
import { getViewer, requireRole } from '@/lib/auth';
import { notify } from '@/lib/queries';
import { one, run, type AttendanceRow, type SessionRow } from '@/lib/db';
import { getLiveSession, verifyQrCode, verifyQrToken } from '@/lib/qr';

function record(session: SessionRow, userId: string, method: AttendanceRow['method'], recordedBy: string | null) {
  run(
    'INSERT OR IGNORE INTO attendances (session_id, user_id, method, scanned_at, recorded_by) VALUES (?, ?, ?, ?, ?)',
    session.id, userId, method, new Date().toISOString(), recordedBy,
  );
  notify(userId, 'xp', 'Pointage enregistré : +15 XP (présence + bonus inscrit).');
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const session = getLiveSession();
  if (!session) return NextResponse.json({ error: 'Aucune séance ouverte au pointage.' }, { status: 400 });

  if (body.manual) {
    try {
      const staff = await requireRole('admin');
      const userId = String(body.userId || '').toLowerCase();
      const target = one<{ full_name: string }>('SELECT full_name FROM profiles WHERE user_id = ?', userId);
      if (!target) return NextResponse.json({ error: 'Membre introuvable.' }, { status: 404 });
      const reg = one<{ user_id: string }>('SELECT user_id FROM registrations WHERE session_id = ? AND user_id = ? AND cancelled_at IS NULL', session.id, userId);
      if (!reg) return NextResponse.json({ error: `${target.full_name} n'est pas inscrit à cette séance.` }, { status: 400 });
      const done = one<AttendanceRow>('SELECT * FROM attendances WHERE session_id = ? AND user_id = ?', session.id, userId);
      if (done) return NextResponse.json({ error: `${target.full_name} a déjà pointé.` }, { status: 400 });
      record(session, userId, 'manual', staff.id);
      return NextResponse.json({ ok: true, name: target.full_name });
    } catch (e) {
      return NextResponse.json({ error: String(e) }, { status: (e as Error).message === 'FORBIDDEN' ? 403 : 401 });
    }
  }

  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ error: 'Connecte-toi pour pointer.' }, { status: 401 });
  const token = typeof body.token === 'string' ? body.token : '';
  const code = typeof body.code === 'string' ? body.code : '';
  const valid = token ? verifyQrToken(session, token) : code ? verifyQrCode(session, code) : false;
  if (!valid) return NextResponse.json({ error: 'Code expiré ou invalide : demande un nouveau QR au staff.' }, { status: 400 });

  const reg = one<{ user_id: string }>('SELECT user_id FROM registrations WHERE session_id = ? AND user_id = ? AND cancelled_at IS NULL', session.id, viewer.id);
  if (!reg) {
    run('INSERT INTO scan_attempts (session_id, user_id, reason, scanned_at) VALUES (?, ?, ?, ?)',
      session.id, viewer.id, 'non inscrit', new Date().toISOString());
    return NextResponse.json({ error: "Tu n'es pas inscrit à cette séance : va voir le staff." }, { status: 403 });
  }
  const done = one<AttendanceRow>('SELECT * FROM attendances WHERE session_id = ? AND user_id = ?', session.id, viewer.id);
  if (done) return NextResponse.json({ error: 'Tu as déjà pointé pour cette séance.', ok: true }, { status: 409 });
  record(session, viewer.id, token ? 'qr' : 'code', null);
  return NextResponse.json({ ok: true, xp: 15 });
}
