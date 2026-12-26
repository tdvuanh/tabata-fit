// Chọn bài và mức tập kháng lực cho người mới, buổi sau dựa vào kết quả buổi trước. Buổi nào gồm bài gì thì xem program.ts.
// Mức 8-12 lần, 2-3 buổi/tuần, nghỉ 1-2 phút và tăng tạ khi vượt số lần: ACSM 2009, https://pubmed.ncbi.nlm.nih.gov/19204579/
import { getExercise } from './exercises.ts';
import { GUIDE } from './guide.ts';
import { kgVi } from './kg.ts';
import { isAbove, levelOf, type Level } from './level.ts';

export type Equip = 'band' | 'dumbbell';
export const EQUIP_VI: Record<Equip, string> = { dumbbell: 'Tạ đơn', band: 'Dây kháng lực' };
/** Giờ nhắc tập: days là thứ trong tuần, 1 là thứ hai. */
export interface Reminder { days: number[]; time: string }
/** program: giáo án đang theo, xem program.ts. level: hồ sơ lưu trước khi app hỏi mức thì không có. */
export interface Profile { level?: Level; equip: Equip[]; days: number; program?: string; remind?: Reminder }
/** n là số lần, hoặc số giây với bài giữ tư thế. */
export interface SetDone { n: number; kg?: number }
export interface Item { slot: string; slug: string; sets: number; target: number; kg?: number; why?: string; skipped?: boolean; done: SetDone[] }
export interface StrengthLog { id: string; program?: string; day: string; startedAt: string; finishedAt?: string; items: Item[] }

/** Thời gian nghỉ mặc định, người tập đổi được trong Cài đặt. */
export const REST_SEC = 90;
export const isTimed = (slug: string) => !!getExercise(slug)?.timed;
// Máy chỉ đỡ người, hoặc tạ càng nặng thì bài càng dễ, nên không ghi kg và không tự tăng tạ.
const NO_KG = new Set(['assisted-pull-up', 'assisted-chin-up', 'assisted-dip', 'reverse-hyperextension', 'captains-chair-knee-raise']);
const GYM = ['Barbell', 'Machine', 'Cable'];
const equipOf = (slug: string) => getExercise(slug)?.equipment ?? '';
export const isWeighted = (slug: string) => ['Dumbbell', 'Kettlebell', ...GYM].includes(equipOf(slug)) && !NO_KG.has(slug);
/** Đòn phải lắp bánh đều hai bên, cặp nhỏ nhất hay có là 1,25 kg; máy cũng tính theo nấc đó.
 * Tạ đơn nhích 1 kg, trừ khi người tập từng ghi số lẻ như 7,5 kg: bộ tạ đó cách nhau 2,5 kg, không có quả 8,5 kg. */
export const kgStep = (slug: string, logs: StrengthLog[]) =>
  (GYM.includes(equipOf(slug)) || logs.some((l) => l.items.some((it) => equipOf(it.slug) === equipOf(slug) && it.done.some((d) => (d.kg ?? 0) % 5 === 2.5))) ? 2.5 : 1);
/** Tên ô nhập và mức cao nhất của số kg. */
export const kgField = (slug: string) => (equipOf(slug) === 'Barbell' ? { label: 'Cả đòn lẫn tạ', max: 300 } : GYM.includes(equipOf(slug)) ? { label: 'Mức tạ trên máy', max: 400 } : { label: 'Quả tạ nặng', max: 60 });
export const nameVi = (slug: string) => GUIDE[slug]?.vi ?? getExercise(slug)?.name ?? slug;
const unit = (slug: string) => (isTimed(slug) ? 'giây' : 'lần');
export const sideNote = (slug: string) => (GUIDE[slug]?.side ? ' mỗi bên' : '');
/** "12 lần", "30 giây"; n có thể là danh sách như "12, 10". */
export const amount = (slug: string, n: number | string) => `${n} ${unit(slug)}`;
export const itemLine = (it: Item) => `${it.sets} set × ${amount(it.slug, it.target)}${sideNote(it.slug)}${it.kg ? ` · ${kgVi(it.kg)} kg` : ''}`;
const range = (slug: string) => (isTimed(slug) ? { lo: 20, hi: 40, step: 5, max: 60, fail: 15 } : { lo: 8, hi: 12, step: 1, max: 20, fail: 6 });

