import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { table } from '@/lib/db';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireRole('admin');
    const { id } = await params;
    const scans = table<{ user_id: string; method: string; scanned_at: string; recorded_by: string | null }>(
      'SELECT user_id, method, scanned_at, recorded_by FROM attendances WHERE session_id = ?', id,
    );
    const registrations = table<{ user_id: string; cancelled_at: string | null }>(
      'SELECT user_id, cancelled_at FROM registrations WHERE session_id = ?', id,
    );
    return NextResponse.json({ scans, registrations });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: (e as Error).message === 'FORBIDDEN' ? 403 : 401 });
  }
}
