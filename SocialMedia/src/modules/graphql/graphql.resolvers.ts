import { GraphQLError } from "graphql";
import { isValidObjectId } from "mongoose";
import { commentRepo, userRepo } from "../../common/repository";
import { commentModel } from "../../database";
import { chatService } from "../chat/chat.service";
import { commentService } from "../comment/comment.service";
import { notificationService } from "../notification/notification.service";
import { AUTHOR_FIELDS, postService } from "../post/post.service";
import { userService } from "../user/user.service";
import { GraphQLContext, requireAuth } from "./graphql.context";

const assertObjectId = (id: string, fieldName: string) => {
  if (!isValidObjectId(id)) {
    throw new GraphQLError(`Invalid ${fieldName}`, {
      extensions: { code: "BAD_USER_INPUT" }
    });
  }
};

const toGraphQLError = (err: any): never => {
  if (err instanceof GraphQLError) throw err;
  const status = err?.status;
  const code =
    status === 401
      ? "UNAUTHENTICATED"
      : status === 403
        ? "FORBIDDEN"
        : status === 404
          ? "NOT_FOUND"
          : status === 409
            ? "CONFLICT"
            : "BAD_USER_INPUT";
  throw new GraphQLError(err?.message || "Operation failed", {
    extensions: { code }
  });
};

const resolveUserSummary = async (ref: any) => {
  if (!ref) return null;
  if (typeof ref === "object" && ref.firstName) return ref;
  return await userRepo.findById({
    id: ref,
    projection: `${AUTHOR_FIELDS} bio isPrivate`,
    options: { lean: true }
  });
};

const getId = (doc: any): string => (doc?._id ?? doc?.id)?.toString();

