import { NextFunction, Request, Response, Router } from "express"
import { postService as ps } from "./post.service"
import { IResponse, responseFormatter, validator, authentication } from "../../common"
import * as pv from "./post.validation"
import { commentRouter } from "../comment/comment.controller"


export const postRouter = Router({
  strict: true, caseSensitive: true
})

// every post endpoint needs: Authorization: Bearer <accessToken>
postRouter.use(authentication())

// /post/:postId/comment  -> create & list comments of a post
postRouter.use("/:postId/comment", commentRouter)


postRouter.post("/", validator(pv.createPostSchema), responseFormatter(
  async (req: Request, res: Response, next: NextFunction): Promise<IResponse> => {
    let data = await ps.createPost(req.user!, req.validate.body)
    return { status: 201, data, message: "post created" }
  }
))

postRouter.get("/", validator(pv.getPostsSchema), responseFormatter(
  async (req: Request, res: Response, next: NextFunction): Promise<IResponse> => {
    let data = await ps.getMyPosts(req.user!, req.validate.query)
    return { status: 200, data, message: "done" }
  }
))

postRouter.get("/:postId", validator(pv.postIdSchema), responseFormatter(
  async (req: Request, res: Response, next: NextFunction): Promise<IResponse> => {
    let data = await ps.getPost(req.user!, req.validate.params.postId)
    return { status: 200, data, message: "done" }
  }
))

postRouter.patch("/:postId", validator(pv.updatePostSchema), responseFormatter(
  async (req: Request, res: Response, next: NextFunction): Promise<IResponse> => {
    let data = await ps.updatePost(req.user!, req.validate.params.postId, req.validate.body)
    return { status: 200, data, message: "post updated" }
  }
))

postRouter.delete("/:postId", validator(pv.postIdSchema), responseFormatter(
  async (req: Request, res: Response, next: NextFunction): Promise<IResponse> => {
    let data = await ps.deletePost(req.user!, req.validate.params.postId)
    return { status: 200, data, message: "post deleted" }
  }
))
