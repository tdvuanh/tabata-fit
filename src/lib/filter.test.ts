import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EXERCISES, searchExercises } from './exercises.ts';
import { KITS, PARTS, inPlace, kitOf, kitsAt, partOf } from './filter.ts';
import { PLAN_SLUGS } from './plan.ts';

const slugs = (f: Parameters<typeof searchExercises>[1], q = '') => searchExercises(q, f).map((e) => e.slug);

test('bài nào cũng có nhóm cơ, dụng cụ và ít nhất một nơi tập', () => {
  for (const e of EXERCISES) {
    assert.ok(PARTS.includes(partOf(e)), `${e.slug} thiếu nhóm cơ (${e.muscle})`);
    assert.ok(KITS.includes(kitOf(e)), `${e.slug} thiếu dụng cụ (${e.equipment})`);
    assert.ok(inPlace(e, 'home') || inPlace(e, 'gym'), `${e.slug} không thuộc nơi nào`);
  }
});

test('lọc không dụng cụ không lẫn bài cần xà, ghế, tạ', () => {
  const free = slugs({ kits: ['Không dụng cụ'] });
  for (const s of ['pull-up', 'dip', 'hanging-leg-raise', 'ab-wheel', 'weighted-push-up', 'towel-pull-up']) assert.ok(!free.includes(s), s);
  for (const s of ['push-up', 'wall-sit', 'chair-dip', 'towel-row']) assert.ok(free.includes(s), s);
});

test('nơi tập: đồ phòng tập không hiện ở nhà, tạ đơn có ở cả hai, bài trong giáo án tự lên đều tập được ở nhà', () => {
  const home = slugs({ place: 'home' }), gym = slugs({ place: 'gym' });
  assert.ok(!home.includes('bench-press') && !home.includes('incline-dumbbell-press') && !gym.includes('plank'));
  assert.ok(home.includes('goblet-squat') && gym.includes('goblet-squat'));
  for (const s of PLAN_SLUGS) assert.ok(home.includes(s), s);
  assert.deepEqual(kitsAt(EXERCISES, 'home'), ['Không dụng cụ', 'Tạ đơn', 'Dây kháng lực', 'Xà đơn', 'Khác']);
});

test('các bộ lọc ghép được với nhau và với ô tìm, chọn nhiều dụng cụ thì lấy hết', () => {
  assert.deepEqual(slugs({ place: 'home', part: 'Ngực', kits: ['Tạ đơn'] }), ['dumbbell-bench-press', 'dumbbell-fly']);
  assert.equal(slugs({ kits: ['Tạ đòn', 'Máy cáp'] }).length, slugs({ kits: ['Tạ đòn'] }).length + slugs({ kits: ['Máy cáp'] }).length);
  assert.ok(slugs({ part: 'Ngực', level: 'beginner' }, 'hít đất').includes('push-up'));
});
