"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.commentRepo = exports.CommentRepository = void 0;
const index_js_1 = require("../../database/index.js");
const base_repository_1 = require("./base.repository");
class CommentRepository extends base_repository_1.BaseRepository {
    constructor() {
        super(index_js_1.commentModel);
    }
}
exports.CommentRepository = CommentRepository;
exports.commentRepo = new CommentRepository();
