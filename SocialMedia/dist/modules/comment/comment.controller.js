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
exports.singleCommentRouter = exports.commentRouter = void 0;
const express_1 = require("express");
const comment_service_1 = require("./comment.service");
const common_1 = require("../../common");
const cv = __importStar(require("./comment.validation"));
exports.commentRouter = (0, express_1.Router)({
    strict: true, caseSensitive: true, mergeParams: true
});
exports.commentRouter.post("/", (0, common_1.validator)(cv.createCommentSchema), (0, common_1.responseFormatter)(async (req, res, next) => {
    let data = await comment_service_1.commentService.createComment(req.user, req.validate.params.postId, req.validate.body);
    return { status: 201, data, message: "comment created" };
}));
exports.commentRouter.get("/", (0, common_1.validator)(cv.getPostCommentsSchema), (0, common_1.responseFormatter)(async (req, res, next) => {
    let data = await comment_service_1.commentService.getPostComments(req.user, req.validate.params.postId, req.validate.query);
    return { status: 200, data, message: "done" };
}));
exports.singleCommentRouter = (0, express_1.Router)({
    strict: true, caseSensitive: true
});
exports.singleCommentRouter.use((0, common_1.authentication)());
exports.singleCommentRouter.get("/:commentId", (0, common_1.validator)(cv.commentIdSchema), (0, common_1.responseFormatter)(async (req, res, next) => {
    let data = await comment_service_1.commentService.getComment(req.user, req.validate.params.commentId);
    return { status: 200, data, message: "done" };
}));
exports.singleCommentRouter.patch("/:commentId", (0, common_1.validator)(cv.updateCommentSchema), (0, common_1.responseFormatter)(async (req, res, next) => {
    let data = await comment_service_1.commentService.updateComment(req.user, req.validate.params.commentId, req.validate.body);
    return { status: 200, data, message: "comment updated" };
}));
exports.singleCommentRouter.delete("/:commentId", (0, common_1.validator)(cv.commentIdSchema), (0, common_1.responseFormatter)(async (req, res, next) => {
    let data = await comment_service_1.commentService.deleteComment(req.user, req.validate.params.commentId);
    return { status: 200, data, message: "comment deleted" };
}));
