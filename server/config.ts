// ⚙️ Server configuration. Reads .env.local (git-ignored). Never falls back to dummy secrets.
import { config } from "dotenv";
import { resolve } from "node:path";

config({ path: resolve(process.cwd(), ".env.local") });

function required(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`${name} is not set (add it to .env.local)`);
  return value;
}

export const env = {
  get mongoUri() {
    return required("MONGODB_URI");
  },
  get authSecret() {
    return required("BETTER_AUTH_SECRET");
  },
  get authUrl() {
    return required("BETTER_AUTH_URL");
  },
  port: Number(process.env.API_PORT ?? 3001),
};
