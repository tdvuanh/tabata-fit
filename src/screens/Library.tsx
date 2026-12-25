import { useEffect, useState, type ReactNode } from 'react';
import { findSet, getData, setDraft, uid, useData } from '../lib/store';
import { GUIDE } from '../lib/guide';
import { equipVi, frameUrl, getExercise, muscleVi, searchExercises, type Exercise } from '../lib/exercises';
import { GROUPS, type Group, type WorkoutSet } from '../lib/timeline';
import { Icon, Screen, TopBar, field, go, primary } from '../ui';
import { Body3D, BodyCredit } from './Body3D';

/* ---------- hình minh hoạ: 3 khung SVG trắng dùng làm mask, tô bằng currentColor nên đổi màu theo nền ---------- */
const SEQ = [1, 2, 3, 2] as const;
export function Art({ slug, play = true, className = '' }: { slug: string; play?: boolean; className?: string }) {
  const [k, setK] = useState(0);
  useEffect(() => {
    if (!play || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setK((n) => (n + 1) % SEQ.length), 550);
    return () => clearInterval(t);
  }, [play, slug]);
  const frames = play ? ([1, 2, 3] as const) : ([1] as const);
  return (
    <div className={`relative ${className}`} aria-hidden="true">
      {frames.map((i) => {
        const m = `url(${frameUrl(slug, i)}) center / contain no-repeat`;
        return <div key={i} className="absolute inset-0 bg-current" style={{ mask: m, WebkitMask: m, opacity: (play ? SEQ[k] : 1) === i ? 1 : 0 }} />;
      })}
    </div>
  );
}

const sub = (e: Exercise) => `${muscleVi(e.muscle)} · ${equipVi(e.equipment)}`;

export function ExerciseRow({ e, onClick, right }: { e: Exercise; onClick: () => void; right?: ReactNode }) {
  const vi = GUIDE[e.slug]?.vi;
  return (
    <li className="[contain-intrinsic-size:auto_76px] [content-visibility:auto]">
      <button onClick={onClick} className="flex w-full items-center gap-3 rounded-2xl border border-line bg-surface p-2 pr-3 text-left">
        <Art slug={e.slug} play={false} className="size-15 shrink-0 rounded-xl bg-surface-2 text-ink" />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate font-semibold">{vi ?? e.name}</span>
          <span className="truncate text-xs text-ink-3">{vi ? `${e.name} · ` : ''}{sub(e)}</span>
        </span>
        {right || <span className="rotate-180 text-ink-3"><Icon name="back" size={18} /></span>}
      </button>
    </li>
  );
}

/* ---------- danh sách có tìm kiếm + lọc, dùng chung cho tab Bài tập và ô chọn trong Tạo set ---------- */
function Browser({ onPick, picked }: { onPick: (e: Exercise) => void; picked?: string[] }) {
  const [q, setQ] = useState('');
  const [group, setGroup] = useState<Group | undefined>();
  const [noEquip, setNoEquip] = useState(false);
  const list = searchExercises(q, { group, noEquip });
  const chip = (on: boolean) => `h-11 shrink-0 rounded-full border px-4 text-[13px] font-semibold ${on ? 'border-ink bg-ink text-bg' : 'border-line text-ink-2'}`;
  return (
    <>
      <label className="sr-only" htmlFor="ex-search">Tìm bài tập</label>
      <input id="ex-search" type="search" className={field + ' shrink-0'} value={q} placeholder="Tìm: squat, hít đất, mông, tạ đơn…" onChange={(e) => setQ(e.target.value)} />
      <div className="-mx-5 flex shrink-0 gap-2 overflow-x-auto px-5 pb-1">
        <button aria-pressed={noEquip} className={chip(noEquip)} onClick={() => setNoEquip(!noEquip)}>Không dụng cụ</button>
        <span className="w-px shrink-0 bg-line" />
        <button aria-pressed={!group} className={chip(!group)} onClick={() => setGroup(undefined)}>Tất cả</button>
        {(Object.entries(GROUPS) as [Group, string][]).map(([k, label]) => (
          <button key={k} aria-pressed={group === k} className={chip(group === k)} onClick={() => setGroup(k)}>{label}</button>
        ))}
      </div>
      <p className="-mt-2 shrink-0 text-xs text-ink-3" aria-live="polite">{list.length} bài tập</p>
      <ul className="flex flex-col gap-2">
        {list.length === 0 && <li className="py-8 text-center text-sm text-ink-3">Không có bài nào khớp. Thử từ khác hoặc bỏ bớt bộ lọc.</li>}
        {list.map((e) => {
          const n = picked?.filter((m) => m === e.name).length ?? 0;
          return (
            <ExerciseRow key={e.slug} e={e} onClick={() => onPick(e)} right={picked
                  && <span className={`flex h-9 min-w-9 items-center justify-center rounded-full px-2 text-sm font-bold ${n ? 'bg-work text-bg' : 'bg-surface-2 text-work'}`}>{n ? `×${n}` : <Icon name="plus" size={18} />}</span>} />
          );
        })}
      </ul>
    </>
  );
}

