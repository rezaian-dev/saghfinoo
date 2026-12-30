import { toast } from "sonner";

// Shared toast helpers (shadcn Sonner). `onClose` runs when the toast is dismissed or times out,
// e.g. to close the auth modal after a successful sign-in.
export const notifySuccess = (message: string, onClose?: () => void) =>
  toast.success(message, { onDismiss: onClose, onAutoClose: onClose });

export const notifyError = (message: string) => toast.error(message);

export { toast };
