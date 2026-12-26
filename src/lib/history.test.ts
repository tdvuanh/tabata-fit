import { test } from 'node:test';
import assert from 'node:assert/strict';
import { doneLogs, liftsOf, longDate, recordsOf, shortDate, ticks, weekStreak } from './history.ts';
import { reportText } from './report.ts';
import type { SetDone, StrengthLog } from './plan.ts';

const log = (id: string, day: string, ...items: [string, SetDone[]][]): StrengthLog =>
  ({ id, day: 'A', startedAt: `2026-12-${day}T10:00:00`, items: items.map(([slug, done], i) => ({ slot: `${i}`, slug, sets: 2, target: 8, done })) });
const kg = (...w: number[]) => w.map((x) => ({ n: 10, kg: x }));

test('mức tạ gom theo bài, một bài tập hai lần trong buổi thì gộp', () => {
  const lifts = liftsOf([log('a', '01', ['goblet-squat', kg(6, 7)], ['goblet-squat', kg(5)]), log('b', '03', ['goblet-squat', kg(8)], ['plank', []])]);
  assert.deepEqual([...lifts.keys()], ['goblet-squat']);
  assert.deepEqual(lifts.get('goblet-squat')!.map((l) => [l.sets.length, l.best.kg]), [[3, 7], [1, 8]]);
});

test('nặng nhất từ trước tới giờ: lần đầu và lần bằng tạ thì không tính', () => {
  const r = recordsOf([log('a', '01', ['goblet-squat', kg(6)]), log('b', '03', ['goblet-squat', kg(6)]), log('c', '05', ['goblet-squat', kg(8)]), log('d', '07', ['goblet-squat', kg(7)]), log('e', '09', ['push-up', [{ n: 20 }]])]);
  assert.deepEqual([...r].map(([id, s]) => [id, ...s]), [['c', 'goblet-squat']]);
});

test('tuần liền: tuần này chưa tập vẫn giữ chuỗi, bỏ một tuần thì đứt', () => {
  const now = new Date('2026-12-26T12:00:00');
  assert.equal(weekStreak(['2026-12-07T10:00:00', '2026-12-15T10:00:00', '2026-12-16T10:00:00'], now), 2);
  assert.equal(weekStreak(['2026-12-15T10:00:00', '2026-12-21T06:00:00'], now), 2);
  assert.equal(weekStreak(['2026-12-10T10:00:00'], now), 0);
  assert.equal(weekStreak([], now), 0);
  // qua năm mới
  assert.equal(weekStreak(['2026-12-31T10:00:00', '2027-01-04T10:00:00'], new Date('2027-01-05T12:00:00')), 2);
});

test('vạch biểu đồ ôm hết giá trị, kể cả khi mọi buổi bằng nhau', () => {
  for (const v of [[6, 10], [8, 8], [2.5, 37.5], [66.4, 68], [100, 105], [0, 400]]) {
    const [lo, , hi] = ticks(v);
    assert.ok(lo <= Math.min(...v) && hi >= Math.max(...v) && hi > lo, `${v} → ${lo}..${hi}`);
  }
});

test('buổi bỏ dở vẫn gửi được kết quả, buổi rỗng không tính', () => {
  const l = log('a', '01', ['goblet-squat', kg(6)]);
  assert.match(reportText(l), /Buổi A: 1 set\n/);
  assert.match(reportText({ ...l, finishedAt: '2026-12-01T10:30:00' }), /1 set trong 30 phút/);
  assert.equal(doneLogs([l, log('b', '02', ['plank', []])]).length, 1);
});

test('ngày viết kiểu 25/12, khác năm thì có năm', () => {
  assert.equal(shortDate('2026-12-05T10:00:00', new Date('2026-12-26T12:00:00')), '05/12');
  assert.equal(shortDate('2025-12-05T10:00:00', new Date('2026-12-26T12:00:00')), '05/12/2025');
  assert.match(longDate('2026-12-25T10:00:00'), /^thứ sáu 25\/12/);
});
