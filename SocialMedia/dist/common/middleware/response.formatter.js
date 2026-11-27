"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.responseFormatter = void 0;
const responseFormatter = (handler) => {
    return async (req, res, next) => {
        let data = await handler(req, res, next);
        if (res.headersSent)
            return;
        return res.status(data.status || 200).json({
            message: data.message || "done",
            data: data.data || {}
        });
    };
};
exports.responseFormatter = responseFormatter;
