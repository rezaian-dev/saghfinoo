// 🔐 Better Auth for Saghfinoo (official setup: betterAuth + mongodbAdapter, Express handler).
//    Email + password. Collections use snake_case names.
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import mongoose from "mongoose";
import { env } from "./config";

type MongoDb = NonNullable<typeof mongoose.connection.db>;
type MongoClient = ReturnType<typeof mongoose.connection.getClient>;
type AdapterDb = Parameters<typeof mongodbAdapter>[0];
type AdapterClient = { client?: unknown };

// Mongoose bundles its own copy of the mongodb driver types; at runtime it is the same driver.
function createAuth(db: MongoDb, client: MongoClient) {
  return betterAuth({
    baseURL: env.authUrl,
    basePath: "/api/auth",
    secret: env.authSecret,
    database: mongodbAdapter(db as unknown as AdapterDb, { client } as AdapterClient as never),
    emailAndPassword: { enabled: true, minPasswordLength: 8 },
    trustedOrigins: [env.authUrl],
    user: { modelName: "users" },
    session: { modelName: "sessions" },
    account: { modelName: "accounts" },
    verification: { modelName: "verifications" },
  });
}

type Auth = ReturnType<typeof createAuth>;
let instance: Auth | null = null;

// Must be called after connectDB(): the adapter needs the live client and database.
export function getAuth(): Auth {
  if (instance) return instance;
  const db = mongoose.connection.db;
  if (!db) throw new Error("Database is not connected");
  instance = createAuth(db, mongoose.connection.getClient());
  return instance;
}
