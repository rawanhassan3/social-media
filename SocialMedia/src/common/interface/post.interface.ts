import { Types } from "mongoose"

export interface IPost {
  content: string;
  createdBy: Types.ObjectId;
  createdAt: string;
  updatedAt: string
}
