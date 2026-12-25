import type { GearSpec, Move } from './moves.js';
import type { Pose } from './rig.js';

// Động tác với tạ đòn, viết cùng kiểu với moves.js nhưng để riêng vì moves.js chép nguyên từ trang mẫu.
// Thanh đòn luôn nằm trong hai bàn tay, nên đặt tay ở đâu thì thanh ở đó: h là chỗ cổ tay trong phòng, H là so với thân.
export type V3 = [number, number, number];
const BAR: GearSpec = ['barbell'], EZ: GearSpec = ['ezbar'], LANDMINE: GearSpec = ['landmine', 1.55];
export const box = (x: number, y: number, z: number, w: number, h: number, d: number, r = 0): GearSpec => ['box', x, y, z, w, h, d, r];
const BENCH = [box(0, 0.41, -0.38, 0.3, 0.07, 1), box(0, 0.19, -0.38, 0.16, 0.38, 0.7)];

export const foot = (x = 0.1, z = 0, o = {}) => ({ f: [x, 0, z], y: 8, ...o });
export const stand: Pose = { p: [0, 0.853, 0], l: foot() };
export const wide = foot(0.18, 0, { y: 22 }), sumo = foot(0.38, 0, { y: 42 });

// ---------- hướng lòng bàn tay
export const BACK: V3 = [0, 0, -1], FRONT: V3 = [0, 0, 1], FEET: V3 = [0, -1, 0], IN: V3 = [-1, 0, 0];
export const room = (h: V3, n = BACK, e: V3 = [0.5, 0, -1]) => ({ h, n, e, g: 1 });
export const body = (H: V3, n = FRONT, e: V3 = [0.4, -1, 0]) => ({ H, n, e, g: 1 });

/** Đòn gác sau vai, trên cơ thang. */
export const onBack = body([0.33, 1.35, -0.19], FRONT, [0.3, -1, -0.5]);
/** Đòn gác trước vai, khuỷu nâng cao. */
const onFront = body([0.24, 1.35, 0.06], FRONT, [0.3, -0.6, 0.8]);
export const squat = (a: object, lean: number): Move['k'] => [{ ...stand, l: wide, a }, { p: [0, 0.44, -0.24], r: [lean], s: [-4], n: [-16], l: wide, a }];

/** Gập hông: chậu cao y, lùi z, thân ngả r độ. */
export const hinge = (y: number, z: number, r: number, a: object, l = foot(0.12)): Pose => ({ p: [0, y, z], r: [r], n: [-r / 4], l, a });
const lockout = (x: number, l = foot(0.12), n = BACK): Pose => ({ ...stand, p: [0, l === sumo ? 0.77 : 0.85, 0], l, a: room([x, l === sumo ? 0.77 : 0.85, 0.12], n) });

// ---------- nằm ghế: H tính theo thân, y về phía đầu, z lên trần
export const lying = (a: object, r = -90, y = 0.55): Pose => ({ p: [0, y, 0], r: [r], n: [4], l: foot(0.24, 0.42, { y: 12 }), a });
export const press = (x: number, low: V3, high: V3, e: V3): object[] => [body([x, low[1], low[2]], FEET, e), body([x, high[1], high[2]], FEET, e)];

/** Cuốn tay: t là góc xoay cẳng tay, 10 là ngửa, 170 là úp. */
export const curl = (t: number, from = 6, to = 128): Pose[] => [from, to].map((F, i) => ({ ...stand, a: { U: [i * -6, 0, 0], F, t, g: 1 } }));

const overhead = [body([0.24, 1.34, 0.08], FRONT, [0.3, -1, 0.25]), body([0.21, 1.96, 0], FRONT, [1, -0.3, 0])];
const landmineArm = (h: V3, e: V3 = [0.5, -1, -0.2]) => room(h, IN, e);
const free = { U: [-10, 0, 10], F: 25 };

