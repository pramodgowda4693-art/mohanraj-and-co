"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, Printer, Download } from "lucide-react";
import {
  dsc,
  gst,
  company,
  pathFor,
  type Entry,
  type Option,
  type Config,
} from "../lib/model";
import { Whats, Go, List } from "./ui";
import { track } from "./nav";

type Item = Pick<
  Entry,
  "title" | "slug" | "questions" | "check" | "faq" | "wa"
>;
const goals = [
  ["Start a business", company],
  ["Obtain a digital signature", dsc],
  ["Register for GST", gst],
  ["File income tax", "income-tax-filing"],
  ["Open a food business", "fssai-registration"],
  ["Register a brand", "trademark-registration"],
  ["Obtain a business licence", "bengaluru-trade-licence"],
  ["Understand ongoing compliance", "shops-and-establishments"],
];
export function Finder({
  items,
  phone,
  specific = false,
}: {
  items: Item[];
  phone: string;
  specific?: boolean;
}) {
  const [chosen, select] = useState(specific ? items[0]?.slug : ""),
    [answers, set] = useState<string[]>([]),
    [step, move] = useState(0);
  const current = items.find((s) => s.slug === chosen),
    qs = current?.questions || [],
    done = current && step === qs.length;
  const ref = useRef<HTMLDivElement>(null);
  function jump() {
    requestAnimationFrame(() => {
      ref.current?.focus({ preventScroll: true });
      ref.current?.scrollIntoView({ block: "nearest" });
    });
  }
  function restart() {
    select(specific ? items[0]?.slug : "");
    set([]);
    move(0);
    jump();
  }
  const summary = current
    ? [current.title, ...qs.map(([q], i) => q + " " + answers[i])].join("\n")
    : "";
  const extra: string[] = [];
  if (current && done) {
    if (chosen === dsc)
      extra.push(
        answers[0] === "Renewal"
          ? "Note any change of role since the last issue."
          : answers[0] === "Existing DSC Support"
            ? "Record the error text with personal details removed."
            : "Check the issuer’s current verification options.",
        answers[2] === "Government Tender"
          ? "Check bid enrolment, signing and encryption instructions."
          : "Check the " + answers[2] + " account role for " + answers[1] + ".",
        answers[3] === "Yes"
          ? "Confirm your token is compatible before ordering another."
          : "Ask the issuer about supported tokens and drivers.",
      );
    else if (chosen === company)
      extra.push(
        answers[0] === "Just me"
          ? "Compare an OPC with operating as a proprietor."
          : "List voting rights, contributions and an exit plan.",
        answers[1] === "Outside investment"
          ? "Prepare a proposed ownership split for investor discussions."
          : "Note the source and timing of initial funds.",
        "Ask how each structure affects your priority of " +
          answers[2].toLowerCase() +
          ".",
      );
    else
      extra.push(
        "Prepare a short timeline for " + answers.join(" · ") + ".",
        ...(answers.includes("Yes")
          ? ["Gather acquisition and disposal dates for the assets sold."]
          : []),
      );
  }
  const list = [...extra, ...(current?.check || [])],
    question = current?.faq[0]?.[0];
  const text = [
    summary,
    "",
    "Preparation checklist",
    ...list.map((s) => "□ " + s),
    question ? "Discuss: " + question : "",
    "For preparation only. Confirm requirements before filing.",
  ].join("\n");
  return (
    <section className="wrap space finder" id="finder">
      <div>
        <div className="eyebrow">Requirement finder</div>
        <h2>
          {!specific
            ? "Find the right service for your business."
            : chosen === dsc
              ? "Which DSC do you need?"
              : chosen === company
                ? "Compare business structures."
                : "Plan your next step."}
        </h2>
        <p>
          Get a personal checklist without entering contact details. This guide
          cannot determine eligibility or replace legal or tax advice.
        </p>
      </div>
      <div ref={ref} tabIndex={-1} className="quiz" aria-live="polite">
        {!current ? (
          <>
            <h3>What would you like to do?</h3>
            <div className="choices">
              {goals
                .filter(([, slug]) => items.some((i) => i.slug === slug))
                .map(([t, s]) => (
                  <button
                    key={t}
                    onClick={() => {
                      select(s);
                      jump();
                    }}
                  >
                    {t}
                    <ArrowRight />
                  </button>
                ))}
            </div>
          </>
        ) : !done ? (
          <>
            <small>
              {current.title} · {step + 1} / {qs.length}
            </small>
            <h3>{qs[step][0]}</h3>
            <div className="choices">
              {qs[step].slice(1).map((x) => (
                <button
                  key={x}
                  aria-pressed={answers[step] === x}
                  onClick={() => {
                    const a = [...answers];
                    a[step] = x;
                    set(a);
                    move(step + 1);
                    if (step + 1 === qs.length) track("finder");
                    jump();
                  }}
                >
                  {x}
                  <ArrowRight />
                </button>
              ))}
            </div>
            {(step > 0 || !specific) && (
              <button
                className="textlink"
                onClick={() => {
                  if (step) move(step - 1);
                  else restart();
                  jump();
                }}
              >
                <ChevronLeft />
                Back
              </button>
            )}
          </>
        ) : (
          <div className="result">
            <h3>Your preparation checklist</h3>
            <p style={{ whiteSpace: "pre-line" }}>{summary}</p>
            <List items={list} />
            {question && <p>Ask us about this — {question}</p>}
            <Go kind="textlink" to={pathFor(chosen)}>
              Explore {current.title}
            </Go>
            <div className="actions">
              <Whats
                phone={phone}
                label="Discuss on WhatsApp"
                msg={
                  "Hello Mohanraj & Co., could you help with this requirement?\n" +
                  summary
                }
              />
              <a
                className="btn"
                href="#enquire"
                onClick={() =>
                  window.dispatchEvent(
                    new CustomEvent("requirement", {
                      detail: { summary, chosen },
                    }),
                  )
                }
              >
                Request a callback
              </a>
            </div>
            <div className="actions tools">
              <button onClick={() => window.print()}>
                <Printer />
                Print
              </button>
              <a
                download="preparation.txt"
                href={
                  "data:text/plain;charset=utf-8," + encodeURIComponent(text)
                }
              >
                <Download />
                Download
              </a>
              <button
                onClick={() => {
                  move(0);
                  jump();
                }}
              >
                Edit my answers
              </button>
              <button onClick={restart}>Start again</button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
export function Consult({
  site,
  active,
}: {
  site: { config: Config; services: Option[] };
  active?: Option;
}) {
  const { config: c, services } = site,
    [selected, select] = useState(active?.slug || ""),
    [msg, setMsg] = useState(""),
    [err, errors] = useState<Record<string, string>>({}),
    [state, set] = useState(""),
    [id, save] = useState(""),
    key = useRef(""),
    started = useRef(false);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    function fill(e: Event) {
      const { summary, chosen } = (e as CustomEvent).detail;
      select(chosen);
      setMsg(summary);
      save("");
      set("");
      errors({});
      key.current = "";
    }
    window.addEventListener("requirement", fill);
    return () => window.removeEventListener("requirement", fill);
  }, []);
  function invalid(issues: { path: PropertyKey[]; message: string }[]) {
    const obj: Record<string, string> = {};
    for (const i of issues) obj[String(i.path[0])] = i.message;
    errors(obj);
    requestAnimationFrame(() =>
      ref.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus(),
    );
  }
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state === "sending") return;
    const data = {
      ...Object.fromEntries(new FormData(e.currentTarget)),
      key: (key.current ||= crypto.randomUUID()),
    };
    set("sending");
    let schema: typeof import("../lib/validation");
    try {
      schema = await import("../lib/validation");
    } catch {
      set("Unable to load validation. Please retry.");
      return;
    }
    const result = schema.enquiry.safeParse(data);
    if (!result.success) {
      set("");
      invalid(result.error.issues);
      return;
    }
    errors({});
    set("sending");
    try {
      const r = await fetch("/api/enquiry/", {
        method: "POST",
        body: JSON.stringify(data),
        headers: { "Content-Type": "application/json" },
      });
      const j = await r.json();
      if (r.ok && j.id) {
        save(j.id);
        track("success");
        requestAnimationFrame(() =>
          document.querySelector<HTMLElement>(".success")?.focus(),
        );
      } else set(j.error || "Unable to save. Please retry.");
    } catch {
      set("Connection interrupted. Please retry.");
    }
  }
  const field = (n: string, t: string, node: React.ReactNode) => (
    <label>
      {t}
      {node}
      {err[n] && (
        <span role="alert" id={n + "-error"}>
          {err[n]}
        </span>
      )}
    </label>
  );
  function attrs(name: string) {
    return {
      name,
      "aria-invalid": !!err[name],
      "aria-describedby": err[name] ? name + "-error" : undefined,
    };
  }
  return (
    <section id="enquire" className="consult tint">
      <div className="wrap space split">
        <div>
          <div className="eyebrow">Online consultation</div>
          <h2>
            Let’s discuss your <em>requirements.</em>
          </h2>
          <p>{c.consultation}</p>
          <Whats
            phone={c.phone}
            msg={services.find((s) => s.slug === selected)?.wa}
          />
        </div>
        {id ? (
          <div className="success" tabIndex={-1} role="status">
            <img src="/assets/brand/mr.webp" width="94" alt="MR" />
            <h3>Thank you for contacting Mohanraj &amp; Co.</h3>
            <p>Your enquiry has been received.</p>
            <p>
              Reference <strong>{id}</strong>
            </p>
            <Whats
              phone={c.phone}
              label="Continue on WhatsApp"
              msg={
                "Hello Mohanraj & Co., I would like to follow up on my website enquiry."
              }
            />
          </div>
        ) : (
          <form
            ref={ref}
            onSubmit={submit}
            noValidate
            onChange={() => {
              if (!started.current) {
                started.current = true;
                track("start");
                void import("../lib/validation").catch(() => {});
              }
              key.current = "";
            }}
          >
            <div className="two">
              {field(
                "name",
                "Full name *",
                <input
                  {...attrs("name")}
                  required
                  autoComplete="name"
                  maxLength={90}
                />,
              )}
              {field(
                "phone",
                "Mobile number *",
                <input
                  {...attrs("phone")}
                  required
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="+91"
                  maxLength={22}
                />,
              )}
            </div>
            {field(
              "service",
              "Service required *",
              <select
                {...attrs("service")}
                required
                value={selected}
                onChange={(e) => select(e.target.value)}
              >
                <option value="">Select a service</option>
                {services.map((s) => (
                  <option value={s.slug} key={s.slug}>
                    {s.title}
                  </option>
                ))}
                <option value="general">Help me decide</option>
              </select>,
            )}
            <div className="two">
              {field(
                "email",
                "Email address",
                <input type="email" autoComplete="email" {...attrs("email")} />,
              )}
              {field(
                "method",
                "Preferred contact",
                <select name="method">
                  {["Any", "Phone", "WhatsApp", "Email"].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>,
              )}
            </div>
            {field(
              "message",
              "Short message",
              <textarea
                {...attrs("message")}
                value={msg}
                onChange={(e) => setMsg(e.target.value)}
                maxLength={700}
                rows={msg.includes("\n") ? 6 : 3}
              />,
            )}
            <small>
              Leave out ID numbers, passwords, OTPs, PINs, financial details and
              tax documents.
            </small>
            <input
              name="company_url"
              hidden
              tabIndex={-1}
              autoComplete="off"
              aria-label="Leave empty"
            />
            <label className="consent">
              <input type="checkbox" {...attrs("consent")} required />I agree to
              Mohanraj &amp; Co. using these details to contact me about this
              enquiry. *
            </label>
            {err.consent && (
              <span role="alert" id="consent-error">
                {err.consent}
              </span>
            )}
            <a href="/privacy/" target="_blank">
              Privacy policy
            </a>
            {state && state !== "sending" && <span role="alert">{state}</span>}
            <button className="btn" disabled={state === "sending"}>
              {state === "sending"
                ? "Sending…"
                : state
                  ? "Retry"
                  : "Request Consultation"}
              <ArrowRight />
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
