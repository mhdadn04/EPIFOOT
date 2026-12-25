import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { run } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const staff = await requireRole('pub');
    const body = await request.json().catch(() => ({}));
    const title = String(body.title || '').trim();
    const text = String(body.body || '').trim();
    if (!title || !text) return NextResponse.json({ error: 'Titre et texte requis.' }, { status: 400 });
    const status = body.status === 'draft' ? 'draft' : 'published';
    const now = new Date().toISOString();
    run('INSERT INTO posts (title, body, status, author_id, published_at, created_at) VALUES (?, ?, ?, ?, ?, ?)',
      title, text, status, staff.id, status === 'published' ? now : null, now);
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: (e as Error).message === 'FORBIDDEN' ? 403 : 401 });
  }
}

export async function PATCH(request: Request) {
  try {
    await requireRole('pub');
    const { id, status } = await request.json().catch(() => ({}));
    if (!['draft', 'published'].includes(status)) return NextResponse.json({ error: 'Statut invalide.' }, { status: 400 });
    run('UPDATE posts SET status = ?, published_at = ? WHERE id = ?',
      status, status === 'published' ? new Date().toISOString() : null, Number(id));
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: (e as Error).message === 'FORBIDDEN' ? 403 : 401 });
  }
}
