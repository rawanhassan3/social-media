import { NextFunction, Request, Response, Router } from "express"
import { commentService as cs } from "./comment.service"
import { IResponse, responseFormatter, validator, authentication } from "../../common"
import * as cv from "./comment.validation"


// mounted inside postRouter at /post/:postId/comment  (mergeParams => we can read :postId)
export const commentRouter = Router({
  strict: true, caseSensitive: true, mergeParams: true
})

commentRouter.post("/", validator(cv.createCommentSchema), responseFormatter(
  async (req: Request, res: Response, next: NextFunction): Promise<IResponse> => {
    let data = await cs.createComment(req.user!, req.validate.params.postId, req.validate.body)
    return { status: 201, data, message: "comment created" }
  }
))

commentRouter.get("/", validator(cv.getPostCommentsSchema), responseFormatter(
  async (req: Request, res: Response, next: NextFunction): Promise<IResponse> => {
    let data = await cs.getPostComments(req.user!, req.validate.params.postId, req.validate.query)
    return { status: 200, data, message: "done" }
  }
))


// mounted at /comment  -> single comment operations by its id
export const singleCommentRouter = Router({
  strict: true, caseSensitive: true
})

singleCommentRouter.use(authentication())

singleCommentRouter.get("/:commentId", validator(cv.commentIdSchema), responseFormatter(
  async (req: Request, res: Response, next: NextFunction): Promise<IResponse> => {
    let data = await cs.getComment(req.user!, req.validate.params.commentId)
    return { status: 200, data, message: "done" }
  }
))

singleCommentRouter.patch("/:commentId", validator(cv.updateCommentSchema), responseFormatter(
  async (req: Request, res: Response, next: NextFunction): Promise<IResponse> => {
    let data = await cs.updateComment(req.user!, req.validate.params.commentId, req.validate.body)
    return { status: 200, data, message: "comment updated" }
  }
))

singleCommentRouter.delete("/:commentId", validator(cv.commentIdSchema), responseFormatter(
  async (req: Request, res: Response, next: NextFunction): Promise<IResponse> => {
    let data = await cs.deleteComment(req.user!, req.validate.params.commentId)
    return { status: 200, data, message: "comment deleted" }
  }
))
