import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fresh, type StrengthLog } from './plan.ts';
import { reportText } from './report.ts';

test('tin gửi kết quả ghi đủ số lần, số kg, set thiếu và bài bỏ qua', () => {
  const log: StrengthLog = {
    id: 'x', day: 'B', startedAt: '2026-12-25T05:00:00Z', finishedAt: '2026-12-25T05:25:00Z', items: [
      { ...fresh('squat', 'goblet-squat', 2), done: [{ n: 10, kg: 6 }, { n: 8, kg: 6 }] },
      { ...fresh('row', 'one-arm-dumbbell-row', 2), done: [{ n: 8, kg: 5 }, { n: 8, kg: 7.5 }] },
      { ...fresh('coreA', 'plank', 3), done: [{ n: 20 }], skipped: true },
      { ...fresh('push', 'push-up', 2), skipped: true },
    ],
  };
  assert.deepEqual(reportText(log, 'Toàn thân').split('\n').slice(1), [
    'Toàn thân, buổi B: 5 set trong 25 phút',
    '- Squat ôm tạ: 10, 8 lần, 6 kg',
    '- Kéo tạ một tay: 8 (5 kg), 8 (7,5 kg) lần mỗi bên',
    '- Plank: 20 giây, thiếu 2 set',
    '- Hít đất: bỏ qua',
  ]);
  assert.match(reportText(log), /25\/12\/2026/);
});
