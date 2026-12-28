import type { Dispatch, SetStateAction } from "react";

// Shared prop types for the auth flow steps.
export type SetValue<T> = Dispatch<SetStateAction<T>>;
export type ToastFn = (message: string) => void;

// Props passed from AuthModal through AuthStep to each step.
export type AuthFlowProps = {
  isMobile: boolean;
  showVerificationStep: boolean;
  setShowVerificationStep: SetValue<boolean>;
  userPhoneNumber: string;
  setUserPhoneNumber: SetValue<string>;
  userRegister: boolean;
  setUserRegister: SetValue<boolean>;
  handleToastSuccess: ToastFn;
  handleToastError: ToastFn;
};

export type PhoneStepProps = Pick<AuthFlowProps, "setShowVerificationStep" | "setUserPhoneNumber" | "setUserRegister">;

// Password login step (for existing accounts).
export type LoginStepProps = {
  phone: string;
  onBack: () => void;
  onToastSuccess: ToastFn;
  onToastError: ToastFn;
};

export type RegistrationStepProps = {
  phone: string;
  onBack: () => void;
  onToastSuccess: ToastFn;
  onToastError: ToastFn;
};
