import { useMemo, useState } from 'react';
import { EXERCISES } from '../lib/exercises';
import { GUIDE } from '../lib/guide';
import type { Sel } from '../body/viewer';
import { Icon, Screen, go } from '../ui';
import { Body3D, BodyCredit, type Layer } from './Body3D';
import { ExerciseRow } from './Library';

const LAYERS: [Layer, string][] = [[0, 'Khối cơ'], [1, 'Chi tiết'], [2, 'Cơ sâu'], [4, 'Xương']];
const DEPTH = ['', 'lớp nông', 'lớp giữa', 'lớp sâu'];

/* ---------- #/body: chạm vào cơ để xem tên, việc của cơ và bài tập trúng nó ---------- */
export function BodyPage() {
  const [v, setV] = useState<typeof import('../body/viewer') | null>(null);
  const [sel, setSel] = useState<Sel>(null);
  const [layer, setLayer] = useState<Layer>(0);
  const [all, setAll] = useState(false);
  const pick = (s: Sel) => { setSel(s); setAll(false); };

  const part = v && sel?.i !== undefined ? v.parts()[sel.i] : undefined;
  const group = part?.g ?? sel?.g;
  const list = useMemo(() => {
    if (!v || !sel) return [];
    const names = new Set(v.parts().filter((p, i) => (sel.g ? p.g === sel.g : i === sel.i)).map((p) => p.n));
    // bài có hướng dẫn tiếng Việt lên trước
    return EXERCISES.filter((e) => v.muscles(e).m.some((n) => names.has(n))).sort((a, b) => Number(b.slug in GUIDE) - Number(a.slug in GUIDE));
  }, [v, sel]);
  const chip = (on: boolean) => `h-11 shrink-0 rounded-full border px-4 text-[13px] font-semibold ${on ? 'border-ink bg-ink text-bg' : 'border-line text-ink-2'}`;

  return (
    <Screen nav="body">
      <h1 className="text-[26px] font-bold">Cơ thể</h1>
      <Body3D sel={sel} layer={layer} onPick={(i) => pick(i === null ? null : { i })} onReady={setV} controls className="h-[50vh] shrink-0" />
      <div className="-mt-2 grid shrink-0 grid-cols-4 gap-1.5">
        {LAYERS.map(([l, t]) => (
          <button key={l} aria-pressed={layer === l} onClick={() => setLayer(l)}
            className={`h-11 rounded-xl text-[13px] font-semibold ${layer === l ? 'bg-ink text-bg' : 'bg-surface text-ink-2'}`}>{t}</button>
        ))}
      </div>
      {v && (
        <div className="-mx-5 flex shrink-0 gap-2 overflow-x-auto px-5 pb-1">
          {v.GROUPS.map((g) => <button key={g} aria-pressed={group === g} className={chip(group === g)} onClick={() => pick(sel?.g === g ? null : { g })}>{g}</button>)}
        </div>
      )}
      <div aria-live="polite">
        {part ? (
          <div className="flex flex-col gap-1 rounded-2xl border border-line bg-surface p-4">
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-[20px] leading-tight font-bold">{part.n}</h2>
              <button aria-label="Bỏ chọn" className="-mt-2 -mr-2 flex size-11 shrink-0 items-center justify-center text-ink-3" onClick={() => pick(null)}><Icon name="close" size={18} /></button>
            </div>
            <p className="text-xs text-ink-3">{part.l} · {part.g}, {DEPTH[part.y]}</p>
            {part.a && <p className="mt-1 text-[15px] leading-relaxed text-ink-2">{part.a}.</p>}
          </div>
        ) : sel?.g ? <h2 className="text-[20px] font-bold">{sel.g}</h2>
          : <p className="text-sm text-ink-3">Chạm vào một cơ trên mô hình, hoặc chọn nhóm cơ ở trên, để xem cơ đó làm việc gì và tập bằng bài nào.</p>}
      </div>
      {sel && (
        <section className="flex flex-col gap-2">
          <h2 className="font-bold">{list.length ? `${list.length} bài tập trúng ${part ? 'cơ này' : 'nhóm này'}` : 'Thư viện chưa có bài nào tập chính vào đây'}</h2>
          <ul className="flex flex-col gap-2">{(all ? list : list.slice(0, 6)).map((e) => <ExerciseRow key={e.slug} e={e} onClick={() => go(`#/library/${e.slug}`)} />)}</ul>
          {!all && list.length > 6 && <button className="h-11 text-sm font-semibold text-work" onClick={() => setAll(true)}>Xem cả {list.length} bài</button>}
        </section>
      )}
      <BodyCredit />
    </Screen>
  );
}
