import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth/auth";

// Better Auth endpoints (sign-up, sign-in, session, password change) under /api/auth.
export const { GET, POST } = toNextJsHandler(auth);
