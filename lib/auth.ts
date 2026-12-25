import { cookies } from 'next/headers';
import { randomBytes } from 'node:crypto';
import { one, run, table, withActiveRole, type ProfileRow, type RoleRow } from './db';
import type { RoleKey } from './data';

export const SESSION_COOKIE = 'epifoot_session';
const SESSION_DAYS = 30;
const TOKEN_MINUTES = 30;

export type Viewer = {
  id: string;
  memberCode: string;
  firstName: string;
  lastName: string;
  name: string;
  email: string;
  whatsapp: string | null;
  promo: string | null;
  parcours: string | null;
  form: string;
  rulesAccepted: boolean;
  role: RoleKey;
  roleUntil: string | null;
};

export function isEpitechEmail(email: string) {
  return /^[^\s@]+@epitech\.eu$/i.test(email.trim());
}

export function createMagicToken(email: string) {
  const token = randomBytes(32).toString('hex');
  const expires = new Date(Date.now() + TOKEN_MINUTES * 60000).toISOString();
  run('INSERT INTO auth_tokens (token, email, expires_at) VALUES (?, ?, ?)', token, email.trim().toLowerCase(), expires);
  return { token, expires };
}

export function consumeMagicToken(token: string): string | null {
  const row = one<{ email: string; expires_at: string; used_at: string | null }>(
    'SELECT email, expires_at, used_at FROM auth_tokens WHERE token = ?', token,
  );
  if (!row || row.used_at || new Date(row.expires_at).getTime() <= Date.now()) return null;
  run('UPDATE auth_tokens SET used_at = ? WHERE token = ?', new Date().toISOString(), token);
  return row.email;
}

export function createLoginSession(userId: string) {
  const token = randomBytes(32).toString('hex');
  const expires = new Date(Date.now() + SESSION_DAYS * 86400000).toISOString();
  run('INSERT INTO login_sessions (token, user_id, expires_at) VALUES (?, ?, ?)', token, userId, expires);
  return { token, expires };
}

export async function setSessionCookie(token: string, expires: string) {
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.VERCEL === '1' || Boolean(process.env.NEXT_PUBLIC_APP_URL?.startsWith('https://')),
    path: '/',
    expires: new Date(expires),
  });
}

export async function clearSessionCookie() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) run('DELETE FROM login_sessions WHERE token = ?', token);
  store.delete(SESSION_COOKIE);
}

export async function getViewer(): Promise<Viewer | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const row = one<{ user_id: string; expires_at: string }>(
    'SELECT user_id, expires_at FROM login_sessions WHERE token = ?', token,
  );
  if (!row || new Date(row.expires_at).getTime() <= Date.now()) return null;
  const p = one<ProfileRow>('SELECT * FROM profiles WHERE user_id = ?', row.user_id);
  if (!p) return null;
  const r = one<RoleRow>('SELECT * FROM roles WHERE user_id = ?', p.user_id);
  const role = r ? withActiveRole(r) : 'membre';
  return {
    id: p.user_id,
    memberCode: p.member_code,
    firstName: p.first_name,
    lastName: p.last_name,
    name: p.full_name,
    email: p.email ?? '',
    whatsapp: p.whatsapp,
    promo: p.promo,
    parcours: p.parcours,
    form: p.form,
    rulesAccepted: Boolean(p.rules_accepted_at),
    role,
    roleUntil: r?.expires_at ?? null,
  };
}

export function getMemberCodes(): string[] {
  return table<{ member_code: string }>('SELECT member_code FROM profiles ORDER BY member_code').map((r) => r.member_code);
}

export function nextMemberCode() {
  const codes = getMemberCodes();
  let n = 1;
  while (codes.includes(`EPI-${String(n).padStart(3, '0')}`)) n++;
  return `EPI-${String(n).padStart(3, '0')}`;
}

export async function requireViewer(): Promise<Viewer> {
  const viewer = await getViewer();
  if (!viewer) throw new Error('UNAUTHENTICATED');
  return viewer;
}

export async function requireRole(flag: 'admin' | 'roles' | 'pub'): Promise<Viewer> {
  const viewer = await requireViewer();
  const roleRow = one<RoleRow>('SELECT * FROM roles WHERE user_id = ?', viewer.id);
  const role = roleRow ? withActiveRole(roleRow) : 'membre';
  const roleDef = {
    membre: { admin: false, roles: false, pub: false },
    president: { admin: true, roles: true, pub: true },
    vp: { admin: true, roles: true, pub: true },
    tech: { admin: true, roles: false, pub: true },
    com: { admin: false, roles: false, pub: true },
  }[role];
  if (!roleDef[flag]) throw new Error('FORBIDDEN');
  return viewer;
}