/* ---------- #/library ---------- */
export function Library() {
  return (
    <Screen nav="library">
      <h1 className="text-[26px] font-bold">Thư viện bài tập</h1>
      <Browser onPick={(e) => go(`#/library/${e.slug}`)} />
      <Credit />
    </Screen>
  );
}

/* ---------- #/library/:slug ---------- */
export function ExerciseDetail({ slug }: { slug: string }) {
  const e = getExercise(slug);
  const guide = GUIDE[slug];
  const [choose, setChoose] = useState(false);
  if (!e) {
    return (
      <Screen nav="library">
        <TopBar title="Bài tập" back="#/library" />
        <p className="py-8 text-center text-sm text-ink-3">Không tìm thấy bài tập này.</p>
      </Screen>
    );
  }
  const rows: [string, string][] = [
    ['Nhóm', GROUPS[e.group]],
    ['Cơ chính', muscleVi(e.muscle)],
    ...(e.secondary.length ? [['Cơ phụ', e.secondary.map(muscleVi).join(', ')] as [string, string]] : []),
    ['Dụng cụ', equipVi(e.equipment)],
    ['Kiểu', e.timed ? 'Giữ tư thế / tính giờ' : 'Tính số lần'],
  ];
  return (
    <Screen footer={
      <div className="shrink-0 border-t border-[#22252a] bg-bar px-5 pt-3.5 pb-[max(20px,env(safe-area-inset-bottom))]">
        <button className={primary + ' w-full'} onClick={() => setChoose(true)}><Icon name="plus" />Thêm vào set Tabata</button>
      </div>}>
      <TopBar title="Bài tập" back="#/library" />
      <Body3D ex={e} scroll controls className="h-[46vh] shrink-0" />
      <div>
        <p className="text-[11px] font-bold tracking-wide text-work uppercase">{GROUPS[e.group]}</p>
        <h1 className="text-[26px] leading-tight font-bold">{guide?.vi ?? e.name}</h1>
        {guide && <p className="text-sm text-ink-3">{e.name}</p>}
      </div>
      {guide && (
        <ol className="flex list-decimal flex-col gap-1.5 pl-5 text-[15px] leading-relaxed text-ink-2">
          {guide.how.map((h) => <li key={h}>{h}</li>)}
        </ol>
      )}
      <dl className="flex shrink-0 flex-col rounded-2xl border border-line bg-surface">
        {rows.map(([k, v]) => (
          <div key={k} className="flex gap-3 border-b border-[#22252a] px-4 py-3 last:border-0">
            <dt className="w-20 shrink-0 text-sm text-ink-3">{k}</dt>
            <dd className="text-sm font-semibold">{v}</dd>
          </div>
        ))}
      </dl>
      <Credit />
      <BodyCredit />
      {choose && <AddToSet ex={e} onClose={() => setChoose(false)} />}
    </Screen>
  );
}

