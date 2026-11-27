import { HydratedDocument } from "mongoose"
import { IComment, IUser } from "../../common/interface"
import { commentRepo, CommentRepository } from "../../common/repository"
import { ForbiddenException, NotFoundException } from "../../common/exceptions/application.exception"
import { AUTHOR_FIELDS, postService } from "../post/post.service"
import { createCommentDTO, updateCommentDTO } from "./dto/comment.dto"


class CommentService {
  private readonly commentRepo: CommentRepository

  constructor() {
    this.commentRepo = commentRepo
  }

  private async getCommentOrThrow(commentId: string): Promise<HydratedDocument<IComment>> {
    let comment = await this.commentRepo.findById({ id: commentId }) as HydratedDocument<IComment> | null
    if (!comment) throw new NotFoundException("comment not found")
    return comment
  }


  // =========================================================
  // CRUD
  // =========================================================

  async createComment(user: HydratedDocument<IUser>, postId: string, data: createCommentDTO) {
    let post = await postService.getPostOrThrow(postId)
    await postService.checkCanView(user, post)

    return await this.commentRepo.create({
      data: { content: data.content, postId: post._id, createdBy: user._id }
    })
  }

  async getPostComments(user: HydratedDocument<IUser>, postId: string, { page, limit }: { page?: number, limit?: number }) {
    let post = await postService.getPostOrThrow(postId)
    await postService.checkCanView(user, post)

    return await this.commentRepo.pagination({
      filter: { postId: post._id },
      options: {
        sort: { createdAt: -1 },
        populate: [{ path: "createdBy", select: AUTHOR_FIELDS }]
      },
      ...(page ? { page } : {}),
      ...(limit ? { limit } : {})
    })
  }

  async getComment(user: HydratedDocument<IUser>, commentId: string) {
    let comment = await this.getCommentOrThrow(commentId)
    let post = await postService.getPostOrThrow(comment.postId)
    await postService.checkCanView(user, post)

    return await this.commentRepo.findById({
      id: commentId,
      options: { populate: [{ path: "createdBy", select: AUTHOR_FIELDS }] }
    })
  }

  async updateComment(user: HydratedDocument<IUser>, commentId: string, data: updateCommentDTO) {
    let comment = await this.getCommentOrThrow(commentId)
    if (comment.createdBy.toString() != user._id.toString()) {
      throw new ForbiddenException("only the comment owner can update this comment")
    }

    return await this.commentRepo.findByIdAndUpdate({
      id: comment._id,
      update: { $set: { content: data.content } }
    })
  }

  // comment owner OR post owner
  async deleteComment(user: HydratedDocument<IUser>, commentId: string) {
    let comment = await this.getCommentOrThrow(commentId)
    let isCommentOwner = comment.createdBy.toString() == user._id.toString()

    if (!isCommentOwner) {
      let post = await postService.getPostOrThrow(comment.postId)
      let isPostOwner = post.createdBy.toString() == user._id.toString()
      if (!isPostOwner) {
        throw new ForbiddenException("only the comment owner or the post owner can delete this comment")
      }
    }

    await this.commentRepo.deleteOne({ filter: { _id: comment._id } })
    return {}
  }
}

export const commentService = new CommentService()
