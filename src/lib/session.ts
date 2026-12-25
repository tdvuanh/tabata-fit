// Các bước trong một buổi tập kháng lực. Mỗi hàm nhận buổi hiện tại và trả về buổi mới, không lưu và không đụng giao diện.
import { currentItem, fresh, isWeighted, type Item, type StrengthLog } from './plan.ts';

const patchCurrent = (log: StrengthLog, patch: (it: Item) => Partial<Item>): StrengthLog => {
  const k = currentItem(log);
  return { ...log, items: log.items.map((it, i) => (i === k ? { ...it, ...patch(it) } : it)) };
};

/** Ghi một set; kg chỉ giữ với bài dùng tạ. */
export const addSet = (log: StrengthLog, n: number, kg = 0) =>
  patchCurrent(log, (it) => ({ done: [...it.done, { n, ...(isWeighted(it.slug) && kg > 0 ? { kg } : {}) }] }));

export const skipExercise = (log: StrengthLog) => patchCurrent(log, () => ({ skipped: true }));

export const swapExercise = (log: StrengthLog, slug: string) =>
  patchCurrent(log, (it) => ({ ...fresh(it.slot, slug, it.sets, 'Bạn tự đổi'), kg: undefined }));

/** Số lần và mức tạ điền sẵn cho set tới: theo set vừa làm, chưa có thì theo mục tiêu. */
export const nextEntry = (it: Item) => {
  const last = it.done.at(-1);
  return last ? { n: last.n, kg: last.kg ?? 0 } : { n: it.target, kg: it.kg ?? 0 };
};

export const isOver = (log: StrengthLog) => currentItem(log) < 0;
export const closeSession = (log: StrengthLog, now = new Date()): StrengthLog => ({ ...log, finishedAt: now.toISOString() });
