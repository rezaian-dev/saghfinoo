// MongoDB connection for Server Components and Route Handlers. One cached connection per server process.
import mongoose from "mongoose";

const globalForMongo = globalThis as unknown as { mongoConn?: Promise<typeof mongoose> };

export function connectDB(): Promise<typeof mongoose> {
  if (mongoose.connection.readyState === 1) return Promise.resolve(mongoose);
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) throw new Error("MONGODB_URI is not set (add it to .env.local)");
  // Reuse the pending/open connection across hot reloads in development.
  globalForMongo.mongoConn ??= mongoose.connect(uri, { serverSelectionTimeoutMS: 15000 });
  return globalForMongo.mongoConn;
}
