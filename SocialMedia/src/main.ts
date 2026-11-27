import express from "express";
import type { NextFunction, Request, Response } from "express"
import { authRouter, userRouter, postRouter, commentRouter } from "./modules";
import { globalErrorHandler } from "./common/middleware";
import { dbConnect } from "./database"
import { port } from "./config/config.service";
const app: express.Application = express()
app.use(express.json())

dbConnect().then(() => {
  app.listen(port, () => {
    console.log(`server connected on port ${port}`)
  })
})

app.use("/auth", authRouter)
app.use("/user", userRouter)
app.use("/post", postRouter)
app.use("/comment", commentRouter)

app.get("/", async (req: Request, res: Response, next: NextFunction): Promise<Response> => {
  return res.status(200).json({
    message: "server is healthy"
  })
})

app.use("{*dummy}", (req: Request, res: Response) => {
  return res.status(404).json({ message: `route ${req.method} ${req.originalUrl} not found` })
})

app.use(globalErrorHandler)
