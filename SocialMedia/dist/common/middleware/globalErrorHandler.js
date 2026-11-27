"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = (err, req, res, next) => {
    return res.status(err.status ?? 500).json({
        message: err.message,
        ...(err.cause ? { cause: err.cause } : {}),
        stack: err.stack,
    });
};
