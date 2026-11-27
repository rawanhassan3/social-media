"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.commentModel = exports.postModel = exports.userModel = exports.dbConnect = void 0;
var connection_1 = require("./connection");
Object.defineProperty(exports, "dbConnect", { enumerable: true, get: function () { return __importDefault(connection_1).default; } });
var models_1 = require("./models");
Object.defineProperty(exports, "userModel", { enumerable: true, get: function () { return models_1.userModel; } });
Object.defineProperty(exports, "postModel", { enumerable: true, get: function () { return models_1.postModel; } });
Object.defineProperty(exports, "commentModel", { enumerable: true, get: function () { return models_1.commentModel; } });
