import { BackSide, DataTexture, DoubleSide, GLSL3, Mesh, Quaternion, RawShaderMaterial, Vector4, type BufferGeometry, type IUniform, type ShaderMaterialParameters, type Vector3 } from 'three';
import { BONES, VERTEX } from './shaders';

/** Các lượt vẽ; số khớp với uniform `mode` trong shader. */
export const PASS = { solid: 0, ghost: 1, pick: 2, shadow: 3, outline: 4 } as const;
export type Pass = (typeof PASS)[keyof typeof PASS];

const OPTIONS: Record<Pass, ShaderMaterialParameters> = {
  [PASS.solid]: {},
  [PASS.ghost]: { transparent: true, depthWrite: false },
  [PASS.pick]: {},
  [PASS.shadow]: { depthWrite: false },
  [PASS.outline]: { side: BackSide },
};

const vectors = (w: number) => ({ value: Array.from({ length: BONES }, () => new Vector4(0, 0, 0, w)) });

/** Một lưới cùng màu của từng cơ (ảnh 256x1) và góc của từng đoạn xương. */
export class MeshLayer {
  mesh?: Mesh<BufferGeometry, RawShaderMaterial>;
  visible = false;
  private colors = new DataTexture(new Uint8Array(256 * 4), 256, 1);
  private rotations = vectors(1);
  private offsets = vectors(0);
  private materials: Record<Pass, RawShaderMaterial>;

  constructor(fragmentShader: string, shared: Record<string, IUniform>) {
    const material = (mode: Pass) => new RawShaderMaterial({
      glslVersion: GLSL3, vertexShader: VERTEX, fragmentShader, side: DoubleSide,
      uniforms: {
        ...shared, qr: this.rotations, qd: this.offsets, st: { value: this.colors }, mode: { value: mode },
        flat_: { value: mode === PASS.shadow ? 1 : 0 }, grow: { value: mode === PASS.outline ? 0.0011 : 0 },
      },
      ...OPTIONS[mode],
    });
    this.materials = { 0: material(0), 1: material(1), 2: material(2), 3: material(3), 4: material(4) };
  }

  setGeometry(geo: BufferGeometry) {
    this.mesh = new Mesh(geo, this.materials[PASS.solid]);
    this.mesh.frustumCulled = false;
    this.mesh.visible = false;
    return this.mesh;
  }

  /** alpha 255 đặc, 128 trong suốt, 0 ẩn */
  setColors(rgba: Uint8Array) {
    (this.colors.image.data as Uint8Array).set(rgba);
    this.colors.needsUpdate = true;
  }

  /** Xoay đoạn xương thứ i theo q, đưa điểm gốc `from` tới `to`; ghi dạng quaternion kép. */
  setBone(i: number, q: Quaternion, from: Vector3, to: Vector3) {
    const t = to.clone().sub(from.clone().applyQuaternion(q));
    const d = new Quaternion(t.x / 2, t.y / 2, t.z / 2, 0).multiply(q);
    this.rotations.value[i].set(q.x, q.y, q.z, q.w);
    this.offsets.value[i].set(d.x, d.y, d.z, d.w);
  }

  prepare(pass: Pass) {
    if (!this.mesh) return;
    this.mesh.visible = this.visible;
    this.mesh.material = this.materials[pass];
  }
}
