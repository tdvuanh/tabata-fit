import type { Exercise } from '../lib/exercises';
export interface Part { n: string; l: string; g: string; y: number; k: 'mus' | 'bone' | 'cart' | 'conn' | 'eye'; a?: string }
export type Sel = { i: number; g?: undefined } | { g: string; i?: undefined } | null;
export function load(onProgress?: (frac: number) => void): Promise<void>;
export function parts(): Part[];
export function muscles(e: Exercise): { m: string[]; p: string[] };
export function attach(host: HTMLElement, on?: { pick?: (i: number | null) => void; busy?: (b: boolean) => void; error?: () => void; scroll?: boolean }): () => void;
export function move(e: Exercise | null): boolean;
export function setPlaying(p: boolean): void;
export function select(s: Sel, fly?: boolean): void;
export function setLayer(l: 0 | 1 | 2 | 4): void;
export function view(deg: number): void;
export const GROUPS: string[];
