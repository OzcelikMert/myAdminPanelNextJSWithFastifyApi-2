type ILangContent = {
  langId: string;
};

const getWithFallBack = <T extends ILangContent>(
  contents: T[],
): T | undefined => {
  if (!contents || !Array.isArray(contents) || !contents.length) return undefined;
  return contents[0];
};

export const ContentUtils = {
  getWithFallBack,
};
