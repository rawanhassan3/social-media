"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.userRepo = exports.UserRepository = void 0;
const index_js_1 = require("../../database/index.js");
const base_repository_1 = require("./base.repository");
class UserRepository extends base_repository_1.BaseRepository {
    constructor() {
        super(index_js_1.userModel);
    }
}
exports.UserRepository = UserRepository;
exports.userRepo = new UserRepository();
