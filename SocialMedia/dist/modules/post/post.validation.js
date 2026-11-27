"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPostsSchema = exports.updatePostSchema = exports.createPostSchema = exports.postIdSchema = void 0;
const zod_1 = require("zod");
const common_1 = require("../../common");
let postIdSchema = (lang) => zod_1.z.object({
    params: zod_1.z.object({
        postId: common_1.GF.id(lang)
    })
});
exports.postIdSchema = postIdSchema;
let createPostSchema = (lang) => zod_1.z.object({
    body: zod_1.z.strictObject({
        content: common_1.GF.content(lang, 2000)
    })
});
exports.createPostSchema = createPostSchema;
let updatePostSchema = (lang) => zod_1.z.object({
    params: zod_1.z.object({
        postId: common_1.GF.id(lang)
    }),
    body: zod_1.z.strictObject({
        content: common_1.GF.content(lang, 2000)
    })
});
exports.updatePostSchema = updatePostSchema;
let getPostsSchema = (lang) => zod_1.z.object({
    query: zod_1.z.object({
        page: common_1.GF.page(lang).optional(),
        limit: common_1.GF.limit(lang).max(50).optional()
    })
});
exports.getPostsSchema = getPostsSchema;
