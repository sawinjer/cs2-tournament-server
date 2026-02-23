import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { Text } from "troika-three-text";
import { getAnchor } from "../getAnchor";

const sceneWith = 300;
const sceneHeight = 300;
const aspectRation = sceneWith / sceneHeight;

export const initBombScene = async (root: HTMLElement, signal: AbortSignal) => {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(75, aspectRation, 0.1, 1000);
  const renderer = new THREE.WebGLRenderer({ alpha: true });
  const light = new THREE.AmbientLight(0x404040, 100);

  scene.background = null;
  scene.add(light);

  const loader = new GLTFLoader();
  const bombModel = await loader.loadAsync("/bomb.glb");

  scene.add(bombModel.scene);
  renderer.setSize(sceneWith, sceneHeight);
  root.append(renderer.domElement);

  camera.position.z = 25;

  bombModel.scene.position.y = -40;

  const anchor = getAnchor(
    bombModel.scene,
    (obj) => obj.name === "displayBottomRight",
  );

  const initialText = "*******";

  const display = new Text();

  if (anchor) {
    display.text = initialText;
    display.font = "/geistmono.ttf";
    display.fontSize = 1.2;
    display.color = 0x000000;
    display.anchorX = "center";
    display.anchorY = "middle";
    display.sync();
    anchor.add(display);
  }

  const animate = () => {
    renderer.render(scene, camera);
  };

  renderer.setAnimationLoop(animate);
  signal.addEventListener("abort", () => {
    renderer.setAnimationLoop(null);
  });

  return {
    bombModel,
    setBombText: (text: string) => {
      display.text = text;
      display.sync();
    },
  };
};
