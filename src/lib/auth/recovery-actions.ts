"use server";

// Account recovery by security answer (no SMS or email code). Server-only; every input is validated here.
import { createHash } from "node:crypto";
import mongoose from "mongoose";
import { verifyPassword } from "better-auth/crypto";
import { connectDB } from "@/lib/db/mongo";
import { auth } from "@/lib/auth/auth";
import { recoveryPhoneSchema, recoveryResetSchema } from "@/lib/validation/auth-schemas";
import { SECURITY_QUESTIONS } from "@/lib/auth/security-questions";

const MAX_FAILURES = 5;
const LOCK_MINUTES = 15;

type UserDoc = {
  email: string;
  username?: string;
  securityQuestion?: string;
  securityAnswerHash?: string;
  recoveryFailures?: number;
  recoveryLockedUntil?: Date;
};

// Finds the account by its mobile number (stored as the username).
async function findUserByPhone(phone: string) {
  await connectDB();
  const db = mongoose.connection.db!;
  return db.collection<UserDoc>("users").findOne({ username: phone });
}

// Unknown numbers get a stable question (same one every time), so answers cannot reveal which numbers exist.
const fakeQuestionFor = (phone: string) => SECURITY_QUESTIONS[createHash("sha256").update(phone).digest()[0] % SECURITY_QUESTIONS.length];

const WRONG_ANSWER = "پاسخ امنیتی اشتباه است";

export type ActionResult<T = object> = ({ ok: true } & T) | { ok: false; error: string };

// Step 1: returns the security question for the account.
export async function getSecurityQuestion(input: unknown): Promise<ActionResult<{ question: string }>> {
  const parsed = recoveryPhoneSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };

  const user = await findUserByPhone(parsed.data.phone);
  return { ok: true, question: user?.securityQuestion ?? fakeQuestionFor(parsed.data.phone) };
}

// Step 2: checks the answer, then sets the new password through Better Auth's reset flow.
export async function resetPasswordWithAnswer(input: unknown): Promise<ActionResult> {
  const parsed = recoveryResetSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  const { phone, answer, newPassword } = parsed.data;

  const user = await findUserByPhone(phone);
  // Same answer as a wrong answer, so unknown numbers look like real accounts.
  if (!user?.securityAnswerHash) return { ok: false, error: WRONG_ANSWER };

  // Temporary lock after repeated wrong answers.
  if (user.recoveryLockedUntil && user.recoveryLockedUntil > new Date()) {
    return { ok: false, error: "تعداد تلاش‌ها زیاد بود؛ چند دقیقه دیگر دوباره امتحان کنید" };
  }

  const db = mongoose.connection.db!;
  const users = db.collection<UserDoc>("users");
  const answerOk = await verifyPassword({ hash: user.securityAnswerHash, password: answer.trim().toLowerCase() });
  if (!answerOk) {
    const failures = (user.recoveryFailures ?? 0) + 1;
    const lock = failures >= MAX_FAILURES ? new Date(Date.now() + LOCK_MINUTES * 60_000) : undefined;
    await users.updateOne({ _id: user._id as never }, { $set: { recoveryFailures: lock ? 0 : failures, recoveryLockedUntil: lock } });
    return { ok: false, error: WRONG_ANSWER };
  }
  await users.updateOne({ _id: user._id as never }, { $set: { recoveryFailures: 0 }, $unset: { recoveryLockedUntil: "" } });

  // Official flow: request a reset token (stored by sendResetPassword, not emailed), then reset.
  await auth.api.requestPasswordReset({ body: { email: user.email, redirectTo: "/" } });
  const tokens = db.collection("password_reset_tokens");
  const record = await tokens.findOne({ userId: String(user._id) }, { sort: { createdAt: -1 } });
  if (!record?.token) return { ok: false, error: "بازیابی انجام نشد؛ دوباره تلاش کنید" };

  await auth.api.resetPassword({ body: { newPassword, token: record.token as string } });
  await tokens.deleteMany({ userId: String(user._id) });
  return { ok: true };
}
