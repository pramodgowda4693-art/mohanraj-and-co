import { BlobsServer } from "@netlify/blobs/server";
import { spawn } from "node:child_process";
import { randomUUID, scryptSync } from "node:crypto";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
const directory = mkdtempSync(join(tmpdir(), "mr-blobs-"));
const blobs = new BlobsServer({ directory });
const { port } = await blobs.start();
const origin = "http://127.0.0.1:3139";
const password = randomUUID(),
  salt = randomUUID(),
  email = "test@example.com";
const env = {
  ...process.env,
  MR_HOSTED: "1",
  APP_ORIGIN: origin,
  ADMIN_EMAIL: email,
  ADMIN_HASH:
    salt +
    "." +
    scryptSync(password, salt, 64, { N: 32768, maxmem: 67108864 }).toString(
      "hex",
    ),
  RESEND_API_KEY: "",
  NETLIFY_BLOBS_CONTEXT: Buffer.from(
    JSON.stringify({
      edgeURL: "http://127.0.0.1:" + port,
      uncachedEdgeURL: "http://127.0.0.1:" + port,
      siteID: "local",
      token: "test",
    }),
  ).toString("base64"),
};
let child,
  cookie = "";
async function start() {
  child = spawn(
    process.execPath,
    [
      "node_modules/next/dist/bin/next",
      "start",
      "-H",
      "127.0.0.1",
      "-p",
      "3139",
    ],
    { env, stdio: "inherit", windowsHide: true },
  );
  for (let i = 0; i < 50; i++) {
    await new Promise((r) => setTimeout(r, 200));
    const r = await fetch(origin).catch(() => null);
    if (r) {
      assert.equal(r.status, 200);
      return;
    }
  }
  throw Error("Server not ready");
}
async function post(action, data = {}) {
  const r = await fetch(origin + "/api/" + action + "/", {
    method: "POST",
    headers: { origin, cookie, "content-type": "application/json" },
    body: JSON.stringify(data),
  });
  if (r.headers.has("set-cookie"))
    cookie = r.headers.get("set-cookie").split(";")[0];
  const j = await r.json();
  assert(r.ok, action + " " + JSON.stringify(j));
  return j;
}
try {
  await start();
  const result = await post("enquiry", {
    name: "Test Customer",
    service: "general",
    method: "Any",
    email: "",
    phone: "9999999999",
    consent: "on",
    company_url: "",
    message: "",
    key: randomUUID(),
  });
  await post("login", { email, password });
  child.kill();
  await new Promise((r) => child.once("exit", r));
  await start();
  const { rows, site } = await post("list");
  assert.equal(rows[0].id, result.id);
  await post("save", {
    kind: "config",
    item: { ...site.config, headline: "Test headline" },
  });
  assert((await (await fetch(origin)).text()).includes("Test headline"));
  console.log("PASS hosted enquiry, session, restart and CMS");
} finally {
  child?.kill();
  await blobs.stop();
  rmSync(directory, { recursive: true, force: true });
}
