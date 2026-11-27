import { z } from "zod"
import { GF } from "../../common"
import { languageEnum } from "../../common/enum"


export let postIdSchema = (lang: languageEnum) => z.object({
  params: z.object({
    postId: GF.id(lang)
  })
})

export let createPostSchema = (lang: languageEnum) => z.object({
  body: z.strictObject({
    content: GF.content(lang, 2000)
  })
})

export let updatePostSchema = (lang: languageEnum) => z.object({
  params: z.object({
    postId: GF.id(lang)
  }),
  body: z.strictObject({
    content: GF.content(lang, 2000)
  })
})

export let getPostsSchema = (lang: languageEnum) => z.object({
  query: z.object({
    page: GF.page(lang).optional(),
    limit: GF.limit(lang).max(50).optional()
  })
})
