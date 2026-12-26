import { test } from 'node:test';
import assert from 'node:assert/strict';
import { actions, getData } from './store.ts';
import { hasData, mergeSync, same, type SyncData } from './sync.ts';

const log = (id: string, day = 1, n = 8) => ({ id, day: 'A', startedAt: `2026-12-0${day}T10:00:00Z`, items: [{ slot: 'squat', slug: 'goblet-squat', sets: 2, target: 8, done: [{ n }] }] });
const data = (p: Partial<SyncData> = {}): SyncData => ({ userName: '', strength: [], logs: [], programs: [], sets: [], ...p });
const ids = (d: SyncData) => d.strength.map((l) => l.id);

test('lần đầu đăng nhập: gộp buổi của hai bên theo ngày, hồ sơ lấy của tài khoản', () => {
  const mine = data({ profile: { equip: [], days: 2 }, userName: 'Máy', strength: [log('b', 2)] });
  const m = mergeSync(undefined, mine, data({ profile: { equip: ['band'], days: 3 }, strength: [log('c', 3), log('a', 1)] }));
  assert.deepEqual(ids(m), ['a', 'b', 'c']);
  assert.equal(m.profile?.days, 3);
  assert.equal(m.userName, 'Máy');
});

test('xoá ở một máy thì máy kia cũng mất, buổi mới thêm thì không', () => {
  const base = data({ strength: [log('a'), log('b', 2)] });
  assert.deepEqual(ids(mergeSync(base, data({ strength: [log('a'), log('b', 2), log('c', 3)] }), data({ strength: [log('b', 2)] }))), ['b', 'c']);
  assert.deepEqual(ids(mergeSync(base, data({ strength: [log('b', 2)] }), base)), ['b']);
});

test('máy này xoá nhưng máy kia vừa tập tiếp buổi đó thì giữ', () => {
  const base = data({ strength: [log('a')] });
  assert.equal(mergeSync(base, data(), data({ strength: [log('a', 1, 12)] })).strength[0].items[0].done[0].n, 12);
});

test('không ai sửa gì thì kết quả y nguyên, khỏi ghi lại', () => {
  const first = mergeSync(undefined, data({ profile: { equip: [], days: 3 }, strength: [log('a'), log('b', 2)] }), data());
  const d = JSON.parse(JSON.stringify(first));
  assert.ok(same(mergeSync(d, d, d), d));
});

test('máy mới tinh thì chưa có dữ liệu, set Tabata có sẵn không tính', () => {
  assert.equal(hasData(getData()), false);
  assert.equal(hasData({ ...getData(), strength: [log('a')] }), true);
  assert.equal(hasData({ ...getData(), profile: { equip: [], days: 2 } }), true);
});

test('đăng xuất xong là máy trống, nên phải đăng nhập lại', () => {
  (globalThis as any).localStorage = { getItem: () => null, setItem: () => {} };
  actions.saveStrength(log('a'));
  actions.clearSynced();
  assert.equal(hasData(getData()), false);
});
