"use client";
import { useState } from "react";
import { ArrowUpRight, Plus, Minus } from "lucide-react";
import { type Entry, pathFor } from "../lib/model";
import { label, Photo, List, Whats, Go } from "./ui";
type Preview = Pick<
  Entry,
  "title" | "slug" | "wa" | "description" | "image" | "check"
>;
export function Discover({
  services,
  phone,
}: {
  services: Preview[];
  phone: string;
}) {
  const [index, set] = useState(0),
    [expanded, show] = useState(-1);
  function panel(s: Preview) {
    return (
      <div className="preview" key={s.slug}>
        <Photo src={s.image} />
        <p>{s.description}</p>
        <strong>What to prepare</strong>
        <List items={s.check.slice(0, 2)} />
        <div className="actions">
          <Go to={pathFor(s.slug)}>View Service</Go>
          <Whats phone={phone} msg={s.wa} label="WhatsApp" />
        </div>
      </div>
    );
  }
  return (
    <div className="discovery">
      <div>
        {services.map((s, i) => (
          <div className="row" key={s.slug}>
            <button
              aria-expanded={expanded === i}
              className={index === i ? "selected" : ""}
              onMouseEnter={() => set(i)}
              onFocus={() => set(i)}
              onClick={() => {
                show(expanded === i ? -1 : i);
                set(i);
              }}
            >
              <small>{label(i)}</small>
              {s.title}
              <ArrowUpRight className="desktop" />
              {expanded === i ? (
                <Minus className="compact" />
              ) : (
                <Plus className="compact" />
              )}
            </button>
            {expanded === i && <div className="compact">{panel(s)}</div>}
            <noscript>
              <a href={pathFor(s.slug)}>Explore {s.title}</a>
            </noscript>
          </div>
        ))}
      </div>
      {services[index] && (
        <div className="desktop">{panel(services[index])}</div>
      )}
    </div>
  );
}
