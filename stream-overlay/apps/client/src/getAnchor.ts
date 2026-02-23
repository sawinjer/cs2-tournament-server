import * as THREE from "three";

type Predicat = (obj: THREE.Object3D) => boolean;

export const getAnchor = (
  scene: THREE.Group,
  predicat: Predicat,
): THREE.Object3D | null => {
  let result: THREE.Object3D | null = null;

  scene.traverse((obj) => {
    if (predicat(obj)) {
      result = obj;
    }
  });

  return result;
};
