import mongoose, { Document } from "mongoose";
const messageSchema = new mongoose.Schema({});
export interface IConversation {
  participants: string[];
  messages: mongoose.Types.ObjectId[];
}

export interface IConversationDocument extends IConversation, Document {
  _id: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const ConversationSchema = new mongoose.Schema<IConversationDocument>(
  {
    participants: [
      {
        type: String,
      },
    ],
    messages: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Message",
        default: [],
      },
    ],
  },
  { timestamps: true },
);

const Conversation = mongoose.model<IConversationDocument>(
  "Conversation",
  ConversationSchema,
);
export default Conversation;
