type CallbackParams = {
  endAnimation: () => void;
};
type Callback = (msFromStart: number, params: CallbackParams) => void;

export const animate = (callback: Callback) => {
  return new Promise<void>((res) => {
    let zero: number | null = null;

    const firstFrame = () => {
      zero = performance.now();
      frame();
    };

    const frame = () => {
      const msFromStart = performance.now() - (zero || 0);
      let shouldFinish = false;
      callback(msFromStart, {
        endAnimation: () => {
          shouldFinish = true;
        },
      });

      if (!shouldFinish) {
        requestAnimationFrame(frame);
      } else {
        res();
      }
    };

    requestAnimationFrame(firstFrame);
  });
};
