import mongoose from "mongoose";
import { notificationTypeEnum } from "../../common/enum";
import type { INotification } from "../../common/interface";

const notificationSchema = new mongoose.Schema<INotification>({
  recipientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "user",
    required: true
  },
  senderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "user",
    required: true
  },
  postId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "post",
    required: true
  },
  commentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "comment",
    required: true
  },
  type: {
    type: String,
    enum: Object.values(notificationTypeEnum),
    required: true
  },
  message: {
    type: String,
    required: true,
    trim: true,
    maxLength: 300
  },
  isSeen: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true,
  strictQuery: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

notificationSchema.index({ recipientId: 1, isSeen: 1, createdAt: -1 });
notificationSchema.index({ commentId: 1 });
notificationSchema.index({ postId: 1 });

export default mongoose.model<INotification>("notification", notificationSchema);
