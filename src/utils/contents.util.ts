type ILangContent = {
  langId: string;
};

const getWithFallBack = <T extends ILangContent>(
  contents: T[],
): T | undefined => {
  if (!contents || !Array.isArray(contents) || !contents.length) return undefined;
  return contents[0];
};

const getByLangId = <T extends ILangContent>(
  contents: T[] | undefined,
  langId: string,
): T | undefined =>
  contents?.find((content) => content.langId === langId) ?? getWithFallBack(contents ?? []);

const putLangFirst = <T extends ILangContent>(
  contents: T[] | undefined,
  langId: string,
  createContent: () => T,
): T[] => {
  const selected = contents?.find((content) => content.langId === langId);
  if (!selected) return [createContent(), ...(contents ?? [])];
  return [selected, ...contents!.filter((content) => content !== selected)];
};

export const ContentUtils = {
  getWithFallBack,
  getByLangId,
  putLangFirst,
};
