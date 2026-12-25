import type { Quaternion, Vector3 } from 'three';
import type { BodyModel } from './model';

/** Một tư thế viết gọn, xem đầu rig.js. */
export type Pose = Record<string, unknown>;
export interface Bone { q: Quaternion; o: Vector3; p: Vector3 }
export type Hand = '' | 'r';
/** Tư thế đã giải: vị trí và góc từng đoạn xương, khoá là chữ cái trong `seg`, thêm "r" cho bên phải. */
export interface Solved {
  bones: Record<string, Bone>;
  pt(bone: string, at: Vector3): Vector3;
  grip(hand: Hand): Vector3;
  axis(hand: Hand): Vector3;
  dir(hand: Hand): Vector3;
}
/** rig.js để xương lẫn với hàm trong một object; `solve` ở motion.ts tách ra thành Solved. */
export type RawSolved = Omit<Solved, 'bones'> & Record<string, Bone>;
export interface Rig { solve(p: Pose): RawSolved; p: Record<string, Vector3> }
export function makeRig(m: BodyModel): Rig;
export function swap(p: Pose): Pose;
export function between(a: Pose, b: Pose, t: number, slide?: number): Pose & { p: [number, number, number] };
