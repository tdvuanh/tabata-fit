import { kgVi } from './kg.ts';
import { amount, nameVi, setsDone, sideNote, type StrengthLog } from './plan.ts';

/** Số phút từ lúc bắt đầu tới lúc xong buổi. */
export const spentMinutes = (log: { startedAt: string; finishedAt: string }) => Math.max(1, Math.round((Date.parse(log.finishedAt) - Date.parse(log.startedAt)) / 6e4));
/** "15 set trong 41 phút"; buổi bỏ dở thì không biết xong lúc nào nên chỉ ghi số set. */
export const setsLine = (log: StrengthLog) => `${setsDone(log)} set${log.finishedAt ? ` trong ${spentMinutes({ ...log, finishedAt: log.finishedAt })} phút` : ''}`;

/** Tin tóm tắt một buổi tập để gửi qua Zalo hoặc chỗ khác. */
export function reportText(log: StrengthLog, program?: string): string {
  const date = new Date(log.startedAt).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const lines = log.items.map((it) => {
    if (!it.done.length) return `- ${nameVi(it.slug)}: bỏ qua`;
    // số kg đổi giữa các set thì ghi theo từng set
    const kg = [...new Set(it.done.map((d) => d.kg ?? 0))];
    const sets = kg.length > 1 ? it.done.map((d) => `${d.n}${d.kg ? ` (${kgVi(d.kg)} kg)` : ''}`) : it.done.map((d) => d.n);
    const short = it.done.length < it.sets ? `, thiếu ${it.sets - it.done.length} set` : '';
    return `- ${nameVi(it.slug)}: ${amount(it.slug, sets.join(', '))}${sideNote(it.slug)}${kg.length === 1 && kg[0] ? `, ${kgVi(kg[0])} kg` : ''}${short}`;
  });
  return [`Kết quả tập ${date}`, `${program ? `${program}, buổi` : 'Buổi'} ${log.day}: ${setsLine(log)}`, ...lines].join('\n');
}
