// Mô hình cơ thể 3D. File này chỉ ghép các phần: lưới (mesh, layer), động tác (motion), dụng cụ (gear), màu (paint), máy quay (camera).
// rig.js và moves.js chép nguyên từ trang mẫu "Mô hình cơ thể 3D".
import { LinearSRGBColorSpace, Scene, Vector3, WebGLRenderer, WebGLRenderTarget } from 'three';
import type { Exercise } from '../lib/exercises';
import { GROUPS, OrbitCamera } from './camera';
import { color } from './color';
import { Gear } from './gear';
import { MeshLayer, PASS, type Pass } from './layer';
import { buildGeometry, fetchMesh } from './mesh';
import { fetchAsset, type BodyModel } from './model';
import { Motion, hasMotion, solve } from './motion';
import { muscles } from './moves.js';
import { paint, type Depth, type Selection } from './paint';
import { makeRig, type Rig, type Solved } from './rig.js';
import { DETAIL_FRAGMENT, SKIN_FRAGMENT } from './shaders';

export type { Depth, Selection };

export interface HostEvents { onPick?: (part: number | null) => void; onBusy?: (busy: boolean) => void }

const SHADOW = 0xcbd5b4;
const TAP = 6; // px, kéo xa hơn thì là xoay chứ không phải chạm

/** Cả app dùng chung một bản: canvas được gắn vào màn đang mở, rời màn thì ngừng vẽ. */
export class BodyViewer {
  readonly model: BodyModel;
  /** Các nhóm cơ chọn được. */
  readonly groups = GROUPS;
  private rig: Rig;
  private bind: Solved;
  private renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  private el = this.renderer.domElement;
  private orbit = new OrbitCamera(this.el);
  private uniforms = {
    noHead: { value: 1 }, cam: { value: new Vector3() }, ct: { value: this.orbit.controls.target }, eye: { value: new Vector3() }, fl: { value: color(SHADOW) },
  };
  private detail = new MeshLayer(DETAIL_FRAGMENT, this.uniforms);
  private skin = new MeshLayer(SKIN_FRAGMENT, this.uniforms);
  private scene = new Scene();
  private gear = new Gear();
  private motion: Motion;
  private calm = matchMedia('(prefers-reduced-motion: reduce)');

  private ex: Exercise | null = null;
  private sel: Selection = null;
  private depth: Depth = 0;
  private hasGhosts = false;
  private dirty = true;
  private loadingDetail = false;

  private pickTarget = new WebGLRenderTarget(1, 1);
  private pixel = new Uint8Array(4);

  private host: HTMLElement | null = null;
  private events: HostEvents = {};
  private raf = 0;
  private last = 0;
  private resizer = new ResizeObserver(() => this.resize());

  /** Tải khung xương và vỏ. Lưới chi tiết nặng nên để lúc cần mới tải. */
  static async load(onProgress?: (frac: number) => void) {
    const model: BodyModel = await (await fetchAsset('body.json')).json();
    const raw = await fetchMesh('skin.json', model.skin, onProgress);
    return new BodyViewer(model, raw);
  }

  private constructor(model: BodyModel, skin: Uint8Array) {
    this.model = model;
    this.rig = makeRig(model);
    this.bind = solve(this.rig, model.bind);
    this.motion = new Motion(this.rig);
    this.uniforms.eye.value.set(...model.eye);
    this.scene.add(this.skin.setGeometry(buildGeometry(skin, model.skin, true)));
    this.renderer.outputColorSpace = LinearSRGBColorSpace;
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.renderer.autoClear = false;
    this.renderer.setClearColor(0, 0);
    this.el.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
    this.orbit.controls.addEventListener('change', this.invalidate);
    this.el.addEventListener('webglcontextrestored', this.invalidate);
    this.listenForTaps();
    this.applyPose();
    this.applyPaint();
  }

