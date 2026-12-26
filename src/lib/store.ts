import { useSyncExternalStore } from 'react';
import { GROUPS, type WorkoutSet } from './timeline.ts';
import { REST_SEC, type Profile, type StrengthLog } from './plan.ts';
import type { Program } from './program.ts';
import { getExercise } from './exercises.ts';
import { LEVELS } from './level.ts';
import type { SyncData } from './sync.ts';

export interface Schedule {
  id: string;
  setId: string;
  startDate: string; // YYYY-MM-DD
  time: string; // HH:mm local
  repeatDays: number[]; // 1 = Mon … 7 = Sun, empty = once
  remindBeforeMin: number;
}

export interface SessionLog {
  id: string;
  setId: string;
  startedAt: string;
  finishedAt: string;
  roundsDone: number;
  roundsTotal: number;
}

export interface Settings {
  beep: boolean;
  voice: boolean;
  voiceLang: 'vi-VN' | 'en-US';
  volume: number;
  vibrate: boolean;
  wakeLock: boolean;
  /** Nghỉ giữa các set của buổi kháng lực. */
  restSec: number;
  /** Chỉ dùng cho hẹn giờ Tabata. */
  defaultPrepSec: number;
  remindBeforeMin: number;
  /** Tên gọi hiện ở tab Tôi, để trống cũng được. */
  userName: string;
  introDone: boolean;
  /** Hướng dẫn nào đã xem rồi, mỗi màn một cái, xem components/Tour.tsx. */
  tourPlan: boolean;
  tourHome: boolean;
  tourSession: boolean;
  tourSend: boolean;
  setsTourDone: boolean;
  lastBackupAt?: string;
}

export interface Data {
  version: 1;
  sets: WorkoutSet[];
  schedules: Schedule[];
  logs: SessionLog[];
  settings: Settings;
  /** Hai trường dưới có từ bản tập kháng lực; dữ liệu và file sao lưu cũ không có. */
  profile?: Profile;
  strength: StrengthLog[];
  /** Giáo án tự soạn; giáo án có sẵn nằm trong lib/program.ts. */
  programs: Program[];
}

// giữ tên cũ: đổi key là mất lịch sử tập của người đang dùng
const KEY = 'tabata:v1';
const now = () => new Date().toISOString();
/** randomUUID chỉ có trên HTTPS và localhost; mở bằng http://IP (dev --host, Tailscale) thì tự ghép. */
export const uid = () => crypto.randomUUID?.() ?? Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('');

const base = { builtIn: true, updatedAt: '' };
const seed = (): Data => ({
  version: 1,
  sets: [
    { ...base, id: 'classic', name: 'Tabata gốc 20/10', group: 'fullbody', workSec: 20, restSec: 10, rounds: 8, sets: 1, setRestSec: 60, prepSec: 10, moves: [] },
    { ...base, id: 'fullbody', name: 'Toàn thân đốt mỡ', group: 'fullbody', workSec: 20, restSec: 10, rounds: 8, sets: 4, setRestSec: 60, prepSec: 10, moves: ['Burpee', 'Squat nhảy', 'Leo núi', 'Plank chạm vai'] },
    { ...base, id: 'core8', name: "Bụng 8'", group: 'core', workSec: 30, restSec: 15, rounds: 5, sets: 2, setRestSec: 30, prepSec: 10, moves: ['Crunch', 'Plank', 'Leg raise'] },
    { ...base, id: 'legs', name: 'Chân & mông', group: 'legs', workSec: 40, restSec: 20, rounds: 4, sets: 3, setRestSec: 45, prepSec: 10, moves: ['Lunge', 'Squat', 'Glute bridge'] },
  ],
  schedules: [],
  logs: [],
  strength: [],
  programs: [],
  settings: { beep: true, voice: true, voiceLang: 'vi-VN', volume: 0.8, vibrate: true, wakeLock: true, restSec: REST_SEC, defaultPrepSec: 10, remindBeforeMin: 15, userName: '', introDone: false, tourPlan: false, tourHome: false, tourSession: false, tourSend: false, setsTourDone: false },
});

