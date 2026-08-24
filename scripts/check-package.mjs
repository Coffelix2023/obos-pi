import { readdir } from "node:fs/promises";

const forbidden = [".env", "sessions", "secrets", "ouroboros-src"];
const entries = await readdir(".", { recursive: true });
const packageEntries = entries.filter(
  (entry) => !entry.startsWith("node_modules/"),
);
const violations = packageEntries.filter((entry) =>
  forbidden.some((name) => entry.includes(name)),
);

if (violations.length > 0) {
  throw new Error(`Forbidden package paths: ${violations.join(", ")}`);
}

for (const required of ["LICENSE", "package.json", "extensions/obos.ts"]) {
  if (!entries.includes(required)) {
    throw new Error(`Missing required package file: ${required}`);
  }
}
