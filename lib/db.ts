import { DatabaseSync } from 'node:sqlite';
import { randomBytes, randomUUID } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { GOALS, ME, MEMBERS, ROLES, SESSIONS, type RoleKey } from './data';

export type ProfileRow = {
  user_id: string;
  member_code: string;
  first_name: string;
  last_name: string;
  full_name: string;
  email: string | null;
  whatsapp: string | null;
  promo: string | null;
  parcours: string | null;
  form: string;
  base_pres: number;
  base_buts: number;
  base_passes: number;
  base_absences: number;
  rules_accepted_at: string | null;
  created_at: string;
};

export type RoleRow = {
  user_id: string;
  role: RoleKey;
  granted_by: string | null;
  starts_at: string;
  expires_at: string | null;
};

export type SessionRow = {
  id: string;
  slot_id: number | null;
  kind: string;
  starts_at: string;
  ends_at: string;
  place: string;
  capacity: number;
  status: 'open' | 'live' | 'closed' | 'cancelled';
  cancel_reason: string | null;
  moved_to_session_id: string | null;
  qr_secret: string;
};

export type AttendanceRow = {
  session_id: string;
  user_id: string;
  method: 'qr' | 'code' | 'manual';
  scanned_at: string;
  recorded_by: string | null;
};

export type GoalRow = {
  id: number;
  session_id: string;
  scorer_id: string;
  assist_id: string | null;
  created_at: string;
};

export type PostRow = {
  id: number;
  title: string;
  body: string;
  image_url: string | null;
  status: 'draft' | 'published';
  author_id: string | null;
  published_at: string | null;
  created_at: string;
};

export type NotificationRow = {
  id: number;
  user_id: string;
  kind: string;
  payload: string;
  read_at: string | null;
  created_at: string;
};

let instance: DatabaseSync | null = null;

export function db(): DatabaseSync {
  if (instance) return instance;
  const path = process.env.EPIFOOT_DB_PATH || join(process.cwd(), 'data', 'epifoot.db');
  mkdirSync(dirname(path), { recursive: true });
  const conn = new DatabaseSync(path);
  conn.exec('PRAGMA foreign_keys = ON');
  conn.exec(`
    CREATE TABLE IF NOT EXISTS profiles (
      user_id TEXT PRIMARY KEY,
      member_code TEXT UNIQUE NOT NULL,
      first_name TEXT NOT NULL,
      last_name TEXT NOT NULL DEFAULT '',
      full_name TEXT NOT NULL,
      email TEXT UNIQUE,
      whatsapp TEXT,
      promo TEXT,
      parcours TEXT,
      form TEXT NOT NULL DEFAULT '',
      base_pres INTEGER NOT NULL DEFAULT 0,
      base_buts INTEGER NOT NULL DEFAULT 0,
      base_passes INTEGER NOT NULL DEFAULT 0,
      base_absences INTEGER NOT NULL DEFAULT 0,
      rules_accepted_at TEXT,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS roles (
      user_id TEXT PRIMARY KEY REFERENCES profiles(user_id) ON DELETE CASCADE,
      role TEXT NOT NULL,
      granted_by TEXT,
      starts_at TEXT NOT NULL,
      expires_at TEXT
    );
    CREATE TABLE IF NOT EXISTS auth_tokens (
      token TEXT PRIMARY KEY,
      email TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      used_at TEXT
    );
    CREATE TABLE IF NOT EXISTS login_sessions (
      token TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES profiles(user_id) ON DELETE CASCADE,
      expires_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS slots (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      weekday INTEGER NOT NULL,
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL,
      place TEXT NOT NULL,
      capacity INTEGER NOT NULL DEFAULT 30,
      active INTEGER NOT NULL DEFAULT 1
    );
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      slot_id INTEGER REFERENCES slots(id),
      kind TEXT NOT NULL DEFAULT 'Entraînement',
      starts_at TEXT NOT NULL,
      ends_at TEXT NOT NULL,
      place TEXT NOT NULL,
      capacity INTEGER NOT NULL DEFAULT 30,
      status TEXT NOT NULL DEFAULT 'open',
      cancel_reason TEXT,
      moved_to_session_id TEXT REFERENCES sessions(id),
      qr_secret TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS registrations (
      session_id TEXT NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
      user_id TEXT NOT NULL REFERENCES profiles(user_id) ON DELETE CASCADE,
      created_at TEXT NOT NULL,
      cancelled_at TEXT,
      PRIMARY KEY (session_id, user_id)
    );
    CREATE TABLE IF NOT EXISTS attendances (
      session_id TEXT NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
      user_id TEXT NOT NULL REFERENCES profiles(user_id) ON DELETE CASCADE,
      method TEXT NOT NULL,
      scanned_at TEXT NOT NULL,
      recorded_by TEXT,
      PRIMARY KEY (session_id, user_id)
    );
    CREATE TABLE IF NOT EXISTS scan_attempts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id TEXT NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
      user_id TEXT NOT NULL REFERENCES profiles(user_id) ON DELETE CASCADE,
      reason TEXT NOT NULL,
      scanned_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS goals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id TEXT NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
      scorer_id TEXT NOT NULL REFERENCES profiles(user_id),
      assist_id TEXT REFERENCES profiles(user_id),
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      image_url TEXT,
      status TEXT NOT NULL DEFAULT 'draft',
      author_id TEXT REFERENCES profiles(user_id),
      published_at TEXT,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL REFERENCES profiles(user_id) ON DELETE CASCADE,
      kind TEXT NOT NULL,
      payload TEXT NOT NULL,
      read_at TEXT,
      created_at TEXT NOT NULL
    );
  `);
  instance = conn;
  seed(conn);
  return conn;
}

