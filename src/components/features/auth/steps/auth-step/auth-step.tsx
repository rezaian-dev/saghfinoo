import { memo } from "react";
import VerificationCodeStep from "../verification-code-step/verification-code-step";
import VerificationCodeStepMobile from "../verification-code-step-mobile/verification-code-step-mobile";
import UserRegistrationStepMobile from "../user-registration-step-mobile/user-registration-step-mobile";
import UserRegistrationStep from "../user-registration-step/user-registration-step";
import PhoneNumberStep from "../phone-number-step/phone-number-step";
import PhoneNumberStepMobile from "../phone-number-step-mobile/phone-number-step-mobile";


// Common Auth step component for both desktop and mobile 🖥️📱
const AuthStep = memo(({
  isMobile, // Check if the view is mobile or desktop 📱🖥️
  showVerificationStep, // Flag to show verification step ✅
  setShowVerificationStep, // Function to toggle verification step 🔄
  userPhoneNumber, // User's phone number 📞
  setUserPhoneNumber, // Function to set phone number 📝
  userRegister, // Flag to show user registration step ✍️
  setUserRegister, // Function to toggle user registration 🖊️
  usersDataBase, // Users database 📚
  setUsersDataBase, // Function to update users database 🛠️
  setUser, // Function to set the user data 👤
  handleToastSuccess, // Function to show success toast 🎉
  handleToastError, // Function to show error toast ❌
}) => {
  // Render verification step based on the current state 🔑
  if (showVerificationStep) {
    return isMobile ? (
      <VerificationCodeStepMobile
        showVerificationStep={showVerificationStep}
        setShowVerificationStep={setShowVerificationStep}
        userPhoneNumber={userPhoneNumber}
        onToastSuccess={handleToastSuccess}
        onToastError={handleToastError}
        usersDataBase={usersDataBase}
        setUser={setUser}
      />
    ) : (
      <VerificationCodeStep
        showVerificationStep={showVerificationStep}
        setShowVerificationStep={setShowVerificationStep}
        userPhoneNumber={userPhoneNumber}
        onToastSuccess={handleToastSuccess}
        onToastError={handleToastError}
        usersDataBase={usersDataBase}
        setUser={setUser}
      />
    );
  }

  // Render user registration step if necessary 📝
  if (userRegister) {
    return isMobile ? (
      <UserRegistrationStepMobile
        onToastSuccess={handleToastSuccess}
        onToastError={handleToastError}
        usersDataBase={usersDataBase}
        setUsersDataBase={setUsersDataBase}
        setUser={setUser}
      />
    ) : (
      <UserRegistrationStep
        onToastSuccess={handleToastSuccess}
        onToastError={handleToastError}
        usersDataBase={usersDataBase}
        setUsersDataBase={setUsersDataBase}
        setUser={setUser}
      />
    );
  }

  // Render phone number step 🏷️
  return isMobile ? (
    <PhoneNumberStepMobile
      setShowVerificationStep={setShowVerificationStep}
      setUserPhoneNumber={setUserPhoneNumber}
      setUserRegister={setUserRegister}
      usersDataBase={usersDataBase}
    />
  ) : (
    <PhoneNumberStep
      setShowVerificationStep={setShowVerificationStep}
      setUserPhoneNumber={setUserPhoneNumber}
      setUserRegister={setUserRegister}
      usersDataBase={usersDataBase}
    />
  );
});

export default AuthStep;
