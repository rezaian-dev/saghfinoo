// ESLint flat config: Next.js recommended rules (Core Web Vitals + TypeScript).
// Docs: https://nextjs.org/docs/app/api-reference/config/eslint
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const config = [
  { ignores: [".next/**", "legacy/**", "dist/**", "node_modules/**"] },
  ...nextVitals,
  ...nextTs,
];

export default config;
