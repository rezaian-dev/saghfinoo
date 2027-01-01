// Demo accounts for the admin users view. They have no password and no sign-in account, so they cannot log in.
//    npm run seed:users            → upsert DEMO_USER_COUNT demo users (safe to re-run)
//    npm run seed:users -- --remove → delete only users with isSample: true
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";
import { connectDB } from "../../src/lib/db/mongo";

const DEMO_USER_COUNT = 300;
const here = dirname(fileURLToPath(import.meta.url));

type Card = { reviews?: { userName?: string }[] };

// Persian names taken from the sample reviews, so demo accounts look like real users.
function demoNames(): string[] {
  const cards = JSON.parse(readFileSync(resolve(here, "data/realestate-cards.json"), "utf8")) as Card[];
  const names = new Set<string>();
  for (const card of cards) for (const r of card.reviews ?? []) if (r.userName) names.add(r.userName);
  return [...names];
}

async function main() {
  await connectDB();
  const users = mongoose.connection.db!.collection("users");

  if (process.argv.includes("--remove")) {
    const res = await users.deleteMany({ isSample: true });
    console.log(`removed ${res.deletedCount} demo users`);
    return;
  }

  const names = demoNames();
  const now = new Date();
  for (let i = 1; i <= DEMO_USER_COUNT; i++) {
    const sampleKey = `demo-user-${i}`;
    const username = `0999${String(i).padStart(7, "0")}`;
    await users.updateOne(
      { sampleKey },
      {
        $setOnInsert: {
          name: names[(i - 1) % names.length],
          username,
          displayUsername: username,
          email: `demo-${i}@example.invalid`,
          emailVerified: false,
          role: "user",
          isSample: true,
          sampleKey,
          securityQuestion: "—",
          securityAnswerHash: "",
          recoveryFailures: 0,
          createdAt: now,
          updatedAt: now,
        },
      },
      { upsert: true },
    );
  }
  console.log(`demo users: ${await users.countDocuments({ isSample: true })}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
