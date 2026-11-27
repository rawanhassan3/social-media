"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validator = void 0;
const enum_1 = require("../enum");
const application_exception_1 = require("../exceptions/application.exception");
const validator = (schema) => {
    return (req, res, next) => {
        let lang = Number(req.headers["lang"]) || enum_1.languageEnum.en;
        let { success, error, data } = schema(lang).safeParse({
            body: req.body,
            params: req.params,
            query: req.query,
            headers: req.headers
        });
        if (!success) {
            throw new application_exception_1.BadRequestException("validation error", error?.issues);
        }
        req.validate = data;
        return next();
    };
};
exports.validator = validator;
