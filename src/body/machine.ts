import { BACK, FEET, FRONT, IN, body, box, curl, foot, hinge, lying, onBack, press, room, squat, stand, wide, type V3 } from './barbell.ts';
import { POSES, type GearSpec, type Move } from './moves.js';
import type { Pose } from './rig.js';

// Động tác với máy tập và máy cáp, viết cùng kiểu với moves.js nhưng để riêng vì moves.js chép nguyên từ trang mẫu.
const reuse = (slug: string) => POSES[slug]!.k;

// ---------- khung máy
type End = string | V3;
const cable = (from: End, to: End): GearSpec => ['link', from, to, 0.005];
const lever = (from: End, to: End): GearSpec => ['link', from, to, 0.018];
/** Cần máy cho hai tay, đối xứng hai bên. */
const levers = (x: number, y: number, z: number, at = 'h'): GearSpec[] => [lever(at + 'l', [x, y, z]), lever(at + 'r', [-x, y, z]), ['grips']];
/** Dây thừng: mỗi tay một nhánh. */
const rope = (to: V3) => [cable('hl', to), cable('hr', to)];
const straight = (to: V3, half = 0.26): GearSpec[] => [['grip', half], cable('mid', to)];
/** Cột cáp có chồng tạ. */
const tower = (x: number, z: number, top = 2.1): GearSpec[] => [box(x, top / 2, z, 0.07, top, 0.07), box(x, 0.35, z + (x ? 0 : 0.1), 0.2, 0.6, 0.13), box(x, 0.02, z, 0.4, 0.04, 0.4)];
const twoTowers = (x: number, z = 0) => [...tower(x, z), ...tower(-x, z)];
/** Máy Smith: đòn chạy trên hai ray đứng. */
const smith = (z: number): GearSpec[] => [['barbell'], box(0.46, 1.05, z, 0.04, 2.1, 0.05), box(-0.46, 1.05, z, 0.04, 2.1, 0.05), box(0, 2.1, z, 0.96, 0.04, 0.05)];
const SEAT: GearSpec[] = [box(0, 0.38, -0.2, 0.4, 0.06, 0.42), box(0, 0.18, -0.2, 0.08, 0.36, 0.08)];
const CHAIR: GearSpec[] = [...SEAT, ['backpad']];

// ---------- tư thế
const seat = (a: object, o = {}): Pose => ({ p: [0, 0.5, -0.2], r: [-4], l: foot(0.14, 0.22), a, ...o });
const relaxed = { U: [0, 0, 8], F: 12, g: 0.6 }, onHip = { H: [0.21, 1, 0.02], e: [1, 0.1, -0.5], n: [-0.6, 0, -0.6], w: -20 };
const arms = (U: V3, F: number, n: V3 = IN) => ({ U, F, n, g: 1 });
/** Hông đặt sao cho đòn gác vai ở đúng z của ray Smith, thân ngả r độ. */
const RAIL = -0.16;
const underRail = (r: number) => RAIL - 0.577 * Math.sin((r * Math.PI) / 180) + 0.16 * Math.cos((r * Math.PI) / 180);
const smithLunge = (y: number, front: number, back: number, o = {}): Pose => ({ p: [0, y, underRail(6)], r: [6], l: foot(0.1, front), lr: foot(0.1, back, { P: 52 }), a: onBack, ...o });

/** Treo hoặc chống tay, gối quỳ trên bệ đỡ. */
const assisted = (sh: number, z: number, r: number, a: object): Pose => ({ sh: [sh, z], r: [r], l: { G: [-r - 4, 0, 0], S: 92, O: 40 }, a });
const KNEE_PAD: GearSpec[] = [['kneepad'], box(0, 0.9, 0.42, 0.08, 1.8, 0.08), box(0, 0.35, 0.5, 0.22, 0.6, 0.13)];
const chinBar = (x: number, n: V3, e: V3) => room([x, 2.155, 0], n, e);

