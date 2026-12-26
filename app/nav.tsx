"use client";
import { useRef, useEffect, useState } from "react";
import { Menu, X, Phone, ChevronDown, Mail, ArrowUpRight } from "lucide-react";
import {
  type Option,
  chat,
  phoneText,
  pathFor,
  dsc,
  company,
  gst,
} from "../lib/model";
import { Logo, WA, Whats, Go } from "./ui";
export function track(event: string) {
  try {
    if (localStorage.getItem("mr-metrics") === "yes")
      fetch("/api/event/", {
        method: "POST",
        body: JSON.stringify({ event }),
        headers: { "Content-Type": "application/json" },
        keepalive: true,
      }).catch(() => {});
  } catch {}
}
export function Preferences() {
  const [state, set] = useState("off");
  useEffect(() => {
    try {
      if (localStorage.getItem("mr-metrics") === "yes") set("on");
    } catch {}
  }, []);
  return (
    <div>
      <p>Optional anonymous counts are {state}.</p>
      <button
        className="btn"
        onClick={() => {
          try {
            localStorage.setItem("mr-metrics", state === "on" ? "no" : "yes");
            set(state === "on" ? "off" : "on");
          } catch {
            set("unavailable");
          }
        }}
      >
        {state === "on" ? "Disable" : "Allow"} anonymous counts
      </button>
    </div>
  );
}
export function Header({
  phone,
  options,
  path,
  active,
}: {
  phone: string;
  options: Option[];
  path: string;
  active?: Option;
}) {
  const [open, set] = useState(false),
    drawer = useRef<HTMLDialogElement>(null),
    toggle = useRef<HTMLButtonElement>(null),
    area = useRef<HTMLDivElement>(null);
  const groups: [string, string[][]][] = [
    [
      "Digital signatures",
      [
        "New DSC Application",
        "DSC Renewal",
        "Individual DSC",
        "Organisation DSC",
        "DSC for Tenders",
      ].map((title, i) => [
        title,
        dsc,
        ["#section-6", "#section-7", "#section-2", "#section-2", "#section-5"][
          i
        ],
      ]),
    ],
    [
      "Business registration",
      [
        ["Company Registration", company],
        ["Business Structure Guidance", company, "#comparison"],
      ],
    ],
    [
      "Taxation",
      [
        ["GST Registration", gst],
        ["GST Filing", gst, "#section-3"],
        ["Income Tax Filing", "income-tax-filing"],
      ],
    ],
    [
      "Licences & compliance",
      options
        .filter(
          (o) => ![dsc, company, gst, "income-tax-filing"].includes(o.slug),
        )
        .map((o) => [o.title, o.slug]),
    ],
  ];
  const nav = [
    ["Home", "/"],
    ["About Us", "/about/"],
    ["Services", "/services/"],
    ["Knowledge Centre", "/knowledge-centre/"],
    ["Contact", "/contact/"],
  ];
  useEffect(() => {
    if (active) track("service");
    function key(e: KeyboardEvent) {
      if (
        e.key === "Escape" &&
        area.current?.contains(document.activeElement)
      ) {
        set(false);
        toggle.current?.focus();
      }
    }
    function click(e: Event) {
      const el = e.target as Element;
      if (!area.current?.contains(el)) set(false);
      const link = el.closest("a");
      if (link) {
        drawer.current?.close();
        set(false);
        if (link.href.startsWith("tel:")) track("phone");
        if (link.href.startsWith("https://wa.me/")) track("whatsapp");
      }
    }
    function scroll() {
      document.body.classList.toggle("scrolled", scrollY > 6);
      const rail = document.querySelector(".rail");
      const hidden = [
        ...document.querySelectorAll("footer,.consult form,.consult .success"),
      ].some((e) => {
        const r = e.getBoundingClientRect();
        return r.top < innerHeight && r.bottom > 0;
      });
      rail?.toggleAttribute("hidden", hidden);
    }
    function fallback(event: Event) {
      const el = event.target;
      if (el instanceof HTMLImageElement) {
        el.style.visibility = "hidden";
        if (el.classList.contains("photo")) el.hidden = true;
      }
    }
    document.addEventListener("error", fallback, true);
    for (const img of Array.from(document.images)) {
      if (img.complete && !img.naturalWidth)
        img.dispatchEvent(new Event("error"));
    }
    const io = new IntersectionObserver((es) =>
      es.forEach((e) => {
        if (e.isIntersecting) e.target.classList.add("seen");
      }),
    );
    document
      .querySelectorAll(".timeline,.reveal")
      .forEach((e) => io.observe(e));
    scroll();
    document.addEventListener("click", click);
    document.addEventListener("keydown", key);
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", scroll);
    return () => {
      io.disconnect();
      document.removeEventListener("error", fallback, true);
      document.removeEventListener("click", click);
      document.removeEventListener("keydown", key);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", scroll);
    };
  }, [active]);
  function links(mobile = false) {
    return groups.map(([name, rows]) => {
      const list = rows
        .filter(([, s]) => options.some((o) => o.slug === s))
        .map(([title, s, h]) => (
          <a href={pathFor(s) + (h || "")} key={title}>
            {title}
          </a>
        ));
      if (!list.length) return null;
      return mobile ? (
        <details key={name}>
          <summary>
            {name}
            <ChevronDown />
          </summary>
          {list}
        </details>
      ) : (
        <div key={name}>
          <strong>{name}</strong>
          {list}
        </div>
      );
    });
  }
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header>
        <div className="wrap head">
          <Logo />
          <nav aria-label="Main">
            {nav.map(([name, url]) =>
              name === "Services" ? (
                <div
                  ref={area}
                  className="navgroup"
                  key={name}
                  onBlur={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget)) set(false);
                  }}
                >
                  <button
                    ref={toggle}
                    aria-expanded={open}
                    className={path.startsWith(url) ? "current" : ""}
                    onClick={() => set(!open)}
                  >
                    {name}
                    <ChevronDown size={15} />
                  </button>
                  {open && (
                    <div className="mega">
                      <div className="wrap">
                        {links()}
                        <div className="feature">
                          <Go to="/services/" kind="textlink">
                            All services
                          </Go>
                          {options.some((o) => o.slug === dsc) && (
                            <Go to={pathFor(dsc) + "#finder"} kind="textlink">
                              Find your DSC requirements
                            </Go>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <a
                  key={name}
                  href={url}
                  aria-current={path === url ? "page" : undefined}
                >
                  {name}
                </a>
              ),
            )}
          </nav>
          <div className="headActions">
            <a
              className="call"
              aria-label="Call Mohanraj & Co."
              href={"tel:+91" + phone}
            >
              <Phone />
            </a>
            <a className="btn" href="/contact/#enquire">
              Request Consultation <ArrowUpRight />
            </a>
            <button
              className="menu"
              aria-label="Open navigation"
              onClick={() => drawer.current?.showModal()}
            >
              <Menu />
            </button>
          </div>
        </div>
      </header>
      <dialog ref={drawer} aria-label="Navigation">
        <div className="drawerHead">
          <Logo />
          <button
            aria-label="Close navigation"
            onClick={() => drawer.current?.close()}
          >
            <X />
          </button>
        </div>
        {nav.map(([n, u]) => (
          <a key={n} href={u}>
            {n}
          </a>
        ))}
        {links(true)}
        <a href={"tel:+91" + phone}>
          <Phone />
          {phoneText(phone)}
        </a>
        <Whats phone={phone} />
        <Go to="/contact/#enquire">Request Consultation</Go>
      </dialog>
      <div className="rail">
        <a href={chat(phone, active?.wa)} target="_blank" rel="noreferrer">
          <WA /> WhatsApp
        </a>
        <a href={"tel:+91" + phone}>
          <Phone /> Call
        </a>
        <a
          href={
            active || path === "/" || path === "/contact/"
              ? "#enquire"
              : "/contact/#enquire"
          }
        >
          <Mail /> Enquire
        </a>
      </div>
    </>
  );
}
