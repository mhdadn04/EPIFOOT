import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { one, run, table, type RoleRow } from '@/lib/db';

export async function POST(request: Request) {
  try {
    await requireRole('roles');
    const { userId, role, expiresAt } = await request.json().catch(() => ({}));
    if (!['membre', 'president', 'vp', 'tech', 'com'].includes(role)) {
      return NextResponse.json({ error: 'Rôle invalide.' }, { status: 400 });
    }
    const target = one<{ user_id: string }>('SELECT user_id FROM profiles WHERE user_id = ?', String(userId || '').toLowerCase());
    if (!target) return NextResponse.json({ error: 'Membre introuvable.' }, { status: 404 });
    const uid = target.user_id;
    const current = one<RoleRow>('SELECT * FROM roles WHERE user_id = ?', uid);
    if (current?.role === 'president' && role !== 'president' && !current.expires_at) {
      const presidents = table<{ user_id: string }>("SELECT user_id FROM roles WHERE role = 'president' AND (expires_at IS NULL OR expires_at > ?)", new Date().toISOString());
      if (presidents.length <= 1) return NextResponse.json({ error: 'Il doit toujours rester au moins un président actif.' }, { status: 400 });
    }
    const now = new Date().toISOString();
    if (role === 'membre') {
      run('DELETE FROM roles WHERE user_id = ?', uid);
    } else {
      run('INSERT OR REPLACE INTO roles (user_id, role, granted_by, starts_at, expires_at) VALUES (?, ?, ?, ?, ?)',
        uid, role, (await requireRole('roles')).id, now, expiresAt ? new Date(expiresAt).toISOString() : null);
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: (e as Error).message === 'FORBIDDEN' ? 403 : 401 });
  }
}
