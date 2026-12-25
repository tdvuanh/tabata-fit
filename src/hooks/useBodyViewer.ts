import { useEffect, useState } from 'react';
import { fetchBody } from '../body/model';
import type { BodyViewer } from '../body/viewer';

export type BodyViewerState = { status: 'loading'; progress: number } | { status: 'ready'; viewer: BodyViewer } | { status: 'failed' };

let ready: BodyViewer | null = null;
let files: ReturnType<typeof download> | null = null;
let loading: Promise<BodyViewer> | null = null;
let progress = 0;
const watchers = new Set<(frac: number) => void>();

const download = () => Promise.all([import('../body/viewer'), fetchBody((f) => { progress = f; watchers.forEach((w) => w(f)); })]);
const getFiles = () => (files ??= download().catch((e) => { files = null; throw e; }));

/** Tải ngầm sẵn three.js và lưới, chưa dựng mô hình. Lỗi thì thôi, lúc mở mô hình sẽ tải lại. */
export const preloadBody = () => void getFiles().catch(() => {});

/** Dựng mô hình ở lần đầu cần tới, sau đó cả app dùng chung. Lỗi thì lần sau thử lại. */
function getViewer() {
  loading ??= getFiles()
    .then(([m, [model, skin]]) => new m.BodyViewer(model, skin))
    .then((v) => (ready = v))
    .catch((e) => { loading = null; throw e; });
  return loading;
}

export function useBodyViewer(): BodyViewerState {
  const [state, setState] = useState<BodyViewerState>(() => (ready ? { status: 'ready', viewer: ready } : { status: 'loading', progress }));
  useEffect(() => {
    if (ready) return;
    let alive = true;
    const watch = (frac: number) => setState({ status: 'loading', progress: frac });
    watchers.add(watch);
    getViewer()
      .then((viewer) => alive && setState({ status: 'ready', viewer }), (e) => { console.error(e); if (alive) setState({ status: 'failed' }); })
      .finally(() => watchers.delete(watch));
    return () => { alive = false; watchers.delete(watch); };
  }, []);
  return state;
}
