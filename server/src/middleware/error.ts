import type { NextFunction, Request, Response } from "express";
import { ErrorResponse } from "../utils/helpers/apiResponse.js";
import status from "http-status";
const globalErrorHandler = (
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  return ErrorResponse(res, status.INTERNAL_SERVER_ERROR, {
    error: error.message,
  });
};
export default globalErrorHandler;
