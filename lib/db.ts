import "server-only";
import { DatabaseSync } from "node:sqlite";
import { readFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { catalogue, config } from "./services";
import { articles } from "./articles";
import type { Site, Entry, Config } from "./model";
let db: DatabaseSync;
export function database() {
  if (!db) {
    const file = resolve(process.env.DB_PATH || "data/mohanraj.sqlite");
    mkdirSync(dirname(file), { recursive: true, mode: 0o700 });
    db = new DatabaseSync(file);
    db.exec("PRAGMA busy_timeout=5000;PRAGMA journal_mode=WAL;");
    if ((db.prepare("PRAGMA user_version").get()?.user_version as number) < 1)
      db.exec(
        "BEGIN IMMEDIATE;" +
          readFileSync(resolve("migrations/001-initial.sql"), "utf8") +
          "COMMIT;",
      );
  }
  return db;
}
export function content(privateView = false): Site {
  const data = {
    services: new Map(catalogue.map((e) => [e.slug, e])),
    articles: new Map(articles.map((e) => [e.slug, e])),
  };
  let settings = config;
  for (const r of database().prepare("SELECT * FROM content").all()) {
    const v = JSON.parse(String(r.value));
    if (r.kind === "config") settings = v as Config;
    else data[r.kind as keyof typeof data].set(String(r.slug), v);
  }
  const visible = (m: Map<string, Entry>) =>
    Array.from(m.values()).filter((e) => privateView || e.published);
  return {
    config: settings,
    services: visible(data.services),
    articles: visible(data.articles),
  };
}
export const cookie = "mr_session";
const digest = (s: string) => createHash("sha256").update(s).digest("hex");
const identity = () =>
  digest(process.env.ADMIN_EMAIL + "|" + process.env.ADMIN_HASH);
export async function authorized() {
  const token = (await cookies()).get(cookie)?.value;
  return (
    !!token &&
    !!process.env.ADMIN_HASH &&
    !!database()
      .prepare(
        "SELECT 1 FROM sessions WHERE hash=? AND expires>? AND identity=?",
      )
      .get(digest(token), Date.now(), identity())
  );
}
export async function login(email: string, password: string) {
  const [salt, hash] = process.env.ADMIN_HASH?.split(".") || [];
  if (!salt || !hash || !process.env.ADMIN_EMAIL) return false;
  const actual = await new Promise<Buffer>((res, rej) =>
    scrypt(password, salt, 64, { N: 32768, maxmem: 67108864 }, (err, k) =>
      err ? rej(err) : res(k),
    ),
  );
  if (
    !timingSafeEqual(actual, Buffer.from(hash, "hex")) ||
    email.toLowerCase() !== process.env.ADMIN_EMAIL.toLowerCase()
  )
    return false;
  const token = randomBytes(32).toString("hex");
  database().prepare("DELETE FROM sessions WHERE expires<=?").run(Date.now());
  database()
    .prepare("INSERT INTO sessions VALUES(?,?,?)")
    .run(digest(token), Date.now() + 28800000, identity());
  (await cookies()).set(cookie, token, {
    httpOnly: true,
    sameSite: "strict",
    secure: (process.env.APP_ORIGIN || "").startsWith("https://"),
    path: "/",
    maxAge: 28800,
  });
  return true;
}
export async function logout() {
  const c = await cookies();
  database()
    .prepare("DELETE FROM sessions WHERE hash=?")
    .run(digest(c.get(cookie)?.value || ""));
  c.delete(cookie);
}
export function allowed(
  req: Request,
  action: string,
  limit: number,
  seconds = 600,
) {
  const client =
    process.env.TRUST_PROXY === "1"
      ? req.headers.get("x-real-ip") || "local"
      : "local";
  const now = Date.now(),
    sql = database();
  sql.prepare("DELETE FROM limits WHERE expires<=?").run(now);
  const r = sql
    .prepare(
      "INSERT INTO limits VALUES(?,?,1) ON CONFLICT(bucket) DO UPDATE SET count=count+1 RETURNING count",
    )
    .get(digest(action + client), now + seconds * 1000);
  return Number(r?.count) <= limit;
}
