import { HydratedDocument, Types } from "mongoose";
import { notificationTypeEnum } from "../../common/enum";
import { BadRequestException, ForbiddenException, NotFoundException } from "../../common/exceptions/application.exception";
import { IComment, IUser } from "../../common/interface";
import { commentRepo, CommentRepository } from "../../common/repository";
import { commentModel } from "../../database";
import { notificationService } from "../notification/notification.service";
import { AUTHOR_FIELDS, postService } from "../post/post.service";
import { createCommentDTO, updateCommentDTO } from "./dto/comment.dto";

class CommentService {
  private readonly commentRepo: CommentRepository;

  constructor() {
    this.commentRepo = commentRepo;
  }

  private async getCommentOrThrow(commentId: string | Types.ObjectId): Promise<HydratedDocument<IComment>> {
    const comment = (await this.commentRepo.findById({ id: commentId })) as HydratedDocument<IComment> | null;
    if (!comment) throw new NotFoundException("Comment not found");
    return comment;
  }

  // Collect the target comment plus every nested descendant reply id for cascade deletion
  private async collectDescendantIds(rootId: Types.ObjectId): Promise<Types.ObjectId[]> {
    const allIds: Types.ObjectId[] = [rootId];
    let frontier: Types.ObjectId[] = [rootId];

    while (frontier.length > 0) {
      const children = await commentModel
        .find({ parentId: { $in: frontier } }, { _id: 1 })
        .lean();
      if (children.length === 0) break;
      frontier = children.map((child) => child._id as Types.ObjectId);
      allIds.push(...frontier);
    }

    return allIds;
  }

  async createComment(user: HydratedDocument<IUser>, postId: string, data: createCommentDTO) {
    const post = await postService.getPostOrThrow(postId);
    await postService.checkCanView(user, post);

    let parentComment: HydratedDocument<IComment> | null = null;
    if (data.parentId) {
      parentComment = await this.getCommentOrThrow(data.parentId);
      if (parentComment.postId.toString() !== post._id.toString()) {
        throw new BadRequestException("Parent comment does not belong to this post");
      }
    }

    const comment = await this.commentRepo.create({
      data: {
        content: data.content,
        postId: post._id,
        parentId: parentComment ? parentComment._id : null,
        createdBy: user._id
      }
    });

    const recipientId = parentComment ? parentComment.createdBy : post.createdBy;
    const notifType = parentComment ? notificationTypeEnum.reply : notificationTypeEnum.comment;

    await notificationService.createNotification({
      recipientId,
      senderId: user._id,
      postId: post._id,
      commentId: comment._id,
      type: notifType,
      contentPreview: data.content
    });

    return comment;
  }

  async getPostComments(
    user: HydratedDocument<IUser>,
    postId: string,
    { page, limit }: { page?: number; limit?: number }
  ) {
    const post = await postService.getPostOrThrow(postId);
    await postService.checkCanView(user, post);

    const paginated = await this.commentRepo.pagination({
      filter: { postId: post._id, parentId: null },
      options: {
        sort: { createdAt: -1 },
        populate: [{ path: "createdBy", select: AUTHOR_FIELDS }]
      },
      ...(page ? { page } : {}),
      ...(limit ? { limit } : {})
    });

    const mainComments = paginated.data as any[];
    if (mainComments.length === 0) {
      return paginated;
    }

    const allReplies = await commentModel
      .find({ postId: post._id, parentId: { $ne: null } })
      .sort({ createdAt: 1 })
      .populate({ path: "createdBy", select: AUTHOR_FIELDS })
      .lean();

    const repliesByParent = new Map<string, any[]>();
    for (const reply of allReplies as any[]) {
      const pid = reply.parentId?.toString();
      if (!pid) continue;
      const list = repliesByParent.get(pid) ?? [];
      list.push(reply);
      repliesByParent.set(pid, list);
    }

    const attachReplies = (node: any): any => {
      const children = repliesByParent.get(node._id.toString()) ?? [];
      return {
        ...node,
        replies: children.map(attachReplies)
      };
    };

    return {
      ...paginated,
      data: mainComments.map(attachReplies)
    };
  }

  async getCommentReplies(
    user: HydratedDocument<IUser>,
    commentId: string,
    { page, limit }: { page?: number; limit?: number }
  ) {
    const parentComment = await this.getCommentOrThrow(commentId);
    const post = await postService.getPostOrThrow(parentComment.postId);
    await postService.checkCanView(user, post);

    return await this.commentRepo.pagination({
      filter: { parentId: parentComment._id },
      options: {
        sort: { createdAt: 1 },
        populate: [{ path: "createdBy", select: AUTHOR_FIELDS }]
      },
      ...(page ? { page } : {}),
      ...(limit ? { limit } : {})
    });
  }

  async getComment(user: HydratedDocument<IUser>, commentId: string) {
    const comment = await this.getCommentOrThrow(commentId);
    const post = await postService.getPostOrThrow(comment.postId);
    await postService.checkCanView(user, post);

    const [populatedComment, replies] = await Promise.all([
      this.commentRepo.findById({
        id: commentId,
        options: { populate: [{ path: "createdBy", select: AUTHOR_FIELDS }], lean: true }
      }),
      commentModel
        .find({ parentId: comment._id })
        .sort({ createdAt: 1 })
        .populate({ path: "createdBy", select: AUTHOR_FIELDS })
        .lean()
    ]);

    return {
      ...(populatedComment as Record<string, unknown>),
      replies
    };
  }

  async updateComment(user: HydratedDocument<IUser>, commentId: string, data: updateCommentDTO) {
    const comment = await this.getCommentOrThrow(commentId);
    if (comment.createdBy.toString() !== user._id.toString()) {
      throw new ForbiddenException("Only the comment author can edit this comment");
    }

    return await this.commentRepo.findByIdAndUpdate({
      id: comment._id,
      update: { $set: { content: data.content } }
    });
  }

  async deleteComment(user: HydratedDocument<IUser>, commentId: string) {
    const comment = await this.getCommentOrThrow(commentId);
    const isCommentOwner = comment.createdBy.toString() === user._id.toString();

    if (!isCommentOwner) {
      const post = await postService.getPostOrThrow(comment.postId);
      const isPostOwner = post.createdBy.toString() === user._id.toString();
      if (!isPostOwner) {
        throw new ForbiddenException("Only the comment owner or post owner can delete this comment");
      }
    }

    const idsToDelete = await this.collectDescendantIds(comment._id);
    const [deleteResult] = await Promise.all([
      this.commentRepo.deleteMany({ filter: { _id: { $in: idsToDelete } } }),
      notificationService.deleteByCommentIds(idsToDelete)
    ]);

    return { deletedCount: deleteResult.deletedCount };
  }
}

export const commentService = new CommentService();
