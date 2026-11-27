"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateCommentSchema = exports.getPostCommentsSchema = exports.createCommentSchema = exports.commentIdSchema = void 0;
const zod_1 = require("zod");
const common_1 = require("../../common");
let commentIdSchema = (lang) => zod_1.z.object({
    params: zod_1.z.object({
        commentId: common_1.GF.id(lang)
    })
});
exports.commentIdSchema = commentIdSchema;
let createCommentSchema = (lang) => zod_1.z.object({
    params: zod_1.z.object({
        postId: common_1.GF.id(lang)
    }),
    body: zod_1.z.strictObject({
        content: common_1.GF.content(lang, 1000)
    })
});
exports.createCommentSchema = createCommentSchema;
let getPostCommentsSchema = (lang) => zod_1.z.object({
    params: zod_1.z.object({
        postId: common_1.GF.id(lang)
    }),
    query: zod_1.z.object({
        page: common_1.GF.page(lang).optional(),
        limit: common_1.GF.limit(lang).max(50).optional()
    })
});
exports.getPostCommentsSchema = getPostCommentsSchema;
let updateCommentSchema = (lang) => zod_1.z.object({
    params: zod_1.z.object({
        commentId: common_1.GF.id(lang)
    }),
    body: zod_1.z.strictObject({
        content: common_1.GF.content(lang, 1000)
    })
});
exports.updateCommentSchema = updateCommentSchema;
