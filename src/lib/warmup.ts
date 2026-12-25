import { getExercise, type Exercise } from './exercises.ts';

/** art: bài trong thư viện có hình gần giống, dùng khi máy không chạy được 3D. */
export interface WarmupStep { exercise: Exercise; vi: string; how: string; seconds: number; art: string }

const move = (slug: string, name: string, muscle: string, secondary: string[]): Exercise => ({ slug, name, group: 'fullbody', muscle, secondary, equipment: 'Bodyweight', timed: true });

/** 5 phút, chọn theo bài khởi động của NHS: https://www.nhs.uk/live-well/exercise/how-to-warm-up-before-exercising/ */
export const WARMUP: WarmupStep[] = [
  { exercise: move('warm-march', 'March on the spot', 'Quads', ['Calves']), vi: 'Đi bộ tại chỗ', how: 'Đi đều, vung tay tự nhiên, thở đều.', seconds: 90, art: 'high-knees' },
  { exercise: move('warm-heel', 'Heel digs', 'Calves', ['Hamstrings']), vi: 'Chạm gót ra trước', how: 'Lần lượt đặt gót từng chân ra trước, mũi chân hếch lên, gối chân kia hơi chùng.', seconds: 60, art: 'high-knees' },
  { exercise: move('warm-arms', 'Arm raises', 'Shoulders', ['Upper Back']), vi: 'Dang tay lên cao', how: 'Đưa hai tay sang ngang rồi lên quá đầu, hạ xuống chậm. Đau vai thì dừng ở ngang vai.', seconds: 60, art: 'jumping-jack' },
  { exercise: move('warm-knee', 'Knee lifts', 'Quads', ['Glutes', 'Core']), vi: 'Nâng gối', how: 'Đứng thẳng, nâng từng gối lên gần ngang hông, không cần nhanh.', seconds: 30, art: 'high-knees' },
  { exercise: getExercise('bodyweight-squat')!, vi: 'Nhún gối', how: 'Ngồi xuống nửa chừng rồi đứng lên, gót bám sàn. Chưa cần xuống sâu.', seconds: 60, art: 'bodyweight-squat' },
];
