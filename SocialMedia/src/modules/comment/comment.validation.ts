import { z } from "zod"
import { GF } from "../../common"
import { languageEnum } from "../../common/enum"


export let commentIdSchema = (lang: languageEnum) => z.object({
  params: z.object({
    commentId: GF.id(lang)
  })
})

export let createCommentSchema = (lang: languageEnum) => z.object({
  params: z.object({
    postId: GF.id(lang)
  }),
  body: z.strictObject({
    content: GF.content(lang, 1000)
  })
})

export let getPostCommentsSchema = (lang: languageEnum) => z.object({
  params: z.object({
    postId: GF.id(lang)
  }),
  query: z.object({
    page: GF.page(lang).optional(),
    limit: GF.limit(lang).max(50).optional()
  })
})

export let updateCommentSchema = (lang: languageEnum) => z.object({
  params: z.object({
    commentId: GF.id(lang)
  }),
  body: z.strictObject({
    content: GF.content(lang, 1000)
  })
})