function load(): Data {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
    if (raw) {
      const d = JSON.parse(raw);
      if (isData(d)) return { ...d, strength: d.strength ?? [], programs: d.programs ?? [], settings: mergeSettings(d.settings) };
    }
  } catch {
    /* fall through to seed */
  }
  // keep data we can't read instead of letting the next save overwrite it with the seed
  if (raw) {
    try {
      localStorage.setItem(KEY + ':hong', raw);
    } catch {
      /* nothing more we can do */
    }
  }
  return seed();
}

/** Seed settings, overridden only by stored values of the same type. */
function mergeSettings(stored: object): Settings {
  const p = stored as Record<string, unknown>;
  const out: Record<string, unknown> = { ...seed().settings };
  for (const k in p) {
    if (k in out ? typeof p[k] === typeof out[k] : k === 'lastBackupAt' && typeof p[k] === 'string') out[k] = p[k];
  }
  return out as unknown as Settings;
}

let data: Data = load();
const listeners = new Set<() => void>();

function commit(next: Data) {
  data = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    alertOnce('Không lưu được dữ liệu trên máy này. Hãy xuất bản sao lưu.');
  }
  listeners.forEach((l) => l());
}

let warned = false;
function alertOnce(msg: string) {
  if (!warned) {
    warned = true;
    window.alert(msg);
  }
}

/** Gọi `l` sau mỗi lần dữ liệu đổi, trả về hàm ngừng nghe. */
export const onData = (l: () => void) => (listeners.add(l), () => { listeners.delete(l); });
export const useData = (): Data => useSyncExternalStore(onData, () => data);
export const getData = () => data;

export const actions = {
  saveSet(s: WorkoutSet) {
    const item = { ...s, builtIn: false, updatedAt: now() };
    const exists = data.sets.some((x) => x.id === s.id);
    commit({ ...data, sets: exists ? data.sets.map((x) => (x.id === s.id ? item : x)) : [...data.sets, item] });
  },
  deleteSet(id: string) {
    commit({ ...data, sets: data.sets.filter((x) => x.id !== id), schedules: data.schedules.filter((x) => x.setId !== id) });
  },
  saveSchedule(s: Schedule) {
    commit({ ...data, schedules: [...data.schedules.filter((x) => x.id !== s.id), s] });
  },
  deleteSchedule(id: string) {
    commit({ ...data, schedules: data.schedules.filter((x) => x.id !== id) });
  },
  log(l: SessionLog) {
    commit({ ...data, logs: [...data.logs, l].slice(-500) });
  },
  setProfile(profile: Profile) {
    commit({ ...data, profile });
  },
  /** Ghi sau mỗi set, nên thoát giữa chừng không mất phần đã tập. */
  saveStrength(l: StrengthLog) {
    commit({ ...data, strength: [...data.strength.filter((x) => x.id !== l.id), l].slice(-500) });
  },
  deleteStrength(id: string) {
    commit({ ...data, strength: data.strength.filter((x) => x.id !== id) });
  },
  saveProgram(g: Program) {
    commit({ ...data, programs: data.programs.some((x) => x.id === g.id) ? data.programs.map((x) => (x.id === g.id ? g : x)) : [...data.programs, g] });
  },
  deleteProgram(id: string) {
    commit({ ...data, programs: data.programs.filter((x) => x.id !== id) });
  },
  setSettings(p: Partial<Settings>) {
    commit({ ...data, settings: { ...data.settings, ...p } });
  },
  /** Thay phần được đồng bộ bằng bản đã ghép với tài khoản. */
  applySync({ userName, sets, ...d }: SyncData) {
    const next = { ...data, ...d, profile: d.profile, sets: [...data.sets.filter((s) => s.builtIn && !sets.some((x) => x.id === s.id)), ...sets], settings: { ...data.settings, userName } };
    if (!isData(next)) throw new Error('Dữ liệu trong tài khoản không đọc được, có thể app đang là bản cũ.');
    if (JSON.stringify(next) !== JSON.stringify(data)) commit(next);
  },
  /** Đăng xuất: bỏ phần thuộc tài khoản, giữ cài đặt của máy. */
  clearSynced() {
    commit({ ...seed(), settings: { ...data.settings, userName: '' } });
  },
  exportBackup(): Blob {
    commit({ ...data, settings: { ...data.settings, lastBackupAt: now() } });
    return new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  },
  /** Throws a Vietnamese message when the file is not a valid backup. */
  importBackup(text: string) {
    let d: unknown;
    try {
      d = JSON.parse(text);
    } catch {
      throw new Error('File không phải JSON.');
    }
    if (!isData(d)) throw new Error('File không phải bản sao lưu GymBub hợp lệ.');
    commit({ ...d, strength: d.strength ?? [], programs: d.programs ?? [], settings: mergeSettings(d.settings) });
  },
};

