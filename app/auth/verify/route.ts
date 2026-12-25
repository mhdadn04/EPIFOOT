import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { consumeMagicToken, createLoginSession, isEpitechEmail, nextMemberCode, setSessionCookie } from '@/lib/auth';
import { one, run } from '@/lib/db';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const token = url.searchParams.get('token') || '';
  const email = consumeMagicToken(token);
  if (!email || !isEpitechEmail(email)) {
    return NextResponse.redirect(new URL('/login?error=lien-invalide', url.origin));
  }
  const existing = one<{ user_id: string }>('SELECT user_id FROM profiles WHERE email = ?', email);
  let userId: string;
  let isNew = false;
  if (existing) {
    userId = existing.user_id;
  } else {
    userId = randomUUID();
    isNew = true;
    const local = email.split('@')[0].split(/[._-]/).filter(Boolean);
    const first = local[0] || 'Membre';
    const last = local.slice(1).join(' ');
    const now = new Date().toISOString();
    run(
      `INSERT INTO profiles (user_id, member_code, first_name, last_name, full_name, email, rules_accepted_at, created_at)
       VALUES (?, ?, ?, ?, ?, ?, NULL, ?)`,
      userId, nextMemberCode(), first, last, `${first} ${last}`.trim(), email, now,
    );
  }
  const session = createLoginSession(userId);
  await setSessionCookie(session.token, session.expires);
  return NextResponse.redirect(new URL(isNew ? '/onboarding' : '/app/dashboard', url.origin));
}
