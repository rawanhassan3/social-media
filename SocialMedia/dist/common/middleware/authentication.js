"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authorization = exports.authentication = void 0;
const enum_1 = require("../enum");
const token_1 = require("../security/token");
const application_exception_1 = require("../exceptions/application.exception");
const authentication = (tokenType = enum_1.tokenTypesEnum.access) => {
    return async (req, res, next) => {
        let { user, decoded } = await (0, token_1.decodeToken)({ authorization: req.headers.authorization, tokenType });
        req.user = user;
        req.decoded = decoded;
        return next();
    };
};
exports.authentication = authentication;
const authorization = (roles = [enum_1.roleEnum.user]) => {
    return async (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            throw new application_exception_1.UnAuthorizedException("you are not allowed to access this endpoint");
        }
        return next();
    };
};
exports.authorization = authorization;
