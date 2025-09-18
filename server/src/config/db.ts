import mongoose from "mongoose";
import "dotenv/config";
import { ENV } from "./env.js";
const connectToDB = async (): Promise<void> => {
  try {
    const url: string = ENV.DB_URL;

    await mongoose.connect(url);

    console.log("SUCCESSFULLY  CONNECTED TO DB 🎊");
  } catch (error) {
    console.log("ERROR WHILE CONNECTING TO DB", error);
    process.exit(1);
  }
};

export default connectToDB;
