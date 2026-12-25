import { Footer, Icon, Screen, primary } from '../ui';
import { ExerciseBrowser } from './ExerciseBrowser';

/* ---------- ô chọn nhiều động tác trong Tạo set ---------- */
export function ExercisePicker({ moves, onAdd, onClose }: { moves: string[]; onAdd: (name: string) => void; onClose: () => void }) {
  return (
    <div role="dialog" aria-modal="true" aria-label="Chọn động tác" className="fixed inset-0 z-40 bg-bg">
      <Screen footer={
        <Footer className="flex items-center gap-3">
          <span className="flex-1 text-sm text-ink-2">{moves.length} động tác trong set</span>
          <button className={primary} onClick={onClose}>Xong</button>
        </Footer>}>
        <div className="flex items-center justify-between">
          <h1 className="text-[20px] font-bold">Chọn động tác</h1>
          <button aria-label="Đóng" className="flex size-11 items-center justify-center rounded-full bg-surface" onClick={onClose}><Icon name="close" /></button>
        </div>
        <ExerciseBrowser picked={moves} onPick={(e) => onAdd(e.name)} />
      </Screen>
    </div>
  );
}
