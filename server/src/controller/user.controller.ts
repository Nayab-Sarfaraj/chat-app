import type { NextFunction, Request, Response } from "express";
import status from "http-status";
import { Validator } from "node-input-validator";
import User, { STATUS } from "../models/user.model.js";
import {
  ErrorResponse,
  SuccessResponse,
} from "../utils/helpers/apiResponse.js";

export const register = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const v = new Validator(req.body, {
      email: "required|email",
      name: "string",
      avatar: "string",
      supabaseId: "required|string",
    });

    const matched = await v.check();
    if (!matched)
      return ErrorResponse(res, status.BAD_REQUEST, {
        error: v.errors,
        message: "Validation Error",
      });
    //   check the user already exist
    const isExist = await User.findOne({ email: req.body.email });
    if (isExist)
      return ErrorResponse(res, status.BAD_REQUEST, {
        message: "User already exist",
      });

    const user = await User.create({ ...req.body });
    return SuccessResponse(res, status.CREATED, {
      message: "User created successfully",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteUser = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    await User.updateOne(
      { supabaseId: req.user?.id || "40d7b1d9-8437-4043-87ea-d4d27c4f8225" }, // filter
      {
        $set: {
          status: STATUS.DELETED,
        },
      },
    );
    return SuccessResponse(res, status.OK, {
      message: "User deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

export const updateUser = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const user = await User.findOneAndUpdate(
      { supabaseId: req.user.id },
      { bio:req.body.bio },
      {
        new: true,
      },
    );
    return SuccessResponse(res, status.OK, {
      message: "User updated",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};


export const getAllUser=async( req: Request,
  res: Response,
  next: NextFunction,)=>{
  try {
    
    const users=await User.find({status:STATUS.ACTIVE})
    return SuccessResponse(res,status.OK,{data:users})
  } catch (error) {
        next(error);

  }
}


export const getMe=async( req: Request,
  res: Response,
  next: NextFunction)=>{
    try {

      const user=await User.findOne({supabaseId:req.user.id})
      if(!user)return ErrorResponse(res,status.NOT_FOUND,{message:"User not found"})
      return SuccessResponse(res,status.OK,{message:"",data:user})
    } catch (error) {
      next(error)
    }
  }