function seed(conn: DatabaseSync) {
  const count = conn.prepare('SELECT COUNT(*) AS n FROM profiles').get() as { n: number };
  if (count.n > 0) return;

  const now = new Date().toISOString();
  const roleByCode = Object.fromEntries(Object.entries(ME).map(([k, v]) => [v, k as RoleKey]));
  const insertProfile = conn.prepare(`
    INSERT INTO profiles (user_id, member_code, first_name, last_name, full_name, email, whatsapp, promo, parcours, form, base_pres, base_buts, base_passes, rules_accepted_at, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertRole = conn.prepare(`
    INSERT INTO roles (user_id, role, granted_by, starts_at, expires_at) VALUES (?, ?, ?, ?, ?)
  `);
  const liveButs = new Map<string, number>();
  const livePasses = new Map<string, number>();
  for (const [b, p] of GOALS) {
    liveButs.set(b.toLowerCase(), (liveButs.get(b.toLowerCase()) ?? 0) + 1);
    if (p) livePasses.set(p.toLowerCase(), (livePasses.get(p.toLowerCase()) ?? 0) + 1);
  }
  const livePres = new Set(MEMBERS.slice(0, 5).map((m) => m.id.toLowerCase()));
  conn.exec('BEGIN');
  for (const m of MEMBERS) {
    const uid = m.id.toLowerCase();
    insertProfile.run(
      uid, m.id, m.first, m.last, m.name,
      `${m.first.toLowerCase().replace(/[^a-z]/g, '')}.${m.last.toLowerCase().replace(/[^a-z]/g, '') || 'membre'}@epitech.eu`,
      null, m.promo, m.parcours, m.form,
      m.pres - (livePres.has(uid) ? 1 : 0),
      m.buts - (liveButs.get(uid) ?? 0),
      m.passes - (livePasses.get(uid) ?? 0),
      now, now,
    );
    const role = roleByCode[m.id];
    if (role && role !== 'membre') {
      insertRole.run(uid, role, null, now, role === 'tech' ? '2027-02-28T23:59:59.000Z' : null);
    }
  }

  const insertSlot = conn.prepare('INSERT INTO slots (weekday, start_time, end_time, place, capacity, active) VALUES (?, ?, ?, ?, ?, 1)');
  insertSlot.run(4, '16:00', '17:30', 'Terrain synthétique campus', 30);
  insertSlot.run(0, '15:30', '17:00', 'Terrain synthétique campus', 30);

  const insertSession = conn.prepare(`
    INSERT INTO sessions (id, slot_id, kind, starts_at, ends_at, place, capacity, status, cancel_reason, moved_to_session_id, qr_secret)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const [i, s] of SESSIONS.entries()) {
    const status = s.cancelled ? 'cancelled' : s.id === 'S-0412' ? 'live' : 'open';
    insertSession.run(
      s.id, i < 2 ? 1 : null, s.moved ? 'Entraînement' : 'Entraînement',
      s.start.toISOString(), s.end.toISOString(), s.place, s.cap,
      status, s.cancelled ? 'Terrain indisponible.' : null, s.movedTo ?? null,
      randomBytes(32).toString('hex'),
    );
  }

  const insertReg = conn.prepare('INSERT INTO registrations (session_id, user_id, created_at) VALUES (?, ?, ?)');
  for (const m of MEMBERS) insertReg.run('S-0412', m.id.toLowerCase(), now);

  const insertAtt = conn.prepare('INSERT INTO attendances (session_id, user_id, method, scanned_at, recorded_by) VALUES (?, ?, ?, ?, ?)');
  for (const m of MEMBERS.slice(0, 5)) insertAtt.run('S-0412', m.id.toLowerCase(), 'qr', now, null);

  const insertGoal = conn.prepare('INSERT INTO goals (session_id, scorer_id, assist_id, created_at) VALUES (?, ?, ?, ?)');
  for (const [scorer, assist] of GOALS) insertGoal.run('S-0412', scorer.toLowerCase(), assist?.toLowerCase() ?? null, now);

  const insertPost = conn.prepare('INSERT INTO posts (title, body, image_url, status, author_id, published_at, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)');
  insertPost.run('Reprise après les fêtes', 'Retour sur le terrain jeudi. Inscris-toi depuis ton espace, au plus tard la veille.', null, 'published', 'epi-003', '2027-01-10T10:00:00.000Z', '2027-01-10T10:00:00.000Z');
  insertPost.run('Fiacre meilleur buteur de la phase aller', '14 buts en 16 séances. Qui va le rattraper ?', null, 'published', 'epi-003', '2026-12-18T10:00:00.000Z', '2026-12-18T10:00:00.000Z');
  insertPost.run('Le Classico est programmé', 'Tek 2 contre Tek 3 le 30 janvier.', null, 'published', 'epi-003', '2026-12-02T10:00:00.000Z', '2026-12-02T10:00:00.000Z');
  insertPost.run('Photos du tournoi inter-promos', '', null, 'draft', 'epi-003', null, now);

  const insertNotif = conn.prepare('INSERT INTO notifications (user_id, kind, payload, created_at) VALUES (?, ?, ?, ?)');
  insertNotif.run('epi-014', 'reminder', 'La séance commence dans 30 min (16h00, terrain campus). Crampons !', now);
  insertNotif.run('epi-014', 'moved', 'Dimanche 17/01 annulée, reprogrammée samedi 16/01 à 15h30.', now);
  insertNotif.run('epi-014', 'xp', '+3 XP : ton but de dimanche a été enregistré.', now);

  conn.exec('COMMIT');
}

export function newId() {
  return randomUUID();
}

export function withActiveRole<T>(user: { role: RoleKey; expires_at: string | null }): RoleKey {
  if (user.expires_at && new Date(user.expires_at).getTime() <= Date.now()) return 'membre';
  return user.role;
}

export function table<T>(sql: string, ...params: (string | number | null)[]): T[] {
  return db().prepare(sql).all(...params).map((row) => ({ ...row })) as T[];
}

export function one<T>(sql: string, ...params: (string | number | null)[]): T | undefined {
  const row = db().prepare(sql).get(...params);
  return row ? ({ ...row } as T) : undefined;
}

export function run(sql: string, ...params: (string | number | null)[]) {
  return db().prepare(sql).run(...params);
}
