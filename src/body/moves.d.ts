import type { Pose } from './rig';

/** Dụng cụ của bài: [loại, ...tham số], xem gear.ts. */
export type GearSpec = [kind: string, ...args: unknown[]];
/** Động tác của một bài, xem đầu moves.js. */
export interface Move { k: Pose[]; v: number; d?: number; x?: GearSpec[]; sl?: number; c?: number; m?: number; tr?: number; near?: number }
export const POSES: Record<string, Move | undefined>;
export function muscles(e: { slug: string; muscle: string; secondary: string[] }): { m: string[]; p: string[] };