/** Bậc thang của một nhóm động tác, từ dễ tới khó, mức độ không giảm dần; người mới bắt đầu ở bậc `start`. */
interface Ladder { need?: Equip; start: number; slugs: string[] }
const PUSH: Ladder = { start: 1, slugs: ['wall-push-up', 'incline-push-up', 'knee-push-up', 'push-up', 'diamond-push-up', 'archer-push-up'] };
const PRESS: Ladder = { need: 'dumbbell', start: 0, slugs: ['seated-dumbbell-press', 'standing-dumbbell-press', 'arnold-press'] };
const PIKE: Ladder = { start: 0, slugs: ['pike-push-up', 'feet-elevated-pike-push-up'] };
const ROW: Ladder[] = [
  { need: 'dumbbell', start: 1, slugs: ['reverse-snow-angel', 'one-arm-dumbbell-row'] },
  { need: 'band', start: 1, slugs: ['reverse-snow-angel', 'banded-row'] },
  { start: 1, slugs: ['reverse-snow-angel', 'towel-row'] },
];
/** Mỗi nhóm xếp theo dụng cụ ưu tiên, dòng cuối luôn là không dụng cụ. */
const SLOTS: Record<string, Ladder[]> = {
  squat: [
    { need: 'dumbbell', start: 1, slugs: ['bodyweight-squat', 'goblet-squat'] },
    { need: 'band', start: 0, slugs: ['bodyweight-squat', 'banded-squat'] },
    { start: 1, slugs: ['wall-sit', 'bodyweight-squat', 'lateral-lunge', 'cossack-squat', 'assisted-pistol-squat', 'pistol-squat'] },
  ],
  push: [PUSH],
  row: ROW,
  hinge: [
    { need: 'dumbbell', start: 0, slugs: ['glute-bridge', 'dumbbell-romanian-deadlift', 'single-leg-romanian-deadlift'] },
    { start: 0, slugs: ['glute-bridge', 'glute-bridge-march', 'single-leg-glute-bridge', 'lying-hamstring-walkout'] },
  ],
  coreA: [{ start: 1, slugs: ['bird-dog', 'plank', 'plank-shoulder-tap', 'hollow-body-hold'] }],
  lunge: [
    { need: 'dumbbell', start: 1, slugs: ['bodyweight-squat', 'split-squat', 'reverse-lunge', 'bulgarian-split-squat'] },
    { start: 1, slugs: ['bodyweight-squat', 'forward-lunge', 'cossack-squat'] },
  ],
  press: [PRESS, PUSH],
  pull: [
    { need: 'band', start: 1, slugs: ['band-pull-apart', 'banded-lat-pulldown'] },
    { need: 'dumbbell', start: 1, slugs: ['prone-t-raise', 'dumbbell-bent-over-row'] },
    { start: 1, slugs: ['prone-t-raise', 'doorway-row'] },
  ],
  glute: [
    { need: 'dumbbell', start: 1, slugs: ['clamshell', 'dumbbell-glute-bridge'] },
    { need: 'band', start: 0, slugs: ['clamshell', 'banded-clamshell', 'banded-lateral-walk'] },
    { start: 0, slugs: ['clamshell', 'side-lying-hip-abduction', 'fire-hydrant'] },
  ],
  coreB: [{ start: 1, slugs: ['bird-dog', 'dead-bug', 'reverse-crunch', 'v-up'] }],
  // Bài phụ của các giáo án chia nhóm cơ. Không có tạ thì vài nhóm dùng chung bậc thang với nhóm chính, bài trùng tự bỏ.
  shoulder: [PRESS, PIKE, PUSH],
  chest: [{ need: 'dumbbell', start: 0, slugs: ['dumbbell-bench-press'] }, PUSH],
  side: [{ need: 'dumbbell', start: 0, slugs: ['lateral-raise'] }, PIKE, PUSH],
  rear: [
    { need: 'band', start: 0, slugs: ['banded-face-pull'] },
    { need: 'dumbbell', start: 0, slugs: ['bent-over-rear-delt-raise'] },
    { start: 0, slugs: ['prone-y-raise'] },
  ],
  triceps: [{ need: 'dumbbell', start: 1, slugs: ['tricep-kickback', 'dumbbell-overhead-tricep-extension', 'dumbbell-skull-crusher'] }, { start: 0, slugs: ['chair-dip'] }],
  biceps: [{ need: 'dumbbell', start: 0, slugs: ['bicep-curl'] }, ...ROW.slice(1)],
  hammer: [{ need: 'dumbbell', start: 0, slugs: ['hammer-curl'] }, ...ROW.slice(1)],
  calf: [{ start: 0, slugs: ['calf-raise', 'single-leg-calf-raise'] }],
};
export const PLAN_SLUGS = [...new Set(Object.values(SLOTS).flat().flatMap((l) => l.slugs))];

/** Bậc thang theo dụng cụ, bỏ các bài trên mức của người tập. Người chưa khai mức thì không gặp bài nâng cao. */
function ladder(slot: string, p: Profile): Ladder | undefined {
  const cap = p.level ?? 'intermediate';
  for (const l of SLOTS[slot] ?? []) {
    if (l.need && !p.equip.includes(l.need)) continue;
    const slugs = l.slugs.filter((s) => !isAbove(levelOf(s), cap));
    if (!slugs.length) continue;
    if (!p.level || p.level === 'beginner') return { ...l, slugs };
    // đã tập rồi thì vào thẳng bài đầu tiên đúng mức, nhóm không có bài mức đó thì lấy bài khó nhất
    const own = slugs.findIndex((s) => levelOf(s) === p.level);
    return { ...l, slugs, start: own < 0 ? slugs.length - 1 : own };
  }
}

