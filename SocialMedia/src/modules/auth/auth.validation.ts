import { z } from "zod"
import { GF } from "../../common"
import { languageEnum, logoutEnum } from "../../common/enum"


let loginBody = (lang:languageEnum) => z.strictObject({
  email: GF.email(lang),
  password: GF.password(lang)
})

export let loginSchema = (lang:languageEnum)=> z.object({
  body: loginBody(lang)
  // headers : GF.headers(lang)
})

let signupBody =(lang:languageEnum)=> loginBody(lang).safeExtend({
  confirmPassword: GF.password(lang),
  phone: GF.phone(lang),
  fullName:GF.fullName(lang),
  gender:GF.gender(lang),
  DOB:GF.DOB(lang),
}).superRefine((data : any, ctx:z.RefinementCtx) => {
  if (data.confirmPassword !== data.password) {
    ctx.addIssue({
      code: "custom",
      path: ["confirmPassword"],
      message: "password don't match confirm password"
    })
  }

  if (data.fullName == "admin") {
    ctx.addIssue({
      code: "invalid_value",
      path: ["fullName"],
      message: "you add invalid value",
      values:[data.fullName]
    })
  }
})

export let signupSchema = (lang:languageEnum)=>z.object({
  body: signupBody(lang)
  // file : GF.file(lang)
})

export let rotateTokenSchema =(lang:languageEnum)=> z.object({
  headers :GF.headers(lang)
})


// ===== email verification =====

export let confirmEmailSchema = (lang: languageEnum) => z.object({
  body: z.strictObject({
    email: GF.email(lang),
    otp: GF.otp(lang)
  })
})

export let resendOtpSchema = (lang: languageEnum) => z.object({
  body: z.strictObject({
    email: GF.email(lang)
  })
})


// ===== sessions =====

export let logoutSchema = (lang: languageEnum) => z.object({
  body: z.strictObject({
    flag: z.enum(logoutEnum, { error: "flag must be 0 (this device) or 1 (all devices)" }).default(logoutEnum.device)
  }).default({ flag: logoutEnum.device })
})


// ===== password reset =====

export let forgetPasswordSchema = resendOtpSchema

export let resetPasswordSchema = (lang: languageEnum) => z.object({
  body: z.strictObject({
    email: GF.email(lang),
    otp: GF.otp(lang),
    password: GF.password(lang),
    confirmPassword: GF.password(lang)
  }).refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "password don't match confirm password"
  })
})


// ===== google =====

export let googleSchema = (lang: languageEnum) => z.object({
  body: z.strictObject({
    idToken: z.string().min(10, { error: "idToken is required" })
  })
})
