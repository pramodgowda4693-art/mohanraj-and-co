"use client";
import { useState, useEffect } from "react";
import {
  type Site,
  type Entry,
  type Config,
  type Enquiry,
  statuses,
  entry,
  slugify,
  chat,
  phoneText,
} from "../../lib/model";
import { Logo } from "../ui";
type Kind = keyof Site;
type Data = {
  site: Site;
  rows: Enquiry[];
  metrics: { event: string; total: number }[];
};
function download(rows: Enquiry[]) {
  const fields: (keyof Enquiry)[] = [
    "id",
    "created",
    "name",
    "phone",
    "email",
    "service",
    "method",
    "message",
    "status",
    "follow",
    "notes",
  ];
  const quote = (s: string) =>
    '"' +
    (/^[\s\u0000-\u001f]*[=+@\-＝＋－＠\t\r\n]/.test(s) ? "'" : "") +
    s.replaceAll('"', '""') +
    '"';
  const file = new Blob(
    [
      "\uFEFF" +
        [
          fields.join(","),
          ...rows.map((r) => fields.map((k) => quote(r[k])).join(",")),
        ].join("\r\n"),
    ],
    { type: "text/csv;charset=utf-8" },
  );
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = "enquiries.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
export default function Console({ signed }: { signed: boolean }) {
  const [data, set] = useState<Data>(),
    [tab, view] = useState<Kind | "enquiries">("enquiries"),
    [notice, say] = useState(""),
    [busy, lock] = useState(false);
  async function call(action: string, body: unknown = {}) {
    const r = await fetch("/api/" + action + "/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (r.status === 401 && signed) {
      location.reload();
      return;
    }
    const j = await r.json();
    if (!r.ok) throw Error(j.error);
    return j;
  }
  async function run(a: string, body?: unknown) {
    say("");
    lock(true);
    try {
      if (a !== "list") await call(a, body);
      if (["login", "logout"].includes(a)) {
        location.reload();
        return;
      }
      set(await call("list"));
      if (a !== "list")
        say(a === "delete" ? "Enquiry removed." : "Changes saved.");
    } catch (e) {
      say((e as Error).message);
    } finally {
      lock(false);
    }
  }
  useEffect(() => {
    if (signed) void run("list");
  }, [signed]);
  return (
    <main className="wrap admin">
      <div className="sectionhead">
        <Logo />
        {signed && (
          <button className="textlink" onClick={() => run("logout")}>
            Sign out
          </button>
        )}
      </div>
      {!signed ? (
        <form
          className="login tint"
          onSubmit={(e) => {
            e.preventDefault();
            run("login", Object.fromEntries(new FormData(e.currentTarget)));
          }}
        >
          <h2>Admin sign in</h2>
          <label>
            Email
            <input required name="email" type="email" autoComplete="username" />
          </label>
          <label>
            Password
            <input
              required
              name="password"
              type="password"
              autoComplete="current-password"
            />
          </label>
          <button className="btn" disabled={busy}>
            Sign in
          </button>
        </form>
      ) : (
        <div className="actions">
          {(["enquiries", "services", "articles", "config"] as const).map(
            (t) => (
              <button
                className={tab === t ? "btn" : "btn outline"}
                key={t}
                onClick={() => {
                  view(t);
                  say("");
                }}
              >
                {t === "config"
                  ? "Website & contact"
                  : t === "services"
                    ? "Services & FAQs"
                    : t}
              </button>
            ),
          )}
          <button onClick={() => run("list")}>Refresh</button>
        </div>
      )}
      <div className="notice" role="status">
        {busy ? "Working…" : notice}
      </div>
      {data &&
        (tab === "enquiries" ? (
          <Inbox data={data} run={run} />
        ) : (
          <Editor key={tab} site={data.site} kind={tab} run={run} />
        ))}
    </main>
  );
}
type Run = (a: string, b: unknown) => void;
function Inbox({ data, run }: { data: Data; run: Run }) {
  const { rows } = data,
    [search, q] = useState(""),
    [status, filter] = useState(""),
    [service, choose] = useState(""),
    [date, day] = useState(""),
    [id, open] = useState("");
  const filtered = rows.filter(
    (r) =>
      (!service || service === r.service) &&
      (!status || status === r.status) &&
      (!date ||
        new Date(Date.parse(r.created) + 19800000)
          .toISOString()
          .startsWith(date)) &&
      Object.values(r).join(" ").toLowerCase().includes(search.toLowerCase()),
  );
  const current = filtered.find((r) => r.id === id);
  return (
    <>
      <div className="stats">
        {["Total", ...statuses].map((t) => (
          <div key={t}>
            <small>{t}</small>
            <h3>
              {t === "Total"
                ? rows.length
                : rows.filter((r) => r.status === t).length}
            </h3>
          </div>
        ))}
      </div>
      <div className="filters">
        <label>
          Search
          <input
            type="search"
            value={search}
            onChange={(e) => q(e.target.value)}
          />
        </label>
        <label>
          Service
          <select value={service} onChange={(e) => choose(e.target.value)}>
            <option value="">All</option>
            {Array.from(new Set(rows.map((r) => r.service))).map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <label>
          Status
          <select value={status} onChange={(e) => filter(e.target.value)}>
            <option value="">All</option>
            {statuses.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <label>
          Received (IST)
          <input
            type="date"
            value={date}
            onChange={(e) => day(e.target.value)}
          />
        </label>
        <button className="btn" onClick={() => download(filtered)}>
          Export CSV
        </button>
      </div>
      <div className="split inbox">
        <div>
          {!filtered.length && <p>No enquiries found.</p>}
          {filtered.map((r) => (
            <button className="record" key={r.id} onClick={() => open(r.id)}>
              <strong>
                {r.name} · {r.status}
              </strong>
              {r.service}
              <small>
                {r.id} ·{" "}
                {new Date(r.created).toLocaleString("en-IN", {
                  timeZone: "Asia/Kolkata",
                })}{" "}
                IST {r.follow && " · Follow up " + r.follow}
              </small>
            </button>
          ))}
        </div>
        {current && (
          <form
            key={current.id + current.status + current.follow + current.notes}
            className="tint"
            onSubmit={(e) => {
              e.preventDefault();
              run("update", {
                id,
                ...Object.fromEntries(new FormData(e.currentTarget)),
              });
            }}
          >
            <h3>{current.name}</h3>
            <strong>
              {current.service} · {current.method}
            </strong>
            <p style={{ whiteSpace: "pre-wrap" }}>{current.message}</p>
            {current.email}
            <div className="actions">
              <a className="textlink" href={"tel:+91" + current.phone}>
                {phoneText(current.phone)}
              </a>
              <a
                className="textlink"
                href={chat(
                  current.phone,
                  "Hello, this is Mohanraj & Co. following up on your consultation request. Is this a convenient time?",
                )}
                target="_blank"
                rel="noreferrer"
              >
                WhatsApp
              </a>
            </div>
            <label>
              Status
              <select name="status" defaultValue={current.status}>
                {statuses.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            <label>
              Follow-up date
              <input type="date" name="follow" defaultValue={current.follow} />
            </label>
            <label>
              Internal notes
              <textarea name="notes" rows={5} defaultValue={current.notes} />
            </label>
            <button className="btn">Save enquiry</button>
            <button
              type="button"
              onClick={() => {
                if (confirm("Permanently delete " + id + "?"))
                  run("delete", { id, confirm: true });
              }}
            >
              Delete enquiry
            </button>
          </form>
        )}
      </div>
      <h3>Opt-in activity totals</h3>
      {data.metrics.length ? (
        data.metrics.map((m) => (
          <p key={m.event}>
            {m.event} · {m.total}
          </p>
        ))
      ) : (
        <p>No events recorded.</p>
      )}
    </>
  );
}
function Editor({ site, kind, run }: { site: Site; kind: Kind; run: Run }) {
  const options = kind === "config" ? [] : site[kind],
    [slug, choose] = useState(options[0]?.slug || "");
  const item =
    kind === "config"
      ? site.config
      : options.find((o) => o.slug === slug) || entry("");
  const isNew = kind !== "config" && !slug;
  function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget),
      value = (k: string) => String(f.get(k) ?? "").trim();
    const result: Record<string, unknown> = { ...item };
    for (const [k, v] of Object.entries(item)) {
      if (k === "published") {
        result[k] = f.has(k);
        continue;
      }
      if (!f.has(k)) continue;
      result[k] = Array.isArray(v)
        ? value(k)
            .split("\n")
            .filter(Boolean)
            .map((x) =>
              k === "check" ? x.trim() : x.split("|").map((y) => y.trim()),
            )
        : value(k);
    }
    if (isNew) {
      result.slug = slugify(value("title"));
      if (options.some((o) => o.slug === result.slug)) {
        alert("A page already uses this address.");
        return;
      }
    }
    run("save", { kind, item: result });
    if (isNew) choose(String(result.slug));
  }
  const titles: Record<string, string> = {
    faq: "FAQs · one question | answer per line",
    questions: "Finder · one question | option | option per line",
    sections: "Sections · one heading | paragraph per line",
    check: "Preparation checklist · one item per line",
    seo: "SEO title",
    meta: "Meta description",
    wa: "WhatsApp message",
    photo: "Founder photo · local /assets/ filename",
    phone: "Mobile number · 10 digits",
    topic: "Related service slug",
    intro: "Homepage introduction",
    accent: "Italic headline ending",
    consultation: "Consultation & fee wording",
  };
  return (
    <div className="edit">
      {kind !== "config" && (
        <label>
          Choose a page
          <select value={slug} onChange={(e) => choose(e.target.value)}>
            <option value="">+ New draft</option>
            {options.map((o) => (
              <option key={o.slug} value={o.slug}>
                {o.published ? "Live" : "Draft"} · {o.title}
              </option>
            ))}
          </select>
        </label>
      )}
      <form key={slug + JSON.stringify(item)} onSubmit={save}>
        {Object.entries(item).map(([k, v]) => {
          if (k === "slug") return <small key={k}>{v}</small>;
          if (
            k === "published" ||
            (kind === "articles" && ["questions", "wa"].includes(k)) ||
            (kind === "services" && k === "topic")
          )
            return null;
          const values =
            k === "image"
              ? ["office", "token", "tax", "shop", "hero720"]
              : k === "topic"
                ? site.services.map((s) => s.slug)
                : null;
          const str = Array.isArray(v)
            ? v.map((x) => (Array.isArray(x) ? x.join(" | ") : x)).join("\n")
            : String(v);
          return (
            <label key={k}>
              {titles[k] || k[0].toUpperCase() + k.slice(1)}
              {values ? (
                <select name={k} defaultValue={str}>
                  {values.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              ) : (
                <textarea
                  rows={k === "sections" ? 14 : Array.isArray(v) ? 5 : 2}
                  name={k}
                  defaultValue={str}
                />
              )}
            </label>
          );
        })}
        {"published" in item && (
          <label className="consent">
            <input
              type="checkbox"
              name="published"
              defaultChecked={item.published}
            />
            Publish on save · confirm accuracy and professional approval first
          </label>
        )}
        <button className="btn">Save changes</button>
      </form>
    </div>
  );
}
