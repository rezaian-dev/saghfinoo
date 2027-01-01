// Account collections: saved searches, in-app notifications and visit requests.
// Indexes are declared in the model factory so they are created once, not on every import.
import mongoose, { Schema, type Model } from "mongoose";
import { NOTIFICATION_KINDS, PROPERTY_TYPE_KEYS, TICKET_CATEGORIES, TICKET_STATUSES, type TicketCategory, type TicketStatus, VISIT_SLOTS, VISIT_STATUSES } from "@/lib/user/alert-constants";

function userModel<T>(name: string, schema: Schema<T>): Model<T> {
  return (mongoose.models[name] as Model<T>) ?? mongoose.model<T>(name, schema);
}

type SavedSearchDoc = { userId: string; label: string; transactionType: "buy" | "rent"; city: string; propertyType?: string | null; createdAt: Date };
const savedSearchSchema = new Schema<SavedSearchDoc>(
  {
    userId: { type: String, required: true },
    label: { type: String, required: true },
    transactionType: { type: String, enum: ["buy", "rent"], required: true },
    city: { type: String, required: true },
    propertyType: { type: String, enum: PROPERTY_TYPE_KEYS, default: null },
    createdAt: { type: Date, default: Date.now },
  },
  { collection: "saved_searches" },
);
savedSearchSchema.index({ userId: 1, createdAt: -1 });
export const SavedSearch = userModel("SavedSearch", savedSearchSchema);

type NotificationDoc = { userId: string; kind: string; title: string; body: string; href: string; readAt: Date | null; createdAt: Date };
const notificationSchema = new Schema<NotificationDoc>(
  {
    userId: { type: String, required: true },
    kind: { type: String, enum: NOTIFICATION_KINDS, required: true },
    title: { type: String, required: true },
    body: { type: String, default: "" },
    href: { type: String, required: true },
    readAt: { type: Date, default: null },
    createdAt: { type: Date, default: Date.now },
  },
  { collection: "notifications" },
);
notificationSchema.index({ userId: 1, createdAt: -1 });
export const Notification = userModel("Notification", notificationSchema);

type VisitRequestDoc = {
  listingId: number;
  ownerId: string;
  buyerId: string;
  date: string;
  slot: keyof typeof VISIT_SLOTS;
  note: string;
  status: string;
  createdAt: Date;
};
const visitRequestSchema = new Schema<VisitRequestDoc>(
  {
    listingId: { type: Number, required: true },
    ownerId: { type: String, required: true },
    buyerId: { type: String, required: true },
    date: { type: String, required: true },
    slot: { type: String, enum: Object.keys(VISIT_SLOTS), required: true },
    note: { type: String, default: "" },
    status: { type: String, enum: VISIT_STATUSES, default: "pending" },
    createdAt: { type: Date, default: Date.now },
  },
  { collection: "visit_requests" },
);
visitRequestSchema.index({ ownerId: 1, status: 1, date: 1 });
visitRequestSchema.index({ buyerId: 1, createdAt: -1 });
// A buyer can hold only one open request per listing, day and slot.
visitRequestSchema.index(
  { listingId: 1, buyerId: 1, date: 1, slot: 1 },
  { unique: true, partialFilterExpression: { status: "pending" } },
);
export const VisitRequest = userModel("VisitRequest", visitRequestSchema);

// Support tickets: one thread per ticket; messages carry the author role so the UI can tell users from staff.
export type TicketMessage = { authorId: string; authorRole: "user" | "admin"; body: string; createdAt: Date };
type TicketDoc = {
  userId: string; subject: string; category: TicketCategory; status: TicketStatus;
  messages: TicketMessage[]; createdAt: Date; updatedAt: Date;
};
const ticketSchema = new Schema<TicketDoc>(
  {
    userId: { type: String, required: true },
    subject: { type: String, required: true, maxlength: 120 },
    category: { type: String, enum: Object.keys(TICKET_CATEGORIES), required: true },
    status: { type: String, enum: TICKET_STATUSES, default: "open" },
    messages: [
      {
        _id: false,
        authorId: { type: String, required: true },
        authorRole: { type: String, enum: ["user", "admin"], required: true },
        body: { type: String, required: true, maxlength: 2000 },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
  },
  { collection: "tickets" },
);
ticketSchema.index({ userId: 1, updatedAt: -1 });
ticketSchema.index({ status: 1, updatedAt: -1 });
export const Ticket = userModel("Ticket", ticketSchema);
