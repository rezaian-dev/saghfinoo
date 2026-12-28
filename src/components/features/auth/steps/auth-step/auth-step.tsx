import { memo } from "react";
import type { AuthFlowProps } from "../../auth-types";
import PasswordLoginStep from "../password-login-step/password-login-step";
import PasswordLoginStepMobile from "../password-login-step-mobile/password-login-step-mobile";
import UserRegistrationStepMobile from "../user-registration-step-mobile/user-registration-step-mobile";
import UserRegistrationStep from "../user-registration-step/user-registration-step";
import PhoneNumberStep from "../phone-number-step/phone-number-step";
import PhoneNumberStepMobile from "../phone-number-step-mobile/phone-number-step-mobile";


// Common Auth step component for both desktop and mobile 🖥️📱
const AuthStep = memo(function AuthStep({
  isMobile, // Check if the view is mobile or desktop 📱🖥️
  showVerificationStep, // Flag to show verification step ✅
  setShowVerificationStep, // Function to toggle verification step 🔄
  userPhoneNumber, // User's phone number 📞
  setUserPhoneNumber, // Function to set phone number 📝
  userRegister, // Flag to show user registration step ✍️
  setUserRegister, // Function to toggle user registration 🖊️
  handleToastSuccess, // Function to show success toast 🎉
  handleToastError, // Function to show error toast ❌
}: AuthFlowProps) {
  // Existing account: password login 🔑
  if (showVerificationStep) {
    const LoginStep = isMobile ? PasswordLoginStepMobile : PasswordLoginStep;
    return (
      <LoginStep
        phone={userPhoneNumber}
        onBack={() => setShowVerificationStep(false)}
        onToastSuccess={handleToastSuccess}
        onToastError={handleToastError}
      />
    );
  }

  // New account: sign-up 📝
  if (userRegister) {
    const RegistrationStep = isMobile ? UserRegistrationStepMobile : UserRegistrationStep;
    return (
      <RegistrationStep
        phone={userPhoneNumber}
        onBack={() => setUserRegister(false)}
        onToastSuccess={handleToastSuccess}
        onToastError={handleToastError}
      />
    );
  }

  // Render phone number step 🏷️
  return isMobile ? (
    <PhoneNumberStepMobile
      setShowVerificationStep={setShowVerificationStep}
      setUserPhoneNumber={setUserPhoneNumber}
      setUserRegister={setUserRegister}
    />
  ) : (
    <PhoneNumberStep
      setShowVerificationStep={setShowVerificationStep}
      setUserPhoneNumber={setUserPhoneNumber}
      setUserRegister={setUserRegister}
    />
  );
});

export default AuthStep;
