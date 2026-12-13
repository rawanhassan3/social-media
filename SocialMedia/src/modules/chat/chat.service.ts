import { HydratedDocument, isValidObjectId, Types } from "mongoose";
import { BadRequestException, NotFoundException } from "../../common/exceptions/application.exception";
import { IUser } from "../../common/interface";
import { messageRepo, userRepo } from "../../common/repository";

class ChatService {
  private async ensureActiveReceiver(receiverId: string) {
    if (!isValidObjectId(receiverId)) {
      throw new BadRequestException("Invalid receiverId");
    }
    const receiver = (await userRepo.findById({ id: receiverId })) as HydratedDocument<IUser> | null;
    if (!receiver || receiver.deletedAt) {
      throw new NotFoundException("Recipient user not found");
    }
    return receiver;
  }

  async sendMessage(sender: HydratedDocument<IUser>, receiverId: string, content: string) {
    if (!receiverId || typeof content !== "string") {
      throw new BadRequestException("receiverId and content are required");
    }
    const trimmed = content.trim();
    if (!trimmed || trimmed.length > 2000) {
      throw new BadRequestException("Message content must be between 1 and 2000 characters");
    }
    if (sender._id.toString() === receiverId) {
      throw new BadRequestException("You cannot send a message to yourself");
    }

    await this.ensureActiveReceiver(receiverId);

    return await messageRepo.create({
      data: {
        senderId: sender._id,
        receiverId: new Types.ObjectId(receiverId),
        content: trimmed,
        isRead: false
      }
    });
  }

  async getChatHistory(
    user: HydratedDocument<IUser>,
    withUserId: string,
    { page = 1, limit = 20 }: { page?: number; limit?: number } = {}
  ) {
    await this.ensureActiveReceiver(withUserId);
    const peerId = new Types.ObjectId(withUserId);

    return await messageRepo.pagination({
      filter: {
        $or: [
          { senderId: user._id, receiverId: peerId },
          { senderId: peerId, receiverId: user._id }
        ]
      },
      options: {
        sort: { createdAt: -1 }
      },
      page,
      limit
    });
  }
}

export const chatService = new ChatService();
