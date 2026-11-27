"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authService = void 0;
const google_auth_library_1 = require("google-auth-library");
const application_exception_1 = require("../../common/exceptions/application.exception");
const repository_1 = require("../../common/repository");
const services_1 = require("../../common/services");
const security_1 = require("../../common/security");
const enum_1 = require("../../common/enum");
const node_crypto_1 = __importDefault(require("node:crypto"));
const email_events_1 = require("../../common/events/email.events");
const config_service_1 = require("../../config/config.service");
class AuthService {
    userRepo;
    cacheService;
    eventEmitter;
    googleClient;
    constructor() {
        this.userRepo = repository_1.userRepo;
        this.cacheService = services_1.cacheService;
        this.eventEmitter = email_events_1.eventEmitter;
        this.googleClient = new google_auth_library_1.OAuth2Client(config_service_1.GOOGLE_CLIENT_ID);
    }
    getUserKey = (userId) => `user::${userId.toString()}`;
    getUserSendKey = (userId) => `send::${this.getUserKey(userId)}`;
    getUserOTPKey = (userId) => `OTP::${this.getUserKey(userId)}`;
    getUserOTPForgetKey = (userId) => `OTP::forget::${this.getUserKey(userId)}`;
    getUserOTPTriesKey = (userId) => `tries::${this.getUserOTPKey(userId)}`;
    getUserOTPForgetTriesKey = (userId) => `tries::${this.getUserOTPForgetKey(userId)}`;
    async createUser(data, file) {
        let exists = await this.userRepo.findOne({ filter: { email: data.email } });
        if (exists)
            throw new application_exception_1.ConflictException("This user already exists");
        let imagePath = "";
        let { confirmPassword, ...userData } = data;
        let user = await this.userRepo.create({
            data: {
                ...userData,
                password: await (0, security_1.myHash)(data.password.trim()),
                phone: (0, security_1.encrypting)(data.phone),
                image: imagePath
            }
        });
        await this.createAndSendOtp({
            event: enum_1.eventsEnum.signup,
            email: data.email,
            userId: user.id,
            key: this.getUserOTPKey(user.id)
        });
        return user || {};
    }
    async confirmEmail({ otp, email }) {
        let user = await this.userRepo.findOne({ filter: { email } });
        if (!user)
            throw new application_exception_1.NotFoundException("user not found");
        if (user.confirmEmail)
            throw new application_exception_1.ConflictException("email already confirmed");
        await this.checkOtp({
            userId: user._id,
            otp,
            otpKey: this.getUserOTPKey(user.id),
            triesKey: this.getUserOTPTriesKey(user.id)
        });
        await user.updateOne({ $set: { confirmEmail: true } });
        return {};
    }
    async resendConfirmEmail({ email }) {
        let user = await this.userRepo.findOne({ filter: { email } });
        if (!user)
            throw new application_exception_1.NotFoundException("user not found");
        if (user.confirmEmail)
            throw new application_exception_1.ConflictException("email already confirmed");
        await this.createAndSendOtp({
            event: enum_1.eventsEnum.signup,
            email,
            userId: user.id,
            key: this.getUserOTPKey(user.id)
        });
        return {};
    }
    async login(where) {
        let { email, password } = where;
        let user = await this.userRepo.findOne({ filter: { email } });
        if (!user || user.deletedAt)
            throw new application_exception_1.UnAuthorizedException("invalid email or password");
        if (user.provider != enum_1.providerEnum.system)
            throw new application_exception_1.BadRequestException("this account uses google sign-in");
        let check = await (0, security_1.myCompare)({ plainText: password, hashedText: user.password });
        if (!check)
            throw new application_exception_1.UnAuthorizedException("invalid email or password");
        if (!user.confirmEmail)
            throw new application_exception_1.BadRequestException("please confirm your email first");
        return (0, security_1.createTokens)(user);
    }
    async refreshToken({ user, decoded }) {
        await this.revokeSession(decoded);
        return (0, security_1.createTokens)(user);
    }
    async logout({ user, decoded, flag }) {
        if (flag == enum_1.logoutEnum.all) {
            await user.updateOne({ $set: { changedAt: Date.now() } });
        }
        else {
            await this.revokeSession(decoded);
        }
        return {};
    }
    async revokeSession(decoded) {
        if (!decoded.jti || !decoded.sub)
            throw new application_exception_1.UnAuthorizedException("invalid token");
        let ttl = (decoded.iat ?? Math.floor(Date.now() / 1000)) + config_service_1.REFRESH_EX - Math.floor(Date.now() / 1000);
        await this.cacheService.set({
            key: (0, security_1.getRevokeKey)(decoded.sub, decoded.jti),
            value: 1,
            ttl: ttl > 0 ? ttl : config_service_1.REFRESH_EX
        });
    }
    async forgetPassword({ email }) {
        let user = await this.userRepo.findOne({ filter: { email } });
        if (!user || user.deletedAt)
            throw new application_exception_1.NotFoundException("user not found");
        if (user.provider != enum_1.providerEnum.system)
            throw new application_exception_1.BadRequestException("this account uses google sign-in");
        if (!user.confirmEmail)
            throw new application_exception_1.BadRequestException("please confirm your email first");
        await this.createAndSendOtp({
            event: enum_1.eventsEnum.forget,
            email,
            userId: user.id,
            key: this.getUserOTPForgetKey(user.id)
        });
        return {};
    }
    async resetPassword({ email, otp, password }) {
        let user = await this.userRepo.findOne({ filter: { email } });
        if (!user || user.deletedAt)
            throw new application_exception_1.NotFoundException("user not found");
        await this.checkOtp({
            userId: user._id,
            otp,
            otpKey: this.getUserOTPForgetKey(user.id),
            triesKey: this.getUserOTPForgetTriesKey(user.id)
        });
        await user.updateOne({
            $set: {
                password: await (0, security_1.myHash)(password.trim()),
                changedAt: Date.now()
            }
        });
        return {};
    }
    async loginWithGoogle({ idToken }) {
        let payload;
        try {
            let ticket = await this.googleClient.verifyIdToken({ idToken, audience: config_service_1.GOOGLE_CLIENT_ID });
            payload = ticket.getPayload();
        }
        catch {
            throw new application_exception_1.UnAuthorizedException("invalid google token");
        }
        if (!payload?.email || !payload.email_verified) {
            throw new application_exception_1.BadRequestException("google account email is not verified");
        }
        let user = await this.userRepo.findOne({ filter: { email: payload.email } });
        if (user) {
            if (user.provider != enum_1.providerEnum.google) {
                throw new application_exception_1.ConflictException("this email is registered with password , please login normally");
            }
            return { status: 200, tokens: (0, security_1.createTokens)(user) };
        }
        let newUser = await this.userRepo.create({
            data: {
                firstName: payload.given_name || payload.name?.split(" ")[0] || "google",
                lastName: payload.family_name || payload.name?.split(" ")[1] || "user",
                email: payload.email,
                image: payload.picture || "",
                provider: enum_1.providerEnum.google,
                confirmEmail: true
            }
        });
        return { status: 201, tokens: (0, security_1.createTokens)(newUser) };
    }
    async blockUser({ userId, otpKey, triesKey }) {
        let userOTPRetries = await this.cacheService.get({ key: triesKey });
        if (userOTPRetries && userOTPRetries >= config_service_1.MAX_OTP_RETRIES) {
            await this.cacheService.del({ keys: [otpKey] });
            throw new application_exception_1.BadRequestException(`too many wrong tries , try again after ${Math.ceil(await this.cacheService.ttl({ key: triesKey }) / 60)} minutes`);
        }
    }
    async wrongOtpHandler(triesKey) {
        if (await this.cacheService.exists({ key: triesKey })) {
            await this.cacheService.incr({ key: triesKey });
        }
        else {
            await this.cacheService.set({ key: triesKey, value: 1, ttl: 600 });
        }
        throw new application_exception_1.BadRequestException("Wrong otp");
    }
    async checkOtp({ userId, otp, otpKey, triesKey }) {
        await this.blockUser({ userId, otpKey, triesKey });
        let redisOtp = await this.cacheService.get({ key: otpKey });
        if (!redisOtp)
            throw new application_exception_1.BadRequestException("otp expired , please request a new one");
        if (redisOtp.toString() != otp) {
            return await this.wrongOtpHandler(triesKey);
        }
        await this.cacheService.del({ keys: [otpKey, triesKey] });
    }
    async createAndSendOtp({ event, email, userId, key }) {
        let sendKey = `${this.getUserSendKey(userId)}::${event}`;
        let sendCount = await this.cacheService.incr({ key: sendKey });
        if (sendCount == 1) {
            await this.cacheService.set({ key: sendKey, value: 1, ttl: 10 * 60 });
        }
        if (sendCount > config_service_1.MAX_SEND_RETRIES) {
            throw new application_exception_1.BadRequestException(`you reached the max number of emails , try again after ${Math.ceil(await this.cacheService.ttl({ key: sendKey }) / 60)} minutes`);
        }
        let otp = node_crypto_1.default.randomInt(100000, 1000000);
        await this.cacheService.set({
            key,
            value: otp,
            ttl: 5 * 60
        });
        this.eventEmitter.emit(event.toString(), { recipients: { to: email }, otp });
    }
}
exports.authService = new AuthService();