export const BARBELL_POSES: Record<string, Move> = {
  // ===== chân, toàn thân
  'barbell-squat': { k: squat(onBack, 40), x: [BAR], v: 40 },
  'front-squat': { k: squat(onFront, 24), x: [BAR], v: 40 },
  'good-morning': { k: [{ ...stand, a: onBack }, hinge(0.81, -0.2, 74, onBack)], x: [BAR], v: 55 },
  deadlift: { k: [hinge(0.5, -0.3, 54, room([0.25, 0.3, 0.14])), hinge(0.72, -0.27, 50, room([0.25, 0.57, 0.15])), lockout(0.25)], x: [BAR], v: 40 },
  'romanian-deadlift': { k: [lockout(0.25), hinge(0.8, -0.24, 72, room([0.25, 0.47, 0.12]))], x: [BAR], v: 50 },
  'sumo-deadlift': { k: [hinge(0.45, -0.22, 50, room([0.13, 0.26, 0.1]), sumo), lockout(0.13, sumo)], x: [BAR], v: 25 },
  'rack-pull': { k: [hinge(0.72, -0.24, 48, room([0.25, 0.56, 0.12])), lockout(0.25)], x: [BAR, box(0.61, 0.145, 0.08, 0.2, 0.29, 0.34), box(-0.61, 0.145, 0.08, 0.2, 0.29, 0.34)], v: 40 },
  'trap-bar-deadlift': { k: [hinge(0.45, -0.24, 46, room([0.3, 0.26, 0.03], IN)), lockout(0.3, foot(0.12), IN)].map((q, i) => (i ? { ...q, a: room([0.3, 0.85, 0.03], IN) } : q)), x: [['trapbar']], v: 40 },
  'barbell-glute-bridge': { k: [2, 30].map((b) => ({ sh: [0.105, -0.5], r: [-90 - b * 1.12], s: [b * 0.3], n: [b * 0.8], l: foot(0.12, 0.4), a: body([0.27, 1.02, 0.12], BACK, [1, -0.2, -0.5]) })), x: [BAR], v: 55 },
  'barbell-hip-thrust': { k: [-58, -92].map((r) => ({ sh: [0.5, -0.5], r: [r], n: [20], l: foot(0.13, 0.4), a: body([0.27, 1.02, 0.12], BACK, [1, 0, -0.6]) })), x: [BAR, box(0, 0.21, -0.62, 0.9, 0.42, 0.32)], v: 40 },
  'landmine-squat': { k: [{ ...stand, l: wide }, { p: [0, 0.44, -0.24], r: [28], n: [-14], l: wide }].map((q) => ({ ...q, a: body([0.05, 1.2, 0.2], IN, [0.8, -0.7, -0.1]) })), x: [LANDMINE], v: 60 },
  'landmine-romanian-deadlift': { k: [{ ...stand, a: room([0.05, 0.82, 0.2], IN) }, hinge(0.8, -0.22, 66, room([0.05, 0.5, 0.24], IN))], x: [LANDMINE], v: 60 },
  // ===== đẩy
  'bench-press': { k: press(0.3, [0, 1.25, 0.2], [0, 1.36, 0.48], [1, -0.5, -0.6]).map((a) => lying(a)), x: [BAR, ...BENCH], v: 50 },
  'close-grip-bench-press': { k: press(0.15, [0, 1.18, 0.2], [0, 1.34, 0.5], [0.4, -1, -0.5]).map((a) => lying(a)), x: [BAR, ...BENCH], v: 50 },
  'incline-bench-press': { k: press(0.3, [0, 1.34, 0.19], [0, 1.6, 0.42], [1, -0.6, -0.5]).map((a) => lying(a, -48)), x: [BAR, ['slant', -48, 0.55]], v: 50 },
  'decline-bench-press': { k: press(0.3, [0, 1.2, 0.2], [0, 1.28, 0.48], [1, -0.5, -0.6]).map((a) => ({ p: [0, 0.78, 0], r: [-108], n: [6], l: { f: [0.13, 0.62, 0.62], an: 1, P: 20 }, a })), x: [BAR, ['slant', -108, 0.78], box(0, 0.52, 0.56, 0.4, 0.09, 0.09)], v: 50 },
  'barbell-skull-crusher': { k: [100, 6].map((F) => lying({ U: [-94, 0, -7], F, t: 170, g: 1 })), x: [EZ, ...BENCH], v: 60 },
  'overhead-press': { k: overhead.map((a) => ({ ...stand, a })), x: [BAR], v: 30 },
  'push-press': { k: [{ ...stand, p: [0, 0.74, -0.03], r: [6], l: wide, a: overhead[0] }, { ...stand, l: wide, a: overhead[0] }, { ...stand, l: wide, a: overhead[1] }], d: 0.6, x: [BAR], v: 30 },
  'landmine-press': { k: [[0.2, 1.36, 0.22], [0.12, 1.66, 0.5]].map((h) => ({ p: [0, 0.8, -0.05], r: [10], n: [-6], l: foot(0.12, -0.32, { P: 20 }), lr: foot(0.12, 0.22), a: landmineArm(h as V3), ar: free })), x: [['landmine', 1.55, 1]], v: 60 },
  // ===== kéo
  'barbell-row': { k: [hinge(0.79, -0.22, 62, room([0.27, 0.52, 0.16])), hinge(0.79, -0.22, 62, room([0.27, 0.8, 0.1], BACK, [0.6, 1, -0.6]))], x: [BAR], v: 50 },
  'pendlay-row': { k: [hinge(0.72, -0.3, 80, room([0.27, 0.3, 0.2])), hinge(0.72, -0.3, 80, room([0.27, 0.66, 0.14], BACK, [0.7, 1, -0.5]))], x: [BAR], v: 50 },
  'meadows-row': { k: [room([0.2, 0.46, 0.3], IN), room([0.24, 0.84, 0.12], IN, [0.3, 1, -1])].map((a) => ({ p: [0, 0.76, -0.16], r: [62], n: [-16], l: foot(0.12, -0.42, { P: 25 }), lr: foot(0.12, 0.14), a, ar: { h: [0.14, 0.6, 0.2], n: FEET, e: [1, 0.3, 0] } })), x: [['landmine', 1.55, 1]], v: 60 },
  'upright-row': { k: [body([0.19, 0.86, 0.13], BACK, [1, 0.3, 0]), body([0.21, 1.28, 0.17], BACK, [1, 0.5, 0])].map((a) => ({ ...stand, a })), x: [BAR], v: 25 },
  shrug: { k: [-6, 38].map((c) => ({ ...stand, a: { V: [-14, 0, 3], F: 4, n: BACK, g: 1, c: [0, c] } })), x: [BAR], v: 25 },
  // ===== tay
  'ez-bar-curl': { k: curl(20), x: [EZ], v: 35 },
  'reverse-curl': { k: curl(165), x: [BAR], v: 35 },
  'drag-curl': { k: [body([0.24, 0.87, 0.1], FRONT, [0.2, 0, -1]), body([0.24, 1.17, 0.16], FRONT, [0.2, 0, -1])].map((a) => ({ ...stand, a })), x: [BAR], v: 50 },
  'wrist-curl': { k: [45, -30].map((w) => ({ ...stand, a: { U: [-14, 0, 0], F: 22, t: 10, w, g: 1 } })), x: [BAR], v: 40 },
};
