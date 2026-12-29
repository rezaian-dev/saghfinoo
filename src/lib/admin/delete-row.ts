// Input rules for deleting a catalog row from the admin panel. Pure; no database access here.
import { z } from "zod";

export const DELETABLE_TABLES = ["listings", "agents", "realestate-cards", "news"] as const;

export const deleteRowSchema = z.object({
  table: z.enum(DELETABLE_TABLES, { message: "جدول نامعتبر است" }),
  id: z.coerce.number().int("شناسه نامعتبر است").positive("شناسه نامعتبر است"),
});

export type DeleteRowInput = z.infer<typeof deleteRowSchema>;
