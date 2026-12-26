import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PLAN_SLUGS, activeLog, advice, currentItem, nextItem, type Equip, type Item, type Profile, type StrengthLog } from './plan.ts';
import { buildWorkout } from './program.ts';
import { getExercise } from './exercises.ts';
import { GUIDE } from './guide.ts';

const none: Profile = { equip: [], days: 3 };
const db: Profile = { equip: ['dumbbell'], days: 3 };
let id = 0;
const did = (items: Partial<Item>[], day: 'A' | 'B' = 'A', at = '2026-12-01T10:00:00Z'): StrengthLog =>
  ({ id: String(id++), day, startedAt: at, finishedAt: at, items: items.map((i) => ({ slot: '', slug: '', sets: 2, target: 8, done: [], ...i })) });
const pick = (p: Profile, logs: StrengthLog[], slot: string) => buildWorkout(p, logs).items.find((i) => i.slot === slot)!;
const reps = (n: number[], kg?: number) => n.map((x) => ({ n: x, kg }));
// buổi B ở cuối để lượt kế tiếp quay lại buổi A
const B = did([{ slug: 'dead-bug', done: reps([8, 8]) }], 'B');

test('bài nào trong buổi tập cũng có trong thư viện và có hướng dẫn tiếng Việt', () => {
  for (const s of PLAN_SLUGS) {
    assert.ok(getExercise(s), `${s} không có trong thư viện`);
    assert.ok(GUIDE[s]?.how.length, `${s} thiếu hướng dẫn`);
  }
});

test('không có dụng cụ thì không bao giờ gặp bài cần tạ hay dây', () => {
  const need: Record<Equip, string> = { dumbbell: 'Dumbbell', band: 'Resistance Band' };
  for (const equip of [[], ['band'], ['dumbbell'], ['band', 'dumbbell']] as Equip[][]) {
    for (const logs of [[], [did([{ slug: 'plank', done: reps([20]) }])]]) {
      const { items } = buildWorkout({ equip, days: 3 }, logs);
      assert.equal(items.length, 5);
      assert.equal(new Set(items.map((i) => i.slug)).size, 5);
      for (const k of ['dumbbell', 'band'] as Equip[]) if (!equip.includes(k)) assert.ok(items.every((i) => getExercise(i.slug)!.equipment !== need[k]));
    }
  }
});

test('đủ 12 lần thì lên bài khó hơn, có tạ thì thêm 1 kg', () => {
  const up = pick(none, [did([{ slug: 'incline-push-up', done: reps([12, 12]) }]), B], 'push');
  assert.equal(up.slug, 'knee-push-up');
  assert.equal(up.target, 8);
  const w = pick(db, [did([{ slug: 'goblet-squat', done: reps([12, 13], 6) }]), B], 'squat');
  assert.deepEqual([w.slug, w.kg, w.target], ['goblet-squat', 7, 8]);
  const bar = nextItem('own', db, [did([{ slug: 'bench-press', done: reps([12, 12], 30) }])], 2, { slug: 'bench-press', target: 8 });
  assert.equal(bar.kg, 32.5, 'tạ đòn tăng theo cặp bánh 1,25 kg');
  const rack = [did([{ slug: 'goblet-squat', done: reps([12, 12], 7.5) }]), B];
  assert.deepEqual([pick(db, rack, 'squat').kg, pick(db, rack, 'squat').why], [10, 'Buổi trước đủ 12 lần, hôm nay thêm 2,5 kg']);
  assert.equal(pick(db, [...rack, did([{ slug: 'goblet-squat', done: reps([12, 12], 10) }]), B], 'squat').kg, 12.5, 'bộ tạ cách nhau 2,5 kg thì từ 10 lên 12,5');
  const help = nextItem('own', db, [did([{ slug: 'assisted-pull-up', done: reps([12, 12]) }])], 2, { slug: 'assisted-pull-up', target: 8 });
  assert.equal(help.kg, undefined, 'máy đỡ người thì thêm tạ là dễ hơn, không tự tăng');
});

test('chưa đủ thì thêm một lần, quá nặng thì lùi lại', () => {
  assert.equal(pick(none, [did([{ slug: 'incline-push-up', done: reps([10, 9]) }]), B], 'push').target, 10);
  assert.equal(pick(none, [did([{ slug: 'incline-push-up', done: reps([8, 4]) }]), B], 'push').slug, 'wall-push-up');
  assert.equal(pick(db, [did([{ slug: 'goblet-squat', done: reps([5, 4], 8) }]), B], 'squat').kg, 7);
  // làm một set đủ 12 rồi bỏ thì chưa lên bậc
  assert.equal(pick(none, [did([{ slug: 'incline-push-up', skipped: true, done: reps([12]) }]), B], 'push').slug, 'incline-push-up');
  assert.equal(pick(none, [did([{ slug: 'plank', target: 20, done: reps([25, 20]) }]), B], 'coreA').target, 25);
});

test('bậc cuối cùng thì tăng số lần, không vượt 20', () => {
  assert.equal(pick(none, [did([{ slug: 'diamond-push-up', done: reps([12, 12]) }]), B], 'push').target, 13);
  assert.equal(pick(none, [did([{ slug: 'diamond-push-up', done: reps([25, 25]) }]), B], 'push').target, 20);
});

test('đổi dụng cụ thì bỏ qua bài cũ không còn hợp', () => {
  assert.equal(pick(none, [did([{ slug: 'goblet-squat', done: reps([12, 12], 6) }]), B], 'squat').slug, 'bodyweight-squat');
});

test('nhắc nghỉ hôm sau buổi tập, đủ số buổi trong tuần thì thôi', () => {
  const now = new Date(2026, 11, 25, 9); // thứ sáu
  const on = (d: number) => did([{ done: reps([8]) }], 'A', new Date(2026, 11, d, 18).toISOString());
  assert.deepEqual(advice(none, [], now), { state: 'train', week: 0 });
  assert.equal(advice(none, [on(24)], now).state, 'rest');
  assert.equal(advice(none, [on(25)], now).state, 'done');
  assert.deepEqual(advice({ ...none, days: 2 }, [on(21), on(23)], now), { state: 'enough', week: 2 });
  assert.equal(advice(none, [on(20)], now).week, 0); // chủ nhật tuần trước
});

test('tập tiếp buổi dở, bỏ qua bài đã skip', () => {
  const l = { ...did([{ done: reps([8, 8]) }, { skipped: true }, {}]), finishedAt: undefined };
  assert.equal(currentItem(l), 2);
  assert.equal(activeLog([l], Date.parse(l.startedAt) + 36e5), l);
  assert.equal(activeLog([l], Date.parse(l.startedAt) + 4 * 36e5), undefined);
});
