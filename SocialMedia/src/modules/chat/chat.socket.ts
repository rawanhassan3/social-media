import type { Server as HttpServer } from "node:http";
import { isValidObjectId } from "mongoose";
import { Server as SocketIOServer } from "socket.io";
import { decodeToken } from "../../common/security";
import { origins } from "../../config/config.service";
import { chatService } from "./chat.service";

const onlineUsers = new Map<string, Set<string>>();

export const getUserRoom = (userId: string) => `user:${userId}`;

export const isUserOnline = (userId: string): boolean => {
  const sockets = onlineUsers.get(userId);
  return Boolean(sockets && sockets.size > 0);
};

export const initSocketServer = (httpServer: HttpServer): SocketIOServer => {
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: origins.length ? origins : "*",
      credentials: true
    }
  });

  // Authenticate every socket handshake via JWT
  io.use(async (socket, next) => {
    try {
      const rawToken =
        (socket.handshake.auth?.token as string | undefined) ||
        (socket.handshake.headers?.authorization as string | undefined);

      if (!rawToken || typeof rawToken !== "string") {
        return next(new Error("Authentication token is required"));
      }

      const authorization = rawToken.startsWith("Bearer ") ? rawToken : `Bearer ${rawToken}`;
      const { user } = await decodeToken({ authorization });

      socket.data.userId = user._id.toString();
      socket.data.user = user;
      return next();
    } catch (err: any) {
      return next(new Error(err?.message || "Invalid socket authentication token"));
    }
  });

  io.on("connection", (socket) => {
    const userId = socket.data.userId as string;
    socket.join(getUserRoom(userId));

    const existingSockets = onlineUsers.get(userId) ?? new Set<string>();
    const wasOffline = existingSockets.size === 0;
    existingSockets.add(socket.id);
    onlineUsers.set(userId, existingSockets);

    if (wasOffline) {
      socket.broadcast.emit("user_online", { userId });
    }

    socket.on(
      "send_message",
      async (
        payload: { receiverId?: string; content?: string },
        ack?: (res: { success: boolean; data?: unknown; message?: string }) => void
      ) => {
        try {
          if (!payload || !payload.receiverId || !payload.content) {
            throw new Error("receiverId and content are required");
          }

          const message = await chatService.sendMessage(
            socket.data.user,
            payload.receiverId,
            payload.content
          );

          const serialized = typeof (message as any).toJSON === "function" ? (message as any).toJSON() : message;

          // Emit strictly to the receiver's and sender's personal rooms (never io.emit)
          io.to(getUserRoom(payload.receiverId)).emit("new_message", serialized);
          io.to(getUserRoom(userId)).emit("new_message", serialized);

          ack?.({ success: true, data: serialized });
        } catch (err: any) {
          const msg = err?.message || "Failed to send message";
          ack?.({ success: false, message: msg });
          socket.emit("chat_error", { message: msg });
        }
      }
    );

    socket.on("typing", (payload: { receiverId?: string; isTyping?: boolean }) => {
      if (!payload?.receiverId || !isValidObjectId(payload.receiverId) || payload.receiverId === userId) {
        return;
      }
      io.to(getUserRoom(payload.receiverId)).emit("user_typing", {
        senderId: userId,
        isTyping: payload.isTyping !== false
      });
    });

    socket.on("disconnect", () => {
      const userSockets = onlineUsers.get(userId);
      if (!userSockets) return;
      userSockets.delete(socket.id);
      if (userSockets.size === 0) {
        onlineUsers.delete(userId);
        socket.broadcast.emit("user_offline", { userId });
      }
    });
  });

  return io;
};
