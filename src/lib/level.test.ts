import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EXERCISES, searchExercises } from './exercises.ts';
import { LEVELS, LISTED, levelOf, type Level } from './level.ts';
import { neighbor, type Equip, type Profile } from './plan.ts';
import { BUILT_IN, dayItems } from './program.ts';

const ORDER = Object.keys(LEVELS) as Level[];

test('mỗi bài trong thư viện có đúng một mức độ', () => {
  assert.deepEqual(LISTED.map(([slug]) => slug).sort(), EXERCISES.map((e) => e.slug).sort());
});

test('lọc theo mức: ba mức cộng lại đủ thư viện, ghép được với ô tìm', () => {
  assert.equal(ORDER.reduce((n, level) => n + searchExercises('', { level }).length, 0), EXERCISES.length);
  const easy = searchExercises('hít đất', { level: 'beginner' }).map((e) => e.slug);
  assert.ok(easy.includes('push-up') && !easy.includes('archer-push-up'));
});

test('giáo án người mới mở đầu bằng bài người mới, lên bậc thì mức không tụt', () => {
  for (const equip of [[], ['band'], ['dumbbell'], ['band', 'dumbbell']] as Equip[][]) {
    for (const level of [undefined, 'expert'] as const) for (const g of BUILT_IN) for (const i of g.days.keys()) for (const { slot, slug } of dayItems(g, i, { level, equip, days: 3 }, [])) {
      const p: Profile = { level, equip, days: 3 };
      if (!level && g.level === 'beginner') assert.equal(levelOf(slug), 'beginner', slug);
      for (let a = slug, b = neighbor(slot, a, 1, p); b; a = b, b = neighbor(slot, a, 1, p)) {
        assert.ok(ORDER.indexOf(levelOf(b)) >= ORDER.indexOf(levelOf(a)), `${a} khó hơn ${b}`);
      }
      for (let a = slug, b = neighbor(slot, a, -1, p); b; a = b, b = neighbor(slot, a, -1, p)) {
        assert.ok(ORDER.indexOf(levelOf(b)) <= ORDER.indexOf(levelOf(a)), `${b} khó hơn ${a}`);
      }
    }
  }
});
