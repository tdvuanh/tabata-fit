import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clampKg, kgVi, parseKg } from './kg.ts';

test('gõ số kg bằng dấu phẩy hay dấu chấm đều được', () => {
  assert.deepEqual(['7,5', '12.5', '7,', ',5', '', '20'].map(parseKg), [7.5, 12.5, 7, 0.5, 0, 20]);
  assert.deepEqual(['abc', '1,2,3', '-5', '7,555'].map(parseKg), [undefined, undefined, undefined, undefined]);
});

test('viết số kg và giữ trong giới hạn', () => {
  assert.equal(kgVi(17.5), '17,5');
  assert.deepEqual([clampKg(7.5 - 15, 60), clampKg(125, 60), clampKg(0.1 + 0.2, 60)], [0, 60, 0.3]);
});
