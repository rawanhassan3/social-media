"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.decrypting = exports.encrypting = void 0;
const node_crypto_1 = __importDefault(require("node:crypto"));
const config_service_1 = require("../../config/config.service");
const key = Buffer.from(config_service_1.KEY, "hex");
const encrypting = (data) => {
    const iv = node_crypto_1.default.randomBytes(config_service_1.IV_LENGTH);
    const cipher = node_crypto_1.default.createCipheriv(config_service_1.ENC_ALGO, key, iv);
    let encrypted = cipher.update(data, "utf-8", "hex");
    encrypted += cipher.final("hex");
    return `${iv.toString("hex")}::${encrypted}`;
};
exports.encrypting = encrypting;
const decrypting = (data) => {
    let [iv, cipher] = data.split("::");
    let ivBuffer = Buffer.from(iv, "hex");
    let plainText = node_crypto_1.default.createDecipheriv(config_service_1.ENC_ALGO, key, ivBuffer);
    let result = plainText.update(cipher, "hex", "utf-8");
    result += plainText.final("utf-8");
    return result;
};
exports.decrypting = decrypting;
