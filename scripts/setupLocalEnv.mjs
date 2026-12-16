import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const envExamplePath = path.join(projectRoot, ".env.example");
const envLocalPath = path.join(projectRoot, ".env.local");

if (existsSync(envLocalPath)) {
  console.log(".env.local already exists. Left it unchanged.");
  process.exit(0);
}

if (!existsSync(envExamplePath)) {
  throw new Error(".env.example was not found in the project root.");
}

const sessionSecret = randomBytes(48).toString("hex");
const template = readFileSync(envExamplePath, "utf8");
const localEnvironment = template.replace(
  /^SESSION_SECRET=.*$/m,
  `SESSION_SECRET=${sessionSecret}`,
);

if (localEnvironment === template) {
  throw new Error("SESSION_SECRET entry was not found in .env.example.");
}

writeFileSync(envLocalPath, localEnvironment, { flag: "wx", mode: 0o600 });
console.log(".env.local created with a fresh SESSION_SECRET.");
console.log("Review the values before running the application.");
