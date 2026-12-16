import { object, string, array, number, z } from 'zod';
import { StatusId } from '@constants/status';
import { PostTypeId } from '@constants/postTypes';
import { PostTermTypeId } from '@constants/postTermTypes';
import { ZodUtil } from '@utils/zod.util';

const schemaContent = object({
  langId: string().min(1),
  title: string().min(3),
  shortContent: string().optional(),
  image: string().optional(),
  url: string().optional(),
});

const schema = object({
  postTypeId: z.enum(PostTypeId),
  typeId: z.enum(PostTermTypeId),
  statusId: z.enum(StatusId),
  parentId: string().optional(),
  rank: number().default(0),
  contents: array(schemaContent),
});

const postSchema = schema;

const putWithIdSchema = object({
  _id: string().min(1),
}).extend(schema);

const putStatusManySchema = object({
  postTypeId: z.enum(PostTypeId),
  typeId: z.enum(PostTermTypeId),
  statusId: z.enum(StatusId),
  _id: array(string().min(1)).min(1),
});

export type IPostTermPostSchema = z.infer<typeof postSchema>;
export type IPostTermPutWithIdSchema = z.infer<typeof putWithIdSchema>;
export type IPostTermPutStatusManySchema = z.infer<typeof putStatusManySchema>;

export const PostTermSchema = {
  post: postSchema,
  putWithId: putWithIdSchema,
  putStatusMany: putStatusManySchema,
};
