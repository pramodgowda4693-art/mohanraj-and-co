import "server-only";
import { DatabaseSync } from "node:sqlite";
import { readFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { catalogue, config } from "./services";
import { articles } from "./articles";
import type { Site, Entry, Config } from "./model";
import { AsyncLocalStorage } from "node:async_hooks";
import { getStore } from "@netlify/blobs";
import { fetch as nativeFetch } from "undici";
// Next's patched fetch clones response streams. Blobs cancels the unused stream on 404.
const privateStore = () =>
  getStore({
    name: "mr-private",
    consistency: "strong",
    fetch: nativeFetch as unknown as typeof fetch,
  });
const hosted = () =>
  process.env.MR_HOSTED === "1" || !!process.env.NETLIFY_BLOBS_CONTEXT;
const scope = new AsyncLocalStorage<DatabaseSync>();
let db: DatabaseSync;
export function database() {
  const scoped = scope.getStore();
  if (scoped) return scoped;
  if (hosted()) throw Error("Hosted database requires request scope");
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
export async function withStorage<T>(fn: () => Promise<T>): Promise<T> {
  if (!hosted()) return fn();
  const store = privateStore();
  const tables = ["content", "sessions", "limits", "metrics", "enquiries"];
  const snapshot = await store.getWithMetadata("records-v1", { type: "json" });
  const sql = new DatabaseSync(":memory:");
  try {
    sql.exec(readFileSync(resolve("migrations/001-initial.sql"), "utf8"));
    if (snapshot)
      for (const table of tables) {
        const rows = snapshot.data[table] as (string | number)[][];
        if (rows.length) {
          const insert = sql.prepare(
            "INSERT INTO " +
              table +
              " VALUES (" +
              rows[0].map(() => "?").join(",") +
              ")",
          );
          for (const row of rows) insert.run(...row);
        }
      }
    const changes = () => sql.prepare("SELECT total_changes() AS n").get()?.n;
    const before = changes();
    const result = await scope.run(sql, fn);
    if (changes() !== before) {
      const data = Object.fromEntries(
        tables.map((t) => [
          t,
          sql
            .prepare("SELECT * FROM " + t)
            .all()
            .map((row) => Object.values(row)),
        ]),
      );
      const saved = await store.setJSON(
        "records-v1",
        data,
        snapshot ? { onlyIfMatch: snapshot.etag } : { onlyIfNew: true },
      );
      if (!saved.modified) throw Error("Concurrent update, retry");
    }
    return result;
  } finally {
    sql.close();
  }
}
export async function publicContent() {
  if (!hosted()) return content();
  try {
    const store = privateStore();
    const data = await store.get("records-v1", { type: "json" });
    return content(
      false,
      data
        ? data.content.map(([kind, slug, value]: string[]) => ({
            kind,
            slug,
            value,
          }))
        : [],
    );
  } catch (err) {
    console.error(
      "Hosted content unavailable, serving bundled catalogue",
      err instanceof Error ? err.name : "error",
    );
    return content(false, []);
  }
}
export function content(
  privateView = false,
  rows?: Record<string, unknown>[],
): Site {
  const data = {
    services: new Map(catalogue.map((e) => [e.slug, e])),
    articles: new Map(articles.map((e) => [e.slug, e])),
  };
  let settings = config;
  for (const r of rows ?? database().prepare("SELECT * FROM content").all()) {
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
    secure: hosted() || (process.env.APP_ORIGIN || "").startsWith("https://"),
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
  const client = hosted()
    ? req.headers.get("x-nf-client-connection-ip") || "local"
    : process.env.TRUST_PROXY === "1"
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
