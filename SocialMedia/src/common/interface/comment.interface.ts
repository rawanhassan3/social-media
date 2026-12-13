import { Types } from "mongoose"

export interface IComment {
  content: string;
  postId: Types.ObjectId;
  parentId?: Types.ObjectId | null;
  createdBy: Types.ObjectId;
  createdAt: string;
  updatedAt: string;
}
