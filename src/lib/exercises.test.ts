import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { EXERCISES, findExercise, searchExercises, norm, frameUrl, muscleVi, equipVi } from './exercises.ts';

test('mỗi bài có đủ 3 ảnh và nhãn tiếng Việt', () => {
  assert.ok(EXERCISES.length > 100);
  for (const e of EXERCISES) {
    for (const i of [1, 2, 3] as const) assert.ok(existsSync(`public/${frameUrl(e.slug, i)}`), `${e.slug} thiếu ảnh ${i}`);
    assert.notEqual(muscleVi(e.muscle), e.muscle, `chưa dịch cơ ${e.muscle}`);
    assert.notEqual(equipVi(e.equipment), e.equipment, `chưa dịch dụng cụ ${e.equipment}`);
  }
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
