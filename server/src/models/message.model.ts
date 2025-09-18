import mongoose, { Document } from "mongoose";
const messageSchema = new mongoose.Schema({});
export interface IMessages {
  senderId: string;
  receiverId: string;
  message: string;
}

export interface IMessageDocument extends IMessages, Document {
  _id: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const MessageSchema = new mongoose.Schema<IMessageDocument>(
  {
    senderId: {
      required: true,
      type: String,
    },
    receiverId: {
      required: true,
      type: String,
    },
    message: {
      required: true,
      type: String,
    },
  },
  { timestamps: true },
);

const Message = mongoose.model<IMessageDocument>("Message", MessageSchema);
export default Message;
