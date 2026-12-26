// Đọc lại các buổi đã tập: tổng số, tuần liền, mức tạ từng bài. Chỉ tính toán, không lưu gì.
import { setsDone, type SetDone, type StrengthLog } from './plan.ts';

/** Một lần tập một bài: mọi set của bài đó trong buổi, và set tốt nhất. */
export interface Lift { logId: string; at: string; sets: SetDone[]; best: SetDone }

/** Buổi chưa làm set nào thì không tính. */
export const doneLogs = (logs: StrengthLog[]) => logs.filter((l) => setsDone(l) > 0);

/** Set tốt nhất: tạ nặng hơn trước, bằng tạ thì nhiều lần hơn. */
export const bestSet = (d: SetDone[]) => d.reduce((a, b) => (((b.kg ?? 0) - (a.kg ?? 0) || b.n - a.n) > 0 ? b : a));

/** Các lần tập của từng bài, cũ trước mới sau. */
export function liftsOf(logs: StrengthLog[]): Map<string, Lift[]> {
  const out = new Map<string, Lift[]>();
  for (const l of logs) {
    // giáo án tự soạn có thể xếp một bài hai lần trong cùng buổi
    const bySlug = new Map<string, SetDone[]>();
    for (const it of l.items) if (it.done.length) bySlug.set(it.slug, [...(bySlug.get(it.slug) ?? []), ...it.done]);
    for (const [slug, sets] of bySlug) out.set(slug, [...(out.get(slug) ?? []), { logId: l.id, at: l.startedAt, sets, best: bestSet(sets) }]);
  }
  return out;
}

/** Bài lên mức tạ nặng nhất từ trước tới giờ, theo id buổi. Lần đầu tập một bài thì chưa có gì để so. */
export function recordsOf(logs: StrengthLog[]): Map<string, Set<string>> {
  const out = new Map<string, Set<string>>();
  for (const [slug, lifts] of liftsOf(logs)) {
    let top = 0;
    for (const { logId, best } of lifts) {
      const kg = best.kg ?? 0;
      if (top && kg > top) out.set(logId, (out.get(logId) ?? new Set()).add(slug));
      top = Math.max(top, kg);
    }
  }
  return out;
}

const monday = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7));

/** Số tuần liền có tập. Tuần này chưa tập thì chưa mất chuỗi, đếm từ tuần trước. */
export function weekStreak(dates: string[], now = new Date()): number {
  const weeks = new Set(dates.map((d) => monday(new Date(d)).getTime()));
  const w = monday(now);
  const back = () => w.setDate(w.getDate() - 7);
  if (!weeks.has(w.getTime())) back();
  let n = 0;
  while (weeks.has(w.getTime())) { n++; back(); }
  return n;
}

/** Ba vạch số tròn ôm hết các giá trị của biểu đồ. */
export function ticks(values: number[]): [number, number, number] {
  const min = Math.min(...values), max = Math.max(...values);
  for (let unit = 1; ; unit *= 10) {
    for (const step of [unit, 2 * unit, 5 * unit]) {
      const lo = Math.floor(min / step) * step;
      if (lo + 2 * step >= max) return [lo, lo + step, lo + 2 * step];
    }
  }
}

const two = (n: number) => String(n).padStart(2, '0');
/** "25/12", năm khác thì ghi cả năm. Tự ghép vì toLocaleDateString('vi-VN') ra "25-12" khi không có năm. */
export function shortDate(iso: string, now = new Date()): string {
  const d = new Date(iso), y = d.getFullYear();
  return `${two(d.getDate())}/${two(d.getMonth() + 1)}${y === now.getFullYear() ? '' : `/${y}`}`;
}
/** "thứ sáu 25/12" */
export const longDate = (iso: string) => `${new Date(iso).toLocaleDateString('vi-VN', { weekday: 'long' }).toLowerCase()} ${shortDate(iso)}`;
