import type { Dispatch, SetStateAction } from "react";
import type { User } from "@/stores/app-store";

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
  usersDataBase: User[];
  setUser: SetValue<User | null>;
  handleToastSuccess: ToastFn;
  handleToastError: ToastFn;
};

export type PhoneStepProps = Pick<AuthFlowProps, "setShowVerificationStep" | "setUserPhoneNumber" | "setUserRegister" | "usersDataBase">;

export type VerificationStepProps = Pick<AuthFlowProps, "showVerificationStep" | "setShowVerificationStep" | "userPhoneNumber" | "usersDataBase" | "setUser"> & {
  onToastSuccess: ToastFn;
  onToastError: ToastFn;
};

export type RegistrationStepProps = {
  onToastSuccess: ToastFn;
  onToastError: ToastFn;
};
