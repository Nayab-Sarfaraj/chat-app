import type { NextFunction, Request, Response } from "express";
import supabase from "../config/supabase.js";
import { ErrorResponse } from "../utils/helpers/apiResponse.js";
import status from "http-status";
export const isAuthenticated = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const authHeader = req.headers.authorization;

  const token = authHeader?.split(" ")[1];
  const { data, error } = await supabase.auth.getUser(token);
  if (error)
    return ErrorResponse(res, status.UNAUTHORIZED, {
      message: "Please login ",
      error: error.message,
    });
  console.log(data);

  req.user = data.user;

  next();
};
