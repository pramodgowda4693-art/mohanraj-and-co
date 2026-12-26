import { spawn } from "node:child_process";
import { randomBytes, scryptSync } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
const pass = randomBytes(24).toString("hex"),
  salt = randomBytes(16).toString("hex");
const dir = "qa-output";
mkdirSync(dir, { recursive: true });
writeFileSync(dir + "/temp", pass);
const child = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-p", "3127", "-H", "127.0.0.1"],
  {
    stdio: "inherit",
    windowsHide: true,
    env: {
      ...process.env,
      APP_ORIGIN: "http://127.0.0.1:3127",
      DB_PATH: "qa-output/test.sqlite",
      ADMIN_EMAIL: "test@example.com",
      ADMIN_HASH:
        salt +
        "." +
        scryptSync(pass, salt, 64, { N: 32768, maxmem: 67108864 }).toString(
          "hex",
        ),
      RESEND_API_KEY: "",
      TRUST_PROXY: "1",
    },
  },
);
writeFileSync(dir + "/pid", String(child.pid));
