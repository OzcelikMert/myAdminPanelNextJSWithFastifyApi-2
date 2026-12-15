const randomCustom = (min: number, max: number): number => {
  const low = Math.ceil(Math.min(min, max));
  const high = Math.floor(Math.max(min, max));
  return Math.floor(Math.random() * (high - low + 1)) + low;
};

const range = (
  value: number,
  min: number,
  max: number,
  equal = false
): boolean =>
  equal ? value >= min && value <= max : value > min && value < max;

export const MathLibrary = {
  randomCustom,
  range,
};