export const resolvers = {
  UserSummary: {
    id: getId,
    fullName: (user: any) => user.fullName || `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim()
  },

  UserProfile: {
    id: getId,
    fullName: (user: any) => user.fullName || `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim(),
    followersCount: (user: any) => user.followersCount ?? user.followers?.length ?? 0,
    followingCount: (user: any) => user.followingCount ?? user.following?.length ?? 0
  },

  Post: {
    id: getId,
    author: (post: any) => resolveUserSummary(post.createdBy),
    commentsCount: async (post: any) => {
      if (typeof post.commentsCount === "number") return post.commentsCount;
      return await commentRepo.countDocument({ filter: { postId: post._id ?? post.id } });
    },
    comments: async (post: any) => {
      return await commentModel
        .find({ postId: post._id ?? post.id, parentId: null })
        .sort({ createdAt: -1 })
        .populate({ path: "createdBy", select: AUTHOR_FIELDS })
        .lean();
    }
  },

  Comment: {
    id: getId,
    postId: (comment: any) => comment.postId?.toString(),
    parentId: (comment: any) => (comment.parentId ? comment.parentId.toString() : null),
    author: (comment: any) => resolveUserSummary(comment.createdBy),
    replies: async (comment: any) => {
      if (Array.isArray(comment.replies)) return comment.replies;
      return await commentModel
        .find({ parentId: comment._id ?? comment.id })
        .sort({ createdAt: 1 })
        .populate({ path: "createdBy", select: AUTHOR_FIELDS })
        .lean();
    }
  },

  Notification: {
    id: getId,
    recipientId: (n: any) => n.recipientId?.toString(),
    postId: (n: any) => (n.postId?._id ?? n.postId)?.toString(),
    commentId: (n: any) => (n.commentId?._id ?? n.commentId)?.toString(),
    sender: (n: any) => resolveUserSummary(n.senderId)
  },

  Message: {
    id: getId,
    senderId: (m: any) => (m.senderId?._id ?? m.senderId)?.toString(),
    receiverId: (m: any) => (m.receiverId?._id ?? m.receiverId)?.toString(),
    sender: (m: any) => resolveUserSummary(m.senderId),
    receiver: (m: any) => resolveUserSummary(m.receiverId)
  },

  Query: {
    me: async (_: unknown, __: unknown, ctx: GraphQLContext) => {
      const user = requireAuth(ctx);
      return await userService.getMyProfile(user);
    },

    userProfile: async (_: unknown, { userId }: { userId: string }, ctx: GraphQLContext) => {
      const user = requireAuth(ctx);
      assertObjectId(userId, "userId");
      try {
        return await userService.getUserProfile(user, userId);
      } catch (err) {
        return toGraphQLError(err);
      }
    },

    feed: async (_: unknown, args: { page?: number; limit?: number }, ctx: GraphQLContext) => {
      const user = requireAuth(ctx);
      return await postService.getFeed(user, args);
    },

    myPosts: async (_: unknown, args: { page?: number; limit?: number }, ctx: GraphQLContext) => {
      const user = requireAuth(ctx);
      return await postService.getMyPosts(user, args);
    },

    post: async (_: unknown, { postId }: { postId: string }, ctx: GraphQLContext) => {
      const user = requireAuth(ctx);
      assertObjectId(postId, "postId");
      try {
        return await postService.getPost(user, postId);
      } catch (err) {
        return toGraphQLError(err);
      }
    },

    postComments: async (
      _: unknown,
      { postId, page, limit }: { postId: string; page?: number; limit?: number },
      ctx: GraphQLContext
    ) => {
      const user = requireAuth(ctx);
      assertObjectId(postId, "postId");
      try {
        const result = await commentService.getPostComments(user, postId, {
          ...(page ? { page } : {}),
          ...(limit ? { limit } : {})
        });
        return result.data;
      } catch (err) {
        return toGraphQLError(err);
      }
    },

    notifications: async (
      _: unknown,
      args: { page?: number; limit?: number; unreadOnly?: boolean },
      ctx: GraphQLContext
    ) => {
      const user = requireAuth(ctx);
      return await notificationService.getUserNotifications(user, args);
    },

    chatHistory: async (
      _: unknown,
      { withUserId, page, limit }: { withUserId: string; page?: number; limit?: number },
      ctx: GraphQLContext
    ) => {
      const user = requireAuth(ctx);
      assertObjectId(withUserId, "withUserId");
      try {
        return await chatService.getChatHistory(user, withUserId, {
          ...(page ? { page } : {}),
          ...(limit ? { limit } : {})
        });
      } catch (err) {
        return toGraphQLError(err);
      }
    }
  },

  Mutation: {
    updateProfile: async (
      _: unknown,
      { input }: { input: { fullName?: string; bio?: string; phone?: string } },
      ctx: GraphQLContext
    ) => {
      const user = requireAuth(ctx);
      try {
        return await userService.updateProfile(user, input as any);
      } catch (err) {
        return toGraphQLError(err);
      }
    },

    createPost: async (_: unknown, { input }: { input: { content: string } }, ctx: GraphQLContext) => {
      const user = requireAuth(ctx);
      const content = input.content?.trim();
      if (!content || content.length > 2000) {
        throw new GraphQLError("Post content must be between 1 and 2000 characters", {
          extensions: { code: "BAD_USER_INPUT" }
        });
      }
      return await postService.createPost(user, { content });
    },

    updatePost: async (
      _: unknown,
      { postId, input }: { postId: string; input: { content: string } },
      ctx: GraphQLContext
    ) => {
      const user = requireAuth(ctx);
      assertObjectId(postId, "postId");
      const content = input.content?.trim();
      if (!content || content.length > 2000) {
        throw new GraphQLError("Post content must be between 1 and 2000 characters", {
          extensions: { code: "BAD_USER_INPUT" }
        });
      }
      try {
        return await postService.updatePost(user, postId, { content });
      } catch (err) {
        return toGraphQLError(err);
      }
    },

    deletePost: async (_: unknown, { postId }: { postId: string }, ctx: GraphQLContext) => {
      const user = requireAuth(ctx);
      assertObjectId(postId, "postId");
      try {
        await postService.deletePost(user, postId);
        return { deleted: true };
      } catch (err) {
        return toGraphQLError(err);
      }
    },

    createComment: async (
      _: unknown,
      { input }: { input: { postId: string; content: string; parentId?: string } },
      ctx: GraphQLContext
    ) => {
      const user = requireAuth(ctx);
      assertObjectId(input.postId, "postId");
      if (input.parentId) assertObjectId(input.parentId, "parentId");
      const content = input.content?.trim();
      if (!content || content.length > 1000) {
        throw new GraphQLError("Comment content must be between 1 and 1000 characters", {
          extensions: { code: "BAD_USER_INPUT" }
        });
      }
      try {
        return await commentService.createComment(user, input.postId, {
          content,
          ...(input.parentId ? { parentId: input.parentId } : {})
        });
      } catch (err) {
        return toGraphQLError(err);
      }
    },

    deleteComment: async (_: unknown, { commentId }: { commentId: string }, ctx: GraphQLContext) => {
      const user = requireAuth(ctx);
      assertObjectId(commentId, "commentId");
      try {
        const res = await commentService.deleteComment(user, commentId);
        return { deleted: true, deletedCount: res.deletedCount };
      } catch (err) {
        return toGraphQLError(err);
      }
    },

    markNotificationSeen: async (
      _: unknown,
      { notificationId }: { notificationId: string },
      ctx: GraphQLContext
    ) => {
      const user = requireAuth(ctx);
      assertObjectId(notificationId, "notificationId");
      try {
        return await notificationService.markAsSeen(user, notificationId);
      } catch (err) {
        return toGraphQLError(err);
      }
    },

    markAllNotificationsSeen: async (_: unknown, __: unknown, ctx: GraphQLContext) => {
      const user = requireAuth(ctx);
      const res = await notificationService.markAllAsSeen(user);
      return res.modifiedCount;
    },

    sendMessage: async (
      _: unknown,
      { input }: { input: { receiverId: string; content: string } },
      ctx: GraphQLContext
    ) => {
      const user = requireAuth(ctx);
      assertObjectId(input.receiverId, "receiverId");
      try {
        return await chatService.sendMessage(user, input.receiverId, input.content);
      } catch (err) {
        return toGraphQLError(err);
      }
    }
  }
};
