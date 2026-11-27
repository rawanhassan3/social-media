"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.googleSchema = exports.resetPasswordSchema = exports.forgetPasswordSchema = exports.logoutSchema = exports.resendOtpSchema = exports.confirmEmailSchema = exports.rotateTokenSchema = exports.signupSchema = exports.loginSchema = void 0;
const zod_1 = require("zod");
const common_1 = require("../../common");
const enum_1 = require("../../common/enum");
let loginBody = (lang) => zod_1.z.strictObject({
    email: common_1.GF.email(lang),
    password: common_1.GF.password(lang)
});
let loginSchema = (lang) => zod_1.z.object({
    body: loginBody(lang)
});
exports.loginSchema = loginSchema;
let signupBody = (lang) => loginBody(lang).safeExtend({
    confirmPassword: common_1.GF.password(lang),
    phone: common_1.GF.phone(lang),
    fullName: common_1.GF.fullName(lang),
    gender: common_1.GF.gender(lang),
    DOB: common_1.GF.DOB(lang),
}).superRefine((data, ctx) => {
    if (data.confirmPassword !== data.password) {
        ctx.addIssue({
            code: "custom",
            path: ["confirmPassword"],
            message: "password don't match confirm password"
        });
    }
    if (data.fullName == "admin") {
        ctx.addIssue({
            code: "invalid_value",
            path: ["fullName"],
            message: "you add invalid value",
            values: [data.fullName]
        });
    }
});
let signupSchema = (lang) => zod_1.z.object({
    body: signupBody(lang)
});
exports.signupSchema = signupSchema;
let rotateTokenSchema = (lang) => zod_1.z.object({
    headers: common_1.GF.headers(lang)
});
exports.rotateTokenSchema = rotateTokenSchema;
let confirmEmailSchema = (lang) => zod_1.z.object({
    body: zod_1.z.strictObject({
        email: common_1.GF.email(lang),
        otp: common_1.GF.otp(lang)
    })
});
exports.confirmEmailSchema = confirmEmailSchema;
let resendOtpSchema = (lang) => zod_1.z.object({
    body: zod_1.z.strictObject({
        email: common_1.GF.email(lang)
    })
});
exports.resendOtpSchema = resendOtpSchema;
let logoutSchema = (lang) => zod_1.z.object({
    body: zod_1.z.strictObject({
        flag: zod_1.z.enum(enum_1.logoutEnum, { error: "flag must be 0 (this device) or 1 (all devices)" }).default(enum_1.logoutEnum.device)
    }).default({ flag: enum_1.logoutEnum.device })
});
exports.logoutSchema = logoutSchema;
exports.forgetPasswordSchema = exports.resendOtpSchema;
let resetPasswordSchema = (lang) => zod_1.z.object({
    body: zod_1.z.strictObject({
        email: common_1.GF.email(lang),
        otp: common_1.GF.otp(lang),
        password: common_1.GF.password(lang),
        confirmPassword: common_1.GF.password(lang)
    }).refine((data) => data.password === data.confirmPassword, {
        path: ["confirmPassword"],
        message: "password don't match confirm password"
    })
});
exports.resetPasswordSchema = resetPasswordSchema;
let googleSchema = (lang) => zod_1.z.object({
    body: zod_1.z.strictObject({
        idToken: zod_1.z.string().min(10, { error: "idToken is required" })
    })
});
exports.googleSchema = googleSchema;
