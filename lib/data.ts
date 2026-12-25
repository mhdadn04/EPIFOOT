export type RoleKey = 'membre' | 'president' | 'vp' | 'tech' | 'com';

export type Role = {
  label: string;
  admin: boolean;
  roles: boolean;
  pub: boolean;
  until?: string;
};

export type Member = {
  id: string;
  first: string;
  last: string;
  name: string;
  promo: string;
  parcours: string;
  pres: number;
  buts: number;
  passes: number;
  form: string;
  num: number;
  xp: number;
};

export type Session = {
  id: string;
  start: Date;
  end: Date;
  place: string;
  cap: number;
  inscrits: number;
  me?: boolean;
  cancelled?: boolean;
  moved?: boolean;
  movedTo?: string;
};

export const LOGO = '/assets/logo-dark.png';
export const NOW = new Date(2027, 0, 14, 15, 30);
export const H24 = 24 * 3600 * 1000;

export const ROLES: Record<RoleKey, Role> = {
  membre: { label: 'Membre', admin: false, roles: false, pub: false },
  president: { label: 'Président', admin: true, roles: true, pub: true },
  vp: { label: 'Vice-président', admin: true, roles: true, pub: true },
  tech: { label: 'Chargé tech', admin: true, roles: false, pub: true, until: '28/02/2027' },
  com: { label: 'Chargé com', admin: false, roles: false, pub: true },
};

export const ME: Record<RoleKey, string> = {
  membre: 'EPI-014',
  president: 'EPI-001',
  vp: 'EPI-002',
  tech: 'EPI-004',
  com: 'EPI-003',
};

const MEMBER_ROWS: [string, string, string, string, string, number, number, number, number, number, string][] = [
  ['EPI-001', 'Mohamed', 'ALASSANE', 'Tek 3', 'PGE', 18, 17, 0, 6, 9, 'ppppa'],
  ['EPI-002', 'Tehronne', 'TIGRI', 'Tek 3', 'PGE', 17, 15, 1, 11, 4, 'ppapp'],
  ['EPI-003', 'Godsave', 'ABALLO', 'Tek 2', 'PGE', 14, 12, 1, 2, 5, 'pappp'],
  ['EPI-004', 'Rayann', '', 'Tek 3', 'PGE', 15, 15, 0, 4, 6, 'ppppp'],
  ['EPI-007', 'Fiacre', 'HOUNSOU', 'Tek 1 PSE', 'PGE', 16, 16, 0, 14, 3, 'ppppp'],
  ['EPI-009', 'Brice', 'DOSSOU', 'Tek 2', 'BTP', 12, 10, 2, 7, 8, 'pappa'],
  ['EPI-011', 'Ange', 'KPADONOU', 'Tek 1 PSO', 'PGE', 9, 9, 0, 1, 2, 'xxppp'],
  ['EPI-014', 'Koffi', 'AGBO', 'Tek 2', 'PGE', 14, 12, 1, 5, 7, 'ppapp'],
  ['EPI-016', 'Yanis', 'ZINSOU', 'Master 1', 'PGE', 11, 8, 3, 3, 1, 'apapp'],
  ['EPI-019', 'Ismaël', 'SOULÉ', 'Tek 1 PSE', 'BTP', 13, 13, 0, 9, 2, 'ppppp'],
  ['EPI-022', 'Pierre', 'AHOUANDJINOU', 'Tek 3', 'PGE', 7, 5, 2, 0, 3, 'aapap'],
  ['EPI-025', 'Samuel', 'GBAGUIDI', 'Tek 2', 'BTP', 10, 10, 0, 2, 6, 'pxppp'],
];

export const MEMBERS: Member[] = MEMBER_ROWS.map(
  ([id, first, last, promo, parcours, pres, bonus, noshow, buts, passes, form]) => ({
    id,
    first,
    last,
    name: `${first} ${last}`.trim(),
    promo,
    parcours,
    pres,
    buts,
    passes,
    form,
    num: Number(id.slice(4)),
    xp: pres * 10 + bonus * 5 - noshow * 5 + buts * 3 + passes * 2,
  }),
);

const d = (day: number, h: number, min = 0) => new Date(2027, 0, day, h, min);

export const SESSIONS: Session[] = [
  { id: 'S-0412', start: d(14, 16), end: d(14, 17, 30), place: 'Terrain synthétique campus', cap: 30, inscrits: 22, me: true },
  { id: 'S-0413b', start: d(16, 15, 30), end: d(16, 17), place: "Stade de l'Amitié, terrain B", cap: 30, inscrits: 14, me: false, moved: true },
  { id: 'S-0413', start: d(17, 15, 30), end: d(17, 17), place: 'Terrain synthétique campus', cap: 30, inscrits: 0, cancelled: true, movedTo: 'S-0413b' },
  { id: 'S-0414', start: d(21, 16), end: d(21, 17, 30), place: 'Terrain synthétique campus', cap: 30, inscrits: 6, me: false },
  { id: 'S-0415', start: d(24, 15, 30), end: d(24, 17), place: 'Terrain synthétique campus', cap: 30, inscrits: 3, me: true },
];

export const GOALS: [string, string | null][] = [
  ['EPI-007', 'EPI-014'],
  ['EPI-002', 'EPI-004'],
  ['EPI-007', null],
  ['EPI-019', 'EPI-003'],
  ['EPI-009', 'EPI-002'],
  ['EPI-014', 'EPI-001'],
];

export const DAYS = ['DIM', 'LUN', 'MAR', 'MER', 'JEU', 'VEN', 'SAM'];
export const DAYS_L = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];

export const byId = (id: string) => MEMBERS.find((m) => m.id === id)!;
export const me = (role: RoleKey) => byId(ME[role]);
export const level = (xp: number) => ({ lvl: Math.floor(xp / 100) + 1, pct: xp % 100 });
export const rankOf = (m: { xp: number }, list: { xp: number }[] = MEMBERS) =>
  [...list].sort((a, b) => b.xp - a.xp).findIndex((x) => x.xp === m.xp) + 1;
export const sess = (id?: string) => SESSIONS.find((s) => s.id === id)!;
export const hm = (t: Date) => `${t.getHours()}h${String(t.getMinutes()).padStart(2, '0')}`;
export const dayLabel = (s: Session) => `${DAYS_L[s.start.getDay()]} ${s.start.getDate()}/01`;
export const locked = (s: Session) => s.start.getTime() - NOW.getTime() < H24;
