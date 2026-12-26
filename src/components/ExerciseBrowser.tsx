import { useState } from 'react';
import { searchExercises, type Exercise } from '../lib/exercises';
import { LEVELS, type Level } from '../lib/level';
import { GROUPS, type Group } from '../lib/timeline';
import { Icon, field } from '../ui';
import { ExerciseRow } from './ExerciseRow';

/* ---------- danh sách có tìm kiếm + lọc, dùng chung cho trang Bài tập và ô chọn trong Tạo set ---------- */
export function ExerciseBrowser({ onPick, picked }: { onPick: (e: Exercise) => void; picked?: string[] }) {
  const [q, setQ] = useState('');
  const [group, setGroup] = useState<Group | undefined>();
  const [level, setLevel] = useState<Level | undefined>();
  const [noEquip, setNoEquip] = useState(false);
  const list = searchExercises(q, { group, level, noEquip });
  const chip = (on: boolean) => `h-11 shrink-0 rounded-full border px-4 text-[13px] font-semibold ${on ? 'border-work bg-work text-white' : 'border-line-strong bg-surface text-ink-2'}`;
  return (
    <>
      <label className="sr-only" htmlFor="ex-search">Tìm bài tập</label>
      <input id="ex-search" type="search" className={field + ' shrink-0'} value={q} placeholder="Tìm: squat, hít đất, mông, tạ đòn…" onChange={(e) => setQ(e.target.value)} />
      <div className="-mx-5 flex shrink-0 gap-2 overflow-x-auto px-5 pb-1">
        <button aria-pressed={noEquip} className={chip(noEquip)} onClick={() => setNoEquip(!noEquip)}>Không dụng cụ</button>
        <span className="w-px shrink-0 bg-line" />
        <button aria-pressed={!group} className={chip(!group)} onClick={() => setGroup(undefined)}>Tất cả</button>
        {(Object.entries(GROUPS) as [Group, string][]).map(([k, label]) => (
          <button key={k} aria-pressed={group === k} className={chip(group === k)} onClick={() => setGroup(k)}>{label}</button>
        ))}
      </div>
      <div role="group" aria-label="Mức độ" className="-mx-5 -mt-2 flex shrink-0 gap-2 overflow-x-auto px-5 pb-1">
        <button aria-pressed={!level} className={chip(!level)} onClick={() => setLevel(undefined)}>Mọi mức</button>
        {(Object.entries(LEVELS) as [Level, string][]).map(([k, label]) => (
          <button key={k} aria-pressed={level === k} className={chip(level === k)} onClick={() => setLevel(k)}>{label}</button>
        ))}
      </div>
      <p className="-mt-2 shrink-0 text-xs text-ink-3" aria-live="polite">{list.length} bài tập</p>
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
