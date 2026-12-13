import type { NextFunction, Request, RequestHandler, Response } from "express";
import { IResponse } from "../interface";

export const responseFormatter = (handler: Function): RequestHandler => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const payload: IResponse = await handler(req, res, next);
    if (res.headersSent) return;
    return res.status(payload.status || 200).json({
      success: true,
      message: payload.message || "success",
      data: payload.data ?? {}
    });
  };
};
