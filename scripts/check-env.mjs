// Lists variables from .env.example that are empty in .env.local. Never prints values.
import { readFileSync } from "node:fs";

const names = [...readFileSync(".env.example", "utf8").matchAll(/^([A-Z0-9_]+)=/gm)].map((m) => m[1]);
const missing = names.filter((name) => !process.env[name]);

if (missing.length) {
  console.error(`Missing in .env.local:\n  ${missing.join("\n  ")}`);
  process.exit(1);
}
console.log(`All ${names.length} variables are set.`);
