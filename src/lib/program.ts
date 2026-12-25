// Giáo án kháng lực: vài buổi xoay vòng trong nhiều tuần. Bài tự chọn theo nhóm động tác (slot) hoặc người tập tự soạn (slug).
import { isTimed, nextItem, setsDone, type Equip, type Item, type Profile, type StrengthLog } from './plan.ts';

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
  /** Hợp với người đã tập đều một thời gian. */
  trained?: true;
  /** Dụng cụ nên có; thiếu thì vẫn tập được nhưng ít bài hơn. */
  need?: Equip;
}

const day = (title: string, ...slots: string[]): ProgramDay => ({ title, moves: slots.map((slot) => ({ slot })) });
const UPPER = day('Thân trên', 'push', 'row', 'press', 'pull', 'coreA'), LOWER = day('Thân dưới', 'squat', 'hinge', 'lunge', 'glute', 'coreB');
const PUSH = day('Đẩy: ngực và vai', 'push', 'shoulder', 'chest', 'side', 'triceps', 'coreA');
const PULL = day('Kéo: lưng và tay', 'row', 'pull', 'rear', 'biceps', 'hammer', 'coreB');
const LEGS = day('Chân và mông', 'squat', 'hinge', 'lunge', 'calf', 'coreB');
/**
 * Cách chia buổi theo các giáo án phổ biến: https://griptapp.com/guides/workout-splits, https://www.hevyapp.com/push-pull-legs-ultimate-guide/
 * Cùng tổng số set thì chia nhóm cơ và tập toàn thân cho kết quả ngang nhau: https://pubmed.ncbi.nlm.nih.gov/38595233/
 */
export const BUILT_IN: Program[] = [
  { id: 'fullbody', name: 'Toàn thân cho người mới', note: 'Mỗi buổi năm bài, tập đủ chân, ngực, lưng, mông và bụng. Chưa tập bao giờ thì bắt đầu từ đây.',
    weeks: 8, sets: [2, 3], days: [day('Toàn thân', 'squat', 'push', 'row', 'hinge', 'coreA'), day('Toàn thân', 'lunge', 'press', 'pull', 'glute', 'coreB')] },
  { id: 'short', name: 'Toàn thân gọn', note: 'Mỗi buổi ba bài cho ngày bận, vẫn đủ chân, đẩy và kéo.',
    weeks: 8, sets: [2, 3], days: [day('Toàn thân', 'squat', 'push', 'row'), day('Toàn thân', 'hinge', 'press', 'pull')] },
  { id: 'split', name: 'Upper/Lower: thân trên, thân dưới', note: 'Một buổi thân trên, một buổi thân dưới, mỗi nhóm cơ hai buổi một tuần. Bước tiếp theo dễ nhất sau giáo án toàn thân.',
    weeks: 8, perWeek: 4, sets: [3, 3], trained: true, days: [UPPER, LOWER] },
  { id: 'ppl', name: 'PPL: đẩy, kéo, chân', note: 'Push, Pull, Legs. Mỗi buổi tập kỹ một phần rồi nghỉ, nên mỗi nhóm cơ chỉ được tập một buổi một tuần.',
    weeks: 8, perWeek: 3, sets: [2, 3], trained: true, need: 'dumbbell', days: [PUSH, PULL, LEGS] },
  { id: 'ulppl', name: 'Upper/Lower + PPL', note: 'Hai buổi thân trên, thân dưới rồi ba buổi đẩy, kéo, chân. Mỗi nhóm cơ hai buổi một tuần.',
    weeks: 8, perWeek: 5, sets: [2, 3], trained: true, need: 'dumbbell', days: [UPPER, LOWER, PUSH, PULL, LEGS] },
  { id: 'ppl6', name: 'PPL 6 buổi', note: 'Đẩy, kéo, chân tập hai vòng một tuần, nghỉ một ngày. Khá nặng, tập đều vài tháng rồi hãy chọn.',
    weeks: 8, perWeek: 6, sets: [2, 3], trained: true, need: 'dumbbell', days: [PUSH, PULL, LEGS] },
  { id: 'arnold', name: 'Arnold: ngực lưng, vai tay, chân', note: 'Kiểu chia của Arnold Schwarzenegger, ba buổi tập hai vòng một tuần, vai và tay được tập riêng. Khá nặng, tập đều vài tháng rồi hãy chọn.',
    weeks: 8, perWeek: 6, sets: [2, 3], trained: true, need: 'dumbbell', days: [day('Ngực và lưng', 'push', 'row', 'chest', 'pull', 'coreA'), day('Vai và tay', 'shoulder', 'side', 'rear', 'biceps', 'triceps', 'coreB'), LEGS] },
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
