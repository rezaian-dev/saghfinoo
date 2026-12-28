"use client";

import { useCallback } from "react";
import { authClient } from "@/lib/auth/auth-client";
import { getSecurityQuestion, resetPasswordWithAnswer, type ActionResult } from "@/lib/auth/recovery-actions";
import type { SignUpValues } from "@/lib/validation/auth-schemas";
import { useAppStore } from "@/stores/app-store";

// Better Auth needs an email column; the value is an internal id built from the mobile number and is never sent.
const internalEmail = (phone: string) => `${phone}@users.saghfinoo.invalid`;

// Shared auth actions used by the desktop and mobile steps.
export function useAuthFlow() {
  const setUser = useAppStore((s) => s.setUser);

  // True when an account exists for this mobile number.
  const lookupPhone = useCallback(async (phone: string) => (await getSecurityQuestion({ phone })).ok, []);

  // Password sign-in; saves the user for the header and protected pages.
  const signIn = useCallback(
    async (phone: string, password: string): Promise<ActionResult> => {
      const { data, error } = await authClient.signIn.username({ username: phone, password });
      if (error || !data) return { ok: false, error: "شماره موبایل یا رمز عبور اشتباه است" };
      setUser({ id: data.user.id, mobile: phone, fullName: data.user.name });
      return { ok: true };
    },
    [setUser],
  );

  // Sign-up with the recovery question; the answer is hashed on the server.
  const signUp = useCallback(
    async (values: SignUpValues): Promise<ActionResult> => {
      const { data, error } = await authClient.signUp.email({
        email: internalEmail(values.phone),
        password: values.password,
        name: values.name,
        username: values.phone,
        securityQuestion: values.securityQuestion,
        securityAnswer: values.securityAnswer,
      } as never);
      if (error || !data) return { ok: false, error: error?.message ?? "ثبت نام انجام نشد" };
      setUser({ id: data.user.id, mobile: values.phone, fullName: values.name });
      return { ok: true };
    },
    [setUser],
  );

  // Recovery step 1: the security question for this mobile number.
  const getQuestion = useCallback(async (phone: string) => {
    const res = await getSecurityQuestion({ phone });
    return res.ok ? res.question : null;
  }, []);

  const resetPassword = useCallback(
    (phone: string, answer: string, newPassword: string) => resetPasswordWithAnswer({ phone, answer, newPassword }),
    [],
  );

  return { lookupPhone, signIn, signUp, getQuestion, resetPassword };
}