/** Chọn set để thêm động tác: mở trang Tạo/Sửa set với động tác đã thêm sẵn, anh xem lại rồi bấm Lưu. */
function AddToSet({ ex, onClose }: { ex: Exercise; onClose: () => void }) {
  const { sets } = useData();
  const move = ex.name;
  const open = (id?: string) => {
    const s = id ? findSet(id) : undefined;
    const base: WorkoutSet = s
      ? (s.builtIn ? { ...s, id: uid(), name: `${s.name} (bản sao)`, builtIn: false } : s)
      : { id: uid(), name: '', group: ex.group, workSec: 20, restSec: 10, rounds: 8, sets: 1,
          setRestSec: 60, prepSec: getData().settings.defaultPrepSec, moves: [], builtIn: false, updatedAt: '' };
    setDraft(id ?? '', { ...base, moves: [...base.moves, move] });
    go(id ? `#/edit/${id}` : '#/edit');
  };
  return (
    <div role="dialog" aria-modal="true" aria-label="Thêm vào set" className="fixed inset-0 z-40 flex items-end bg-black/60" onClick={onClose}>
      <div className="mx-auto flex max-h-[80%] w-full max-w-md flex-col gap-3 rounded-t-3xl border-t border-line bg-surface p-5 pb-[max(20px,env(safe-area-inset-bottom))]" onClick={(ev) => ev.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h2 className="text-[17px] font-bold">Thêm "{move}" vào</h2>
          <button aria-label="Đóng" className="flex size-11 items-center justify-center rounded-full bg-surface-2" onClick={onClose}><Icon name="close" /></button>
        </div>
        <div className="flex flex-col gap-2 overflow-y-auto">
          <button className="flex h-13 items-center gap-2 rounded-2xl border border-dashed border-line-strong px-4 font-semibold text-work" onClick={() => open()}><Icon name="plus" />Set mới</button>
          {sets.map((s) => (
            <button key={s.id} className="flex min-h-13 flex-col justify-center rounded-2xl bg-surface-2 px-4 py-2 text-left" onClick={() => open(s.id)}>
              <span className="font-semibold">{s.name}</span>
              <span className="text-xs text-ink-3">{s.moves.length} động tác{s.builtIn ? ' · có sẵn, sẽ tạo bản sao' : ''}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------- ô chọn nhiều động tác trong Tạo set ---------- */
export function ExercisePicker({ moves, onAdd, onClose }: { moves: string[]; onAdd: (name: string) => void; onClose: () => void }) {
  return (
    <div role="dialog" aria-modal="true" aria-label="Chọn động tác" className="fixed inset-0 z-40 bg-bg">
      <Screen footer={
        <div className="flex shrink-0 items-center gap-3 border-t border-[#22252a] bg-bar px-5 pt-3.5 pb-[max(20px,env(safe-area-inset-bottom))]">
          <span className="flex-1 text-sm text-ink-2">{moves.length} động tác trong set</span>
          <button className={primary} onClick={onClose}>Xong</button>
        </div>}>
        <div className="flex items-center justify-between">
          <h1 className="text-[20px] font-bold">Chọn động tác</h1>
          <button aria-label="Đóng" className="flex size-11 items-center justify-center rounded-full bg-surface" onClick={onClose}><Icon name="close" /></button>
        </div>
        <Browser picked={moves} onPick={(e) => onAdd(e.name)} />
      </Screen>
    </div>
  );
}

export function Credit() {
  return (
    <p className="text-center text-[11px] leading-relaxed text-ink-3">
      Hình minh hoạ từ <a className="underline" href="https://github.com/bryllim/workout-guide" target="_blank" rel="noreferrer">Workout Guide</a> của Bryl Lim,
      dựa trên <a className="underline" href="https://github.com/everkinetic/data" target="_blank" rel="noreferrer">Everkinetic</a>.
      Giấy phép <a className="underline" href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a>.
    </p>
  );
}
