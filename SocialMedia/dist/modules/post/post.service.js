"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.postService = exports.AUTHOR_FIELDS = void 0;
const repository_1 = require("../../common/repository");
const application_exception_1 = require("../../common/exceptions/application.exception");
exports.AUTHOR_FIELDS = "firstName lastName image";
class PostService {
    postRepo;
    commentRepo;
    userRepo;
    constructor() {
        this.postRepo = repository_1.postRepo;
        this.commentRepo = repository_1.commentRepo;
        this.userRepo = repository_1.userRepo;
    }
    async getPostOrThrow(postId) {
        let post = await this.postRepo.findById({ id: postId });
        if (!post)
            throw new application_exception_1.NotFoundException("post not found");
        return post;
    }
    async checkCanView(viewer, post) {
        if (post.createdBy.toString() == viewer._id.toString())
            return;
        let author = await this.userRepo.findById({ id: post.createdBy });
        if (!author || author.deletedAt)
            throw new application_exception_1.NotFoundException("post not found");
        let follows = viewer.following.some((id) => id.toString() == author._id.toString());
        if (author.isPrivate && !follows) {
            throw new application_exception_1.ForbiddenException("this post belongs to a private account");
        }
    }
    checkOwner(user, post, action) {
        if (post.createdBy.toString() != user._id.toString()) {
            throw new application_exception_1.ForbiddenException(`only the post owner can ${action} this post`);
        }
    }
    async createPost(user, data) {
        let post = await this.postRepo.create({
            data: { content: data.content, createdBy: user._id }
        });
        return post;
    }
    async getMyPosts(user, { page, limit }) {
        return await this.postRepo.pagination({
            filter: { createdBy: user._id },
            options: {
                sort: { createdAt: -1 },
                populate: [{ path: "createdBy", select: exports.AUTHOR_FIELDS }]
            },
            ...(page ? { page } : {}),
            ...(limit ? { limit } : {})
        });
    }
    async getPost(user, postId) {
        let post = await this.getPostOrThrow(postId);
        await this.checkCanView(user, post);
        let result = await this.postRepo.findById({
            id: postId,
            options: { populate: [{ path: "createdBy", select: exports.AUTHOR_FIELDS }] }
        });
        let data = result.toJSON();
        data.commentsCount = await this.commentRepo.countDocument({ filter: { postId: post._id } });
        return data;
    }
    async updatePost(user, postId, data) {
        let post = await this.getPostOrThrow(postId);
        this.checkOwner(user, post, "update");
        return await this.postRepo.findByIdAndUpdate({
            id: post._id,
            update: { $set: { content: data.content } }
        });
    }
    async deletePost(user, postId) {
        let post = await this.getPostOrThrow(postId);
        this.checkOwner(user, post, "delete");
        await this.commentRepo.deleteMany({ filter: { postId: post._id } });
        await this.postRepo.deleteOne({ filter: { _id: post._id } });
        return {};
    }
}
exports.postService = new PostService();
