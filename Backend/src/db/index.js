import mongoose from "mongoose";
import { DB_NAME } from "../contants.js";
import { GLOBAL_ENV_DATA } from "../config/env.js";

const connectDB = async() => {
  try {
    const connect = await mongoose.connect(`${GLOBAL_ENV_DATA.MONGODB_URI}/${DB_NAME}`);
    console.log("Database connection established successfully");
  } catch (error) {
    console.error("Unable to establish a database connection :: ", error);
  }
};

export { connectDB };