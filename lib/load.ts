import { table } from './db';
import type { Viewer } from './auth';
import { getClubStats, getGoals, getMyHistory, getNotifications, getPosts, getSessions, statsForAll } from './queries';
import type { ClubData, RoleAssignment, SlotRow, VitrineData } from './types';

export type { ClubData, RoleAssignment, SlotRow, VitrineData };

export function loadVitrine(viewer?: Viewer | null): VitrineData {
  return {
    stats: statsForAll(viewer?.id),
    sessions: getSessions(viewer?.id),
    goals: getGoals(),
    posts: getPosts(true),
    clubStats: getClubStats(),
  };
}

export function loadClubData(viewer: Viewer): ClubData {
  return {
    ...loadVitrine(viewer),
    viewer,
    notifications: getNotifications(viewer.id),
    slots: table<SlotRow>('SELECT * FROM slots WHERE active = 1 ORDER BY weekday'),
    roleAssignments: table<RoleAssignment>(
      'SELECT r.*, p.full_name, p.member_code FROM roles r JOIN profiles p ON p.user_id = r.user_id ORDER BY p.member_code',
    ),
    history: getMyHistory(viewer.id),
  };
}
