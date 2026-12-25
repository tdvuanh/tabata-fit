import { useEffect, useState } from 'react';
import type { BodyViewer } from '../body/viewer';

export type BodyViewerState = { status: 'loading'; progress: number } | { status: 'ready'; viewer: BodyViewer } | { status: 'failed' };

let ready: BodyViewer | null = null;
let loading: Promise<BodyViewer> | null = null;
const watchers = new Set<(frac: number) => void>();

/** three.js và lưới chỉ tải ở lần đầu cần tới, sau đó cả app dùng chung. Lỗi thì lần sau thử lại. */
function getViewer() {
  loading ??= import('../body/viewer')
    .then((m) => m.BodyViewer.load((f) => watchers.forEach((w) => w(f))))
    .then((v) => (ready = v))
    .catch((e) => { loading = null; throw e; });
  return loading;
}

export function useBodyViewer(): BodyViewerState {
  const [state, setState] = useState<BodyViewerState>(() => (ready ? { status: 'ready', viewer: ready } : { status: 'loading', progress: 0 }));
  useEffect(() => {
    if (ready) return;
    let alive = true;
    const watch = (progress: number) => setState({ status: 'loading', progress });
    watchers.add(watch);
    getViewer()
      .then((viewer) => alive && setState({ status: 'ready', viewer }), (e) => { console.error(e); if (alive) setState({ status: 'failed' }); })
      .finally(() => watchers.delete(watch));
    return () => { alive = false; watchers.delete(watch); };
  }, []);
  return state;
}
