"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.myCompare = exports.myHash = void 0;
const bcrypt_1 = __importDefault(require("bcrypt"));
const config_service_1 = require("../../config/config.service");
const myHash = async (plainText) => {
    return await bcrypt_1.default.hash(plainText, config_service_1.HASH_SALT);
};
exports.myHash = myHash;
const myCompare = async ({ plainText, hashedText }) => {
    return await bcrypt_1.default.compare(plainText, hashedText);
};
exports.myCompare = myCompare;
