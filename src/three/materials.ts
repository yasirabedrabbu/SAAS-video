import * as THREE from "three";
import { random } from "remotion";
import { COLORS } from "../theme";

/** Seeded grain and scratches used as a roughness map. */
const makeImperfections = () => {
  const size = 512;
  const data = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    const v = 190 + random(`grain-${i}`) * 50;
    data.set([v, v, v, 255], i * 4);
  }
  for (let s = 0; s < 90; s++) {
    let x = random(`sx-${s}`) * size;
    let y = random(`sy-${s}`) * size;
    const a = random(`sa-${s}`) * Math.PI * 2;
    for (let k = 0; k < 70; k++) {
      const i = ((Math.floor(y) + size) % size) * size + ((Math.floor(x) + size) % size);
      data.set([255, 255, 255, 255], i * 4);
      x += Math.cos(a);
      y += Math.sin(a);
    }
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
};

const rough = makeImperfections();
const physical = (p: THREE.MeshPhysicalMaterialParameters) =>
  new THREE.MeshPhysicalMaterial(p);

export const MAT = {
  brass: physical({ color: "#C9974A", metalness: 1, roughness: 0.34, roughnessMap: rough }),
  graphite: physical({ color: COLORS.graphite, metalness: 0.2, roughness: 0.5, clearcoat: 0.8, clearcoatRoughness: 0.2, roughnessMap: rough }),
  steel: physical({ color: "#8C93A1", metalness: 1, roughness: 0.3, roughnessMap: rough }),
  leather: physical({ color: "#3A1D16", roughness: 0.75, roughnessMap: rough, sheen: 0.6, sheenColor: new THREE.Color("#FF8A55") }),
  floor: physical({ color: "#14161D", metalness: 0.35, roughness: 0.42, roughnessMap: rough, clearcoat: 0.5 }),
  paper: physical({ color: COLORS.paper, roughness: 0.85, side: THREE.DoubleSide }),
  glass: physical({ color: "#BFDCFF", roughness: 0.04, transparent: true, opacity: 0.09, clearcoat: 1, depthWrite: false }),
};