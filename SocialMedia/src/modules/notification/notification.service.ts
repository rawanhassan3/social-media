import { HydratedDocument, Types } from "mongoose";
import { notificationTypeEnum } from "../../common/enum";
import { ForbiddenException, NotFoundException } from "../../common/exceptions/application.exception";
import { INotification, IUser } from "../../common/interface";
import { notificationRepo, NotificationRepository } from "../../common/repository";

const SENDER_FIELDS = "firstName lastName image";

class NotificationService {
  private readonly notificationRepo: NotificationRepository;

  constructor() {
    this.notificationRepo = notificationRepo;
  }

  async createNotification({
    recipientId,
    senderId,
    postId,
    commentId,
    type,
    contentPreview
  }: {
    recipientId: Types.ObjectId;
    senderId: Types.ObjectId;
    postId: Types.ObjectId;
    commentId: Types.ObjectId;
    type: notificationTypeEnum;
    contentPreview?: string;
  }) {
    if (senderId.toString() === recipientId.toString()) {
      return null;
    }

    const snippet = contentPreview ? `: "${contentPreview.slice(0, 60)}"` : "";
    const message =
      type === notificationTypeEnum.reply
        ? `replied to your comment${snippet}`
        : `commented on your post${snippet}`;

    return await this.notificationRepo.create({
      data: {
        recipientId,
        senderId,
        postId,
        commentId,
        type,
        message,
        isSeen: false
      }
    });
  }

  async getUserNotifications(
    user: HydratedDocument<IUser>,
    { page, limit, unreadOnly }: { page?: number | undefined; limit?: number | undefined; unreadOnly?: boolean | undefined } = {}
  ) {
    const filter: Record<string, unknown> = { recipientId: user._id };
    if (unreadOnly) {
      filter.isSeen = false;
    }

    const [paginated, unreadCount] = await Promise.all([
      this.notificationRepo.pagination({
        filter,
        options: {
          sort: { createdAt: -1 },
          populate: [
            { path: "senderId", select: SENDER_FIELDS },
            { path: "postId", select: "content" },
            { path: "commentId", select: "content parentId" }
          ]
        },
        ...(page ? { page } : {}),
        ...(limit ? { limit } : {})
      }),
      this.notificationRepo.countDocument({
        filter: { recipientId: user._id, isSeen: false }
      })
    ]);

    return {
      notifications: paginated.data,
      meta: paginated.meta,
      unreadCount
    };
  }

  async markAsSeen(user: HydratedDocument<IUser>, notificationId: string) {
    const notification = (await this.notificationRepo.findById({
      id: notificationId
    })) as HydratedDocument<INotification> | null;

    if (!notification) {
      throw new NotFoundException("Notification not found");
    }

    if (notification.recipientId.toString() !== user._id.toString()) {
      throw new ForbiddenException("You cannot update another user's notification");
    }

    if (notification.isSeen) {
      return notification;
    }

    return await this.notificationRepo.findByIdAndUpdate({
      id: notification._id,
      update: { $set: { isSeen: true } }
    });
  }

  async markAllAsSeen(user: HydratedDocument<IUser>) {
    const result = await this.notificationRepo.updateMany({
      filter: { recipientId: user._id, isSeen: false },
      update: { $set: { isSeen: true } }
    });
    return { modifiedCount: result.modifiedCount };
  }

  async deleteNotification(user: HydratedDocument<IUser>, notificationId: string) {
    const notification = (await this.notificationRepo.findById({
      id: notificationId
    })) as HydratedDocument<INotification> | null;

    if (!notification) {
      throw new NotFoundException("Notification not found");
    }

    if (notification.recipientId.toString() !== user._id.toString()) {
      throw new ForbiddenException("You cannot delete another user's notification");
    }

    await this.notificationRepo.deleteOne({ filter: { _id: notification._id } });
    return {};
  }

  async deleteByCommentIds(commentIds: Types.ObjectId[]) {
    if (!commentIds.length) return;
    await this.notificationRepo.deleteMany({
      filter: { commentId: { $in: commentIds } }
    });
  }

  async deleteByPostId(postId: Types.ObjectId) {
    await this.notificationRepo.deleteMany({
      filter: { postId }
    });
  }
}

export const notificationService = new NotificationService();