  /** Gắn vào một khung, trả về hàm gỡ ra. scroll: vuốt dọc thì cuộn trang chứ không xoay. */
  attach(host: HTMLElement, { scroll, ...events }: HostEvents & { scroll?: boolean }): () => void {
    this.pause();
    this.host = host;
    this.events = events;
    this.el.style.touchAction = scroll ? 'pan-y' : 'none';
    host.append(this.el);
    this.resizer.observe(host);
    this.resize();
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.frame);
    return () => {
      if (this.host !== host) return;
      this.pause();
      this.el.remove();
      this.host = null;
      this.events = {};
    };
  }

  /** Cho mô hình tập một bài, null thì đứng yên. */
  show(ex: Exercise | null) {
    this.ex = ex;
    this.sel = null;
    this.depth = 0;
    this.motion.set(ex?.slug);
    this.gear.set(this.motion.move?.x);
    this.applyPose();
    this.applyPaint();
    this.orbit.instant = true;
    this.frameMove();
    this.orbit.instant = false;
  }

  hasMotion(ex: Exercise) { return hasMotion(ex.slug); }

  /** Tên các cơ chính của một bài. */
  mainMuscles(ex: Exercise) { return muscles(ex).m; }

  setPlaying(on: boolean) { this.motion.playing = on; }

  select(sel: Selection) {
    this.sel = sel;
    this.applyPaint();
    if (sel) this.move((o) => o.focus(sel.g ?? this.model.parts[sel.i!].g));
  }

  setDepth(depth: Depth) {
    this.depth = depth;
    this.applyPaint();
  }

  /** Nhìn từ góc deg: 0 trước, 90 bên, 180 sau. */
  view(deg: number) { this.move((o) => o.whole(deg)); }

  private invalidate = () => { this.dirty = true; };

  private move(go: (o: OrbitCamera) => void) {
    this.orbit.instant = this.calm.matches;
    go(this.orbit);
    this.orbit.instant = false;
    this.invalidate();
  }

  private frameMove() {
    const mv = this.motion.move;
    if (!mv) return this.orbit.whole(18);
    if (mv.near) return this.orbit.close(mv.v, 1.45, 1.7);
    const points: Vector3[] = [];
    for (let i = 0; i <= 8; i++) {
      const { pose } = this.motion.sample(i / 8);
      points.push(...Object.values(pose.bones).map((b) => b.o.clone()), pose.pt('H', new Vector3(0, 1.76, 0)), pose.grip(''), pose.grip('r'));
    }
    this.orbit.frame(points, mv.v);
  }

  private applyPose() {
    const { pose, travel } = this.motion.sample();
    const { seg } = this.model;
    for (const [k, { q, o, p }] of Object.entries(pose.bones)) {
      const i = seg.indexOf(k[0]) + (k.length > 1 ? seg.length - 5 : 0);
      const base = this.bind.bones[k];
      // lưới chi tiết gốc ở thế đứng thẳng, vỏ gốc ở thế dang tay (bind)
      this.detail.setBone(i, q, p, o);
      this.skin.setBone(i, q.clone().multiply(base.q.clone().conjugate()), base.o, o);
    }
    this.gear.update({ pose, travel, clock: this.motion.clock });
    this.invalidate();
  }

  private applyPaint() {
    const p = paint(this.model, { sel: this.sel, ex: this.ex, depth: this.depth, hasDetail: !!this.detail.mesh });
    this.detail.setColors(p.detail);
    this.skin.setColors(p.skin);
    this.detail.visible = p.showDetail;
    this.skin.visible = p.showSkin;
    this.hasGhosts = p.hasGhosts;
    this.uniforms.noHead.value = p.hideHead ? 1 : 0;
    this.invalidate();
    if (p.wantDetail) void this.loadDetail();
  }

  private async loadDetail() {
    if (this.loadingDetail) return;
    this.loadingDetail = true;
    this.events.onBusy?.(true);
    try {
      this.scene.add(this.detail.setGeometry(buildGeometry(await fetchMesh('mesh.json', this.model), this.model, false)));
      this.applyPaint();
    } catch (e) {
      console.error(e); // vẫn còn vỏ để xem, lần chọn lớp sau sẽ tải lại
    } finally {
      this.loadingDetail = false;
      this.events.onBusy?.(false);
    }
  }

  private pause() {
    cancelAnimationFrame(this.raf);
    this.resizer.disconnect();
  }

  private resize() {
    const w = this.host?.clientWidth, h = this.host?.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.orbit.resize(w, h);
    this.invalidate();
  }

  private frame = (now: number) => {
    // khung đầu có thể mang mốc sớm hơn performance.now() lúc gắn vào, nên chặn số âm
    const dt = Math.min(0.05, Math.max(0, now - this.last) / 1000);
    this.last = now;
    if (this.orbit.step(dt)) this.invalidate();
    if (this.motion.running) {
      this.motion.advance(dt);
      this.applyPose();
    }
    if (this.dirty) {
      this.dirty = false;
      this.draw();
    }
    this.raf = requestAnimationFrame(this.frame);
  };

  private pass(pass: Pass) {
    this.detail.prepare(pass);
    this.skin.prepare(pass);
    this.renderer.render(this.scene, this.orbit.camera);
  }

  private draw() {
    this.uniforms.cam.value.copy(this.orbit.camera.position);
    this.renderer.clear();
    this.pass(PASS.shadow);
    this.pass(PASS.solid);
    if (!this.detail.visible) this.pass(PASS.outline);
    if (!this.gear.empty) this.renderer.render(this.gear.scene, this.orbit.camera);
    if (this.hasGhosts) this.pass(PASS.ghost);
  }

  private listenForTaps() {
    let down: [number, number] | null = null;
    this.el.addEventListener('pointerdown', (e) => {
      down = e.isPrimary ? [e.clientX, e.clientY] : null;
      this.orbit.stop();
    });
    this.el.addEventListener('pointerup', (e) => {
      if (!this.events.onPick || !down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > TAP) return;
      const box = this.el.getBoundingClientRect(), i = this.partAt(e.clientX - box.left, e.clientY - box.top);
      this.events.onPick(i >= 0 && this.model.parts[i].k === 'mus' ? i : null);
    });
  }

  /** Vẽ mã số cơ vào một điểm ảnh rồi đọc lại; -1 là không trúng gì. */
  private partAt(x: number, y: number): number {
    const { camera } = this.orbit, { renderer, pickTarget, pixel } = this;
    camera.setViewOffset(this.host!.clientWidth, this.host!.clientHeight, x, y, 1, 1);
    renderer.setRenderTarget(pickTarget);
    renderer.clear();
    this.pass(PASS.pick);
    renderer.readRenderTargetPixels(pickTarget, 0, 0, 1, 1, pixel);
    renderer.setRenderTarget(null);
    camera.clearViewOffset();
    this.invalidate();
    return pixel[0] - 1;
  }
}
