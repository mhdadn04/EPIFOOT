import { one, run, table, type AttendanceRow, type GoalRow, type NotificationRow, type PostRow, type ProfileRow, type SessionRow } from './db';

export type MemberStats = {
  id: string;
  code: string;
  name: string;
  firstName: string;
  lastName: string;
  promo: string;
  parcours: string;
  form: string;
  pres: number;
  buts: number;
  passes: number;
  xp: number;
  num: number;
  absences: number;
};

export type SessionView = SessionRow & {
  inscrits: number;
  presents: number;
  meInscrit: boolean;
  mePresent: boolean;
};

export function statsForAll(userId?: string): MemberStats[] {
  const profiles = table<ProfileRow>('SELECT * FROM profiles ORDER BY member_code');
  const attendanceRows = table<AttendanceRow>('SELECT * FROM attendances');
  const goalRows = table<GoalRow>('SELECT * FROM goals');
  const closedIds = new Set(table<{ id: string }>("SELECT id FROM sessions WHERE status = 'closed'").map((s) => s.id));
  const regRows = table<{ session_id: string; user_id: string }>(
    'SELECT session_id, user_id FROM registrations WHERE cancelled_at IS NULL',
  );

  const presByUser = new Map<string, number>();
  for (const a of attendanceRows) presByUser.set(a.user_id, (presByUser.get(a.user_id) ?? 0) + 1);
  const butsByUser = new Map<string, number>();
  const passesByUser = new Map<string, number>();
  for (const g of goalRows) {
    butsByUser.set(g.scorer_id, (butsByUser.get(g.scorer_id) ?? 0) + 1);
    if (g.assist_id) passesByUser.set(g.assist_id, (passesByUser.get(g.assist_id) ?? 0) + 1);
  }
  const regSet = new Set(regRows.map((r) => `${r.session_id}:${r.user_id}`));
  const attSet = new Set(attendanceRows.map((a) => `${a.session_id}:${a.user_id}`));
  const noshowByUser = new Map<string, number>();
  for (const key of regSet) {
    if (attSet.has(key)) continue;
    const [sid, uid] = key.split(':');
    if (closedIds.has(sid)) noshowByUser.set(uid, (noshowByUser.get(uid) ?? 0) + 1);
  }

  return profiles.map((p) => {
    const pres = p.base_pres + (presByUser.get(p.user_id) ?? 0);
    const buts = p.base_buts + (butsByUser.get(p.user_id) ?? 0);
    const passes = p.base_passes + (passesByUser.get(p.user_id) ?? 0);
    const absences = p.base_absences + (noshowByUser.get(p.user_id) ?? 0);
    const xp = pres * 15 - absences * 5 + buts * 3 + passes * 2;
    return {
      id: p.user_id,
      code: p.member_code,
      name: p.full_name,
      firstName: p.first_name,
      lastName: p.last_name,
      promo: p.promo ?? '',
      parcours: p.parcours ?? '',
      form: p.form,
      pres,
      buts,
      passes,
      xp,
      num: Number(p.member_code.slice(4)) || 0,
      absences,
    };
  }).sort((a, b) => a.code.localeCompare(b.code));
}

export function getSessions(userId?: string): SessionView[] {
  const rows = table<SessionRow>('SELECT * FROM sessions ORDER BY starts_at');
  const counts = table<{ session_id: string; inscrits: number }>(
    'SELECT session_id, COUNT(*) AS inscrits FROM registrations WHERE cancelled_at IS NULL GROUP BY session_id',
  );
  const pres = table<{ session_id: string; presents: number }>(
    'SELECT session_id, COUNT(*) AS presents FROM attendances GROUP BY session_id',
  );
  const myRegs = new Set(userId
    ? table<{ session_id: string }>('SELECT session_id FROM registrations WHERE user_id = ? AND cancelled_at IS NULL', userId).map((r) => r.session_id)
    : []);
  const myAtt = new Set(userId
    ? table<{ session_id: string }>('SELECT session_id FROM attendances WHERE user_id = ?', userId).map((r) => r.session_id)
    : []);
  const cMap = new Map(counts.map((c) => [c.session_id, c.inscrits]));
  const pMap = new Map(pres.map((p) => [p.session_id, p.presents]));
  return rows.map((s) => ({
    ...s,
    inscrits: cMap.get(s.id) ?? 0,
    presents: pMap.get(s.id) ?? 0,
    meInscrit: myRegs.has(s.id),
    mePresent: myAtt.has(s.id),
  }));
}

export function getGoals(sessionId?: string) {
  return sessionId
    ? table<GoalRow & { scorer_name: string; assist_name: string | null }>(
        `SELECT g.*, s.full_name AS scorer_name, a.full_name AS assist_name
         FROM goals g JOIN profiles s ON s.user_id = g.scorer_id
         LEFT JOIN profiles a ON a.user_id = g.assist_id
         WHERE g.session_id = ? ORDER BY g.id`, sessionId,
      )
    : table<GoalRow & { scorer_name: string; assist_name: string | null }>(
        `SELECT g.*, s.full_name AS scorer_name, a.full_name AS assist_name
         FROM goals g JOIN profiles s ON s.user_id = g.scorer_id
         LEFT JOIN profiles a ON a.user_id = g.assist_id ORDER BY g.id`,
      );
}

export function getPosts(publishedOnly = false) {
  return publishedOnly
    ? table<PostRow>("SELECT * FROM posts WHERE status = 'published' ORDER BY published_at DESC")
    : table<PostRow>('SELECT * FROM posts ORDER BY created_at DESC');
}

export function getNotifications(userId: string) {
  return table<NotificationRow>('SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 30', userId);
}

export function notify(userId: string, kind: string, payload: string) {
  run('INSERT INTO notifications (user_id, kind, payload, created_at) VALUES (?, ?, ?, ?)',
    userId, kind, payload, new Date().toISOString());
}

export function getClubStats() {
  return {
    membres: (one<{ n: number }>('SELECT COUNT(*) AS n FROM profiles')?.n ?? 0),
    seances: 18 + (one<{ n: number }>("SELECT COUNT(*) AS n FROM sessions WHERE status = 'closed'")?.n ?? 0),
    buts: (one<{ n: number }>('SELECT COUNT(*) AS n FROM goals')?.n ?? 0),
  };
}

export function getSession(id: string): SessionRow | undefined {
  return one<SessionRow>('SELECT * FROM sessions WHERE id = ?', id);
}

export function getMyHistory(userId: string) {
  return table<{ session_id: string; starts_at: string; present: number; buts: number; passes: number; xp: number }>(
    `SELECT s.id AS session_id, s.starts_at,
       CASE WHEN a.user_id IS NULL THEN 0 ELSE 1 END AS present,
       (SELECT COUNT(*) FROM goals g WHERE g.session_id = s.id AND g.scorer_id = ?) AS buts,
       (SELECT COUNT(*) FROM goals g WHERE g.session_id = s.id AND g.assist_id = ?) AS passes,
       CASE WHEN a.user_id IS NULL THEN 0
         ELSE 15
           + (SELECT COUNT(*) FROM goals g WHERE g.session_id = s.id AND g.scorer_id = ?) * 3
           + (SELECT COUNT(*) FROM goals g WHERE g.session_id = s.id AND g.assist_id = ?) * 2
       END AS xp
     FROM sessions s
     LEFT JOIN attendances a ON a.session_id = s.id AND a.user_id = ?
     WHERE s.status = 'closed' OR a.user_id IS NOT NULL
     ORDER BY s.starts_at DESC`,
    userId, userId, userId, userId, userId,
  );
}
