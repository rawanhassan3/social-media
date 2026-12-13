import { Types } from "mongoose"
import { notificationTypeEnum } from "../enum"

export interface INotification {
  recipientId: Types.ObjectId;
  senderId: Types.ObjectId;
  postId: Types.ObjectId;
  commentId: Types.ObjectId;
  type: notificationTypeEnum;
  message: string;
  isSeen: boolean;
  createdAt: string;
  updatedAt: string;
}
