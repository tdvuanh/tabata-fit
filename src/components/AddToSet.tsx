import { findSet, getData, setDraft, uid, useData } from '../lib/store';
import type { Exercise } from '../lib/exercises';
import type { WorkoutSet } from '../lib/timeline';
import { Icon, go } from '../ui';

/** Chọn set để thêm động tác: mở trang Tạo/Sửa set với động tác đã thêm sẵn, anh xem lại rồi bấm Lưu. */
export function AddToSet({ ex, onClose }: { ex: Exercise; onClose: () => void }) {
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
