import mongoose from "mongoose";
import type { IPost } from "../../common/interface"

let postSchema = new mongoose.Schema<IPost>({
  content: {
    type: String,
    required: true,
    minLength: 1,
    maxLength: 2000,
    trim: true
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

// virtual populate: post.comments (not stored inside the post document)
postSchema.virtual("comments", {
  ref: "comment",
  localField: "_id",
  foreignField: "postId"
})

postSchema.index({ createdBy: 1, createdAt: -1 })

export default mongoose.model<IPost>("post", postSchema)
