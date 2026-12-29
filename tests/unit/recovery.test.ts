// Recovery by security answer: lock after 5 wrong answers, lock expiry, and hidden answer fields.
// Run: npm run test:unit (uses Node's test runner; needs .env.local and a reachable MongoDB).
import { test, after, before } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db/mongo";
import { auth } from "@/lib/auth/auth";
import { getSecurityQuestion, resetPasswordWithAnswer } from "@/lib/auth/recovery-actions";

const PHONE = "09129990001";
const EMAIL = `${PHONE}@users.saghfinoo.invalid`;
const ANSWER = "Blue Sky";
const NEW_PASSWORD = "NewPass1234";

async function removeTestUser() {
  await connectDB();
  const db = mongoose.connection.db!;
  const user = await db.collection("users").findOne({ username: PHONE });
  if (user) {
    await db.collection("sessions").deleteMany({ userId: String(user._id) });
    await db.collection("accounts").deleteMany({ userId: String(user._id) });
    await db.collection("password_reset_tokens").deleteMany({ userId: String(user._id) });
    await db.collection("users").deleteOne({ _id: user._id });
  }
}

before(async () => {
  await removeTestUser();
});

after(async () => {
  await removeTestUser();
  await mongoose.disconnect();
});

test("sign-up stores the answer only as a hash and never returns it", async () => {
  const result = await auth.api.signUpEmail({
    body: { email: EMAIL, password: "Init12345", name: "تست", username: PHONE, securityQuestion: "نام حیوان خانگی؟", securityAnswer: ANSWER } as never,
  });
  assert.ok(!JSON.stringify(result).includes("securityAnswer"), "response must not contain the answer fields");

  const db = mongoose.connection.db!;
  const user = await db.collection("users").findOne({ username: PHONE });
  assert.ok(user, "user created");
  assert.equal(user.securityAnswer, undefined, "no plaintext answer stored");
  assert.ok(String(user.securityAnswerHash).length > 20, "answer hash stored");
});

test("the question endpoint returns the question, not the answer", async () => {
  const res = await getSecurityQuestion({ phone: PHONE });
  assert.equal(res.ok, true);
  assert.ok(res.ok && res.question === "نام حیوان خانگی؟");
  assert.ok(!JSON.stringify(res).includes(ANSWER));
});

test("five wrong answers lock recovery; correct answer is refused while locked", async () => {
  for (let i = 1; i <= 4; i++) {
    const r = await resetPasswordWithAnswer({ phone: PHONE, answer: "wrong", newPassword: NEW_PASSWORD });
    assert.deepEqual(r, { ok: false, error: "پاسخ امنیتی اشتباه است" }, `attempt ${i}`);
  }
  // 5th failure sets the lock.
  const fifth = await resetPasswordWithAnswer({ phone: PHONE, answer: "wrong", newPassword: NEW_PASSWORD });
  assert.deepEqual(fifth, { ok: false, error: "پاسخ امنیتی اشتباه است" });

  const locked = await resetPasswordWithAnswer({ phone: PHONE, answer: ANSWER, newPassword: NEW_PASSWORD });
  assert.equal(locked.ok, false);
  assert.ok(!locked.ok && locked.error.includes("تعداد تلاش‌ها"), "correct answer refused during lock");
});

test("lock expiry allows recovery with the right answer; answer is trimmed and case-insensitive", async () => {
  const db = mongoose.connection.db!;
  await db.collection("users").updateOne({ username: PHONE }, { $set: { recoveryLockedUntil: new Date(Date.now() - 1000) } });

  const ok = await resetPasswordWithAnswer({ phone: PHONE, answer: "  blue SKY ", newPassword: NEW_PASSWORD });
  assert.deepEqual(ok, { ok: true });

  const user = await db.collection("users").findOne({ username: PHONE });
  assert.equal(user?.recoveryFailures, 0, "failure counter reset");
  assert.equal(user?.recoveryLockedUntil, undefined, "lock cleared");
});

test("unknown numbers get a stable question and the same error as a wrong answer", async () => {
  const unknown = "09129990009";
  const first = await getSecurityQuestion({ phone: unknown });
  const second = await getSecurityQuestion({ phone: unknown });
  assert.equal(first.ok, true);
  assert.deepEqual(first, second, "same question every time");

  const reset = await resetPasswordWithAnswer({ phone: unknown, answer: "anything", newPassword: NEW_PASSWORD });
  assert.deepEqual(reset, { ok: false, error: "پاسخ امنیتی اشتباه است" });
});
