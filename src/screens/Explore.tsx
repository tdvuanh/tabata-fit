import { EXERCISES } from '../lib/exercises';
import { Icon, Screen } from '../ui';

const PLACES = [
  ['#/library', 'dumbbell', 'Bài tập', `${EXERCISES.length} bài tập ở nhà, có mô hình 3D làm mẫu`],
  ['#/body', 'body', 'Cơ thể', 'Chạm vào một cơ để xem cơ đó làm việc gì và tập bằng bài nào'],
  ['#/sets', 'timer', 'Tabata', 'Hẹn giờ tập ngắn, nghỉ ngắn. Có set mẫu và set bạn tự tạo'],
] as const;

/* ---------- #/explore: những phần ngoài giáo án kháng lực ---------- */
export function Explore() {
  return (
    <Screen nav="explore">
      <h1 className="text-[26px] font-bold">Khám phá</h1>
      <ul className="flex flex-col gap-3">
        {PLACES.map(([href, icon, title, hint]) => (
          <li key={href}>
            <a href={href} className="flex items-center gap-4 rounded-3xl border border-line bg-surface p-4">
              <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-surface-2 text-work"><Icon name={icon} size={28} /></span>
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="text-[17px] font-bold">{title}</span>
                <span className="text-sm leading-relaxed text-ink-2">{hint}</span>
              </span>
              <span className="text-ink-3"><Icon name="next" /></span>
            </a>
          </li>
        ))}
      </ul>
    </Screen>
  );
}
