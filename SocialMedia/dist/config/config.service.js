"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.origins = exports.MAX_OTP_RETRIES = exports.MAX_SEND_RETRIES = exports.APP_EMAIL = exports.APP_PASSWORD = exports.REFRESH_EX = exports.ACCESS_EX = exports.REDIS_URI = exports.GOOGLE_SECRET = exports.GOOGLE_CLIENT_ID = exports.HASH_SALT = exports.ADMIN_ACCESS_SECRET_KEY = exports.ADMIN_REFRESH_SECRET_KEY = exports.USER_ACCESS_SECRET_KEY = exports.USER_REFRESH_SECRET_KEY = exports.IV_LENGTH = exports.KEY = exports.ENC_ALGO = exports.DB_URI = exports.port = void 0;
const node_fs_1 = require("node:fs");
const dotenv_1 = require("dotenv");
const envFilePath = process.env.NODE_ENV
    ? `.env.${process.env.NODE_ENV}`
    : ".env";
(0, dotenv_1.config)({ path: (0, node_fs_1.existsSync)(envFilePath) ? envFilePath : ".env" });
exports.port = Number(process.env.PORT);
exports.DB_URI = process.env.DB_URI;
exports.ENC_ALGO = process.env.ENC_ALGO;
exports.KEY = process.env.KEY;
exports.IV_LENGTH = Number(process.env.IV_LENGTH);
exports.USER_REFRESH_SECRET_KEY = process.env.USER_REFRESH_SECRET_KEY;
exports.USER_ACCESS_SECRET_KEY = process.env.USER_ACCESS_SECRET_KEY;
exports.ADMIN_REFRESH_SECRET_KEY = process.env.ADMIN_REFRESH_SECRET_KEY;
exports.ADMIN_ACCESS_SECRET_KEY = process.env.ADMIN_ACCESS_SECRET_KEY;
exports.HASH_SALT = Number(process.env.HASH_SALT);
exports.GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
exports.GOOGLE_SECRET = process.env.GOOGLE_SECRET;
exports.REDIS_URI = process.env.REDIS_URI;
exports.ACCESS_EX = Number(process.env.ACCESS_EX);
exports.REFRESH_EX = Number(process.env.REFRESH_EX);
exports.APP_PASSWORD = process.env.APP_PASSWORD;
exports.APP_EMAIL = process.env.APP_EMAIL;
exports.MAX_SEND_RETRIES = Number(process.env.MAX_SEND_RETRIES);
exports.MAX_OTP_RETRIES = Number(process.env.MAX_OTP_RETRIES);
exports.origins = process.env.ORIGINS?.split(",") || [];
