import type { NextFunction, Request, Response } from "express";
import { IError } from "../interface";

export default (err: IError, req: Request, res: Response, _next: NextFunction): Response => {
  const statusCode = err.status ?? 500;
  return res.status(statusCode).json({
    success: false,
    message: err.message || "Internal server error",
    ...(err.cause ? { errors: err.cause } : {}),
    ...(process.env.NODE_ENV !== "production" && err.stack ? { stack: err.stack } : {})
  });
};
