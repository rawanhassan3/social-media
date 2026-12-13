import { z } from "zod";
import { GF } from "../../common";
import { languageEnum } from "../../common/enum";

export const commentIdSchema = (lang: languageEnum) =>
  z.object({
    params: z.object({
      commentId: GF.id(lang)
    })
  });

export const createCommentSchema = (lang: languageEnum) =>
  z.object({
    params: z.object({
      postId: GF.id(lang)
    }),
    body: z.strictObject({
      content: GF.content(lang, 1000),
      parentId: GF.id(lang).optional()
    })
  });

export const getPostCommentsSchema = (lang: languageEnum) =>
  z.object({
    params: z.object({
      postId: GF.id(lang)
    }),
    query: z.object({
      page: GF.page(lang).optional(),
      limit: GF.limit(lang).max(50).optional()
    })
  });

export const getCommentRepliesSchema = (lang: languageEnum) =>
  z.object({
    params: z.object({
      commentId: GF.id(lang)
    }),
    query: z.object({
      page: GF.page(lang).optional(),
      limit: GF.limit(lang).max(50).optional()
    })
  });

export const updateCommentSchema = (lang: languageEnum) =>
  z.object({
    params: z.object({
      commentId: GF.id(lang)
    }),
    body: z.strictObject({
      content: GF.content(lang, 1000)
    })
  });
