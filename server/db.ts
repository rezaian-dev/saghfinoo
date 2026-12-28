// 🗄️ MongoDB connection for the Express API and Better Auth (one shared Mongoose connection).
import mongoose from "mongoose";
import { env } from "./config";

let connecting: Promise<typeof mongoose> | null = null;

export function connectDB(): Promise<typeof mongoose> {
  if (mongoose.connection.readyState === 1) return Promise.resolve(mongoose);
  connecting ??= mongoose.connect(env.mongoUri, { serverSelectionTimeoutMS: 15000 });
  return connecting;
}

export const dbName = (): string => mongoose.connection.name;
