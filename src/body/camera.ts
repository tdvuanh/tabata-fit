import { Box3, PerspectiveCamera, Spherical, Vector3 } from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

const RAD = Math.PI / 180, FOV = 26;
/** Góc quay, độ cao và khoảng cách để nhìn rõ từng nhóm cơ. */
const FOCUS: Record<string, [deg: number, y: number, dist: number]> = {
  'Ngực': [0, 1.3, 1.5], 'Vai': [25, 1.32, 1.7], 'Lưng trên': [180, 1.25, 1.9], 'Lưng dưới': [180, 1.1, 2], 'Cánh tay': [35, 1.2, 1.9],
  'Cẳng tay': [20, 1, 1.9], 'Bàn tay': [10, 0.8, 1.6], 'Bụng': [15, 1.1, 1.7], 'Mông': [160, 0.9, 1.7], 'Gập hông': [10, 0.85, 2],
  'Đùi trước': [12, 0.68, 1.9], 'Đùi trong': [0, 0.7, 1.8], 'Đùi sau': [180, 0.68, 1.9], 'Cẳng chân': [150, 0.32, 1.6], 'Bàn chân': [35, 0.1, 1.1],
  'Cổ': [25, 1.5, 1.4], 'Mặt': [10, 1.6, 1],
};
export const GROUPS = Object.keys(FOCUS);

/** Máy quay xoay quanh người, có bay êm giữa hai góc nhìn. */
export class OrbitCamera {
  readonly camera = new PerspectiveCamera(FOV, 1, 0.05, 30);
  readonly controls: OrbitControls;
  /** Đặt lại thì khung hình kế tiếp nhảy thẳng tới đích thay vì bay. */
  instant = false;
  private flight: { t: number; from: Spherical; to: Spherical; turn: number; a: Vector3; b: Vector3 } | null = null;

  constructor(el: HTMLElement) {
    this.controls = new OrbitControls(this.camera, el);
    Object.assign(this.controls, { enableDamping: true, dampingFactor: 0.12, minDistance: 0.45, maxDistance: 8, enablePan: false });
    this.camera.position.set(0, 1, 5);
    this.controls.target.set(0, 0.87, 0);
  }

  private flyTo(deg: number, phi: number, dist: number, target: Vector3) {
    const from = new Spherical().setFromVector3(this.camera.position.clone().sub(this.controls.target));
    const to = new Spherical(dist, phi * RAD, deg * RAD);
    const turn = to.theta - from.theta;
    this.flight = { t: this.instant ? 1 : 0, from, to, turn: turn - 2 * Math.PI * Math.round(turn / 2 / Math.PI), a: this.controls.target.clone(), b: target };
  }

  /** Khoảng cách đủ thấy một khung rộng w, cao h (mét). */
  private distanceFor(w: number, h: number) {
    const f = 2 * Math.tan((FOV / 2) * RAD);
    return Math.max(h / f, w / f / this.camera.aspect);
  }

  whole(deg: number) { this.flyTo(deg, 86, this.distanceFor(1.02, 2.25), new Vector3(0, 0.84, 0)); }

  close(deg: number, y: number, dist: number) { this.flyTo(deg, 86, dist / Math.min(1, this.camera.aspect * 1.3), new Vector3(0, y, 0)); }

  focus(group: string) { this.close(...FOCUS[group]); }

  /** Ôm vừa mọi điểm, nhìn từ góc deg. */
  frame(points: Vector3[], deg: number) {
    const box = new Box3().setFromPoints(points), c = box.getCenter(new Vector3());
    const right = new Vector3(Math.cos(deg * RAD), 0, -Math.sin(deg * RAD));
    const half = Math.max(...points.map((p) => Math.abs(p.clone().sub(c).dot(right))));
    const h = (box.max.y - box.min.y) * 1.12 + 0.1;
    this.flyTo(deg, 80, this.distanceFor(half * 2 + 0.2, h) + 0.3, new Vector3(c.x, c.y - h * 0.045, c.z));
  }

  resize(w: number, h: number) {
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  stop() { this.flight = null; }

  /** Trả về true khi góc nhìn vừa đổi. */
  step(dt: number): boolean {
    const f = this.flight;
    if (f) {
      f.t = Math.min(1, f.t + dt / 0.7);
      const e = 1 - (1 - f.t) ** 3, mix = (a: number, b: number) => a + (b - a) * e;
      this.controls.target.lerpVectors(f.a, f.b, e);
      this.camera.position.setFromSpherical(new Spherical(mix(f.from.radius, f.to.radius), mix(f.from.phi, f.to.phi), f.from.theta + f.turn * e)).add(this.controls.target);
      if (f.t === 1) this.flight = null;
    }
    this.controls.update();
    return !!f;
  }
}
