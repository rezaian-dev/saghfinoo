// Account collections: saved searches, in-app notifications and visit requests.
// Indexes are declared in the model factory so they are created once, not on every import.
import mongoose, { Schema, type Model } from "mongoose";
import { NOTIFICATION_KINDS, PROPERTY_TYPE_KEYS, VISIT_SLOTS, VISIT_STATUSES } from "@/lib/user/alert-constants";

function userModel<T>(name: string, schema: Schema<T>): Model<T> {
  return (mongoose.models[name] as Model<T>) ?? mongoose.model<T>(name, schema);
}

export type SavedSearchDoc = { userId: string; label: string; transactionType: "buy" | "rent"; city: string; propertyType?: string | null; createdAt: Date };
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

export type NotificationDoc = { userId: string; kind: string; title: string; body: string; href: string; readAt: Date | null; createdAt: Date };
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

export type VisitRequestDoc = {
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
