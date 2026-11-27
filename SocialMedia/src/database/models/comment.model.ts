import mongoose from "mongoose";
import type { IComment } from "../../common/interface"

let commentSchema = new mongoose.Schema<IComment>({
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
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "user",
    required: true
  }
}, {
  timestamps: true,
  strictQuery: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
})

commentSchema.index({ postId: 1, createdAt: -1 })

export default mongoose.model<IComment>("comment", commentSchema)
