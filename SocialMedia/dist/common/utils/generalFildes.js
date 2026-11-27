"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const zod_1 = require("zod");
const index_js_1 = require("../index.js");
const validationErrors_1 = require("./validationErrors");
const mongoose_1 = require("mongoose");
const language_enum_js_1 = require("../enum/language.enum.js");
exports.default = {
    phone: (lang) => zod_1.z.e164({ pattern: /^01[0-25]\d{8}$/, error: (0, validationErrors_1.getErrorMessage)("wrongPhoneNumber", lang) }),
    email: (lang) => zod_1.z.email({
        error: (0, validationErrors_1.getErrorMessage)("invalidEmail", lang)
    }),
    password: (lang) => zod_1.z.string().max(20, { error: lang == language_enum_js_1.languageEnum.ar ? "كلمة السر طويلة للغاية" : "password is too long" }).min(5, { error: lang == language_enum_js_1.languageEnum.ar ? "كلمة السر قصيرة للغاية" : "password is too short" }),
    fullName: (lang) => zod_1.z.string().regex(/^[A-Za-z]{3,20}\s[A-Za-z]{3,20}$/, { error: (0, validationErrors_1.getErrorMessage)("fullName", lang) }),
    gender: (lang) => zod_1.z.enum(index_js_1.enums.genderEnum, { error: "gender must be male or female" }),
    DOB: (lang) => zod_1.z.iso.date({ error: lang == language_enum_js_1.languageEnum.ar ? "تاريخ الميلاد يجب ان يكون YYYY-MM-DD" : "DOB must be a date like YYYY-MM-DD" }),
    otp: (lang) => zod_1.z.string().regex(/^\d{6}$/, { error: lang == language_enum_js_1.languageEnum.ar ? "الكود يجب ان يكون 6 ارقام" : "otp must be 6 digits" }),
    bio: (lang) => zod_1.z.string().trim().max(200, { error: lang == language_enum_js_1.languageEnum.ar ? "النبذة طويلة للغاية" : "bio is too long" }),
    content: (lang, max = 2000) => zod_1.z.string().trim().min(1, { error: lang == language_enum_js_1.languageEnum.ar ? "المحتوى مطلوب" : "content is required" }).max(max, { error: lang == language_enum_js_1.languageEnum.ar ? `المحتوى يجب الا يزيد عن ${max} حرف` : `content must be at most ${max} characters` }),
    page: (lang) => zod_1.z.coerce.number().gte(1),
    limit: (lang) => zod_1.z.coerce.number().gte(1),
    id: (lang) => zod_1.z.string().min(24).max(24).refine((value) => (0, mongoose_1.isValidObjectId)(value), { error: (0, validationErrors_1.getErrorMessage)("invalidObjectId", lang) }),
    headers: (lang) => zod_1.z.object({
        authorization: zod_1.z.string().jwt({ alg: "HS256" }),
        "accept-language": zod_1.z.enum(["ar", "en"])
    }),
    stringBool: (lang) => zod_1.z.stringbool({
        truthy: ["true"],
        falsy: ["false"],
        case: "sensitive",
        error: "this value must be true or false"
    }),
    file: (lang) => zod_1.z.strictObject({
        fieldname: zod_1.z.string(),
        originalname: zod_1.z.string(),
        encoding: zod_1.z.string(),
        mimetype: zod_1.z.string(),
        destination: zod_1.z.string(),
        filename: zod_1.z.string(),
        path: zod_1.z.string(),
        size: zod_1.z.number()
    })
};
