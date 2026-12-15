import { PostTypeId, postTypes } from '@constants/postTypes';
import { IPostGetPageTitleParamUtil } from 'types/utils/post.util';
import { postTermTypes } from '@constants/postTermTypes';
import { EndPoints } from '@constants/endPoints';
import { PathUtil } from '@utils/path.util';
import { PostEndPoint } from '@constants/endPoints/post.endPoint';
import { IBreadCrumbData } from '@redux/features/breadCrumbSlice';
import { PostSchema } from '@schemas/post.schema';
import { ArrayLibrary } from '@library/variable/array';

const getPagePath = (postTypeId: PostTypeId) => {
  let pagePath = '';

  if ([PostTypeId.Page].includes(postTypeId)) {
    pagePath = EndPoints.POST(postTypeId);
  } else if ([PostTypeId.Product].includes(postTypeId)) {
    pagePath = PathUtil.createPath(
      EndPoints.ECOMMERCE,
      EndPoints.POST(postTypeId)
    );
  } else {
    pagePath = PathUtil.createPath(
      EndPoints.THEME_CONTENT,
      EndPoints.POST(postTypeId)
    );
  }

  return new PostEndPoint(pagePath);
};

const getPageTitles = (params: IPostGetPageTitleParamUtil) => {
  let titles: IBreadCrumbData[] = [
    {
      title: params.t(
        ArrayLibrary.findSingle(postTypes, 'id', params.postTypeId)?.langKey ?? '[noLangAdd]'
      ),
      url: getPagePath(params.postTypeId).LIST,
    },
  ];

  if (params.termTypeId) {
    titles.push({
      title: params.t(
        ArrayLibrary.findSingle(postTermTypes, 'id', params.termTypeId)?.langKey ??
          '[noLangAdd]'
      ),
      url: getPagePath(params.postTypeId).TERM_WITH(params.termTypeId).LIST,
    });
  }

  if (params.postTypeId == PostTypeId.Product) {
    titles = [
      {
        title: params.t('eCommerce'),
      },
      ...titles,
    ];
  } else if (
    ![PostTypeId.Page, PostTypeId.Product].includes(params.postTypeId)
  ) {
    titles = [
      {
        title: params.t('themeContents'),
      },
      ...titles,
    ];
  }

  return titles;
};

const getSchema = (typeId: PostTypeId, _id?: string) => {
  let postSchema = null;
  if (typeId == PostTypeId.Product) {
    if (_id) {
      postSchema = PostSchema.putProductWithId;
    } else {
      postSchema = PostSchema.postProduct;
    }
  } else {
    if (_id) {
      postSchema = PostSchema.putWithId;
    } else {
      postSchema = PostSchema.post;
    }
  }
  return postSchema;
};

export const PostUtil = {
  getPagePath: getPagePath,
  getPageTitles: getPageTitles,
  getSchema: getSchema,
};