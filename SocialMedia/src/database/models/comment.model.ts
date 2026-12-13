import mongoose from "mongoose";
import type { IComment } from "../../common/interface";

const commentSchema = new mongoose.Schema<IComment>({
  content: {
    type: String,
    required: true,
    minLength: 1,
    maxLength: 1000,
    trim: true
  },
  postId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "post",
    required: true
  },
  parentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "comment",
    default: null
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "user",
    required: true
  }
}, {
  timestamps: true,
  strictQuery: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

commentSchema.virtual("replies", {
  ref: "comment",
  localField: "_id",
  foreignField: "parentId"
});

commentSchema.index({ postId: 1, parentId: 1, createdAt: -1 });
commentSchema.index({ parentId: 1, createdAt: 1 });

export default mongoose.model<IComment>("comment", commentSchema);
