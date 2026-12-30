// Chat message rules, shared by the server action and the thread form.
import { z } from "zod";

export const messageSchema = z.object({
  text: z.string().trim().min(1, "پیام خالی است").max(1000, "پیام حداکثر ۱۰۰۰ نویسه است"),
});
