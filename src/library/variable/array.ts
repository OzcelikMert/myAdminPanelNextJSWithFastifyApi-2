type ISortDirection = "asc" | "desc";

type ISerializableEntry = {
  name: string;
  value: unknown;
};

const convertQueryData = (data: unknown): string =>
  JSON.stringify({
    d: typeof data === "number" ? data.toString() : data,
  });

const getByPath = (source: unknown, path: string): unknown => {
  if (!path) {
    return source;
  }

  let current: unknown = source;
  for (const segment of path.split(".")) {
    if (
      current === null ||
      (typeof current !== "object" && typeof current !== "function")
    ) {
      return undefined;
    }
    current = (current as Record<string, unknown>)[segment];
  }

  return current;
};

const indexOfKey = <T>(
  array: readonly T[],
  key: string,
  value: unknown
): number => {
  if (typeof value === "undefined") {
    return -1;
  }

  const target = convertQueryData(value);

  for (let i = 0; i < array.length; i++) {
    const resolved = getByPath(array[i], key);
    if (convertQueryData(resolved) === target) {
      return i;
    }
  }

  return -1;
};

const findSingle = <T>(
  array: readonly T[],
  key: string,
  value: unknown
): T | undefined => {
  if (typeof value === "undefined") {
    return undefined;
  }

  const target = convertQueryData(value);

  for (const item of array) {
    const resolved = getByPath(item, key);
    if (convertQueryData(resolved) === target) {
      return item;
    }
  }

  return undefined;
};

const findMulti = <T>(
  array: readonly T[],
  key: string,
  value: unknown,
  isMatch = true
): T[] => {
  if (typeof value === "undefined") {
    return [];
  }

  const values = Array.isArray(value) ? value : [value];
  const encodedTargets = new Set(values.map((v) => convertQueryData(v)));

  return array.filter((item) => {
    const resolved = getByPath(item, key);
    const matches = encodedTargets.has(convertQueryData(resolved));
    return matches === isMatch;
  });
};

const orderBy = <T>(
  array: readonly T[],
  key: string,
  sortType: ISortDirection = "asc"
): T[] => {
  const direction = sortType === "desc" ? -1 : 1;

  return [...array].sort((a, b) => {
    const rawA = key ? getByPath(a, key) : a;
    const rawB = key ? getByPath(b, key) : b;

    if (rawA === rawB) {
      return 0;
    }
    if (rawA === undefined || rawA === null) {
      return 1 * direction;
    }
    if (rawB === undefined || rawB === null) {
      return -1 * direction;
    }

    const valA = typeof rawA === "string" ? rawA.toUpperCase() : rawA;
    const valB = typeof rawB === "string" ? rawB.toUpperCase() : rawB;

    if (valA > valB) {
      return 1 * direction;
    }
    if (valA < valB) {
      return -1 * direction;
    }
    return 0;
  });
};

const serializeObject = <T extends ISerializableEntry>(
  array: readonly T[]
): Record<string, T["value"]> => {
  const result: Record<string, T["value"]> = {};
  for (const item of array) {
    result[item.name] = item.value;
  }
  return result;
};

const remove = <T>(array: T[], index: number, deleteCount = 1): T[] => {
  if (index < 0 || index >= array.length) {
    return [];
  }
  return array.splice(index, deleteCount);
};

const includes = <T>(
  array: readonly T[],
  searchElement: T,
  fromIndex?: number
): boolean => array.includes(searchElement, fromIndex);

export const ArrayLibrary = {
  indexOfKey,
  findSingle,
  findMulti,
  orderBy,
  serializeObject,
  remove,
  includes,
};
