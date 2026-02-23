import { GLTF } from "three/examples/jsm/Addons.js";
import {
  applyProgress,
  easeInOutSine,
  eaaseInQuad,
  getProgress,
  spike,
} from "../utils";

export class BombAnimation {
  private stopBomPlantAnimation: (() => void) | null = null;

  constructor(
    private bombModel: GLTF,
    private setBombText: (text: string) => void,
  ) {}

  private get scene() {
    return this.bombModel.scene;
  }

  showBomb() {
    const duration = 100;
    const targetBombXRotation = this.scene.rotation.x - 0.1;
    this.scene.rotation.x += 0.3;
    const startBombXRotation = this.scene.rotation.x;
    const startBombYPosition = this.scene.position.y;
    const startBombYRotation = this.scene.rotation.y;

    let frame = 0;
    let animationShouldStop = false;
    this.stopBomPlantAnimation = () => {
      animationShouldStop = true;
    };

    return new Promise<void>((res) => {
      const intervalId = setInterval(() => {
        const linearProgress = getProgress(frame, duration);
        frame += 1;

        if (animationShouldStop) {
          clearInterval(intervalId);
          return;
        }

        this.scene.position.y = applyProgress(
          linearProgress,
          startBombYPosition,
          0,
        );

        this.scene.rotation.x =
          applyProgress(
            linearProgress,
            startBombXRotation,
            targetBombXRotation,
          ) +
          0.6 * easeInOutSine(spike(frame, 670)) -
          0.3;

        this.scene.rotation.y =
          startBombYRotation + 0.6 * easeInOutSine(spike(frame, 400)) - 0.3;

        if (linearProgress === 1) {
          res();
        }
      }, 10);
    });
  }

  typePinCode() {
    const initialText = "*******";
    const finalText = "7355608";
    const bombPlantTime = 3.4;
    let counter = 1;

    return new Promise<void>((res) => {
      const timerId = setInterval(
        () => {
          this.setBombText(
            initialText.slice(0, initialText.length - counter) +
              finalText.slice(0, counter),
          );

          if (counter === finalText.length) {
            res();
            clearInterval(timerId);
          }

          counter += 1;
        },
        (bombPlantTime / initialText.length) * 1000,
      );
    });
  }

  hideBomb() {
    this.stopBomPlantAnimation?.();
    const startBombYPosition = this.scene.position.y;
    const startBombXRotation = this.scene.rotation.x;
    const startBombYRotation = this.scene.rotation.y;
    const duration = 100;
    let frame = 1;

    return new Promise<void>((res) => {
      const intervalId = setInterval(() => {
        const progress = eaaseInQuad(getProgress(frame, duration));
        frame += 1;

        this.scene.position.y = applyProgress(
          progress,
          startBombYPosition,
          -40,
        );
        this.scene.rotation.x = applyProgress(progress, startBombXRotation, 0);
        this.scene.rotation.y = applyProgress(progress, startBombYRotation, 0);

        if (progress === 1) {
          clearInterval(intervalId);
          res();
        }
      }, 10);
    });
  }
}
