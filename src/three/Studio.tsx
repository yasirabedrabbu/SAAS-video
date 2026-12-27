import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { random } from "remotion";
import { MAT } from "./materials";

export const StudioEnv: React.FC = () => {
  const gl = useThree((s) => s.gl);
  const env = useMemo(() => {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#0C0D12");
    const softbox = (color: string, power: number, w: number, h: number, pos: [number, number, number]) => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }),
      );
      m.position.set(...pos);
      m.lookAt(0, 0, 0);
      scene.add(m);
    };
    softbox("#FFB070", 5, 4, 6, [6, 3, 3]);
    softbox("#7FB8FF", 3, 2, 7, [-6, 2, -2]);
    softbox("#FFFFFF", 2.5, 8, 2, [0, 7, 2]);
    softbox("#FF5A1F", 1.5, 8, 1, [0, 1, -7]);
    const pmrem = new THREE.PMREMGenerator(gl);
    const result = pmrem.fromScene(scene, 0.02).texture;
    pmrem.dispose();
    return result;
  }, [gl]);
  return <primitive object={env} attach="environment" />;
};

const cityMaterial = new THREE.ShaderMaterial({
  vertexShader: /* glsl */ `
    varying vec3 vPos;
    void main() {
      vec4 world = modelMatrix * instanceMatrix * vec4(position, 1.0);
      vPos = world.xyz;
      gl_Position = projectionMatrix * viewMatrix * world;
    }
  `,
  fragmentShader: /* glsl */ `
    varying vec3 vPos;
    void main() {
      vec2 g = vec2(vPos.x + vPos.z, vPos.y) * vec2(4.0, 3.0);
      vec2 f = fract(g);
      float h = fract(sin(dot(floor(g), vec2(12.99, 78.23))) * 43758.5453);
      float pane = step(0.25, f.x) * step(f.x, 0.75) * step(0.3, f.y) * step(f.y, 0.75);
      float lit = pane * step(0.72, h);
      vec3 col = vec3(0.012, 0.014, 0.025) + lit * mix(vec3(1.0, 0.55, 0.2), vec3(0.4, 0.65, 1.0), step(0.92, h)) * 0.7;
      gl_FragColor = vec4(col, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }
  `,
});

const setCity = (mesh: THREE.InstancedMesh | null) => {
  if (!mesh) return;
  const m = new THREE.Matrix4();
  for (let i = 0; i < 60; i++) {
    const h = 1.5 + random(`bh${i}`) * 6;
    m.makeScale(0.6 + random(`bw${i}`), h, 0.6);
    m.setPosition((random(`bx${i}`) - 0.5) * 24, h / 2 - 0.5, -15 - random(`bz${i}`) * 5);
    mesh.setMatrixAt(i, m);
  }
  mesh.instanceMatrix.needsUpdate = true;
};

const Bar: React.FC<{ pos: [number, number, number]; size: [number, number, number] }> = ({ pos, size }) => (
  <mesh position={pos} material={MAT.graphite} receiveShadow>
    <boxGeometry args={size} />
  </mesh>
);

export const Studio: React.FC = () => (
  <group>
    <instancedMesh ref={setCity} args={[undefined, undefined, 60]} material={cityMaterial} frustumCulled={false}>
      <boxGeometry args={[1, 1, 1]} />
    </instancedMesh>
    {[-6, -3.6, -1.2, 1.2, 3.6, 6].map((x) => (
      <Bar key={x} pos={[x, 5, -11]} size={[0.12, 10, 0.2]} />
    ))}
    {[0.2, 3.4, 6.6].map((y) => (
      <Bar key={y} pos={[0, y, -11]} size={[14, 0.1, 0.2]} />
    ))}
    {[-4.8, 4.8].map((x) => (
      <Bar key={x} pos={[x, 4, -6.5]} size={[0.7, 9, 0.7]} />
    ))}
  </group>
);