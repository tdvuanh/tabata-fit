import { test } from 'node:test';
import assert from 'node:assert/strict';

test('saved data survives a reload (store validates on load)', async () => {
  const mem = new Map<string, string>();
  (globalThis as any).localStorage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => mem.set(k, v) };
  const { actions } = await import('./store.ts?a');
  actions.saveSchedule({ id: 'x', setId: 'fullbody', startDate: '2026-10-31', time: '06:00', repeatDays: [1], remindBeforeMin: 15 });
  const fresh = await import('./store.ts?b'); // a second module instance = a page reload
  assert.equal(fresh.getData().schedules.length, 1);
  assert.throws(() => fresh.actions.importBackup('{"version":1}'), /không phải bản sao lưu/);
});

test('unreadable stored data is kept aside, not overwritten', async () => {
  const mem = new Map<string, string>([['tabata:v1', '{"version":2}']]);
  (globalThis as any).localStorage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => mem.set(k, v) };
  const { getData } = await import('./store.ts?c');
  assert.equal(getData().sets[0].id, 'classic'); // fell back to the seed
  assert.equal(mem.get('tabata:v1:hong'), '{"version":2}');
});

test('import rejects a set with no work time or unknown group', async () => {
  const { actions, getData } = await import('./store.ts?d');
  const good = getData();
  const bad = (patch: object) => JSON.stringify({ ...good, sets: [{ ...good.sets[0], ...patch }] });
  assert.throws(() => actions.importBackup(bad({ workSec: 0, restSec: 0, prepSec: 0 })), /không phải bản sao lưu/);
  assert.throws(() => actions.importBackup(bad({ group: 'x' })), /không phải bản sao lưu/);
  actions.importBackup(JSON.stringify({ ...good, settings: { ...good.settings, volume: 'to' } }));
  assert.equal(getData().settings.volume, 0.8); // wrong-typed setting falls back to default
});

test('dữ liệu cũ chưa có buổi kháng lực vẫn mở được, buổi hỏng thì từ chối', async () => {
  const { actions, getData } = await import('./store.ts?e');
  const { strength: _, ...old } = getData();
  actions.importBackup(JSON.stringify(old));
  assert.deepEqual(getData().strength, []);
  assert.equal(getData().sets.length, old.sets.length);
  const log = { id: 'a', day: 'A' as const, startedAt: '2026-12-25T10:00:00Z', items: [{ slot: 'squat', slug: 'goblet-squat', sets: 2, target: 8, done: [{ n: 8, kg: 5 }] }] };
  actions.saveStrength(log);
  actions.saveStrength({ ...log, finishedAt: '2026-12-25T10:30:00Z' });
  assert.equal(getData().strength.length, 1);
  assert.throws(() => actions.importBackup(JSON.stringify({ ...getData(), strength: [{ ...log, items: [{}] }] })), /không phải bản sao lưu/);
});

test('giáo án tự soạn lưu, sửa, xoá được và đi theo bản sao lưu, giáo án hỏng thì từ chối', async () => {
  const { actions, getData } = await import('./store.ts?g');
  const { programs, ...old } = getData();
  assert.deepEqual(programs, []);
  actions.importBackup(JSON.stringify(old)); // bản sao lưu từ trước khi có giáo án
  const g = { id: 'g', name: 'Chân', note: '', weeks: 6, perWeek: 2, days: [{ title: '', moves: [{ slug: 'goblet-squat', sets: 3, target: 10 }] }] };
  actions.saveProgram(g);
  actions.saveProgram({ ...g, name: 'Mông' });
  actions.importBackup(JSON.stringify(getData()));
  assert.deepEqual(getData().programs.map((x) => x.name), ['Mông']);
  for (const bad of [{ days: [] }, { perWeek: 0 }, { days: [{ title: '', moves: [{ slug: 'khong-co', sets: 3, target: 10 }] }] }]) {
    assert.throws(() => actions.importBackup(JSON.stringify({ ...getData(), programs: [{ ...g, ...bad }] })), /không phải bản sao lưu/);
  }
  actions.deleteProgram('g');
  assert.deepEqual(getData().programs, []);
});
