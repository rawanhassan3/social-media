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
exports.authRouter = void 0;
const express_1 = require("express");
const auth_service_1 = require("./auth.service");
const common_1 = require("../../common");
const av = __importStar(require("./auth.validation"));
const common_2 = require("../../common/");
const enum_1 = require("../../common/enum");
exports.authRouter = (0, express_1.Router)({
    strict: true, caseSensitive: true
});
exports.authRouter.post("/signup", (0, common_2.validator)(av.signupSchema), (0, common_1.responseFormatter)(async (req, res, next) => {
    let data = await auth_service_1.authService.createUser(req.validate.body, null);
    return {
        status: 201,
        data,
        message: "user created , check your email for the otp"
    };
}));
exports.authRouter.patch("/confirm-email", (0, common_2.validator)(av.confirmEmailSchema), (0, common_1.responseFormatter)(async (req, res, next) => {
    let data = await auth_service_1.authService.confirmEmail(req.validate.body);
    return { status: 200, data, message: "email confirmed" };
}));
exports.authRouter.post("/resend-confirm-email", (0, common_2.validator)(av.resendOtpSchema), (0, common_1.responseFormatter)(async (req, res, next) => {
    let data = await auth_service_1.authService.resendConfirmEmail(req.validate.body);
    return { status: 200, data, message: "otp sent" };
}));
exports.authRouter.post("/login", (0, common_2.validator)(av.loginSchema), (0, common_1.responseFormatter)(async (req, res, next) => {
    let data = await auth_service_1.authService.login(req.validate.body);
    return { status: 200, data, message: "logged in" };
}));
exports.authRouter.post("/refresh-token", (0, common_2.authentication)(enum_1.tokenTypesEnum.refresh), (0, common_1.responseFormatter)(async (req, res, next) => {
    let data = await auth_service_1.authService.refreshToken({ user: req.user, decoded: req.decoded });
    return { status: 200, data, message: "token refreshed" };
}));
exports.authRouter.post("/logout", (0, common_2.authentication)(), (0, common_2.validator)(av.logoutSchema), (0, common_1.responseFormatter)(async (req, res, next) => {
    let data = await auth_service_1.authService.logout({ user: req.user, decoded: req.decoded, flag: req.validate.body.flag });
    return { status: 200, data, message: "logged out" };
}));
exports.authRouter.post("/forget-password", (0, common_2.validator)(av.forgetPasswordSchema), (0, common_1.responseFormatter)(async (req, res, next) => {
    let data = await auth_service_1.authService.forgetPassword(req.validate.body);
    return { status: 200, data, message: "otp sent to your email" };
}));
exports.authRouter.patch("/reset-password", (0, common_2.validator)(av.resetPasswordSchema), (0, common_1.responseFormatter)(async (req, res, next) => {
    let data = await auth_service_1.authService.resetPassword(req.validate.body);
    return { status: 200, data, message: "password changed , please login again" };
}));
exports.authRouter.post("/signup/gmail", (0, common_2.validator)(av.googleSchema), (0, common_1.responseFormatter)(async (req, res, next) => {
    let { status, tokens } = await auth_service_1.authService.loginWithGoogle(req.validate.body);
    return { status, data: tokens, message: status == 201 ? "user created" : "logged in" };
}));
