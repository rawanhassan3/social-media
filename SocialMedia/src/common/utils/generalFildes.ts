import { z } from "zod"
import { enums } from "../index.js"
import { getErrorMessage } from "./validationErrors"
import { isValidObjectId } from "mongoose"
import { languageEnum } from "../enum/language.enum.js"


export default {
  phone: (lang:languageEnum) => z.e164({ pattern: /^01[0-25]\d{8}$/, error: getErrorMessage("wrongPhoneNumber", lang) }),
  email: (lang:languageEnum) => z.email({
    error: getErrorMessage("invalidEmail", lang)
  }),
  password: (lang:languageEnum) => z.string().max(20, { error: lang == languageEnum.ar ? "كلمة السر طويلة للغاية" : "password is too long" }).min(5, { error: lang == languageEnum.ar ? "كلمة السر قصيرة للغاية" : "password is too short" }),
  fullName: (lang:languageEnum) => z.string().regex(/^[A-Za-z]{3,20}\s[A-Za-z]{3,20}$/, { error: getErrorMessage("fullName", lang) }),
  gender: (lang:languageEnum) => z.enum(enums.genderEnum, { error: "gender must be male or female" }),
  DOB: (lang:languageEnum) => z.iso.date({ error: lang == languageEnum.ar ? "تاريخ الميلاد يجب ان يكون YYYY-MM-DD" : "DOB must be a date like YYYY-MM-DD" }),
  otp: (lang:languageEnum) => z.string().regex(/^\d{6}$/, { error: lang == languageEnum.ar ? "الكود يجب ان يكون 6 ارقام" : "otp must be 6 digits" }),
  bio: (lang:languageEnum) => z.string().trim().max(200, { error: lang == languageEnum.ar ? "النبذة طويلة للغاية" : "bio is too long" }),
  content: (lang:languageEnum, max: number = 2000) => z.string().trim().min(1, { error: lang == languageEnum.ar ? "المحتوى مطلوب" : "content is required" }).max(max, { error: lang == languageEnum.ar ? `المحتوى يجب الا يزيد عن ${max} حرف` : `content must be at most ${max} characters` }),
  page: (lang:languageEnum) => z.coerce.number().gte(1),
  limit: (lang:languageEnum) => z.coerce.number().gte(1),
  id: (lang:languageEnum) => z.string().min(24).max(24).refine((value) => isValidObjectId(value), { error: getErrorMessage("invalidObjectId", lang) }),
  headers: (lang:languageEnum) => z.object({
    authorization: z.string().jwt({ alg: "HS256" }),
    "accept-language": z.enum(["ar", "en"])
  }),
  stringBool: (lang:languageEnum) => z.stringbool({
    truthy: ["true"],
    falsy: ["false"],
    case: "sensitive",
    error: "this value must be true or false"
  }),
  file: (lang:languageEnum) => z.strictObject({
    fieldname: z.string(),
    originalname: z.string(),
    encoding: z.string(),
    mimetype: z.string(),
    destination: z.string(),
    filename: z.string(),
    path: z.string(),
    size: z.number()
  })
}
