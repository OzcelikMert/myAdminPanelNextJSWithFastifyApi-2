const isFiniteNumber = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);

const isInt = (value: number): boolean =>
  isFiniteNumber(value) && Number.isInteger(value);

const isFloat = (value: number): boolean =>
  isFiniteNumber(value) && !Number.isInteger(value);

const getPercent = (value: number, min: number, max: number): number => {
  if (!isFiniteNumber(value) || !isFiniteNumber(min) || !isFiniteNumber(max)) {
    return 0;
  }

  const span = max - min;
  if (span === 0) {
    return 0;
  }

  return (100 * (value - min)) / span;
};

export const NumberLibrary = {
  isInt,
  isFloat,
  getPercent,
};