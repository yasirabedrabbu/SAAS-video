import { useLayoutEffect } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useTime } from "../utils/useTime";
import { lerp, noise1D, progress } from "../utils/anim";

export interface CameraKey {
  t: number;
  pos: [number, number, number];
  target: [number, number, number];
  fov: number;
}

export const CameraRig: React.FC<{ keys: CameraKey[]; shake?: number }> = ({
  keys, shake = 0.015,
}) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const time = useTime();

  useLayoutEffect(() => {
    let i = 0;
    while (i < keys.length - 2 && time > keys[i + 1].t) i++;
    const a = keys[i];
    const b = keys[Math.min(i + 1, keys.length - 1)];
    const p = progress(time, a.t, b.t);
    const mix = (x: number[], y: number[], k: number) => lerp(x[k], y[k], p);
    camera.position.set(
      mix(a.pos, b.pos, 0) + noise1D("cx", time * 0.7) * shake,
      mix(a.pos, b.pos, 1) + noise1D("cy", time * 0.8) * shake,
      mix(a.pos, b.pos, 2),
    );
    camera.lookAt(mix(a.target, b.target, 0), mix(a.target, b.target, 1), mix(a.target, b.target, 2));
    camera.fov = lerp(a.fov, b.fov, p);
    camera.updateProjectionMatrix();
  }, [camera, keys, shake, time]);

  return null;
};