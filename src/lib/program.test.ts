import { test } from 'node:test';
import assert from 'node:assert/strict';
import { advice, type Equip, type Profile, type StrengthLog } from './plan.ts';
import { getExercise } from './exercises.ts';
import { BUILT_IN, activeProgram, buildWorkout, dayItems, progress, toCustom, type Program } from './program.ts';

const p: Profile = { equip: [], days: 3 };
let id = 0;
const log = (day: string, program?: string, items: StrengthLog['items'] = [{ slot: 'z', slug: 'burpee', sets: 1, target: 8, done: [{ n: 8 }] }]): StrengthLog =>
  ({ id: String(id++), program, day, startedAt: '2026-12-01T10:00:00Z', finishedAt: '2026-12-01T10:30:00Z', items });
const own: Program = { id: 'x', name: 'x', note: '', weeks: 2, perWeek: 2, days: [
  { title: '', moves: [{ slug: 'push-up', sets: 4, target: 15 }, { slug: 'push-up', sets: 1, target: 5 }] },
  { title: '', moves: [{ slug: 'plank', sets: 2, target: 45 }] },
  { title: '', moves: [{ slug: 'goblet-squat', sets: 3, target: 10 }] },
] };

test('các buổi xoay vòng, buổi cũ chưa ghi giáo án tính cho giáo án người mới', () => {
  assert.equal(buildWorkout(p, []).day, 'A');
  assert.equal(buildWorkout(p, [log('A')]).day, 'B');
  assert.equal(buildWorkout(p, [log('A', undefined, [])]).day, 'A'); // bỏ hết bài thì tập lại buổi đó
  assert.equal(buildWorkout(p, [log('A'), log('B', 'fullbody')]).day, 'A');
  assert.equal(buildWorkout(p, [log('B')], own).day, 'A'); // buổi của giáo án khác không ảnh hưởng
  assert.equal(buildWorkout(p, [log('B', 'x')], own).day, 'C');
  assert.equal(buildWorkout(p, [log('C', 'x')], own).day, 'A');
});

test('hai tuần đầu 2 set, tuần 3 lên 3 set, hết số tuần thì báo xong', () => {
  const n = (k: number) => Array.from({ length: k }, () => log('A'));
  assert.equal(buildWorkout(p, n(5)).items[0].sets, 2);
  assert.equal(buildWorkout(p, n(6)).items[0].sets, 3);
  assert.deepEqual(progress(BUILT_IN[0], p, n(4)), { done: 4, total: 24, week: 2, over: false });
  assert.deepEqual(progress(BUILT_IN[0], p, n(30)), { done: 30, total: 24, week: 8, over: true });
});

test('giáo án có sẵn không trùng bài trong một buổi, với mọi dụng cụ', () => {
  for (const equip of [[], ['band'], ['dumbbell'], ['band', 'dumbbell']] as Equip[][]) for (const g of BUILT_IN) for (const i of g.days.keys()) {
    const slugs = dayItems(g, i, { equip, days: 3 }, []).map((x) => x.slug);
    assert.equal(new Set(slugs).size, slugs.length);
    assert.ok(slugs.length >= Math.min(4, g.days[i].moves.length), `${g.id} ${i}`);
    for (const [k, name] of [['dumbbell', 'Dumbbell'], ['band', 'Resistance Band']] as [Equip, string][])
      if (!equip.includes(k)) assert.ok(slugs.every((x) => getExercise(x)!.equipment !== name), `${g.id} ${i} cần ${k}`);
  }
});

test('bài tự soạn giữ số set và mức đã ghi, tăng dần, quá nặng thì về mức đã ghi', () => {
  const first = dayItems(own, 0, p, []);
  assert.deepEqual(first.map((x) => [x.slug, x.sets, x.target]), [['push-up', 4, 15], ['push-up', 1, 5]]);
  const after = (slug: string, sets: number, target: number, reps: number[], kg?: number) =>
    [log('A', 'x', [{ slot: '0', slug, sets, target, done: reps.map((n) => ({ n, kg })) }])];
  assert.equal(dayItems(own, 0, p, after('push-up', 4, 15, [16, 15, 15, 15]))[0].target, 16);
  assert.equal(dayItems(own, 0, p, after('push-up', 4, 15, [15, 8, 5, 4]))[0].target, 15);
  assert.equal(dayItems(own, 1, p, after('plank', 2, 45, [45, 45]))[0].target, 50);
  const w = dayItems(own, 2, p, after('goblet-squat', 3, 10, [14, 14, 14], 8))[0];
  assert.deepEqual([w.kg, w.target], [9, 10]);
});

test('bản sao của giáo án có sẵn ghi đúng các bài đang thấy', () => {
  const c = toCustom(BUILT_IN[0], 'y', p, []);
  assert.deepEqual(c.days[0].moves, dayItems(BUILT_IN[0], 0, p, []).map(({ slug, sets, target }) => ({ slug, sets, target })));
  assert.equal(c.perWeek, 3);
  assert.equal(activeProgram({ ...p, program: 'y' }, [c]), c);
  assert.equal(activeProgram({ ...p, program: 'y' }, []), BUILT_IN[0]);
});

test('4 buổi một tuần thì tập hai ngày liền được', () => {
  const now = new Date(2026, 11, 25, 9);
  const y = { ...log('A', 'split', [{ slot: '0', slug: 'push-up', sets: 1, target: 8, done: [{ n: 8 }] }]), startedAt: new Date(2026, 11, 24, 18).toISOString() };
  assert.equal(advice({ days: 4 }, [y], now).state, 'train');
  assert.equal(advice({ days: 3 }, [y], now).state, 'rest');
});
