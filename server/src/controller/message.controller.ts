import type { NextFunction, Request, Response } from "express";
import {
  ErrorResponse,
  SuccessResponse,
} from "../utils/helpers/apiResponse.js";
import status from "http-status";
import { Validator } from "node-input-validator";
import supabase from "../config/supabase.js";
import Message from "../models/message.model.js";
import Conversation from "../models/conversation.model.js";
import { getRecieverSocketId, io } from "../config/socket.js";
export const sendMessage = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const v = new Validator(
      { ...req.body },
      {
        message: "required|string",
      }
    );
    const matched = await v.check();
    if (!matched) {
      return ErrorResponse(res, status.UNPROCESSABLE_ENTITY, {
        message: "Validation error",
        error: v.errors,
      });
    }
    const { message } = req.body;
    const id = req.params.id as string;

    const { data, error } = await supabase.auth.admin.getUserById(id);

    if (!data || error) {
      return ErrorResponse(res, status.UNPROCESSABLE_ENTITY, {
        message: "Reciever does not exits",
        error: error?.message || "Invalid reciever id",
      });
    }

    const senderId = req.user.id as string;
    const receiverId = id;
    let conversation = await Conversation.findOne({
      participants: { $all: [senderId, receiverId] },
    });
    if (!conversation) {
      conversation = await Conversation.create({
        participants: [senderId, receiverId],
      });
    }
    const newMessage = new Message({
      senderId,
      receiverId,
      message: message,
    });
    conversation.messages.push(newMessage._id);
    await Promise.all([conversation.save(), newMessage.save()]);
    const recieverSocketId=getRecieverSocketId(receiverId)
   if(recieverSocketId) io.to(recieverSocketId).emit("newMessage",newMessage)
    return SuccessResponse(res, status.CREATED, {
      data: newMessage,
    });
  } catch (error) {
    next(error);
  }
};

export const getMessages = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id: recieverId } = req.params;
    const senderId = req.user.id;
    console.log({senderId,recieverId})
    const conversation = await Conversation.findOne({
      participants: { $all: [senderId, recieverId] },
    }).populate("messages");
    return SuccessResponse(res, status.OK, {
      data: conversation?.messages || [],
    });
  } catch (error) {
    next(error);
  }
};
