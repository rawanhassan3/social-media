import { createServer } from "node:http";
import express from "express";
import type { NextFunction, Request, Response } from "express";
import { globalErrorHandler } from "./common/middleware";
import { port } from "./config/config.service";
import { dbConnect } from "./database";
import { authRouter, commentRouter, notificationRouter, postRouter, userRouter } from "./modules";
import { initSocketServer } from "./modules/chat/chat.socket";
import { createGraphQLMiddleware } from "./modules/graphql/graphql.server";

const app: express.Application = express();
const httpServer = createServer(app);

app.use(express.json());

app.use("/auth", authRouter);
app.use("/user", userRouter);
app.use("/post", postRouter);
app.use("/comment", commentRouter);
app.use("/notification", notificationRouter);

app.get("/", async (_req: Request, res: Response, _next: NextFunction): Promise<Response> => {
  return res.status(200).json({
    success: true,
    message: "Social Connect API is running"
  });
});

const bootstrap = async () => {
  const graphqlMiddleware = await createGraphQLMiddleware();
  app.use("/graphql", graphqlMiddleware);

  app.use("{*unmatched}", (req: Request, res: Response) => {
    return res.status(404).json({
      success: false,
      message: `Route ${req.method} ${req.originalUrl} not found`
    });
  });

  app.use(globalErrorHandler);

  initSocketServer(httpServer);

  await dbConnect();
  httpServer.listen(port, () => {
    console.log(`Server listening on port ${port}`);
  });
};

bootstrap().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
