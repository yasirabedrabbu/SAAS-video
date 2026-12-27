import * as THREE from "three";
import { random } from "remotion";
import { COLORS } from "../theme";

const SIZE = 256;

/** Tileable value noise. */
const noise = (seed: string, cells: number) => {
  const grid = Array.from({ length: cells * cells }, (_, i) => random(`${seed}-${i}`));
  const at = (x: number, y: number) => grid[(y % cells) * cells + (x % cells)];
  return (u: number, v: number) => {
    const x = u * cells, y = v * cells;
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    const a = at(xi, yi) + (at(xi + 1, yi) - at(xi, yi)) * sx;
    const b = at(xi, yi + 1) + (at(xi + 1, yi + 1) - at(xi, yi + 1)) * sx;
    return a + (b - a) * sy;
  };
};

const texture = (
  pixel: (u: number, v: number) => [number, number, number],
  repeat: number,
  srgb = false,
) => {
  const data = new Uint8Array(SIZE * SIZE * 4);
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      data.set([...pixel(x / SIZE, y / SIZE), 255], (y * SIZE + x) * 4);
    }
  }
  const t = new THREE.DataTexture(data, SIZE, SIZE, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat, repeat);
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
};

const surface = (seed: string, cells: number, repeat: number) => {
  const n1 = noise(`${seed}a`, cells);
  const n2 = noise(`${seed}b`, cells * 4);
  const height = (u: number, v: number) => n1(u, v) * 0.65 + n2(u, v) * 0.35;
  const d = 1 / SIZE;
  return {
    normalMap: texture((u, v) => {
      const dx = (height(u + d, v) - height(u, v)) * 8;
      const dy = (height(u, v + d) - height(u, v)) * 8;
      const len = Math.hypot(dx, dy, 1);
      return [(-dx / len) * 127 + 128, (-dy / len) * 127 + 128, (1 / len) * 127 + 128];
    }, repeat),
    roughnessMap: texture((u, v) => {
      const g = 150 + height(u, v) * 105;
      return [g, g, g];
    }, repeat),
    map: texture((u, v) => {
      const g = 190 + height(u, v) * 65;
      return [g, g, g];
    }, repeat, true),
  };
};

const concrete = surface("concrete", 8, 14);
const hide = surface("leather", 32, 2);
const brushed = surface("metal", 16, 1);
const physical = (p: THREE.MeshPhysicalMaterialParameters) =>
  new THREE.MeshPhysicalMaterial(p);
const bump = (s: number) => new THREE.Vector2(s, s);

export const MAT = {
  brass: physical({ color: "#C9974A", metalness: 1, roughness: 0.36, roughnessMap: brushed.roughnessMap, normalMap: brushed.normalMap, normalScale: bump(0.12) }),
  graphite: physical({ color: COLORS.graphite, metalness: 0.35, roughness: 0.55, roughnessMap: brushed.roughnessMap, clearcoat: 0.8, clearcoatRoughness: 0.18 }),
  steel: physical({ color: "#A3AAB8", metalness: 1, roughness: 0.32, roughnessMap: brushed.roughnessMap, normalMap: brushed.normalMap, normalScale: bump(0.1) }),
  leather: physical({ color: "#4A251B", roughness: 0.75, map: hide.map, normalMap: hide.normalMap, normalScale: bump(0.55), sheen: 0.6, sheenColor: new THREE.Color("#FF8A55") }),
  floor: physical({ color: "#23252D", metalness: 0.3, roughness: 0.45, map: concrete.map, roughnessMap: concrete.roughnessMap, normalMap: concrete.normalMap, normalScale: bump(0.25), clearcoat: 0.6, clearcoatRoughness: 0.25 }),
  paper: physical({ color: COLORS.paper, roughness: 0.85, side: THREE.DoubleSide }),
  glass: physical({ color: "#BFDCFF", roughness: 0.03, transparent: true, opacity: 0.1, clearcoat: 1, depthWrite: false }),
};