"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.postRepo = exports.PostRepository = void 0;
const index_js_1 = require("../../database/index.js");
const base_repository_1 = require("./base.repository");
class PostRepository extends base_repository_1.BaseRepository {
    constructor() {
        super(index_js_1.postModel);
    }
}
exports.PostRepository = PostRepository;
exports.postRepo = new PostRepository();
