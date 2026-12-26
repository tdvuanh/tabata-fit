import { searchExercises, type Exercise } from '../lib/exercises';
import { NO_FILTER, type Filters } from '../lib/filter';
import { Icon, field } from '../ui';
import { ExerciseFilters } from './ExerciseFilters';
import { ExerciseRow } from './ExerciseRow';

export interface Search { q: string; filters: Filters }

/* ---------- danh sách có tìm kiếm + lọc, dùng chung cho trang Bài tập và ô chọn trong Tạo set ---------- */
export function ExerciseBrowser({ value, onChange, onPick, picked }: { value: Search; onChange: (s: Search) => void; onPick: (e: Exercise) => void; picked?: string[] }) {
  const { q, filters } = value;
  const list = searchExercises(q, filters);
  const active = q || filters.place || filters.part || filters.level || filters.kits.length;
  return (
    <>
      <label className="sr-only" htmlFor="ex-search">Tìm bài tập</label>
      <input id="ex-search" type="search" className={field + ' shrink-0'} value={q} placeholder="Tìm: squat, hít đất, mông, tạ đòn…" onChange={(e) => onChange({ ...value, q: e.target.value })} />
      <ExerciseFilters q={q} value={filters} onChange={(f) => onChange({ ...value, filters: f })} />
      <div className="-my-3 flex min-h-11 shrink-0 items-center justify-between text-[13px]">
        <p className="text-ink-3" aria-live="polite">{list.length} bài tập</p>
        {active ? <button className="h-11 px-1 font-semibold text-work" onClick={() => onChange({ q: '', filters: NO_FILTER })}>Xoá lọc</button> : null}
      </div>
      <ul className="flex flex-col gap-2">
        {list.length === 0 && <li className="py-8 text-center text-sm text-ink-3">Không có bài nào khớp. Thử từ khác hoặc bỏ bớt bộ lọc.</li>}
        {list.map((e) => {
          const n = picked?.filter((m) => m === e.name).length ?? 0;
          return (
            <ExerciseRow key={e.slug} e={e} onClick={() => onPick(e)} right={picked
                  && <span className={`flex h-9 min-w-9 items-center justify-center rounded-full px-2 text-sm font-bold ${n ? 'bg-work text-white' : 'bg-surface-2 text-work'}`}>{n ? `×${n}` : <Icon name="plus" size={18} />}</span>} />
          );
        })}
      </ul>
    </>
  );
}
