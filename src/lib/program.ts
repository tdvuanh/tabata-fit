// Giáo án kháng lực: vài buổi xoay vòng trong nhiều tuần. Bài tự chọn theo nhóm động tác (slot) hoặc người tập tự soạn (slug).
import { isTimed, nextItem, setsDone, type Item, type Profile, type StrengthLog } from './plan.ts';

/** `slot`: app chọn bài theo dụng cụ và lên bậc. Còn lại là bài tự soạn, giữ đúng bài và số set đã ghi. */
export type Move = { slot: string } | { slug: string; sets: number; target: number };
export interface ProgramDay { title: string; moves: Move[] }
export interface Program {
  id: string; name: string; note: string; weeks: number;
  /** Buổi mỗi tuần; để trống thì theo câu trả lời ở #/plan. */
  perWeek?: number;
  /** Buổi A, B, C… theo thứ tự, tập hết thì quay lại buổi đầu. */
  days: ProgramDay[];
  /** Số set của bài theo slot: hai tuần đầu, rồi các tuần sau. */
  sets?: [number, number];
}

const day = (title: string, ...slots: string[]): ProgramDay => ({ title, moves: slots.map((slot) => ({ slot })) });
export const BUILT_IN: Program[] = [
  { id: 'fullbody', name: 'Toàn thân cho người mới', note: 'Mỗi buổi năm bài, tập đủ chân, ngực, lưng, mông và bụng. Chưa tập bao giờ thì bắt đầu từ đây.',
    weeks: 8, sets: [2, 3], days: [day('Toàn thân', 'squat', 'push', 'row', 'hinge', 'coreA'), day('Toàn thân', 'lunge', 'press', 'pull', 'glute', 'coreB')] },
  { id: 'short', name: 'Toàn thân gọn', note: 'Mỗi buổi ba bài cho ngày bận, vẫn đủ chân, đẩy và kéo.',
    weeks: 8, sets: [2, 3], days: [day('Toàn thân', 'squat', 'push', 'row'), day('Toàn thân', 'hinge', 'press', 'pull')] },
  { id: 'split', name: 'Thân trên, thân dưới', note: 'Bốn buổi một tuần, mỗi nhóm cơ hai buổi. Hợp khi đã quen giáo án toàn thân.',
    weeks: 8, perWeek: 4, sets: [3, 3], days: [day('Thân trên', 'push', 'row', 'press', 'pull', 'coreA'), day('Thân dưới', 'squat', 'hinge', 'lunge', 'glute', 'coreB')] },
];

export const MAX_DAYS = 6;
export const dayName = (i: number) => String.fromCharCode(65 + i);
export const isBuiltIn = (id: string) => BUILT_IN.some((p) => p.id === id);
export const findProgram = (id: string | undefined, custom: Program[]) => [...BUILT_IN, ...custom].find((p) => p.id === id);
/** Giáo án đang theo; chưa chọn hoặc đã xoá thì về giáo án cho người mới. */
export const activeProgram = (profile: Profile | undefined, custom: Program[]) => findProgram(profile?.program, custom) ?? BUILT_IN[0];
export const perWeek = (g: Program, p: Profile) => g.perWeek ?? p.days;

/** Buổi đã tập theo giáo án này, buổi chưa làm set nào thì không tính. Buổi ghi trước khi có giáo án thì tính cho giáo án đầu tiên. */
const logsOf = (g: Program, logs: StrengthLog[]) => logs.filter((l) => (l.program ?? BUILT_IN[0].id) === g.id && setsDone(l) > 0);

export function progress(g: Program, p: Profile, logs: StrengthLog[]) {
  const done = logsOf(g, logs).length, total = g.weeks * perWeek(g, p);
  return { done, total, week: Math.min(g.weeks, Math.floor(done / perWeek(g, p)) + 1), over: done >= total };
}

/** Các bài của một buổi, mức tập lấy theo kết quả những buổi trước. */
export function dayItems(g: Program, i: number, p: Profile, logs: StrengthLog[]): Item[] {
  const sets = g.sets?.[progress(g, p, logs).week <= 2 ? 0 : 1] ?? 3;
  const items = g.days[i].moves.map((m, k) => ('slot' in m ? nextItem(m.slot, p, logs, sets) : nextItem(`${k}`, p, logs, m.sets, m)));
  // không có tạ thì hai nhóm đẩy trùng bài, tập một lần là đủ; bài tự soạn thì để nguyên
  return items.filter((it, k) => !('slot' in g.days[i].moves[k]) || items.findIndex((x) => x.slug === it.slug) === k);
}

export function buildWorkout(p: Profile, logs: StrengthLog[], g: Program = BUILT_IN[0]) {
  const last = logsOf(g, logs).at(-1);
  const i = last ? (last.day.charCodeAt(0) - 64) % g.days.length : 0;
  return { day: dayName(i), title: g.days[i].title, items: dayItems(g, i, p, logs) };
}

/** Bản sao để sửa: ghi rõ từng bài thay cho nhóm động tác. */
export function toCustom(g: Program, id: string, p: Profile, logs: StrengthLog[]): Program {
  return {
    id, name: `${g.name} (của tôi)`, note: '', weeks: g.weeks, perWeek: perWeek(g, p),
    days: g.days.map((d, i) => ({ title: d.title, moves: dayItems(g, i, p, logs).map(({ slug, sets, target }) => ({ slug, sets, target })) })),
  };
}

export const emptyProgram = (id: string): Program => ({ id, name: '', note: '', weeks: 8, perWeek: 3, days: [{ title: '', moves: [] }] });
export const newMove = (slug: string) => ({ slug, sets: 3, target: isTimed(slug) ? 20 : 10 });
