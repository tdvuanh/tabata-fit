import type { Move } from './moves.js';
import { swap, type Pose } from './rig.js';

// Động tác khởi động, viết cùng kiểu với moves.js nhưng để riêng vì moves.js chép nguyên từ trang mẫu.
const foot = (z = 0, h = 0, P = 0) => ({ f: [0.1, h, z], P });
const arm = (forward: number, bend: number) => ({ U: [forward, 0, 4], F: bend, g: 0.6 });
const stand: Pose = { p: [0, 0.853, 0], l: foot(), a: { U: [0, 0, 5], F: 8 } };
/** Nhấc chân trái rồi chân phải, giữa hai lần thì đứng hai chân. */
const step = (up: Pose): Pose[] => [up, stand, swap(up)];
const reach = (side: number): Pose => ({ ...stand, a: { U: [0, 0, side], F: 12 } });

export const WARMUP_POSES: Record<string, Move> = {
  'warm-march': { k: step({ ...stand, l: foot(0.12, 0.2, 18), lr: foot(), a: arm(22, 40), ar: arm(-28, 45) }), d: 0.4, v: 55 },
  'warm-heel': { k: step({ ...stand, p: [0, 0.84, -0.03], l: foot(0.34, 0.03, -22), lr: foot(), a: arm(-20, 60), ar: arm(-20, 60) }), d: 0.45, v: 55 },
  'warm-knee': { k: step({ ...stand, l: foot(0.2, 0.42, 15), lr: foot(), a: arm(30, 80), ar: arm(-40, 95) }), d: 0.45, v: 55 },
  'warm-arms': { k: [reach(6), reach(165)], d: 1.3, v: 12 },
};
