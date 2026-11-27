"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.decodeToken = exports.createTokens = exports.verifyToken = exports.generateToken = exports.getRevokeKey = exports.getSignatures = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const node_crypto_1 = require("node:crypto");
const config_service_1 = require("../../config/config.service");
const enum_1 = require("../enum");
const application_exception_1 = require("../exceptions/application.exception");
const repository_1 = require("../repository");
const services_1 = require("../services");
const getSignatures = (role) => {
    if (role == enum_1.roleEnum.admin) {
        return { access: config_service_1.ADMIN_ACCESS_SECRET_KEY, refresh: config_service_1.ADMIN_REFRESH_SECRET_KEY };
    }
    return { access: config_service_1.USER_ACCESS_SECRET_KEY, refresh: config_service_1.USER_REFRESH_SECRET_KEY };
};
exports.getSignatures = getSignatures;
const getRevokeKey = (userId, jti) => `revoke::user::${userId}::${jti}`;
exports.getRevokeKey = getRevokeKey;
const generateToken = ({ payload, secret, options }) => {
    return jsonwebtoken_1.default.sign(payload, secret, options);
};
exports.generateToken = generateToken;
const verifyToken = ({ token, secret }) => {
    return jsonwebtoken_1.default.verify(token, secret);
};
exports.verifyToken = verifyToken;
const createTokens = (user) => {
    let jti = (0, node_crypto_1.randomUUID)();
    let signatures = (0, exports.getSignatures)(user.role);
    let payload = { sub: user._id.toString(), role: user.role };
    let accessToken = (0, exports.generateToken)({ payload, secret: signatures.access, options: { expiresIn: config_service_1.ACCESS_EX, jwtid: jti } });
    let refreshToken = (0, exports.generateToken)({ payload, secret: signatures.refresh, options: { expiresIn: config_service_1.REFRESH_EX, jwtid: jti } });
    return { accessToken, refreshToken };
};
exports.createTokens = createTokens;
const decodeToken = async ({ authorization, tokenType = enum_1.tokenTypesEnum.access }) => {
    if (!authorization)
        throw new application_exception_1.UnAuthorizedException("missing authorization header");
    let [bearer, token] = authorization.split(" ");
    if (bearer != "Bearer" || !token)
        throw new application_exception_1.UnAuthorizedException("invalid authorization format , use: Bearer <token>");
    let unverified = jsonwebtoken_1.default.decode(token);
    if (!unverified?.sub)
        throw new application_exception_1.UnAuthorizedException("invalid token");
    let signatures = (0, exports.getSignatures)(unverified.role);
    let decoded;
    try {
        decoded = (0, exports.verifyToken)({
            token,
            secret: tokenType == enum_1.tokenTypesEnum.access ? signatures.access : signatures.refresh
        });
    }
    catch (error) {
        throw new application_exception_1.UnAuthorizedException(error.name == "TokenExpiredError" ? "token expired" : "invalid token");
    }
    if (decoded.jti && await services_1.cacheService.exists({ key: (0, exports.getRevokeKey)(decoded.sub, decoded.jti) })) {
        throw new application_exception_1.UnAuthorizedException("this session has been revoked , please login again");
    }
    let user = await repository_1.userRepo.findById({ id: decoded.sub });
    if (!user || user.deletedAt)
        throw new application_exception_1.UnAuthorizedException("account not found");
    if (user.role != decoded.role)
        throw new application_exception_1.UnAuthorizedException("invalid token");
    if (user.changedAt && decoded.iat && decoded.iat < Math.floor(user.changedAt / 1000)) {
        throw new application_exception_1.UnAuthorizedException("credentials changed , please login again");
    }
    return { user, decoded };
};
exports.decodeToken = decodeToken;
