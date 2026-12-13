import { HydratedDocument, Types } from "mongoose"
import { IPost, IUser } from "../../common/interface"
import { commentRepo, CommentRepository, postRepo, PostRepository, userRepo, UserRepository } from "../../common/repository"
import { ForbiddenException, NotFoundException } from "../../common/exceptions/application.exception"
import { createPostDTO, updatePostDTO } from "./dto/post.dto"
import { notificationService } from "../notification/notification.service"


export const AUTHOR_FIELDS = "firstName lastName image"

class PostService {
  private readonly postRepo: PostRepository
  private readonly commentRepo: CommentRepository
  private readonly userRepo: UserRepository

  constructor() {
    this.postRepo = postRepo
    this.commentRepo = commentRepo
    this.userRepo = userRepo
  }


  async getPostOrThrow(postId: string | Types.ObjectId): Promise<HydratedDocument<IPost>> {
    let post = await this.postRepo.findById({ id: postId }) as HydratedDocument<IPost> | null
    if (!post) throw new NotFoundException("post not found")
    return post
  }

  // owner , or author is public , or viewer follows the author
  async checkCanView(viewer: HydratedDocument<IUser>, post: HydratedDocument<IPost>) {
    if (post.createdBy.toString() == viewer._id.toString()) return

    let author = await this.userRepo.findById({ id: post.createdBy }) as HydratedDocument<IUser> | null
    if (!author || author.deletedAt) throw new NotFoundException("post not found")

    let follows = viewer.following.some((id) => id.toString() == author!._id.toString())
    if (author.isPrivate && !follows) {
      throw new ForbiddenException("this post belongs to a private account")
    }
  }

  checkOwner(user: HydratedDocument<IUser>, post: HydratedDocument<IPost>, action: string) {
    if (post.createdBy.toString() != user._id.toString()) {
      throw new ForbiddenException(`only the post owner can ${action} this post`)
    }
  }


  // =========================================================
  // CRUD
  // =========================================================

  async createPost(user: HydratedDocument<IUser>, data: createPostDTO) {
    let post = await this.postRepo.create({
      data: { content: data.content, createdBy: user._id }
    })
    return post
  }

  async getMyPosts(user: HydratedDocument<IUser>, { page, limit }: { page?: number, limit?: number }) {
    return await this.postRepo.pagination({
      filter: { createdBy: user._id },
      options: {
        sort: { createdAt: -1 },
        populate: [{ path: "createdBy", select: AUTHOR_FIELDS }]
      },
      ...(page ? { page } : {}),
      ...(limit ? { limit } : {})
    })
  }

  async getFeed(user: HydratedDocument<IUser>, { page, limit }: { page?: number, limit?: number }) {
    const visibleAuthors = [user._id, ...user.following]
    return await this.postRepo.pagination({
      filter: { createdBy: { $in: visibleAuthors } },
      options: {
        sort: { createdAt: -1 },
        populate: [{ path: "createdBy", select: AUTHOR_FIELDS }]
      },
      ...(page ? { page } : {}),
      ...(limit ? { limit } : {})
    })
  }

  async getPost(user: HydratedDocument<IUser>, postId: string) {
    let post = await this.getPostOrThrow(postId)
    await this.checkCanView(user, post)

    let result = await this.postRepo.findById({
      id: postId,
      options: { populate: [{ path: "createdBy", select: AUTHOR_FIELDS }] }
    }) as HydratedDocument<IPost>

    let data: any = result.toJSON()
    data.commentsCount = await this.commentRepo.countDocument({ filter: { postId: post._id } })
    return data
  }

  async updatePost(user: HydratedDocument<IUser>, postId: string, data: updatePostDTO) {
    let post = await this.getPostOrThrow(postId)
    this.checkOwner(user, post, "update")

    return await this.postRepo.findByIdAndUpdate({
      id: post._id,
      update: { $set: { content: data.content } }
    })
  }

  async deletePost(user: HydratedDocument<IUser>, postId: string) {
    let post = await this.getPostOrThrow(postId)
    this.checkOwner(user, post, "delete")

    await Promise.all([
      this.commentRepo.deleteMany({ filter: { postId: post._id } }),
      notificationService.deleteByPostId(post._id),
      this.postRepo.deleteOne({ filter: { _id: post._id } })
    ])
    return {}
  }
}

export const postService = new PostService()
