import { test } from 'node:test';
import assert from 'node:assert/strict';

test('ngày đầu là lần đầu, ngày sau là quay lại, mỗi ngày đếm một lần', async () => {
  const mem = new Map<string, string>();
  const sent: string[] = [];
  const g = globalThis as any;
  g.localStorage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => mem.set(k, v) };
  g.window = { va: (_: string, p: { path: string }) => sent.push(p.path) };
  const { markOpen } = await import('./analytics.ts?a');
  markOpen('T2');
  markOpen('T2');
  markOpen('T3');
  const reloaded = await import('./analytics.ts?b'); // tải lại trang trong ngày T3
  reloaded.markOpen('T3');
  assert.deepEqual(sent, ['/lan-dau', '/quay-lai', '/quay-lai']);
});
