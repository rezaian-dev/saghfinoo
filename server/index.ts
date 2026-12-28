// 🚀 Saghfinoo API (Express 5). Better Auth is mounted BEFORE express.json() so its handler owns its body.
import express from "express";
import { toNodeHandler } from "better-auth/node";
import { env } from "./config";
import { connectDB, dbName } from "./db";
import { getAuth } from "./auth";
import catalogRouter from "./routes/catalog";

async function main() {
  await connectDB();
  const app = express();

  app.all("/api/auth/{*any}", toNodeHandler(getAuth().handler));
  app.use(express.json({ limit: "100kb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, db: dbName() });
  });
  app.use("/api", catalogRouter);

  app.use((_req, res) => res.status(404).json({ error: "not found" }));

  app.listen(env.port, "0.0.0.0", () => {
    console.log(`[api] listening on http://localhost:${env.port} (db: ${dbName()})`);
  });
}

main().catch((err) => {
  console.error("[api] failed to start:", err instanceof Error ? err.message : err);
  process.exit(1);
});
