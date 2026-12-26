import { scryptSync, randomBytes } from "node:crypto";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { createInterface } from "node:readline";
import { Writable } from "node:stream";
const file = ".env.local";
const prev = existsSync(file) ? readFileSync(file, "utf8") : "";
if (!/^ADMIN_EMAIL=.+/m.test(prev))
  throw Error("Set ADMIN_EMAIL in .env.local first.");
const rl = createInterface({
  input: process.stdin,
  output: new Writable({
    write(c, e, cb) {
      cb();
    },
  }),
  terminal: true,
});
const ask = (q) =>
  new Promise((resolve) => {
    process.stdout.write(q);
    rl.question("", resolve);
  });
const pass = await ask(
  "New administrator password (at least 16 characters, hidden): ",
);
const confirm = await ask("\nConfirm password: ");
rl.close();
if (pass.length < 16 || pass !== confirm || pass.length > 160)
  throw Error(
    "Passwords did not match or length was invalid. No change saved.",
  );
const salt = randomBytes(16).toString("hex");
const hash = scryptSync(pass, salt, 64, {
  N: 32768,
  maxmem: 67108864,
}).toString("hex");
writeFileSync(
  file,
  prev.replace(/^ADMIN_HASH=.*$/gm, "").trim() +
    "\nADMIN_HASH=" +
    salt +
    "." +
    hash +
    "\n",
  { mode: 0o600 },
);
console.log("\nSaved to .env.local. Restart the server to activate.");
