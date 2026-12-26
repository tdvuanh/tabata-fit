import type { Data, SessionLog } from './store.ts';
import type { Profile, StrengthLog } from './plan.ts';
import type { Program } from './program.ts';
import type { WorkoutSet } from './timeline.ts';

/** Phần được lưu vào tài khoản. Âm thanh, hướng dẫn đã xem và lịch nhắc là của từng máy. */
export interface SyncData {
  profile?: Profile;
  userName: string;
  strength: StrengthLog[];
  logs: SessionLog[];
  programs: Program[];
  sets: WorkoutSet[];
}

export const pickSync = (d: Data): SyncData => ({
  profile: d.profile, userName: d.settings.userName, strength: d.strength, logs: d.logs, programs: d.programs, sets: d.sets.filter((s) => !s.builtIn),
});

/** Máy có hồ sơ hoặc buổi tập, tức là đã dùng app rồi. */
export const hasData = (d: Data) => {
  const s = pickSync(d);
  return !!s.profile || [s.strength, s.logs, s.programs, s.sets].some((l) => l.length > 0);
};

export const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** Bên nào sửa so với lần đồng bộ trước thì lấy bên đó; cả hai cùng sửa thì lấy máy này, trừ khi máy này xoá. */
function pick<T>(base: T | undefined, mine: T | undefined, theirs: T | undefined): T | undefined {
  if (same(mine, base)) return theirs;
  if (mine !== undefined) return mine;
  return same(theirs, base) ? undefined : theirs;
}

function mergeList<T extends { id: string }>(base: T[], mine: T[], theirs: T[]): T[] {
  const [b, m, t] = [base, mine, theirs].map((l) => new Map(l.map((x) => [x.id, x])));
  return [...new Set([...t.keys(), ...m.keys()])].flatMap((id) => pick(b.get(id), m.get(id), t.get(id)) ?? []);
}

// app giữ 500 buổi gần nhất, xem store.ts
const byTime = <T extends { startedAt: string }>(l: T[]) => l.sort((a, b) => Date.parse(a.startedAt) - Date.parse(b.startedAt)).slice(-500);

/** `base` là bản của lần đồng bộ trước, nhờ nó mới phân biệt được "máy kia xoá" với "máy này vừa thêm". */
export function mergeSync(base: SyncData | undefined, mine: SyncData, theirs: SyncData): SyncData {
  const list = <K extends 'strength' | 'logs' | 'programs' | 'sets'>(k: K) => mergeList<{ id: string }>(base?.[k] ?? [], mine[k], theirs[k]) as SyncData[K];
  return {
    // máy mới đăng nhập lần đầu: hồ sơ trong tài khoản đáng tin hơn hồ sơ vừa trả lời vội
    profile: base ? pick(base.profile, mine.profile, theirs.profile) : theirs.profile ?? mine.profile,
    userName: (base ? pick(base.userName, mine.userName, theirs.userName) : theirs.userName || mine.userName) ?? '',
    strength: byTime(list('strength')), logs: byTime(list('logs')), programs: list('programs'), sets: list('sets'),
  };
}
