// Zod schema for one resource's form values (create and edit). Pure; used by the server actions, forms and tests.
import { z } from "zod";
import type { Resource, ResourceField } from "@/lib/admin/resources";

function fieldSchema(field: ResourceField): z.ZodType {
  switch (field.type) {
    case "number": {
      const n = z.coerce.number({ message: `${field.label} باید عدد باشد` }).nonnegative(`${field.label} نمی‌تواند منفی باشد`);
      return field.required ? n : n.optional();
    }
    case "boolean":
      return z.boolean().optional().default(false);
    case "select": {
      const values = (field.options ?? []).map((o) => o.value) as [string, ...string[]];
      const s = z.enum(values, { message: `${field.label} نامعتبر است` });
      return field.required ? s : s.optional();
    }
    default: {
      let s = z.string().trim();
      if (field.required) s = s.min(1, `${field.label} الزامی است`);
      if (field.max) s = s.max(field.max, `${field.label} حداکثر ${field.max} حرف`);
      if (field.pattern) s = s.regex(new RegExp(field.pattern.source), `${field.label}: ${field.pattern.message}`);
      return field.required ? s : s.optional();
    }
  }
}

export function rowSchema(resource: Resource) {
  const shape: Record<string, z.ZodType> = {};
  for (const field of resource.fields) shape[field.key] = fieldSchema(field);
  return z.object(shape).strict();
}

// Form defaults for the create page.
export function emptyValues(resource: Resource): Record<string, string | number | boolean> {
  return Object.fromEntries(
    resource.fields.map((f) => [f.key, f.defaultValue ?? (f.type === "boolean" ? false : f.type === "number" ? 0 : "")]),
  );
}
