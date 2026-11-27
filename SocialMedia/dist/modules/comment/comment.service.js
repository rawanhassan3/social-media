"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.commentService = void 0;
const repository_1 = require("../../common/repository");
const application_exception_1 = require("../../common/exceptions/application.exception");
const post_service_1 = require("../post/post.service");
class CommentService {
    commentRepo;
    constructor() {
        this.commentRepo = repository_1.commentRepo;
    }
    async getCommentOrThrow(commentId) {
        let comment = await this.commentRepo.findById({ id: commentId });
        if (!comment)
            throw new application_exception_1.NotFoundException("comment not found");
        return comment;
    }
    async createComment(user, postId, data) {
        let post = await post_service_1.postService.getPostOrThrow(postId);
        await post_service_1.postService.checkCanView(user, post);
        return await this.commentRepo.create({
            data: { content: data.content, postId: post._id, createdBy: user._id }
        });
    }
    async getPostComments(user, postId, { page, limit }) {
        let post = await post_service_1.postService.getPostOrThrow(postId);
        await post_service_1.postService.checkCanView(user, post);
        return await this.commentRepo.pagination({
            filter: { postId: post._id },
            options: {
                sort: { createdAt: -1 },
                populate: [{ path: "createdBy", select: post_service_1.AUTHOR_FIELDS }]
            },
            ...(page ? { page } : {}),
            ...(limit ? { limit } : {})
        });
    }
    async getComment(user, commentId) {
        let comment = await this.getCommentOrThrow(commentId);
        let post = await post_service_1.postService.getPostOrThrow(comment.postId);
        await post_service_1.postService.checkCanView(user, post);
        return await this.commentRepo.findById({
            id: commentId,
            options: { populate: [{ path: "createdBy", select: post_service_1.AUTHOR_FIELDS }] }
        });
    }
    async updateComment(user, commentId, data) {
        let comment = await this.getCommentOrThrow(commentId);
        if (comment.createdBy.toString() != user._id.toString()) {
            throw new application_exception_1.ForbiddenException("only the comment owner can update this comment");
        }
        return await this.commentRepo.findByIdAndUpdate({
            id: comment._id,
            update: { $set: { content: data.content } }
        });
    }
    async deleteComment(user, commentId) {
        let comment = await this.getCommentOrThrow(commentId);
        let isCommentOwner = comment.createdBy.toString() == user._id.toString();
        if (!isCommentOwner) {
            let post = await post_service_1.postService.getPostOrThrow(comment.postId);
            let isPostOwner = post.createdBy.toString() == user._id.toString();
            if (!isPostOwner) {
                throw new application_exception_1.ForbiddenException("only the comment owner or the post owner can delete this comment");
            }
        }
        await this.commentRepo.deleteOne({ filter: { _id: comment._id } });
        return {};
    }
}
exports.commentService = new CommentService();