/** Bài dễ hơn (-1) hoặc khó hơn (+1) cùng nhóm, theo dụng cụ đang có. */
export function neighbor(slot: string, slug: string, dir: 1 | -1, p: Profile): string | undefined {
  const l = ladder(slot, p)?.slugs ?? [];
  const i = l.indexOf(slug);
  return i < 0 ? undefined : l[i + dir];
}

export const fresh = (slot: string, slug: string, sets: number, why?: string): Item => ({ slot, slug, sets, target: range(slug).lo, why, done: [] });

/** Mức của người tự soạn làm mốc dưới, vẫn tăng dần như bài app chọn. */
const rangeFrom = (slug: string, lo: number): ReturnType<typeof range> => {
  const r = range(slug), hi = lo + r.hi - r.lo;
  return { ...r, lo, hi, max: Math.max(r.max, hi), fail: Math.min(r.fail, Math.ceil(lo * 0.7)) };
};

/** Mức tập kế tiếp của một nhóm động tác, hoặc của đúng bài `own` mà người tập tự soạn. */
export function nextItem(slot: string, p: Profile, logs: StrengthLog[], sets: number, own?: { slug: string; target: number }): Item {
  const { slugs, start } = own ? { slugs: [own.slug], start: 0 } : ladder(slot, p)!;
  const last = logs.flatMap((l) => l.items).filter((it) => it.done.length > 0 && slugs.includes(it.slug)).at(-1);
  if (!last && own) return { ...fresh(slot, own.slug, sets), target: own.target };
  if (!last) return fresh(slot, slugs[start], sets, isWeighted(slugs[start]) ? 'Bài mới, chọn tạ nhẹ, làm xong vẫn còn sức thêm 2-3 lần' : 'Bài mới, làm nhẹ để quen động tác');
  const { slug } = last;
  const r = own ? rangeFrom(slug, own.target) : range(slug);
  const low = Math.min(...last.done.map((d) => d.n));
  const kg = last.done.at(-1)!.kg, step = kgStep(slug, logs);
  const at = (target: number, why: string, w = kg): Item => ({ slot, slug, sets, target, kg: w, why, done: [] });
  if (low < r.fail) {
    if (kg && kg > step) return at(r.lo, `Buổi trước hơi nặng, hôm nay bớt ${kgVi(step)} kg`, kg - step);
    const down = neighbor(slot, slug, -1, p);
    return down ? fresh(slot, down, sets, 'Buổi trước hơi nặng, hôm nay lùi về bài dễ hơn') : at(r.lo, 'Làm lại mức cũ cho chắc');
  }
  if (last.skipped || last.done.length < last.sets) return at(Math.max(r.lo, last.target), 'Buổi trước chưa đủ set, làm lại mức cũ');
  if (low >= r.hi) {
    if (isWeighted(slug)) return at(r.lo, `Buổi trước đủ ${r.hi} lần, hôm nay thêm ${kgVi(step)} kg`, (kg ?? 0) + step);
    const up = neighbor(slot, slug, 1, p);
    if (up) return fresh(slot, up, sets, `Buổi trước đủ ${amount(slug, r.hi)}, hôm nay lên bài khó hơn`);
  }
  const target = Math.max(r.lo, Math.min(isWeighted(slug) ? r.hi : r.max, low + r.step));
  return at(target, target > low ? `Buổi trước ${amount(slug, low)}, hôm nay thử ${target}` : 'Giữ mức buổi trước');
}

/** Bài đang tập: còn set chưa làm và không bị bỏ qua. -1 là xong cả buổi. */
export const currentItem = (l: StrengthLog) => l.items.findIndex((it) => !it.skipped && it.done.length < it.sets);
export const setsDone = (l: StrengthLog) => l.items.reduce((n, it) => n + it.done.length, 0);
/** Phút ước lượng: mỗi set chừng 40 giây cộng thời gian nghỉ, bài từng bên thì gấp đôi. */
export const minutes = (items: Item[], restSec = REST_SEC) => Math.round(items.reduce((s, it) => s + it.sets * ((GUIDE[it.slug]?.side ? 80 : 40) + restSec), 0) / 60);

/** Buổi dở dang trong 3 tiếng gần đây thì cho tập tiếp. */
export function activeLog(logs: StrengthLog[], now = Date.now()): StrengthLog | undefined {
  const l = logs.at(-1);
  return l && !l.finishedAt && now - Date.parse(l.startedAt) < 3 * 36e5 ? l : undefined;
}

export type Advice = 'train' | 'done' | 'rest' | 'enough';
/** Tập từ 4 buổi một tuần thì các buổi chia nhóm cơ, hai ngày liền nhau vẫn được. */
export function advice(p: { days: number }, logs: StrengthLog[], now = new Date()): { state: Advice; week: number } {
  const mon = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7));
  const days = new Set(logs.filter((l) => setsDone(l) > 0).map((l) => new Date(l.startedAt).toDateString()));
  const has = (back: number) => days.has(new Date(now.getFullYear(), now.getMonth(), now.getDate() - back).toDateString());
  const week = [...days].filter((d) => new Date(d) >= mon).length;
  return { week, state: has(0) ? 'done' : week >= p.days ? 'enough' : has(1) && p.days < 4 ? 'rest' : 'train' };
}
