import list from './exercises.json' with { type: 'json' };
import type { Group } from './timeline.ts';
import { GUIDE } from './guide.ts';
import { levelOf, type Level } from './level.ts';

/** Bài tập trong thư viện, nhập từ bryllim/workout-guide bằng scripts/import-exercises.mjs. */
export interface Exercise {
  slug: string;
  name: string;
  group: Group;
  muscle: string;
  secondary: string[];
  equipment: string;
  timed: boolean; // bài giữ tư thế / tính giờ (plank, wall sit...)
}

export const EXERCISES = list as Exercise[];

export const MUSCLE: Record<string, string> = {
  Adductors: 'Đùi trong', Back: 'Lưng', Biceps: 'Tay trước', Calves: 'Bắp chân', Cardio: 'Tim mạch', Chest: 'Ngực',
  Core: 'Bụng', Forearms: 'Cẳng tay', Glutes: 'Mông', Grip: 'Sức nắm', Hamstrings: 'Đùi sau', Lats: 'Xô',
  Legs: 'Chân', 'Lower Back': 'Lưng dưới', 'Posterior Chain': 'Chuỗi cơ sau', Quads: 'Đùi trước', 'Rear Delts': 'Vai sau',
  Shoulders: 'Vai', Triceps: 'Tay sau', 'Upper Back': 'Lưng trên', Hips: 'Hông', Mobility: 'Linh hoạt',
};

export const EQUIPMENT: Record<string, string> = {
  Bodyweight: 'Không dụng cụ', Dumbbell: 'Tạ đơn', Barbell: 'Tạ đòn', Machine: 'Máy tập', Cable: 'Máy cáp', 'Resistance Band': 'Dây kháng lực', 'Pull-up Bar': 'Xà đơn', Towel: 'Khăn',
  Wall: 'Tường', Cardio: 'Dây / thừng', Kettlebell: 'Tạ ấm', Box: 'Bục', Chair: 'Ghế', Bench: 'Ghế dài', Doorway: 'Khung cửa',
  'Stability Ball': 'Bóng tập',
};

export const muscleVi = (m: string) => MUSCLE[m] ?? m;
export const equipVi = (e: string) => EQUIPMENT[e] ?? e;

/** Tên tiếng Việt hay gặp, để set cũ và người gõ tay vẫn khớp được với ảnh. */
const ALIAS: Record<string, string> = {
  'hit dat': 'push-up', 'chong day': 'push-up', 'leo nui': 'mountain-climber', 'squat nhay': 'jump-squat', 'bat nhay': 'jumping-jack',
  'plank cham vai': 'plank-shoulder-tap', squat: 'bodyweight-squat', lunge: 'forward-lunge', 'leg raise': 'lying-leg-raise',
  'nang chan': 'lying-leg-raise', 'gap bung': 'crunch', 'nang mong': 'glute-bridge', 'chay nang goi': 'high-knees',
  'nhay day': 'jump-rope', 'keo xa': 'pull-up', 'ga quay': 'russian-twist', 'dap xe': 'bicycle-crunch', 'sieu nhan': 'superman',
};

/** Bỏ dấu, chữ thường, gom khoảng trắng: "Hít đất" → "hit dat", "Push-up" → "push up". */
export const norm = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

const bySlug = new Map(EXERCISES.map((e) => [e.slug, e]));
const byName = new Map(EXERCISES.map((e) => [norm(e.name), e]));

export const getExercise = (slug: string) => bySlug.get(slug);

/** Tên động tác trong set → bài trong thư viện (khớp tên, slug hoặc tên tiếng Việt quen dùng). */
export function findExercise(move: string): Exercise | undefined {
  const k = norm(move);
  return byName.get(k) ?? bySlug.get(k.replace(/ /g, '-')) ?? (ALIAS[k] ? bySlug.get(ALIAS[k]) : undefined);
}

export function searchExercises(q: string, f: { group?: Group; level?: Level; noEquip?: boolean } = {}): Exercise[] {
  // Từ gõ có dấu thì so cả dấu, không thì "tạ đòn" ra luôn tạ đơn.
  const words = q.normalize('NFC').toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  const alias = ALIAS[norm(q)];
  return EXERCISES.filter((e) => {
    if (f.group && e.group !== f.group) return false;
    if (f.level && levelOf(e.slug) !== f.level) return false;
    if (f.noEquip && e.equipment !== 'Bodyweight') return false;
    if (!words.length || e.slug === alias) return true;
    const text = [e.name, GUIDE[e.slug]?.vi ?? '', muscleVi(e.muscle), ...e.secondary.map(muscleVi), equipVi(e.equipment), e.muscle, e.equipment].join(' ').toLowerCase();
    const plain = norm(text);
    return words.every((w) => (norm(w) === w ? plain : text).includes(w));
  });
}

/** Đường dẫn tương đối: app chỉ có một trang index.html, điều hướng bằng hash. */
export const frameUrl = (slug: string, i: 1 | 2 | 3) => `exercises/${slug}/${i}.svg`;
