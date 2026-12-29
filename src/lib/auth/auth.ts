// Better Auth server instance (official setup: betterAuth + mongodbAdapter, served by a Route Handler).
// Login identifier: the Iranian mobile number, stored as the username (username plugin).
// Recovery: security question and answer (no SMS or email code).
import { betterAuth } from "better-auth";
import { username } from "better-auth/plugins";
import { hashPassword } from "better-auth/crypto";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db/mongo";

// Connect first: the adapter needs the live database and client.
await connectDB();
const db = mongoose.connection.db;
if (!db) throw new Error("Database is not connected");

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  // Browser origins allowed to call auth (comma-separated). BETTER_AUTH_URL is always included.
  trustedOrigins: [process.env.BETTER_AUTH_URL ?? "http://localhost:3000", ...(process.env.BETTER_AUTH_TRUSTED_ORIGINS ?? "").split(",").map((o) => o.trim()).filter(Boolean)],
  // Mongoose bundles its own driver types; at runtime it is the same driver.
  database: mongodbAdapter(db as never, { client: mongoose.connection.getClient() as never }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    // Reset tokens are stored server-side and used only by the recovery action; no email is sent.
    sendResetPassword: async ({ user, token }) => {
      await db.collection("password_reset_tokens").insertOne({ userId: user.id, token, createdAt: new Date() });
    },
  },
  user: {
    modelName: "users",
    additionalFields: {
      // "user" by default; "admin" is set only by scripts/admin/promote-admin.ts.
      role: { type: "string", required: false, input: false, defaultValue: "user" },
      securityQuestion: { type: "string", required: true, input: true },
      // Plain answer arrives on sign-up only; the hook below stores a hash and drops it.
      securityAnswer: { type: "string", required: true, input: true, returned: false },
      securityAnswerHash: { type: "string", required: false, input: false, returned: false },
      recoveryFailures: { type: "number", required: false, input: false, defaultValue: 0, returned: false },
      recoveryLockedUntil: { type: "date", required: false, input: false, returned: false },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const { securityAnswer } = user as typeof user & { securityAnswer: string };
          // Override the plain answer too: the adapter may merge the original input back in.
          return { data: { ...user, securityAnswer: undefined, securityAnswerHash: await hashPassword(securityAnswer.trim().toLowerCase()) } };
        },
      },
    },
  },
  plugins: [username({ minUsernameLength: 11, maxUsernameLength: 11 })],
  session: { modelName: "sessions" },
  account: { modelName: "accounts" },
  verification: { modelName: "verifications" },
});
