import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { BARBELL_POSES } from '../body/barbell.ts';
import { MACHINE_POSES } from '../body/machine.ts';
import { GUIDE } from './guide.ts';
import { EXERCISES, findExercise, searchExercises, norm, frameUrl, muscleVi, equipVi } from './exercises.ts';

test('mỗi bài có đủ 3 ảnh và nhãn tiếng Việt', () => {
  assert.ok(EXERCISES.length > 100);
  for (const e of EXERCISES) {
    for (const i of [1, 2, 3] as const) assert.ok(existsSync(`public/${frameUrl(e.slug, i)}`), `${e.slug} thiếu ảnh ${i}`);
    assert.notEqual(muscleVi(e.muscle), e.muscle, `chưa dịch cơ ${e.muscle}`);
    assert.notEqual(equipVi(e.equipment), e.equipment, `chưa dịch dụng cụ ${e.equipment}`);
  }
});

test('bài tạ đòn, máy và cáp đủ động tác 3D và hướng dẫn, tìm "tạ đòn" không lẫn tạ đơn', () => {
  const bars = EXERCISES.filter((e) => e.equipment === 'Barbell');
  assert.equal(bars.length, 29);
  const gym = EXERCISES.filter((e) => e.equipment === 'Machine' || e.equipment === 'Cable');
  assert.equal(gym.length, 60);
  for (const e of [...bars, ...gym]) {
    assert.ok(BARBELL_POSES[e.slug] ?? MACHINE_POSES[e.slug], `${e.slug} thiếu động tác`);
    assert.ok(GUIDE[e.slug], `${e.slug} thiếu hướng dẫn`);
  }
  assert.deepEqual(searchExercises('tạ đòn'), bars);
  assert.deepEqual(searchExercises('máy tập'), gym.filter((e) => e.equipment === 'Machine'));
  assert.ok(searchExercises('Tạ đơn').every((e) => e.equipment === 'Dumbbell'));
  assert.ok(searchExercises('ta don').length > bars.length);
  assert.equal(findExercise('Squat')?.slug, 'bodyweight-squat');
});

test('khớp tên động tác trong set với thư viện', () => {
  assert.equal(norm('Hít đất'), 'hit dat');
  assert.equal(findExercise('Burpee')?.slug, 'burpee');
  assert.equal(findExercise('push up')?.slug, 'push-up');
  assert.equal(findExercise('Leo núi')?.slug, 'mountain-climber');
  assert.equal(findExercise('Plank chạm vai')?.slug, 'plank-shoulder-tap');
  assert.equal(findExercise('Squat nhảy')?.slug, 'jump-squat');
  assert.equal(findExercise('Lunge')?.slug, 'forward-lunge');
  assert.equal(findExercise('Leg raise')?.slug, 'lying-leg-raise');
  assert.equal(findExercise('Glute bridge')?.slug, 'glute-bridge');
  assert.equal(findExercise('Động tác tự nghĩ'), undefined);
});

test('tìm theo tên, nhóm cơ tiếng Việt và lọc không dụng cụ', () => {
  assert.ok(searchExercises('squat').some((e) => e.slug === 'jump-squat'));
  assert.ok(searchExercises('mông').every((e) => norm([e.muscle, ...e.secondary].join(' ')).includes('glutes')));
  assert.ok(searchExercises('hít đất').some((e) => e.slug === 'push-up'));
  assert.ok(searchExercises('', { noEquip: true }).every((e) => e.equipment === 'Bodyweight'));
  assert.ok(searchExercises('', { group: 'core' }).every((e) => e.group === 'core'));
});
