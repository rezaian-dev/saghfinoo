"use client";

import { useReducer, useEffect, useRef, type MouseEvent, type RefObject } from "react";
import { useRouter } from "next/navigation";
import type { User } from "@/stores/app-store";
import type { SetValue, ToastFn } from "@/components/features/auth/auth-types";

type OtpState = {
  otp: string;
  otpError: boolean;
  isOtpCorrect: boolean;
  isResendActive: boolean;
  timeLeft: number;
  timerActive: boolean;
  showCodeUser: boolean;
  correctOtp: number;
};

type OtpAction =
  | { type: "SET_OTP"; payload: string }
  | { type: "SET_OTP_ERROR"; payload: boolean }
  | { type: "SET_IS_OTP_CORRECT"; payload: boolean }
  | { type: "SET_IS_RESEND_ACTIVE"; payload: boolean }
  | { type: "SET_TIME_LEFT"; payload: number }
  | { type: "SET_TIMER_ACTIVE"; payload: boolean }
  | { type: "SET_SHOW_CODE_USER"; payload: boolean }
  | { type: "SET_CORRECT_OTP"; payload: number };

const RESEND_SECONDS = 120;
const randomOtp = () => Math.floor(10000 + Math.random() * 90000);

// Reducer for the OTP step state.
const otpReducer = (state: OtpState, action: OtpAction): OtpState => {
  switch (action.type) {
    case "SET_OTP": return { ...state, otp: action.payload };
    case "SET_OTP_ERROR": return { ...state, otpError: action.payload };
    case "SET_IS_OTP_CORRECT": return { ...state, isOtpCorrect: action.payload };
    case "SET_IS_RESEND_ACTIVE": return { ...state, isResendActive: action.payload };
    case "SET_TIME_LEFT": return { ...state, timeLeft: action.payload };
    case "SET_TIMER_ACTIVE": return { ...state, timerActive: action.payload };
    case "SET_SHOW_CODE_USER": return { ...state, showCodeUser: action.payload };
    case "SET_CORRECT_OTP": return { ...state, correctOtp: action.payload };
  }
};

// Creates the initial state once; the generated code is random, so it is set lazily.
const createInitialState = (): OtpState => ({
  otp: "",
  otpError: false,
  isOtpCorrect: false,
  isResendActive: false,
  timeLeft: RESEND_SECONDS,
  timerActive: false,
  showCodeUser: false,
  correctOtp: randomOtp(),
});

// OTP verification logic for both verification steps.
export const useOtpVerification = (
  showVerificationStep: boolean,
  setShowVerificationStep: SetValue<boolean>,
  onToastSuccess: ToastFn,
  onToastError: ToastFn,
  userPhoneNumber: string,
  usersDataBase: User[],
  setUser: SetValue<User | null>,
) => {
  const [state, dispatch] = useReducer(otpReducer, undefined, createInitialState);
  const timerRef = useRef<ReturnType<typeof setInterval>>(undefined);
  const router = useRouter();

  // Format seconds as M:SS.
  const formatTime = (seconds: number) =>
    `${Math.floor(seconds / 60)}:${(seconds % 60).toString().padStart(2, "0")}`;

  // Countdown to the resend window.
  useEffect(() => {
    if (state.timeLeft <= 0) {
      dispatch({ type: "SET_IS_RESEND_ACTIVE", payload: true });
      return;
    }
    timerRef.current = setInterval(() => {
      dispatch({ type: "SET_TIME_LEFT", payload: state.timeLeft - 1 });
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [state.timeLeft, state.timerActive]);

  // Check the entered code and log the user in on success.
  const onSubmitVerification = (e?: { preventDefault?: () => void }) => {
    e?.preventDefault?.();

    if (Number(state.otp) === state.correctOtp) {
      dispatch({ type: "SET_OTP_ERROR", payload: false });
      dispatch({ type: "SET_IS_OTP_CORRECT", payload: true });
      onToastSuccess("ورود موفقیت‌آمیز بود");

      // Wait for the success toast (autoClose 3.4s) before setting the user.
      setTimeout(() => {
        const target = usersDataBase.find((user) => user.mobile === userPhoneNumber) ?? null;
        setUser(target);
        router.push("/home-pro-user");
      }, 3600);
    } else {
      dispatch({ type: "SET_OTP_ERROR", payload: true });
      onToastError("کد وارد شده اشتباه است");
    }
  };

  // Issue a new code and restart the countdown.
  const handleResendCode = (e: MouseEvent) => {
    e.stopPropagation();
    if (!state.isResendActive) return;
    dispatch({ type: "SET_CORRECT_OTP", payload: randomOtp() });
    dispatch({ type: "SET_TIME_LEFT", payload: RESEND_SECONDS });
    dispatch({ type: "SET_IS_RESEND_ACTIVE", payload: false });
    dispatch({ type: "SET_TIMER_ACTIVE", payload: true });
    dispatch({ type: "SET_SHOW_CODE_USER", payload: true });
  };

  // Return to the phone step and reset the OTP state.
  const handleBack = (e: MouseEvent) => {
    e.stopPropagation();
    setShowVerificationStep(false);
    dispatch({ type: "SET_OTP", payload: "" });
    dispatch({ type: "SET_TIME_LEFT", payload: RESEND_SECONDS });
    dispatch({ type: "SET_IS_RESEND_ACTIVE", payload: false });
    dispatch({ type: "SET_TIMER_ACTIVE", payload: false });
    dispatch({ type: "SET_OTP_ERROR", payload: false });
    dispatch({ type: "SET_IS_OTP_CORRECT", payload: false });
    dispatch({ type: "SET_SHOW_CODE_USER", payload: false });
  };

  // Update the OTP value; focus the submit button when all five digits are entered.
  const handleOtpChange = (value: string, submitRef: RefObject<HTMLButtonElement | null>) => {
    if (value.length <= 5) {
      dispatch({ type: "SET_OTP", payload: value });
      dispatch({ type: "SET_OTP_ERROR", payload: false });
      dispatch({ type: "SET_IS_OTP_CORRECT", payload: false });
    }
    if (value.length === 5) submitRef.current?.focus();
  };

  // Start the timer and reveal the code hint when the step opens.
  useEffect(() => {
    if (showVerificationStep) {
      setTimeout(() => dispatch({ type: "SET_SHOW_CODE_USER", payload: true }), 3000);
      dispatch({ type: "SET_TIMER_ACTIVE", payload: true });
    }
  }, [showVerificationStep]);

  return { state, dispatch, formatTime, onSubmitVerification, handleResendCode, handleBack, handleOtpChange };
};
