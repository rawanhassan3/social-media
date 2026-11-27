import { NextFunction, Request, Response, Router } from "express"
import { userService as us } from "./user.service"
import { IResponse, responseFormatter, validator, authentication } from "../../common"
import * as uv from "./user.validation"


export const userRouter = Router({
  strict: true, caseSensitive: true
})

// every user endpoint needs: Authorization: Bearer <accessToken>
userRouter.use(authentication())


// ===== profile =====

userRouter.get("/profile", responseFormatter(
  async (req: Request, res: Response, next: NextFunction): Promise<IResponse> => {
    let data = await us.getMyProfile(req.user!)
    return { status: 200, data, message: "done" }
  }
))

userRouter.patch("/profile", validator(uv.updateProfileSchema), responseFormatter(
  async (req: Request, res: Response, next: NextFunction): Promise<IResponse> => {
    let data = await us.updateProfile(req.user!, req.validate.body)
    return { status: 200, data, message: "profile updated" }
  }
))

userRouter.patch("/update-password", validator(uv.updatePasswordSchema), responseFormatter(
  async (req: Request, res: Response, next: NextFunction): Promise<IResponse> => {
    let data = await us.updatePassword(req.user!, req.validate.body)
    return { status: 200, data, message: "password updated , please login again" }
  }
))


// ===== settings & privacy =====

userRouter.patch("/settings/privacy", validator(uv.privacySchema), responseFormatter(
  async (req: Request, res: Response, next: NextFunction): Promise<IResponse> => {
    let data = await us.updatePrivacy(req.user!, req.validate.body.isPrivate)
    return { status: 200, data, message: data.isPrivate ? "your account is now private" : "your account is now public" }
  }
))

userRouter.delete("/account", responseFormatter(
  async (req: Request, res: Response, next: NextFunction): Promise<IResponse> => {
    let data = await us.deleteAccount(req.user!)
    return { status: 200, data, message: "account deleted" }
  }
))


// ===== search & suggestions =====

userRouter.get("/search", validator(uv.searchSchema), responseFormatter(
  async (req: Request, res: Response, next: NextFunction): Promise<IResponse> => {
    let data = await us.search(req.user!, req.validate.query)
    return { status: 200, data, message: "done" }
  }
))

userRouter.get("/suggestions", validator(uv.suggestionsSchema), responseFormatter(
  async (req: Request, res: Response, next: NextFunction): Promise<IResponse> => {
    let data = await us.suggestions(req.user!, req.validate.query.limit)
    return { status: 200, data, message: "done" }
  }
))


// ===== follow requests (private accounts) =====

userRouter.get("/follow-requests", responseFormatter(
  async (req: Request, res: Response, next: NextFunction): Promise<IResponse> => {
    let data = await us.getFollowRequests(req.user!)
    return { status: 200, data, message: "done" }
  }
))

userRouter.patch("/follow-requests/:userId/accept", validator(uv.userIdSchema), responseFormatter(
  async (req: Request, res: Response, next: NextFunction): Promise<IResponse> => {
    let data = await us.acceptFollowRequest(req.user!, req.validate.params.userId)
    return { status: 200, data, message: "follow request accepted" }
  }
))

userRouter.delete("/follow-requests/:userId/reject", validator(uv.userIdSchema), responseFormatter(
  async (req: Request, res: Response, next: NextFunction): Promise<IResponse> => {
    let data = await us.rejectFollowRequest(req.user!, req.validate.params.userId)
    return { status: 200, data, message: "follow request rejected" }
  }
))


// ===== follow / unfollow =====

userRouter.post("/:userId/follow", validator(uv.userIdSchema), responseFormatter(
  async (req: Request, res: Response, next: NextFunction): Promise<IResponse> => {
    let data = await us.follow(req.user!, req.validate.params.userId)
    return {
      status: 200,
      data,
      message: data.status == "requested" ? "follow request sent" : "you are now following this user"
    }
  }
))

userRouter.delete("/:userId/follow", validator(uv.userIdSchema), responseFormatter(
  async (req: Request, res: Response, next: NextFunction): Promise<IResponse> => {
    let data = await us.unfollow(req.user!, req.validate.params.userId)
    return { status: 200, data, message: "unfollowed" }
  }
))

userRouter.delete("/followers/:userId", validator(uv.userIdSchema), responseFormatter(
  async (req: Request, res: Response, next: NextFunction): Promise<IResponse> => {
    let data = await us.removeFollower(req.user!, req.validate.params.userId)
    return { status: 200, data, message: "follower removed" }
  }
))

userRouter.get("/:userId/followers", validator(uv.followListSchema), responseFormatter(
  async (req: Request, res: Response, next: NextFunction): Promise<IResponse> => {
    let { page, limit } = req.validate.query
    let data = await us.getFollowList(req.user!, req.validate.params.userId, "followers", page, limit)
    return { status: 200, data, message: "done" }
  }
))

userRouter.get("/:userId/following", validator(uv.followListSchema), responseFormatter(
  async (req: Request, res: Response, next: NextFunction): Promise<IResponse> => {
    let { page, limit } = req.validate.query
    let data = await us.getFollowList(req.user!, req.validate.params.userId, "following", page, limit)
    return { status: 200, data, message: "done" }
  }
))


// ===== public profile (keep last , it matches any /:userId) =====

userRouter.get("/:userId", validator(uv.userIdSchema), responseFormatter(
  async (req: Request, res: Response, next: NextFunction): Promise<IResponse> => {
    let data = await us.getUserProfile(req.user!, req.validate.params.userId)
    return { status: 200, data, message: "done" }
  }
))
