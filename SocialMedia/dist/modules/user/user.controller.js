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
exports.userRouter = void 0;
const express_1 = require("express");
const user_service_1 = require("./user.service");
const common_1 = require("../../common");
const uv = __importStar(require("./user.validation"));
exports.userRouter = (0, express_1.Router)({
    strict: true, caseSensitive: true
});
exports.userRouter.use((0, common_1.authentication)());
exports.userRouter.get("/profile", (0, common_1.responseFormatter)(async (req, res, next) => {
    let data = await user_service_1.userService.getMyProfile(req.user);
    return { status: 200, data, message: "done" };
}));
exports.userRouter.patch("/profile", (0, common_1.validator)(uv.updateProfileSchema), (0, common_1.responseFormatter)(async (req, res, next) => {
    let data = await user_service_1.userService.updateProfile(req.user, req.validate.body);
    return { status: 200, data, message: "profile updated" };
}));
exports.userRouter.patch("/update-password", (0, common_1.validator)(uv.updatePasswordSchema), (0, common_1.responseFormatter)(async (req, res, next) => {
    let data = await user_service_1.userService.updatePassword(req.user, req.validate.body);
    return { status: 200, data, message: "password updated , please login again" };
}));
exports.userRouter.patch("/settings/privacy", (0, common_1.validator)(uv.privacySchema), (0, common_1.responseFormatter)(async (req, res, next) => {
    let data = await user_service_1.userService.updatePrivacy(req.user, req.validate.body.isPrivate);
    return { status: 200, data, message: data.isPrivate ? "your account is now private" : "your account is now public" };
}));
exports.userRouter.delete("/account", (0, common_1.responseFormatter)(async (req, res, next) => {
    let data = await user_service_1.userService.deleteAccount(req.user);
    return { status: 200, data, message: "account deleted" };
}));
exports.userRouter.get("/search", (0, common_1.validator)(uv.searchSchema), (0, common_1.responseFormatter)(async (req, res, next) => {
    let data = await user_service_1.userService.search(req.user, req.validate.query);
    return { status: 200, data, message: "done" };
}));
exports.userRouter.get("/suggestions", (0, common_1.validator)(uv.suggestionsSchema), (0, common_1.responseFormatter)(async (req, res, next) => {
    let data = await user_service_1.userService.suggestions(req.user, req.validate.query.limit);
    return { status: 200, data, message: "done" };
}));
exports.userRouter.get("/follow-requests", (0, common_1.responseFormatter)(async (req, res, next) => {
    let data = await user_service_1.userService.getFollowRequests(req.user);
    return { status: 200, data, message: "done" };
}));
exports.userRouter.patch("/follow-requests/:userId/accept", (0, common_1.validator)(uv.userIdSchema), (0, common_1.responseFormatter)(async (req, res, next) => {
    let data = await user_service_1.userService.acceptFollowRequest(req.user, req.validate.params.userId);
    return { status: 200, data, message: "follow request accepted" };
}));
exports.userRouter.delete("/follow-requests/:userId/reject", (0, common_1.validator)(uv.userIdSchema), (0, common_1.responseFormatter)(async (req, res, next) => {
    let data = await user_service_1.userService.rejectFollowRequest(req.user, req.validate.params.userId);
    return { status: 200, data, message: "follow request rejected" };
}));
exports.userRouter.post("/:userId/follow", (0, common_1.validator)(uv.userIdSchema), (0, common_1.responseFormatter)(async (req, res, next) => {
    let data = await user_service_1.userService.follow(req.user, req.validate.params.userId);
    return {
        status: 200,
        data,
        message: data.status == "requested" ? "follow request sent" : "you are now following this user"
    };
}));
exports.userRouter.delete("/:userId/follow", (0, common_1.validator)(uv.userIdSchema), (0, common_1.responseFormatter)(async (req, res, next) => {
    let data = await user_service_1.userService.unfollow(req.user, req.validate.params.userId);
    return { status: 200, data, message: "unfollowed" };
}));
exports.userRouter.delete("/followers/:userId", (0, common_1.validator)(uv.userIdSchema), (0, common_1.responseFormatter)(async (req, res, next) => {
    let data = await user_service_1.userService.removeFollower(req.user, req.validate.params.userId);
    return { status: 200, data, message: "follower removed" };
}));
exports.userRouter.get("/:userId/followers", (0, common_1.validator)(uv.followListSchema), (0, common_1.responseFormatter)(async (req, res, next) => {
    let { page, limit } = req.validate.query;
    let data = await user_service_1.userService.getFollowList(req.user, req.validate.params.userId, "followers", page, limit);
    return { status: 200, data, message: "done" };
}));
exports.userRouter.get("/:userId/following", (0, common_1.validator)(uv.followListSchema), (0, common_1.responseFormatter)(async (req, res, next) => {
    let { page, limit } = req.validate.query;
    let data = await user_service_1.userService.getFollowList(req.user, req.validate.params.userId, "following", page, limit);
    return { status: 200, data, message: "done" };
}));
exports.userRouter.get("/:userId", (0, common_1.validator)(uv.userIdSchema), (0, common_1.responseFormatter)(async (req, res, next) => {
    let data = await user_service_1.userService.getUserProfile(req.user, req.validate.params.userId);
    return { status: 200, data, message: "done" };
}));
