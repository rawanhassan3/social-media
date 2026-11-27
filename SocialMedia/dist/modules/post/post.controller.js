"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.postRouter = void 0;
const express_1 = require("express");
const post_service_1 = require("./post.service");
const common_1 = require("../../common");
const pv = __importStar(require("./post.validation"));
const comment_controller_1 = require("../comment/comment.controller");
exports.postRouter = (0, express_1.Router)({
    strict: true, caseSensitive: true
});
exports.postRouter.use((0, common_1.authentication)());
exports.postRouter.use("/:postId/comment", comment_controller_1.commentRouter);
exports.postRouter.post("/", (0, common_1.validator)(pv.createPostSchema), (0, common_1.responseFormatter)(async (req, res, next) => {
    let data = await post_service_1.postService.createPost(req.user, req.validate.body);
    return { status: 201, data, message: "post created" };
}));
exports.postRouter.get("/", (0, common_1.validator)(pv.getPostsSchema), (0, common_1.responseFormatter)(async (req, res, next) => {
    let data = await post_service_1.postService.getMyPosts(req.user, req.validate.query);
    return { status: 200, data, message: "done" };
}));
exports.postRouter.get("/:postId", (0, common_1.validator)(pv.postIdSchema), (0, common_1.responseFormatter)(async (req, res, next) => {
    let data = await post_service_1.postService.getPost(req.user, req.validate.params.postId);
    return { status: 200, data, message: "done" };
}));
exports.postRouter.patch("/:postId", (0, common_1.validator)(pv.updatePostSchema), (0, common_1.responseFormatter)(async (req, res, next) => {
    let data = await post_service_1.postService.updatePost(req.user, req.validate.params.postId, req.validate.body);
    return { status: 200, data, message: "post updated" };
}));
exports.postRouter.delete("/:postId", (0, common_1.validator)(pv.postIdSchema), (0, common_1.responseFormatter)(async (req, res, next) => {
    let data = await post_service_1.postService.deletePost(req.user, req.validate.params.postId);
    return { status: 200, data, message: "post deleted" };
}));
