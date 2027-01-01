// Constants for saved searches, notifications and visit requests. Client-safe (no database imports).
import { PROPERTY_LABELS } from "@/lib/listing/labels";

export const NOTIFICATION_KINDS = ["search_match", "visit_requested", "visit_accepted", "visit_declined", "visit_cancelled", "ticket_reply"] as const;
export type NotificationKind = (typeof NOTIFICATION_KINDS)[number];

export const VISIT_SLOTS = {
  morning: "صبح (۹ تا ۱۲)",
  afternoon: "بعدازظهر (۱۴ تا ۱۷)",
  evening: "عصر (۱۷ تا ۲۰)",
} as const;
export type VisitSlot = keyof typeof VISIT_SLOTS;

export const VISIT_STATUSES = ["pending", "accepted", "declined", "cancelled"] as const;

export const PROPERTY_TYPE_KEYS = Object.keys(PROPERTY_LABELS) as [string, ...string[]];

// Per-user cap keeps the alert fan-out and the list page small.
export const MAX_SAVED_SEARCHES = 10;

export const TICKET_CATEGORIES = { account: "حساب کاربری", listing: "آگهی", payment: "پرداخت", technical: "فنی", other: "سایر" } as const;
export type TicketCategory = keyof typeof TICKET_CATEGORIES;
export const TICKET_STATUSES = ["open", "answered", "closed"] as const;
export type TicketStatus = (typeof TICKET_STATUSES)[number];
export const TICKET_STATUS_LABELS: Record<TicketStatus, string> = { open: "باز", answered: "پاسخ داده شده", closed: "بسته" };
