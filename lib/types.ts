export type { Viewer } from './auth';
export type { MemberStats } from './queries';
export type { RoleKey } from './data';

export type SessionView = {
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
  inscrits: number;
  presents: number;
  meInscrit: boolean;
  mePresent: boolean;
};

export type GoalView = {
  id: number;
  session_id: string;
  scorer_id: string;
  assist_id: string | null;
  created_at: string;
  scorer_name: string;
  assist_name: string | null;
};

export type PostView = {
  id: number;
  title: string;
  body: string;
  image_url: string | null;
  status: 'draft' | 'published';
  author_id: string | null;
  published_at: string | null;
  created_at: string;
};

export type NotificationView = {
  id: number;
  user_id: string;
  kind: string;
  payload: string;
  read_at: string | null;
  created_at: string;
};

export type SlotRow = {
  id: number;
  weekday: number;
  start_time: string;
  end_time: string;
  place: string;
  capacity: number;
  active: number;
};

export type RoleAssignment = {
  user_id: string;
  role: import('./data').RoleKey;
  granted_by: string | null;
  starts_at: string;
  expires_at: string | null;
  full_name: string;
  member_code: string;
};

export type HistoryRow = {
  session_id: string;
  starts_at: string;
  present: number;
  buts: number;
  passes: number;
  xp: number;
};

export type ClubStats = {
  membres: number;
  seances: number;
  buts: number;
};

export type VitrineData = {
  stats: import('./queries').MemberStats[];
  sessions: SessionView[];
  goals: GoalView[];
  posts: PostView[];
  clubStats: ClubStats;
};

export type ClubData = VitrineData & {
  viewer: import('./auth').Viewer;
  notifications: NotificationView[];
  slots: SlotRow[];
  roleAssignments: RoleAssignment[];
  history: HistoryRow[];
};
