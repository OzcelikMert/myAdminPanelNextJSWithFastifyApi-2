import { VariableLibrary } from '@library/variable';
import { StringLibrary } from '@library/variable/string';
import { PathUtil } from '@utils/path.util';

const getUploadedImageSrc = (imageName?: string): string => {
  return imageName && !VariableLibrary.isEmpty(imageName)
    ? StringLibrary.isUrl(imageName)
      ? imageName
      : PathUtil.getImageURL(imageName)
    : '/images/empty.png';
};

const getUploadedFlagSrc = (imageName?: string): string => {
  return imageName && !VariableLibrary.isEmpty(imageName)
    ? StringLibrary.isUrl(imageName)
      ? imageName
      : PathUtil.getFlagURL(imageName)
    : '/images/empty.png';
};

export const ImageSourceUtil = {
  getUploadedImageSrc: getUploadedImageSrc,
  getUploadedFlagSrc: getUploadedFlagSrc,
};
