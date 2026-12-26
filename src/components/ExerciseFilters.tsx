import { useState } from 'react';
import { EXERCISES, searchExercises } from '../lib/exercises';
import { PARTS, PLACES, kitsAt, type Filters, type Kit, type Place } from '../lib/filter';
import { LEVELS, type Level } from '../lib/level';
import { Icon } from '../ui';
import { FilterSheet } from './FilterSheet';

const ALL = '';

/** Nơi tập và nhóm cơ luôn hiện, dụng cụ và mức độ bấm vào mới mở. */
export function ExerciseFilters({ q, value: f, onChange }: { q: string; value: Filters; onChange: (f: Filters) => void }) {
  const [open, setOpen] = useState<'kits' | 'level' | undefined>();
  const count = (x: Partial<Filters>) => searchExercises(q, { ...f, ...x }).length;
  // Đổi nơi tập thì bỏ những món nơi đó không có, không thì danh sách trống mà không rõ vì sao.
  const setPlace = (place?: Place) => onChange({ ...f, place, kits: f.kits.filter((k) => kitsAt(EXERCISES, place).includes(k)) });
  const toggleKit = (k: Kit) => onChange({ ...f, kits: f.kits.includes(k) ? f.kits.filter((x) => x !== k) : [...f.kits, k] });

  const chip = (on: boolean) => `h-11 rounded-full border text-[13px] font-semibold whitespace-nowrap ${on ? 'border-work bg-work text-white' : 'border-line-strong bg-surface text-ink-2'}`;
  const drop = (on: boolean) => `flex h-11 min-w-0 items-center justify-between gap-2 rounded-xl border px-3.5 text-[13px] font-semibold ${on ? 'border-work bg-work text-white' : 'border-line-strong bg-surface text-ink-2'}`;
  const arrow = <span className="shrink-0 rotate-90"><Icon name="next" size={16} /></span>;

  return (
    <div className="flex shrink-0 flex-col gap-3">
      <div role="group" aria-label="Nơi tập" className="grid grid-cols-3 rounded-2xl bg-surface-2 p-1">
        {([[undefined, 'Tất cả'], ...Object.entries(PLACES)] as [Place | undefined, string][]).map(([k, label]) => (
          <button key={label} aria-pressed={f.place === k} onClick={() => setPlace(k)}
            className={`h-11 rounded-xl text-sm font-semibold ${f.place === k ? 'bg-surface text-work shadow-card' : 'text-ink-2'}`}>{label}</button>
        ))}
      </div>
      <div role="group" aria-label="Nhóm cơ" className="grid grid-cols-4 gap-2">
        <button aria-pressed={!f.part} className={chip(!f.part)} onClick={() => onChange({ ...f, part: undefined })}>Tất cả</button>
        {PARTS.map((p) => (
          <button key={p} aria-pressed={f.part === p} className={chip(f.part === p)} onClick={() => onChange({ ...f, part: f.part === p ? undefined : p })}>{p}</button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <button aria-haspopup="dialog" className={drop(!!f.kits.length)} onClick={() => setOpen('kits')}>
          <span className="truncate">{f.kits.length > 1 ? `${f.kits.length} dụng cụ` : f.kits[0] ?? 'Dụng cụ'}</span>{arrow}
        </button>
        <button aria-haspopup="dialog" className={drop(!!f.level)} onClick={() => setOpen('level')}>
          <span className="truncate">{f.level ? LEVELS[f.level] : 'Mức độ'}</span>{arrow}
        </button>
      </div>
      {open === 'kits' && (
        <FilterSheet title="Dụng cụ" hint={`Chọn được nhiều món${f.place ? `, đang xem đồ ${PLACES[f.place].toLowerCase()}` : ''}`} total={count({})} onClose={() => setOpen(undefined)}
          options={[{ key: ALL, label: 'Mọi dụng cụ', count: count({ kits: [] }), on: !f.kits.length },
            ...kitsAt(EXERCISES, f.place).map((k) => ({ key: k, label: k, count: count({ kits: [k] }), on: f.kits.includes(k) }))]}
          onPick={(k) => (k === ALL ? onChange({ ...f, kits: [] }) : toggleKit(k as Kit))} />
      )}
      {open === 'level' && (
        <FilterSheet title="Mức độ" hint="Chọn một mức" total={count({})} onClose={() => setOpen(undefined)}
          options={[{ key: ALL, label: 'Mọi mức', count: count({ level: undefined }), on: !f.level },
            ...(Object.entries(LEVELS) as [Level, string][]).map(([k, label]) => ({ key: k, label, count: count({ level: k }), on: f.level === k }))]}
          onPick={(k) => onChange({ ...f, level: k === ALL ? undefined : (k as Level) })} />
      )}
    </div>
  );
}
