"use client";

import { memo, useEffect, type Dispatch, type SetStateAction } from "react";
import clsx from "clsx";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useMediaQuery } from "usehooks-ts";
import { notifyError, notifySuccess } from "@/lib/toast";
import AuthStep from "@/components/features/auth/steps/auth-step/auth-step";
import { useAppStore } from "@/stores/app-store";

const DESKTOP_QUERY = "(min-width: 768px)";

// Open flags: `main` for desktop, `mobile` for small screens.
type AuthModalState = { main: boolean; mobile: boolean };
type AuthModalProps = {
  modalState: AuthModalState;
  setIsOpenModal: Dispatch<SetStateAction<AuthModalState>>;
};

// Login modal: one instance for both layouts. The layout follows the viewport (768px breakpoint).
const AuthModal = memo(({ modalState, setIsOpenModal }: AuthModalProps) => {
  const pathname = usePathname();
  // First render matches the server (false); the real value applies after mount.
  const isDesktop = useMediaQuery(DESKTOP_QUERY, { initializeWithValue: false });
  const isOpen = isDesktop ? modalState.main : modalState.mobile;
  const modalKey = isDesktop ? "main" : "mobile";

  const {
    showVerificationStep, setShowVerificationStep,
    userPhoneNumber, setUserPhoneNumber,
    userRegister, setUserRegister,
    usersDataBase,
    setUser, protectedRedirect, setProtectedRedirect,
  } = useAppStore();

  // A success toast closes this modal when it is dismissed.
  const closeModal = () => setIsOpenModal((prev) => ({ ...prev, [modalKey]: false }));

  // Reset the auth flow when the modal opens.
  useEffect(() => {
    if (!isOpen) return;
    setShowVerificationStep(false);
    setUserPhoneNumber("");
    setUserRegister(false);
  }, [isOpen, pathname, setShowVerificationStep, setUserPhoneNumber, setUserRegister]);

  // Open the modal for a protected-route redirect, using the layout for this viewport.
  useEffect(() => {
    if (!protectedRedirect) return;
    setIsOpenModal((prev) => ({ ...prev, [modalKey]: true }));
    setProtectedRedirect(false);
  }, [protectedRedirect, modalKey, setIsOpenModal, setProtectedRedirect]);

  const authStep = (
    <AuthStep
      isMobile={!isDesktop}
      showVerificationStep={showVerificationStep}
      setShowVerificationStep={setShowVerificationStep}
      userPhoneNumber={userPhoneNumber}
      setUserPhoneNumber={setUserPhoneNumber}
      userRegister={userRegister}
      setUserRegister={setUserRegister}
      usersDataBase={usersDataBase}
      setUser={setUser}
      handleToastSuccess={(message: string) => notifySuccess(message, closeModal)}
      handleToastError={notifyError}
    />
  );

  if (isDesktop) {
    return (
      <div className={clsx("modal__overlay", isOpen && "modal__overlay--visible")}>
        <ToastContainer />
        {authStep}
      </div>
    );
  }

  return (
    <div className={clsx("modal-login", isOpen && "modal-login--open")}>
      <ToastContainer />
      <div className={clsx("modal-login__content", isOpen && "modal-login__content--open")}>
        <span className="modal-login__handle" />
        <div className="modal-login__logo">
          <div className="modal-login__logo-wrapper">
            <Image src="/images/logos/Logo.png" width={131} height={63} className="h-auto w-20" alt="Logo" />
          </div>
        </div>
        {authStep}
      </div>
    </div>
  );
});

AuthModal.displayName = "AuthModal";

export default AuthModal;
