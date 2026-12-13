import { NextFunction, Request, Response, Router } from "express";
import { authentication, IResponse, responseFormatter, validator } from "../../common";
import { commentService } from "./comment.service";
import {
  commentIdSchema,
  createCommentSchema,
  getCommentRepliesSchema,
  getPostCommentsSchema,
  updateCommentSchema
} from "./comment.validation";

export const commentRouter = Router({
  strict: true,
  caseSensitive: true,
  mergeParams: true
});

commentRouter.post(
  "/",
  validator(createCommentSchema),
  responseFormatter(async (req: Request, _res: Response, _next: NextFunction): Promise<IResponse> => {
    const data = await commentService.createComment(req.user!, req.validate.params.postId, req.validate.body);
    return { status: 201, data, message: req.validate.body.parentId ? "reply added" : "comment added" };
  })
);

commentRouter.get(
  "/",
  validator(getPostCommentsSchema),
  responseFormatter(async (req: Request, _res: Response, _next: NextFunction): Promise<IResponse> => {
    const data = await commentService.getPostComments(req.user!, req.validate.params.postId, req.validate.query);
    return { status: 200, data, message: "comments fetched" };
  })
);

export const singleCommentRouter = Router({
  strict: true,
  caseSensitive: true
});

singleCommentRouter.use(authentication());

singleCommentRouter.get(
  "/:commentId",
  validator(commentIdSchema),
  responseFormatter(async (req: Request, _res: Response, _next: NextFunction): Promise<IResponse> => {
    const data = await commentService.getComment(req.user!, req.validate.params.commentId);
    return { status: 200, data, message: "comment fetched" };
  })
);

singleCommentRouter.get(
  "/:commentId/replies",
  validator(getCommentRepliesSchema),
  responseFormatter(async (req: Request, _res: Response, _next: NextFunction): Promise<IResponse> => {
    const data = await commentService.getCommentReplies(
      req.user!,
      req.validate.params.commentId,
      req.validate.query
    );
    return { status: 200, data, message: "replies fetched" };
  })
);

singleCommentRouter.patch(
  "/:commentId",
  validator(updateCommentSchema),
  responseFormatter(async (req: Request, _res: Response, _next: NextFunction): Promise<IResponse> => {
    const data = await commentService.updateComment(
      req.user!,
      req.validate.params.commentId,
      req.validate.body
    );
    return { status: 200, data, message: "comment updated" };
  })
);

singleCommentRouter.delete(
  "/:commentId",
  validator(commentIdSchema),
  responseFormatter(async (req: Request, _res: Response, _next: NextFunction): Promise<IResponse> => {
    const data = await commentService.deleteComment(req.user!, req.validate.params.commentId);
    return { status: 200, data, message: "comment deleted" };
  })
);
