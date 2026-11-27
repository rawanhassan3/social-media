"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.followListSchema = exports.suggestionsSchema = exports.searchSchema = exports.privacySchema = exports.updatePasswordSchema = exports.updateProfileSchema = exports.userIdSchema = void 0;
const zod_1 = require("zod");
const common_1 = require("../../common");
let userIdSchema = (lang) => zod_1.z.object({
    params: zod_1.z.object({
        userId: common_1.GF.id(lang)
    })
});
exports.userIdSchema = userIdSchema;
let updateProfileSchema = (lang) => zod_1.z.object({
    body: zod_1.z.strictObject({
        fullName: common_1.GF.fullName(lang).optional(),
        phone: common_1.GF.phone(lang).optional(),
        gender: common_1.GF.gender(lang).optional(),
        DOB: common_1.GF.DOB(lang).optional(),
        bio: common_1.GF.bio(lang).optional()
    }).refine((data) => Object.keys(data).length > 0, {
        message: "send at least one field to update"
    })
});
exports.updateProfileSchema = updateProfileSchema;
let updatePasswordSchema = (lang) => zod_1.z.object({
    body: zod_1.z.strictObject({
        oldPassword: common_1.GF.password(lang),
        password: common_1.GF.password(lang),
        confirmPassword: common_1.GF.password(lang)
    }).superRefine((data, ctx) => {
        if (data.password !== data.confirmPassword) {
            ctx.addIssue({ code: "custom", path: ["confirmPassword"], message: "password don't match confirm password" });
        }
        if (data.password === data.oldPassword) {
            ctx.addIssue({ code: "custom", path: ["password"], message: "new password must be different from the old one" });
        }
    })
});
exports.updatePasswordSchema = updatePasswordSchema;
let privacySchema = (lang) => zod_1.z.object({
    body: zod_1.z.strictObject({
        isPrivate: zod_1.z.boolean({ error: "isPrivate must be true or false" })
    })
});
exports.privacySchema = privacySchema;
let searchSchema = (lang) => zod_1.z.object({
    query: zod_1.z.object({
        q: zod_1.z.string().trim().min(1, { error: "q is required" }).max(50),
        page: common_1.GF.page(lang).optional(),
        limit: common_1.GF.limit(lang).max(50).optional()
    })
});
exports.searchSchema = searchSchema;
let suggestionsSchema = (lang) => zod_1.z.object({
    query: zod_1.z.object({
        limit: common_1.GF.limit(lang).max(50).optional()
    })
});
exports.suggestionsSchema = suggestionsSchema;
let followListSchema = (lang) => zod_1.z.object({
    params: zod_1.z.object({
        userId: common_1.GF.id(lang)
    }),
    query: zod_1.z.object({
        page: common_1.GF.page(lang).optional(),
        limit: common_1.GF.limit(lang).max(50).optional()
    })
});
exports.followListSchema = followListSchema;
