import type { Response } from "express";

export type APIResponseType = {
  success?: boolean;
  message?: string;
  data?: object | [] | null;
  error?: string | object;
};

export const SuccessResponse = (
  res: Response,
  statusCode: number,
  params: APIResponseType
) => {
  return res.status(statusCode).json({
    success: true,
    message: params.message || "",
    data: params?.data || {},
    error: params?.error || {},
  });
};

export const ErrorResponse = (
  res: Response,
  statusCode: number,
  params: APIResponseType
) => {
  return res.status(statusCode).json({
    success: false,
    message: params.message || "",
    data: params?.data || {},
    error: params?.error || {},
  });
};
