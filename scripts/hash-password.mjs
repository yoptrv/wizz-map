import { randomBytes, scrypt } from "node:crypto";
import { promisify } from "node:util";

// Pipe the password through stdin to keep it out of command arguments.
let password = "";
for await (const chunk of process.stdin) password += chunk;
password = password.replace(/\r?\n$/, "");
if (!password || password.length > 256) {
  console.error("Masukkan kata sandi 1–256 karakter melalui stdin.");
  process.exitCode = 1;
} else {
  const salt = randomBytes(16).toString("hex");
  const hash = await promisify(scrypt)(password, salt, 64);
  console.log(`${salt}:${hash.toString("hex")}`);
}
