import mongoose from "mongoose";

export interface IUser {
  _id: mongoose.Types.ObjectId;
  name: string;
  email: string;
  avatar: string;
  status: STATUS;
  bio: string;

  supabaseId: string;
}

export enum STATUS {
  ACTIVE = "ACTIVE",
  INACTIVE = "INACTIVE",
  DELETED = "DELETED",
}

const UserSchema = new mongoose.Schema<IUser>(
  {
    name: {
      type: String,
      default: "",
    },
    email: {
      type: String,
      required: true,
    },
    avatar: {
      type: String,
      default: "",
    },
    bio: {
      type: String,
      default: "",
    },
    status: {
      type: String,
      enum: Object.values(STATUS),
      default: STATUS.ACTIVE,
    },
    supabaseId: {
      type: String,
      required: true,
    },
  },
  { timestamps: true },
);
const User = mongoose.model<IUser>("User", UserSchema);
export default User;
