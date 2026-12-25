import { useState } from 'react';
import type { BodyViewer, Depth, Selection } from '../body/viewer';
import type { Part } from '../body/model';
import { AnatomyModel } from '../components/body/AnatomyModel';
import { BodyCredit } from '../components/Credits';
import { ExerciseRow } from '../components/ExerciseRow';
import { useBodyViewer } from '../hooks/useBodyViewer';
import { EXERCISES, type Exercise } from '../lib/exercises';
import { GUIDE } from '../lib/guide';
import { Icon, Screen, go } from '../ui';

const LAYERS: [Depth, string][] = [[0, 'Khối cơ'], [1, 'Chi tiết'], [2, 'Cơ sâu'], [4, 'Xương']];
const DEPTH = ['', 'lớp nông', 'lớp giữa', 'lớp sâu'];

/** Bài lấy phần đang chọn làm cơ chính, bài có hướng dẫn tiếng Việt lên trước. */
function exercisesFor(viewer: BodyViewer, sel: NonNullable<Selection>): Exercise[] {
  const names = new Set(viewer.model.parts.filter((p, i) => (sel.g ? p.g === sel.g : i === sel.i)).map((p) => p.n));
  return EXERCISES.filter((e) => viewer.mainMuscles(e).some((n) => names.has(n))).sort((a, b) => Number(b.slug in GUIDE) - Number(a.slug in GUIDE));
}

/* ---------- #/body: chạm vào cơ để xem tên, việc của cơ và bài tập trúng nó ---------- */
export function BodyPage() {
  const state = useBodyViewer();
  const viewer = state.status === 'ready' ? state.viewer : null;
  const [sel, setSel] = useState<Selection>(null);
  const [depth, setDepth] = useState<Depth>(0);
  const part = sel?.i === undefined ? undefined : viewer?.model.parts[sel.i];

  return (
    <Screen nav="body">
      <h1 className="text-[26px] font-bold">Cơ thể</h1>
      <AnatomyModel state={state} selection={sel} depth={depth} onPick={(i) => setSel(i === null ? null : { i })} className="h-[50vh] shrink-0" />
      <LayerTabs value={depth} onChange={setDepth} />
      {viewer && <GroupChips groups={viewer.groups} active={part?.g ?? sel?.g} onPick={(g) => setSel(sel?.g === g ? null : { g })} />}
      <div aria-live="polite">
        {part ? <PartCard part={part} onClose={() => setSel(null)} />
          : sel?.g ? <h2 className="text-[20px] font-bold">{sel.g}</h2>
          : <p className="text-sm text-ink-3">Chạm vào một cơ trên mô hình, hoặc chọn nhóm cơ ở trên, để xem cơ đó làm việc gì và tập bằng bài nào.</p>}
      </div>
      {viewer && sel && <MatchingExercises key={sel.g ?? sel.i} list={exercisesFor(viewer, sel)} target={part ? 'cơ này' : 'nhóm này'} />}
      <BodyCredit />
    </Screen>
  );
}

function LayerTabs({ value, onChange }: { value: Depth; onChange: (d: Depth) => void }) {
  return (
    <div className="-mt-2 grid shrink-0 grid-cols-4 gap-1.5">
      {LAYERS.map(([d, name]) => (
        <button key={d} aria-pressed={value === d} onClick={() => onChange(d)}
          className={`h-11 rounded-xl text-[13px] font-semibold ${value === d ? 'bg-ink text-bg' : 'bg-surface text-ink-2'}`}>{name}</button>
      ))}
    </div>
  );
}

function GroupChips({ groups, active, onPick }: { groups: string[]; active?: string; onPick: (g: string) => void }) {
  return (
    <div className="-mx-5 flex shrink-0 gap-2 overflow-x-auto px-5 pb-1">
      {groups.map((g) => (
        <button key={g} aria-pressed={active === g} onClick={() => onPick(g)}
          className={`h-11 shrink-0 rounded-full border px-4 text-[13px] font-semibold ${active === g ? 'border-ink bg-ink text-bg' : 'border-line text-ink-2'}`}>{g}</button>
      ))}
    </div>
  );
}

function PartCard({ part, onClose }: { part: Part; onClose: () => void }) {
  return (
    <div className="flex flex-col gap-1 rounded-2xl border border-line bg-surface p-4">
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-[20px] leading-tight font-bold">{part.n}</h2>
        <button aria-label="Bỏ chọn" className="-mt-2 -mr-2 flex size-11 shrink-0 items-center justify-center text-ink-3" onClick={onClose}><Icon name="close" size={18} /></button>
      </div>
      <p className="text-xs text-ink-3">{part.l} · {part.g}, {DEPTH[part.y]}</p>
      {part.a && <p className="mt-1 text-[15px] leading-relaxed text-ink-2">{part.a}.</p>}
    </div>
  );
}

function MatchingExercises({ list, target }: { list: Exercise[]; target: string }) {
  const [all, setAll] = useState(false);
  return (
    <section className="flex flex-col gap-2">
      <h2 className="font-bold">{list.length ? `${list.length} bài tập trúng ${target}` : 'Thư viện chưa có bài nào tập chính vào đây'}</h2>
      <ul className="flex flex-col gap-2">{(all ? list : list.slice(0, 6)).map((e) => <ExerciseRow key={e.slug} e={e} onClick={() => go(`#/library/${e.slug}`)} />)}</ul>
      {!all && list.length > 6 && <button className="h-11 text-sm font-semibold text-work" onClick={() => setAll(true)}>Xem cả {list.length} bài</button>}
    </section>
  );
}
