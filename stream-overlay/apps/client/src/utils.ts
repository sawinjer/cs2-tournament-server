export type InterpolationFunction = (x: number) => number;

export const easeInOutSine: InterpolationFunction = (x) => {
  return -(Math.cos(Math.PI * x) - 1) / 2;
};

export const eaaseInQuad = (x: number) => {
  return x ** 4;
};

export const getProgress = (frame: number, duration: number) => {
  return Math.min(frame, duration) / duration;
};

export const applyProgress = (progress: number, start: number, end: number) => {
  return start + (end - start) * progress;
};

export const spike = (frame: number, period: number) => {
  const progress = (frame % period) / period; // from 0 to 1
  const stage = 1 - Math.abs(progress * 2 - 1); // from 0 to 1 and back to 0;
  return stage;
};

export const wait = (durationMS: number) =>
  new Promise<void>((res) => setTimeout(() => res(), durationMS));
