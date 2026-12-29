// Builds the zod schema for one resource from its field list. Pure; used by the server action and tests.
import { z } from "zod";
import type { Resource } from "@/lib/admin/resources";

export function rowSchema(resource: Resource) {
  const shape: Record<string, z.ZodType> = {};
  for (const field of resource.fields) {
    if (field.type === "number") {
      shape[field.key] = z.coerce.number({ message: `${field.label} باید عدد باشد` }).nonnegative(`${field.label} نمی‌تواند منفی باشد`).optional();
    } else {
      let s = z.string().trim();
      if (field.required) s = s.min(1, `${field.label} الزامی است`);
      if (field.max) s = s.max(field.max, `${field.label} حداکثر ${field.max} حرف`);
      shape[field.key] = s.optional();
    }
  }
  return z.object(shape).strict();
}