function num(v: unknown) {
  return typeof v === 'number' && Number.isFinite(v) && v >= 0;
}
function isSet(s: any): s is WorkoutSet {
  return s && typeof s.id === 'string' && typeof s.name === 'string' && Array.isArray(s.moves) && s.moves.every((m: unknown) => typeof m === 'string')
    && s.group in GROUPS
    && ['workSec', 'restSec', 'rounds', 'sets', 'setRestSec', 'prepSec'].every((k) => num(s[k])) && s.workSec >= 1 && s.rounds >= 1 && s.sets >= 1;
}
function isSchedule(s: any): s is Schedule {
  return s && typeof s.id === 'string' && typeof s.setId === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s.startDate)
    && /^\d{2}:\d{2}$/.test(s.time) && num(s.remindBeforeMin) && Array.isArray(s.repeatDays) && s.repeatDays.every((n: unknown) => typeof n === 'number' && n >= 1 && n <= 7);
}
function isReminder(r: any) {
  return r && /^\d{2}:\d{2}$/.test(r.time) && Array.isArray(r.days) && r.days.length > 0 && r.days.every((n: unknown) => Number.isInteger(n) && (n as number) >= 1 && (n as number) <= 7);
}
function isProfile(p: any): p is Profile {
  return p && Array.isArray(p.equip) && p.equip.every((e: unknown) => e === 'band' || e === 'dumbbell') && num(p.days) && p.days >= 1 && (p.program === undefined || typeof p.program === 'string')
    && (p.level === undefined || Object.hasOwn(LEVELS, p.level)) && (p.remind === undefined || isReminder(p.remind));
}
function isStrength(l: any): l is StrengthLog {
  const kg = (v: unknown) => v === undefined || num(v);
  return l && typeof l.id === 'string' && typeof l.day === 'string' && /^[A-Z]$/.test(l.day) && (l.program === undefined || typeof l.program === 'string') && !Number.isNaN(Date.parse(l.startedAt)) && Array.isArray(l.items)
    && l.items.every((i: any) => i && typeof i.slot === 'string' && typeof i.slug === 'string' && num(i.sets) && num(i.target) && kg(i.kg)
      && Array.isArray(i.done) && i.done.every((d: any) => d && num(d.n) && kg(d.kg)));
}
function isProgram(g: any): g is Program {
  const atLeast1 = (v: unknown) => num(v) && (v as number) >= 1;
  return g && ['id', 'name', 'note'].every((k) => typeof g[k] === 'string') && atLeast1(g.weeks) && atLeast1(g.perWeek)
    && Array.isArray(g.days) && g.days.length > 0
    && g.days.every((d: any) => d && typeof d.title === 'string' && Array.isArray(d.moves) && d.moves.length > 0
      && d.moves.every((m: any) => m && getExercise(m.slug) && atLeast1(m.sets) && atLeast1(m.target)));
}
function isData(d: any): d is Data {
  return d && d.version === 1 && Array.isArray(d.sets) && d.sets.every(isSet) && Array.isArray(d.schedules) && d.schedules.every(isSchedule)
    && Array.isArray(d.logs) && typeof d.settings === 'object' && d.settings !== null
    && (d.profile === undefined || isProfile(d.profile)) && (d.strength === undefined || (Array.isArray(d.strength) && d.strength.every(isStrength)))
    && (d.programs === undefined || (Array.isArray(d.programs) && d.programs.every(isProgram)));
}

/** Unsaved builder form used by "Chạy thử" (route #/run/draft), keyed by the builder route so going back restores it. */
let draft: { route: string; set: WorkoutSet } | null = null;
export const setDraft = (route: string, set: WorkoutSet) => (draft = { route, set });
export const peekDraft = (route: string) => (draft?.route === route ? draft.set : undefined);
export const clearDraft = () => (draft = null);
export const findSet = (id: string) =>
  (id === 'draft' ? draft && { ...draft.set, id: 'draft', name: draft.set.name.trim() || 'Chạy thử' } : data.sets.find((s) => s.id === id)) ?? undefined;
