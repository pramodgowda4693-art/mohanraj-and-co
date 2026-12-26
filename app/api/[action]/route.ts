import { NextResponse, after } from "next/server";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import {
  withStorage,
  authorized,
  allowed,
  login,
  logout,
  content,
  database,
} from "../../../lib/db";
import { enquiry } from "../../../lib/validation";
import { statuses, domain } from "../../../lib/model";
const json = (obj: unknown, status = 200) =>
  NextResponse.json(obj, {
    status,
    headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" },
  });
const error = (msg = "Please check the information entered.", status = 400) =>
  json({ error: msg }, status);
const text = z.string().trim().min(1).max(6000);
const slug = z.string().regex(/^[a-z0-9-]{1,95}$/);
const pair = z.array(text).length(2);
const entry = z.object({
  slug,
  title: text.max(140),
  image: z.enum(["token", "office", "shop", "tax", "hero720"]),
  description: z.string().max(600),
  seo: z.string().max(160),
  meta: z.string().max(350),
  wa: z.string().max(500),
  topic: z.string().max(100),
  published: z.boolean(),
  sections: z.array(pair),
  check: z.array(text),
  faq: z.array(pair),
  questions: z.array(z.array(text).min(3)),
});
const config = z.object({
  phone: z.string().regex(/^[6-9]\d{9}$/),
  location: text,
  consultation: text,
  intro: text,
  headline: text,
  accent: text,
  seo: text,
  meta: text,
  founder: z.string(),
  profile: z.string(),
  photo: z.string().regex(/^(?:\/assets\/[\w-]+\.(?:jpg|png|webp))?$/),
});
const limited = () =>
  error("Too many attempts. Please wait a few minutes and try again.", 429);
async function notify(id: string) {
  const { NOTIFY_FROM, NOTIFY_TO, RESEND_API_KEY } = process.env;
  if (!NOTIFY_FROM || !NOTIFY_TO || !RESEND_API_KEY) return;
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + RESEND_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: NOTIFY_FROM,
        to: NOTIFY_TO,
        subject: "New website enquiry " + id,
        text: "Sign in to review the enquiry at " + domain + "/admin/",
      }),
      signal: AbortSignal.timeout(7000),
    });
    if (!r.ok) console.error("Notification rejected", r.status);
  } catch {
    console.error("Notification unavailable");
  }
}
export async function POST(
  req: Request,
  { params }: { params: Promise<{ action: string }> },
) {
  const { action } = await params;
  const origin = req.headers.get("origin");
  if (
    !origin ||
    origin !== (process.env.APP_ORIGIN || process.env.MR_SITE_URL || domain) ||
    !req.headers.get("content-type")?.startsWith("application/json")
  )
    return error("Invalid request origin.", 403);
  if (Number(req.headers.get("content-length") || 0) > 60000) return error();
  try {
    const raw = await req.text();
    if (raw.length > 60000) return error();
    const body = JSON.parse(raw);
    let notification = "";
    const response = await withStorage(async () => {
      const db = database();
      if (action === "event") {
        if (!allowed(req, "metrics", 150, 60)) return limited();
        const event = z
          .enum(["phone", "whatsapp", "service", "start", "success", "finder"])
          .parse(body.event);
        db.prepare(
          "INSERT INTO metrics VALUES(date('now'),?,1) ON CONFLICT(day,event) DO UPDATE SET count=count+1",
        ).run(event);
        return json({ ok: true });
      }
      if (action === "enquiry") {
        if (!allowed(req, "form", 12)) return limited();
        const f = enquiry.parse(body);
        const service =
          f.service === "general"
            ? "General enquiry"
            : content().services.find((s) => s.slug === f.service)?.title;
        if (!service)
          return error("This service is unavailable. Choose another option.");
        const id = "MR-" + randomUUID().slice(0, 13).toUpperCase();
        db.exec("BEGIN IMMEDIATE");
        try {
          const old = db
            .prepare("SELECT id FROM enquiries WHERE requestKey=?")
            .get(f.key);
          if (old) {
            db.exec("COMMIT");
            return json({ id: old.id });
          }
          if (
            db
              .prepare(
                "SELECT 1 FROM enquiries WHERE phone=? AND service=? AND created>?",
              )
              .get(f.phone, service, new Date(Date.now() - 60000).toISOString())
          ) {
            db.exec("ROLLBACK");
            return error(
              "A similar request was saved recently. Wait a minute before trying again.",
              409,
            );
          }
          db.prepare(
            "INSERT INTO enquiries(id,requestKey,created,name,phone,email,method,service,message,consent) VALUES (?,?,?,?,?,?,?,?,?,?)",
          ).run(
            id,
            f.key,
            new Date().toISOString(),
            f.name,
            f.phone,
            f.email,
            f.method,
            service,
            f.message,
            "Contact about enquiry v1",
          );
          db.exec("COMMIT");
        } catch (e) {
          db.exec("ROLLBACK");
          throw e;
        }
        notification = id;
        return json({ id }, 201);
      }
      if (action === "login") {
        if (!allowed(req, "login", 6, 900)) return limited();
        const ok = await login(
          z.email().parse(body.email),
          z.string().min(1).max(160).parse(body.password),
        );
        return ok
          ? json({ ok })
          : error("Sign-in failed. Check the account details.", 401);
      }
      if (!(await authorized())) return error("Please sign in again.", 401);
      if (action === "logout") {
        await logout();
        return json({ ok: true });
      }
      if (action === "list")
        return json({
          site: content(true),
          rows: db
            .prepare(
              "SELECT id,created,name,phone,email,method,message,service,status,follow,notes FROM enquiries ORDER BY created DESC",
            )
            .all(),
          metrics: db
            .prepare(
              "SELECT event,sum(count) AS total FROM metrics GROUP BY event",
            )
            .all(),
        });
      if (action === "update") {
        const row = z
          .object({
            id: text,
            status: z.enum(statuses),
            notes: z.string().max(6000),
            follow: z.union([z.literal(""), z.iso.date()]),
          })
          .parse(body);
        if (
          !db
            .prepare(
              "UPDATE enquiries SET status=?,notes=?,follow=? WHERE id=?",
            )
            .run(row.status, row.notes, row.follow, row.id).changes
        )
          return error("Enquiry no longer exists.", 404);
      } else if (action === "delete") {
        if (
          body.confirm !== true ||
          !db
            .prepare("DELETE FROM enquiries WHERE id=?")
            .run(text.parse(body.id)).changes
        )
          return error();
      } else if (action === "save") {
        const kind = z
          .enum(["config", "services", "articles"])
          .parse(body.kind);
        const item =
          kind === "config" ? config.parse(body.item) : entry.parse(body.item);
        if (
          "slug" in item &&
          item.published &&
          (!item.description ||
            !item.sections.length ||
            !item.check.length ||
            !item.faq.length ||
            (kind === "services" && (!item.questions.length || !item.wa)) ||
            (kind === "articles" && !item.topic))
        )
          return error(
            "Complete the introduction, sections, checklist, FAQ and service questions or article topic before publishing.",
          );
        db.prepare(
          "INSERT INTO content VALUES(?,?,?) ON CONFLICT(kind,slug) DO UPDATE SET value=excluded.value",
        ).run(kind, "slug" in item ? item.slug : "site", JSON.stringify(item));
      } else return error("Unknown action", 404);
      return json({ ok: true });
    });
    if (notification) after(() => notify(notification));
    return response;
  } catch (e) {
    if (e instanceof z.ZodError || e instanceof SyntaxError) return error();
    console.error("Storage operation failed", action);
    return error("Could not save your request. Please retry.", 503);
  }
}