/** Ngồi máy đạp: cổ chân cách hông d mét theo hướng chếch lên 45 độ. */
const legPress = (d: number, P = -135): Pose => ({ p: [0, 0.42, -0.2], r: [-48], n: [16], l: { f: [0.13, 0.42 + d * 0.7071, -0.2 + d * 0.7071], an: 1, P }, a: { U: [4, 0, 10], F: 14, g: 0.7 } });
const LEG_PRESS: GearSpec[] = [['backpad'], box(0, 0.26, -0.18, 0.4, 0.08, 0.36, -20), ['sled', -135], ...[0.3, -0.3].flatMap((x) => [lever([x, 0.42, 0], [x, 1.35, 0.93]), lever([x, 1.35, 0.93], [x, 0, 0.93])])];
const shin = (S: number): Pose => seat(relaxed, { p: [0, 0.55, -0.2], r: [-8], l: { G: [-80, 0, -2], S, O: 10 } });
const HIGH_CHAIR: GearSpec[] = [box(0, 0.43, -0.12, 0.42, 0.06, 0.5), box(0, 0.2, -0.2, 0.08, 0.4, 0.08), ['backpad']];
const prone = (S: number): Pose => ({ p: [0, 0.6, 0], r: [90], n: [-14], l: { G: [0, 0, 2], S, O: 15 }, a: room([0.2, 0.4, 0.62], FEET, [1, 0.2, -0.3]) });
/** Nhón gót trên bục cao 12 cm. */
const calf = (i: number, a: object, o = {}): Pose => ({ ...stand, p: [0, 0.973 + i * 0.06, i * 0.035], l: { f: [0.1, 0.12, 0], y: 8, P: i * 42 }, a, ...o });
const BLOCK = box(0, 0.06, 0.09, 0.45, 0.12, 0.16);

const chest = body([0.05, 1.2, 0.19], IN, [0.8, -0.7, -0.1]), pressed = body([0.05, 1.25, 0.5], IN, [1, -0.5, 0]);
const halfKneel = (a: object): Pose => ({ p: [0, 0.47, 0], l: foot(0.13, 0.4), lr: { k: [0.1, 0.06, -0.03], f: [0.1, 0.09, -0.42], O: 25 }, a });
const pallof = [cable('hl', [-0.95, 1.2, 0.15]), ...tower(-1, 0.15)];
const row = [body([0.2, 1.24, 0.48], IN, [0.3, -0.4, -1]), body([0.24, 1.12, 0.08], IN, [0.3, -0.3, -1])];
const pulldown = (top: V3, low: V3, n: V3, e: V3) => [body(top, n, e), body(low, n, e)].map((a) => seat(a, { r: [-8] }));
const PULLDOWN: GearSpec[] = [...SEAT, ...tower(0, 0.55, 2.2), box(0, 2.2, 0.25, 0.07, 0.06, 0.66), box(0, 0.68, 0.06, 0.42, 0.08, 0.1)];
const PULLEY: V3 = [0, 2.17, -0.05];
const HIGH: V3 = [0, 1.95, 0.42], LOW: V3 = [0, 0.1, 0.5];
const hip = (z: number, x = 0): Pose => ({ ...stand, p: [-0.05, 0.853, 0], l: { G: [x, 0, z], S: 2, O: 0 }, lr: foot(0.09), a: onHip });

