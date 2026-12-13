import { NextFunction, Request, Response, Router } from "express";
import { authentication, IResponse, responseFormatter, validator } from "../../common";
import { notificationService } from "./notification.service";
import { getNotificationsSchema, notificationIdSchema } from "./notification.validation";

export const notificationRouter = Router({
  strict: true,
  caseSensitive: true
});

notificationRouter.use(authentication());

notificationRouter.get(
  "/",
  validator(getNotificationsSchema),
  responseFormatter(async (req: Request, _res: Response, _next: NextFunction): Promise<IResponse> => {
    const data = await notificationService.getUserNotifications(req.user!, req.validate.query);
    return { status: 200, data, message: "notifications fetched" };
  })
);

notificationRouter.patch(
  "/seen-all",
  responseFormatter(async (req: Request, _res: Response, _next: NextFunction): Promise<IResponse> => {
    const data = await notificationService.markAllAsSeen(req.user!);
    return { status: 200, data, message: "all notifications marked as seen" };
  })
);

notificationRouter.patch(
  "/:notificationId/seen",
  validator(notificationIdSchema),
  responseFormatter(async (req: Request, _res: Response, _next: NextFunction): Promise<IResponse> => {
    const data = await notificationService.markAsSeen(req.user!, req.validate.params.notificationId);
    return { status: 200, data, message: "notification marked as seen" };
  })
);

notificationRouter.delete(
  "/:notificationId",
  validator(notificationIdSchema),
  responseFormatter(async (req: Request, _res: Response, _next: NextFunction): Promise<IResponse> => {
    const data = await notificationService.deleteNotification(req.user!, req.validate.params.notificationId);
    return { status: 200, data, message: "notification deleted" };
  })
);
