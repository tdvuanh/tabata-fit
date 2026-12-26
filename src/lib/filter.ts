import type { Exercise } from './exercises.ts';
import { levelOf, type Level } from './level.ts';

/** Bộ lọc của danh sách bài tập: nơi tập, nhóm cơ, dụng cụ (chọn được nhiều món), mức độ. */
export interface Filters { place?: Place; part?: Part; kits: Kit[]; level?: Level }
export const NO_FILTER: Filters = { kits: [] };

export const PLACES = { home: 'Ở nhà', gym: 'Phòng tập' };
export type Place = keyof typeof PLACES;

/** Nhóm cơ → các cơ chính thuộc nhóm. Bài toàn thân xếp riêng, xem partOf. */
const MUSCLES = {
  Ngực: ['Chest'],
  Lưng: ['Back', 'Lats', 'Upper Back', 'Lower Back'],
  Vai: ['Shoulders', 'Rear Delts'],
  Tay: ['Biceps', 'Triceps', 'Forearms'],
  Bụng: ['Core'],
  Chân: ['Quads', 'Glutes', 'Hamstrings', 'Calves', 'Adductors', 'Legs'],
};
export type Part = keyof typeof MUSCLES | 'Toàn thân';
export const PARTS = [...Object.keys(MUSCLES), 'Toàn thân'] as Part[];
const PART = new Map(Object.entries(MUSCLES).flatMap(([part, list]) => list.map((m) => [m, part as Part])));
export const partOf = (e: Exercise): Part => (e.group === 'fullbody' ? 'Toàn thân' : PART.get(e.muscle)!);

/** Món đồ trong bộ lọc → các loại equipment. Tường, ghế, khăn, khung cửa nhà nào cũng có nên tính là không dụng cụ. */
const EQUIPS = {
  'Không dụng cụ': ['Bodyweight', 'Wall', 'Chair', 'Doorway', 'Towel'],
  'Tạ đơn': ['Dumbbell'],
  'Dây kháng lực': ['Resistance Band'],
  'Xà đơn': ['Pull-up Bar'],
  'Tạ đòn': ['Barbell'],
  'Máy tập': ['Machine'],
  'Máy cáp': ['Cable'],
  Khác: ['Kettlebell', 'Box', 'Bench', 'Dip Bars', 'Ab Wheel', 'Plate', 'Jump Rope', 'Battle Ropes', 'Stability Ball'],
};
export type Kit = keyof typeof EQUIPS;
export const KITS = Object.keys(EQUIPS) as Kit[];
const KIT = new Map(Object.entries(EQUIPS).flatMap(([kit, list]) => list.map((q) => [q, kit as Kit])));
export const kitOf = (e: Exercise): Kit => KIT.get(e.equipment)!;

const HOME_ONLY = ['Bodyweight', 'Wall', 'Chair', 'Doorway', 'Towel', 'Resistance Band', 'Jump Rope'];
const GYM_ONLY = ['Barbell', 'Machine', 'Cable', 'Bench', 'Dip Bars', 'Plate', 'Battle Ropes'];
/** Tạ đơn nhưng phải có ghế dốc. Bài nằm ngang thì nằm sàn vẫn làm được nên vẫn tính là ở nhà. */
const SLANT_BENCH = ['decline-dumbbell-press', 'incline-dumbbell-press', 'incline-dumbbell-curl', 'spider-curl'];
export const inPlace = (e: Exercise, place: Place) =>
  (place === 'gym' ? !HOME_ONLY.includes(e.equipment) : !GYM_ONLY.includes(e.equipment) && !SLANT_BENCH.includes(e.slug));

export const matches = (e: Exercise, f: Partial<Filters>) =>
  (!f.place || inPlace(e, f.place)) && (!f.part || partOf(e) === f.part)
  && (!f.kits?.length || f.kits.includes(kitOf(e))) && (!f.level || levelOf(e.slug) === f.level);

/** Những món có bài ở nơi đang chọn. */
export const kitsAt = (list: Exercise[], place?: Place) => KITS.filter((k) => list.some((e) => kitOf(e) === k && (!place || inPlace(e, place))));
