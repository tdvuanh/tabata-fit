import { test } from 'node:test';
import assert from 'node:assert/strict';
import { currentItem, fresh, type StrengthLog } from './plan.ts';
import { addSet, closeSession, isOver, nextEntry, skipExercise, swapExercise } from './session.ts';

const start = (): StrengthLog => ({ id: 'x', day: 'A', startedAt: '2026-12-01T10:00:00Z', items: [{ ...fresh('squat', 'goblet-squat', 2), kg: 6 }, fresh('push', 'push-up', 1)] });

test('ghi đủ set thì sang bài sau, hết bài thì xong buổi, buổi cũ không bị sửa', () => {
  const a = start(), b = addSet(addSet(a, 10, 8), 9, 8);
  assert.deepEqual(b.items[0].done, [{ n: 10, kg: 8 }, { n: 9, kg: 8 }]);
  assert.equal(currentItem(b), 1);
  assert.equal(a.items[0].done.length, 0);
  assert.equal(isOver(b), false);
  const c = addSet(b, 12, 8);
  assert.deepEqual(c.items[1].done, [{ n: 12 }]); // hít đất không dùng tạ
  assert.equal(isOver(c), true);
  assert.equal(closeSession(c, new Date(0)).finishedAt, '1970-01-01T00:00:00.000Z');
});

test('bỏ bài giữ lại set đã làm và sang bài sau', () => {
  const b = skipExercise(addSet(start(), 10));
  assert.equal(b.items[0].done.length, 1);
  assert.equal(currentItem(b), 1);
});

test('đổi bài thì về mức đầu của bài mới, bỏ mức tạ cũ', () => {
  const it = swapExercise(start(), 'bodyweight-squat').items[0];
  assert.deepEqual([it.slot, it.slug, it.sets, it.target, it.kg], ['squat', 'bodyweight-squat', 2, 8, undefined]);
});

test('set tới điền sẵn theo set vừa làm, kể cả khi vừa bỏ tạ', () => {
  const a = start();
  assert.deepEqual(nextEntry(a.items[0]), { n: 8, kg: 6 });
  assert.deepEqual(nextEntry(addSet(a, 11, 8).items[0]), { n: 11, kg: 8 });
  assert.deepEqual(nextEntry(addSet(a, 11, 0).items[0]), { n: 11, kg: 0 });
});
