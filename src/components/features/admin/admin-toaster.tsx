"use client";

import "react-toastify/dist/ReactToastify.css";
import { ToastContainer } from "react-toastify";

// Toast host for the admin shell; form and delete actions report results through it.
export default function AdminToaster() {
  return <ToastContainer position="bottom-center" rtl theme="light" />;
}
