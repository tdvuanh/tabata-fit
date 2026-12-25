import { useEffect } from 'react';
import type { Depth, Selection } from '../../body/viewer';
import type { BodyViewerState } from '../../hooks/useBodyViewer';
import { BodyStage } from './BodyStage';

/** Mô hình 3D đứng yên, chạm vào cơ để chọn. */
export function AnatomyModel({ state, selection, depth, onPick, className }: {
  state: BodyViewerState; selection: Selection; depth: Depth; onPick: (part: number | null) => void; className?: string;
}) {
  const viewer = state.status === 'ready' ? state.viewer : null;
  // show xoá lựa chọn cũ nên phải chạy trước hai effect dưới
  useEffect(() => viewer?.show(null), [viewer]);
  useEffect(() => viewer?.setDepth(depth), [viewer, depth]);
  useEffect(() => viewer?.select(selection), [viewer, selection]);
  return (
    <BodyStage
      state={state} onPick={onPick} className={className} label="Mô hình cơ thể 3D"
      poster={<img src="intro/co-the.png" alt="" className="size-full object-contain" />}
      fallback={<p className="absolute inset-0 flex items-center justify-center p-8 text-center text-sm text-ink-3">Không mở được mô hình 3D trên máy này. Kiểm tra mạng rồi mở lại trang.</p>}
    />
  );
}
