// Grants the admin role to an existing account by mobile number.
// Usage: node --env-file=.env.local --import tsx scripts/admin/promote-admin.ts 09120000000
import mongoose from "mongoose";
import { connectDB } from "../../src/lib/db/mongo";

async function main() {
  const phone = process.argv[2];
  if (!phone || !/^09\d{9}$/.test(phone)) throw new Error("Pass an 11-digit mobile number starting with 09.");
  await connectDB();
  const res = await mongoose.connection.db!.collection("users").updateOne({ username: phone }, { $set: { role: "admin" } });
  if (res.matchedCount === 0) throw new Error(`No account found for ${phone}.`);
  console.log(`[admin] ${phone} is now an admin.`);
  await mongoose.disconnect();
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