export const MACHINE_POSES: Record<string, Move> = {
  // ===== máy: ngực, vai, lưng, tay
  'machine-chest-press': { k: [body([0.32, 1.25, 0.16], FEET, [1, -0.4, -0.6]), body([0.24, 1.28, 0.5], FEET, [1, -0.4, 0])].map((a) => seat(a, { r: [-10] })), x: [...CHAIR, ...levers(0.42, 1.65, -0.35), lever([0.42, 1.65, -0.35], [-0.42, 1.65, -0.35]), box(0, 0.83, -0.5, 0.08, 1.66, 0.08)], v: 50 },
  'pec-deck': { k: [arms([-88, 0, 78], 16, FRONT), arms([-88, 0, 4], 12)].map((a) => seat(a)), x: [...CHAIR, ...levers(0.18, 1.75, -0.2), box(0, 0.9, -0.5, 0.08, 1.8, 0.08), box(0, 1.77, -0.33, 0.45, 0.06, 0.4)], v: 30 },
  'reverse-pec-deck': { k: [arms([-88, 0, 2], 8), arms([-88, 0, 82], 12, FRONT)].map((a) => seat(a, { r: [4] })), x: [...SEAT, box(0, 0.98, 0, 0.24, 0.36, 0.06), ...levers(0.18, 1.75, 0), box(0, 0.88, 0.12, 0.08, 1.76, 0.08), box(0, 1.77, 0.05, 0.45, 0.06, 0.2)], v: 150 },
  'machine-shoulder-press': { k: [body([0.3, 1.48, 0.06], FRONT, [0.6, -1, 0]), body([0.22, 1.92, 0], FRONT, [1, -0.3, 0])].map((a) => seat(a)), x: [...CHAIR, ...levers(0.42, 1.1, -0.5), lever([0.42, 1.1, -0.5], [-0.42, 1.1, -0.5]), box(0, 0.55, -0.5, 0.08, 1.1, 0.08)], v: 30 },
  'machine-lateral-raise': { k: [8, 82].map((z) => seat({ U: [0, 0, z], F: 88, n: IN, g: 0.8 })), x: [...CHAIR, lever('El', [0.16, 1.03, -0.42]), lever('Er', [-0.16, 1.03, -0.42]), ['grips'], box(0, 0.55, -0.45, 0.08, 1.1, 0.08), box(0, 1.03, -0.42, 0.4, 0.07, 0.07)], v: 25 },
  't-bar-row': { k: [room([0.06, 0.52, 0.2], IN), room([0.1, 0.78, 0.14], IN, [0.6, 1, -0.8])].map((a) => hinge(0.77, -0.2, 58, a, wide)), x: [['landmine', -1.1, 0, 1]], v: 50 },
  'chest-supported-row': { k: [{ V: [0, 0, 6], F: 6, n: IN, g: 1 }, { V: [62, 0, 16], F: 96, n: IN, g: 1 }].map((a) => ({ p: [0, 0.72, -0.12], r: [52], n: [-20], l: foot(0.14, -0.52, { P: 32 }), a })), x: [['pad', 52], ...levers(0.24, 0.2, 0.85), lever([0.24, 0.2, 0.85], [-0.24, 0.2, 0.85])], v: 60 },
  'machine-row': { k: row.map((a) => seat(a, { r: [2] })), x: [...SEAT, box(0, 0.98, -0.02, 0.22, 0.3, 0.06), box(0, 0.45, 0.04, 0.06, 0.9, 0.06), ...levers(0.2, 0.15, 0.6), box(0, 0.08, 0.6, 0.5, 0.16, 0.12)], v: 65 },
  'assisted-pull-up': { k: [assisted(1.53, -0.06, 0, chinBar(0.27, FRONT, [1, -1, 0.15])), assisted(2.08, -0.2, -10, chinBar(0.27, FRONT, [1, -1, 0.15]))], x: [['bar', 2.24, 0], ...KNEE_PAD], v: 140 },
  'assisted-chin-up': { k: [assisted(1.53, -0.06, 0, chinBar(0.19, BACK, [0.35, -1, 0.7])), assisted(2.08, -0.2, -10, chinBar(0.19, BACK, [0.35, -1, 0.7]))], x: [['bar', 2.24, 0], ...KNEE_PAD], v: 140 },
  'assisted-dip': { k: [1.63, 1.37].map((sh, i) => assisted(sh, 0, 6 + i * 10, { h: [0.28, 1.1, 0.03], hf: [0, -0.45, 1], n: FEET, e: [0.35, 0.1, -1], g: 0.7 })), x: [['bars', 1.06, 0.28], ...KNEE_PAD], v: 50 },
  'preacher-curl': { k: [8, 120].map((F) => seat({ V: [-48, 0, 0], F, t: 10, g: 1 }, { r: [8], n: [6] })), x: [...SEAT, box(0, 0.74, -0.02, 0.5, 0.36, 0.06, 42), box(0, 0.33, 0.03, 0.07, 0.66, 0.07), ['ezbar']], v: 60 },
  // ===== máy: chân, mông, bụng
  'leg-press': { k: [legPress(0.42), legPress(0.76)], x: LEG_PRESS, v: 65 },
  'leg-press-calf-raise': { k: [legPress(0.76, -140), legPress(0.76, -100)], x: LEG_PRESS, v: 75 },
  'hack-squat': { k: [0, 0.36].map((d) => ({ p: [0, 0.96 - d * 0.866, -0.3 + d * 0.5], r: [-30], n: [10], l: { f: [0.15, 0.29, 0.12], an: 1, P: -25, y: 10 }, a: body([0.2, 1.38, 0.12], IN, [0.6, -1, 0.2]) })), x: [['backpad'], ['yoke'], ['sled', -25], ...[0.2, -0.2].map((x) => lever([x, 1.55, -0.78], [x, 0.15, 0.03])), lever([0, 1.45, -0.72], [0, 0, -0.72])], v: 62 },
  'leg-extension': { k: [92, 6].map(shin), x: [...HIGH_CHAIR, ['roller', 1]], v: 60 },
  'seated-leg-curl': { k: [8, 98].map(shin), x: [...HIGH_CHAIR, ['roller', -1], ['thighpad']], v: 60 },
  'lying-leg-curl': { k: [6, 105].map(prone), x: [box(0, 0.45, 0.17, 0.42, 0.08, 1.05), box(0, 0.2, 0.17, 0.1, 0.42, 0.7), ['roller', -1]], v: 70 },
  'standing-calf-raise': { k: [0, 1].map((i) => calf(i, body([0.2, 1.38, 0.12], IN, [0.6, -1, 0.3]))), x: [BLOCK, ['yoke'], ...tower(0, -0.45, 1.9)], v: 60 },
  'seated-calf-raise': { k: [2, 34].map((P) => seat(body([0.12, 1.0, 0.34], FEET, [1, -0.3, -0.4]), { l: foot(0.12, 0.2, { f: [0.12, 0.08, 0.2], P }) })), x: [...SEAT, box(0, 0.04, 0.31, 0.45, 0.08, 0.16), ['thighpad']], v: 65 },
  'donkey-calf-raise': { k: [0, 1].map((i) => calf(i, room([0.18, 0.86, 0.6], FEET, [1, 0, -0.6]), { p: [0, 0.96 + i * 0.06, -0.1 + i * 0.035], r: [78], n: [-20] })), x: [BLOCK, box(0, 0.78, 0.64, 0.5, 0.06, 0.2), box(0, 0.38, 0.64, 0.08, 0.76, 0.08), ['hippad']], v: 65 },
  'hip-abduction-machine': { k: reuse('seated-hip-abduction'), x: [...CHAIR, ['kneepads', 1]], sl: 1, v: 25 },
  'hip-adduction-machine': { k: [...reuse('seated-hip-abduction')].reverse(), x: [...CHAIR, ['kneepads', -1]], sl: 1, v: 25 },
  'machine-glute-kickback': { k: reuse('kickback'), x: [box(0, 0.95, 0.61, 0.5, 0.04, 0.04), ...tower(0, 0.66, 1.5), ['roller', -1, 1]], v: 80 },
  'reverse-hyperextension': { k: [-78, 2].map((G) => ({ p: [0, 0.98, 0], r: [90], n: [-12], l: { G: [G, 0, 2], S: 4, O: 30 }, a: room([0.24, 0.78, 0.52], FEET, [1, 0.2, -0.3]) })), x: [box(0, 0.82, 0.36, 0.4, 0.08, 0.72), box(0, 0.4, 0.3, 0.1, 0.8, 0.5)], v: 75 },
  'belt-squat': { k: squat({ H: [0.14, 1.18, 0.34], n: FEET, e: [0.6, -0.8, 0], g: 1 }, 26).map((q) => ({ ...q, p: [0, (q.p as V3)[1] + 0.2, (q.p as V3)[2]], l: foot(0.22, 0, { f: [0.22, 0.2, 0], y: 22 }) })), x: [['belt'], box(0.26, 0.1, 0.05, 0.2, 0.2, 0.42), box(-0.26, 0.1, 0.05, 0.2, 0.2, 0.42)], v: 45 },
  'captains-chair-knee-raise': { k: [{ G: [2, 0, -2], S: 6, O: 30 }, { G: [-100, 0, -2], S: 100, O: 20 }].map((l) => ({ sh: [1.62, 0], r: [0], l, a: { U: [0, 0, 6], F: 90, n: IN, g: 1 } })), x: [box(0, 1.4, -0.17, 0.3, 0.6, 0.07), box(0.24, 1.27, 0.12, 0.1, 0.06, 0.4), box(-0.24, 1.27, 0.12, 0.1, 0.06, 0.4), box(0.24, 0.62, -0.17, 0.06, 1.24, 0.06), box(-0.24, 0.62, -0.17, 0.06, 1.24, 0.06)], v: 50 },
  // ===== máy Smith
  'smith-machine-bench-press': { k: press(0.3, [0, 1.28, 0.2], [0, 1.28, 0.5], [1, -0.5, -0.6]).map((a) => lying(a)), x: [...smith(-0.37), box(0, 0.41, -0.38, 0.3, 0.07, 1), box(0, 0.19, -0.38, 0.16, 0.38, 0.7)], v: 50 },
  'smith-machine-squat': { k: [[0.853, 0], [0.46, 24]].map(([y, r]) => ({ p: [0, y, underRail(r)], r: [r], n: [-r / 3], l: foot(0.18, 0.14, { y: 22 }), a: onBack })), x: smith(RAIL), v: 40 },
  'smith-machine-hip-thrust': { k: [-58, -92].map((r) => ({ sh: [0.5, -0.5], r: [r], n: [20], l: foot(0.13, 0.4), a: body([0.27, 1.02, 0.12], BACK, [1, 0, -0.6]) })), x: [...smith(0.02), box(0, 0.21, -0.62, 0.8, 0.42, 0.32)], v: 40 },
  'smith-machine-romanian-deadlift': { k: [{ ...stand, p: [0, 0.85, 0], l: foot(0.12), a: room([0.25, 0.85, 0.12]) }, hinge(0.8, -0.24, 72, room([0.25, 0.47, 0.12]))], x: smith(0.08), v: 45 },
  'smith-machine-bulgarian-split-squat': { k: [0.76, 0.48].map((y) => smithLunge(y, 0.32, 0, { lr: { f: [0.1, 0.5, -0.5], an: 1, P: 105 } })), x: [...smith(RAIL), box(0, 0.21, -0.61, 0.5, 0.42, 0.3)], v: 50 },
  'smith-machine-reverse-lunge': { k: [smithLunge(0.84, 0.1, 0.1, { lr: foot(0.1, 0.1) }), smithLunge(0.46, 0.1, -0.52)], x: smith(RAIL), v: 50 },
  'smith-machine-split-squat': { k: [0.76, 0.46].map((y) => smithLunge(y, 0.36, -0.42)), x: smith(RAIL), v: 50 },
  // ===== cáp: ngực, vai, lưng, tay
  'cable-fly': { k: [arms([-78, 0, 76], 18, FRONT), arms([-70, 0, -4], 10)].map((a) => ({ p: [0, 0.81, -0.06], r: [16], n: [-8], l: foot(0.12, 0.2), lr: foot(0.12, -0.32, { P: 22 }), a })), x: [cable('hl', [0.95, 1.8, -0.35]), cable('hr', [-0.95, 1.8, -0.35]), ...twoTowers(1, -0.35)], v: 25 },
  'incline-cable-fly': { k: [arms([-90, 0, 78], 16, [0, 0, 1]), arms([-90, 0, 2], 10)].map((a) => lying(a, -48)), x: [['slant', -48, 0.55], cable('hl', [0.95, 0.3, -0.3]), cable('hr', [-0.95, 0.3, -0.3]), ...twoTowers(1, -0.3)], v: 35 },
  'cable-lateral-raise': { k: reuse('lateral-raise'), x: [cable('hl', [-0.8, 0.12, 0.3]), cable('hr', [0.8, 0.12, 0.3]), ...twoTowers(0.88, 0.3)], v: 20 },
  'cable-front-raise': { k: reuse('front-raise'), x: [...straight([0, 0.1, -0.65]), ...tower(0, -0.75)], v: 60 },
  'cable-rear-delt-fly': { k: [arms([-88, 0, -12], 10, FEET), arms([-88, 0, 82], 12, FEET)].map((a) => ({ ...stand, a })), x: [cable('hl', [-0.9, 1.75, 0.55]), cable('hr', [0.9, 1.75, 0.55]), ...twoTowers(0.95, 0.6)], v: 150 },
  'face-pull': { k: reuse('face-pull'), x: [...rope([0, 1.6, 0.95]), ...tower(0, 1)], v: 125 },
  'seated-row': { k: [[0.06, 1.22, 0.5], [0.09, 1.1, 0.14]].map((H, i) => ({ p: [0, 0.42, -0.3], r: [6 - i * 12], n: [-2], l: { f: [0.11, 0.33, 0.41], an: 1, P: -65 }, a: body(H as V3, IN, [0.4, -0.4, -1]) })), x: [box(0, 0.29, -0.3, 0.36, 0.07, 0.6), box(0, 0.14, -0.3, 0.1, 0.28, 0.4), box(0, 0.28, 0.53, 0.45, 0.34, 0.04, 25), ...rope([0, 0.8, 0.85]), ...tower(0, 0.95)], v: 65 },
  'single-arm-cable-row': { k: row.map((a) => ({ p: [0, 0.79, -0.06], r: [10], n: [-6], l: foot(0.12, -0.34, { P: 20 }), lr: foot(0.12, 0.24), a, ar: onHip })), x: [cable('hl', [0.05, 1, 0.92]), ['grips', 1], ...tower(0, 1)], v: 60 },
  'lat-pulldown': { k: pulldown([0.28, 1.9, 0.06], [0.3, 1.46, 0.12], FRONT, [0.8, -1, 0]), x: [...PULLDOWN, ...straight(PULLEY, 0.42)], v: 145 },
  'wide-grip-lat-pulldown': { k: pulldown([0.42, 1.82, 0.05], [0.43, 1.46, 0.1], FRONT, [1, -1, 0]), x: [...PULLDOWN, ...straight(PULLEY, 0.58)], v: 145 },
  'close-grip-lat-pulldown': { k: pulldown([0.06, 1.9, 0.1], [0.08, 1.4, 0.18], IN, [0.6, -1, 0.1]), x: [...PULLDOWN, ...rope(PULLEY)], v: 130 },
  'straight-arm-pulldown': { k: [{ V: [-122, 0, 0], F: 8, n: [0, -1, 0.6], g: 1 }, { V: [-14, 0, 2], F: 8, n: BACK, g: 1 }].map((a) => ({ ...hinge(0.83, -0.08, 20, a), n: [-8] })), x: [...straight([0, 1.95, 0.75], 0.24), ...tower(0, 0.82)], v: 65 },
  'cable-curl': { k: curl(10), x: [...straight(LOW), ...tower(0, 0.6)], v: 60 },
  'rope-hammer-curl': { k: curl(85), x: [...rope(LOW), ...tower(0, 0.6)], v: 60 },
  'tricep-pushdown': { k: [108, 6].map((F) => ({ ...stand, r: [6], a: { U: [-6, 0, 0], F, t: 165, g: 1 } })), x: [...straight(HIGH), ...tower(0, 0.52)], v: 65 },
  'rope-tricep-pushdown': { k: [108, 6].map((F) => ({ ...stand, r: [6], a: { U: [-6, 0, -4], F, t: 85, g: 1 } })), x: [...rope(HIGH), ...tower(0, 0.52)], v: 65 },
  'overhead-tricep-extension': { k: reuse('overhead-tricep').map((q) => ({ p: [0, 0.8, 0], r: [8], l: foot(0.12, 0.22), lr: foot(0.12, -0.32, { P: 22 }), a: q.a })), x: [...rope([0, 0.15, -0.8]), ...tower(0, -0.9)], v: 100 },
  // ===== cáp: mông, đùi, bụng
  'cable-kickback': { k: reuse('kickback'), x: [cable('Al', [0.05, 0.12, 0.72]), box(0, 0.95, 0.64, 0.5, 0.04, 0.04), ...tower(0, 0.78)], v: 80 },
  'cable-pull-through': { k: [hinge(0.79, -0.22, 64, room([0.05, 0.56, -0.02], IN), wide), { ...stand, l: wide, a: room([0.05, 0.86, 0.17], IN) }], x: [...rope([0, 0.2, -0.95]), ...tower(0, -1.05)], v: 60 },
  'cable-standing-hip-abduction': { k: [hip(2, -8), hip(36)], x: [cable('Al', [-0.75, 0.12, 0.14]), ...tower(-0.82, 0.14)], v: 15 },
  'cable-standing-hip-adduction': { k: [hip(30), hip(-12, -14)], x: [cable('Al', [0.85, 0.12, 0.05]), ...tower(0.92, 0.05)], v: 15 },
  'cable-crunch': { k: [{ p: [0, 0.47, -0.08], r: [8], s: [6] }, { p: [0, 0.44, -0.2], r: [38], s: [48], n: [16] }].map((q) => ({ ...q, l: { k: [0.1, 0.06, -0.04], f: [0.08, 0.09, -0.43], O: 40 }, a: body([0.09, 1.56, 0.16], IN, [0.7, -0.8, 0.5]) })), x: [...rope([0, 1.95, 0.6]), ...tower(0, 0.7)], v: 65 },
  'pallof-press': { k: reuse('pallof-press'), x: pallof, v: 25 },
  'cable-pallof-hold': { k: [{ ...reuse('pallof-press')[1] }], x: pallof, v: 25 },
  'half-kneeling-pallof-press': { k: [halfKneel(chest), halfKneel(pressed)], x: [cable('hl', [-0.95, 0.85, 0.15]), ...tower(-1, 0.15)], v: 30 },
  'cable-woodchop': { k: reuse('woodchop'), x: [cable('hl', [0.95, 1.9, 0.1]), ...tower(1, 0.1)], v: 15 },
};
