import { ObjectId } from "mongodb";

// Parses a 24-hex id from user input; returns null instead of throwing on malformed values.
export const toObjectId = (id: string) => (/^[a-f\d]{24}$/i.test(id) ? new ObjectId(id) : null);
