import { toast, type ToastOptions } from "react-toastify";

// Shared toast options: RTL, centered on small screens.
const baseOptions = (onClose?: () => void): ToastOptions => ({
  position: window.innerWidth < 480 ? "top-center" : "top-right",
  autoClose: 3000,
  hideProgressBar: false,
  closeOnClick: true,
  pauseOnHover: false,
  draggable: true,
  rtl: true,
  onClose,
});

// Success toast. `onClose` runs when it is dismissed (used to close the auth modal).
export const notifySuccess = (message: string, onClose?: () => void) =>
  toast.success(message, baseOptions(onClose));

export const notifyError = (message: string) => toast.error(message, baseOptions());
