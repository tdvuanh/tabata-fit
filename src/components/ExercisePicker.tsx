import { useState } from 'react';
import { NO_FILTER } from '../lib/filter';
import type { Exercise } from '../lib/exercises';
import { Footer, Icon, Screen, primary } from '../ui';
import { ExerciseBrowser, type Search } from './ExerciseBrowser';

/** Ô chọn nhiều động tác; `moves` là tên các bài đã chọn. */
export function ExercisePicker({ moves, onAdd, onClose }: { moves: string[]; onAdd: (e: Exercise) => void; onClose: () => void }) {
  const [state, setState] = useState<Search>({ q: '', filters: NO_FILTER });
  return (
    <div role="dialog" aria-modal="true" aria-label="Chọn động tác" className="fixed inset-0 z-40 bg-bg">
      <Screen footer={
        <Footer className="flex items-center gap-3">
          <span className="flex-1 text-sm text-ink-2">{moves.length} động tác đã chọn</span>
          <button className={primary} onClick={onClose}>Xong</button>
        </Footer>}>
        <div className="flex items-center justify-between">
          <h1 className="text-[20px] font-bold">Chọn động tác</h1>
          <button aria-label="Đóng" className="flex size-11 items-center justify-center rounded-full bg-surface shadow-card" onClick={onClose}><Icon name="close" /></button>
        </div>
        <ExerciseBrowser value={state} onChange={setState} picked={moves} onPick={onAdd} />
      </Screen>
    </div>
  );
}
