import { z } from "zod"
import { GF } from "../../common"
import { languageEnum } from "../../common/enum"


export let userIdSchema = (lang: languageEnum) => z.object({
  params: z.object({
    userId: GF.id(lang)
  })
})

export let updateProfileSchema = (lang: languageEnum) => z.object({
  body: z.strictObject({
    fullName: GF.fullName(lang).optional(),
    phone: GF.phone(lang).optional(),
    gender: GF.gender(lang).optional(),
    DOB: GF.DOB(lang).optional(),
    bio: GF.bio(lang).optional()
  }).refine((data) => Object.keys(data).length > 0, {
    message: "send at least one field to update"
  })
})

export let updatePasswordSchema = (lang: languageEnum) => z.object({
  body: z.strictObject({
    oldPassword: GF.password(lang),
    password: GF.password(lang),
    confirmPassword: GF.password(lang)
  }).superRefine((data, ctx) => {
    if (data.password !== data.confirmPassword) {
      ctx.addIssue({ code: "custom", path: ["confirmPassword"], message: "password don't match confirm password" })
    }
    if (data.password === data.oldPassword) {
      ctx.addIssue({ code: "custom", path: ["password"], message: "new password must be different from the old one" })
    }
  })
})

export let privacySchema = (lang: languageEnum) => z.object({
  body: z.strictObject({
    isPrivate: z.boolean({ error: "isPrivate must be true or false" })
  })
})

export let searchSchema = (lang: languageEnum) => z.object({
  query: z.object({
    q: z.string().trim().min(1, { error: "q is required" }).max(50),
    page: GF.page(lang).optional(),
    limit: GF.limit(lang).max(50).optional()
  })
})

export let suggestionsSchema = (lang: languageEnum) => z.object({
  query: z.object({
    limit: GF.limit(lang).max(50).optional()
  })
})

export let followListSchema = (lang: languageEnum) => z.object({
  params: z.object({
    userId: GF.id(lang)
  }),
  query: z.object({
    page: GF.page(lang).optional(),
    limit: GF.limit(lang).max(50).optional()
  })
})
