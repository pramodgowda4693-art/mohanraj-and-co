"use client";
import { useState } from "react";
import { pathFor } from "../lib/model";
import { Go, Questions } from "./ui";

type FaqGroup = {
  slug: string;
  title: string;
  description: string;
  faq: string[][];
};

export function FaqDirectory({ groups }: { groups: FaqGroup[] }) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState("");

  const q = query.trim().toLowerCase();
  const filtered = groups
    .filter((g) => !selected || g.slug === selected)
    .map((g) => ({
      ...g,
      faq: q
        ? g.faq.filter(
            ([question, answer]) =>
              (question + " " + answer + " " + g.title)
                .toLowerCase()
                .includes(q),
          )
        : g.faq,
    }))
    .filter((g) => g.faq.length > 0);

  return (
    <section className="wrap space faqDirectory">
      <div className="eyebrow">All Services</div>
      <h1>
        Frequently Asked <em>Questions</em>
      </h1>
      <p>
        Find clear answers covering all our services — Digital Signature
        Certificates, Company Registration &amp; Startup India, GST, Income Tax
        Filing, FSSAI, Shops &amp; Establishments, Trademark Registration and
        Bengaluru Trade Licence.
      </p>

      <div className="two search">
        <input
          aria-label="Search FAQs"
          placeholder="Search questions across all services..."
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select
          aria-label="Filter by service"
          value={selected}
          onChange={(e) => setSelected(e.target.value)}
        >
          <option value="">All services</option>
          {groups.map((g) => (
            <option key={g.slug} value={g.slug}>
              {g.title}
            </option>
          ))}
        </select>
      </div>

      <div className="faqChips" role="group" aria-label="Quick service filter">
        <button
          type="button"
          className={!selected ? "active" : ""}
          onClick={() => setSelected("")}
        >
          All Services
        </button>
        {groups.map((g) => (
          <button
            type="button"
            key={g.slug}
            className={selected === g.slug ? "active" : ""}
            onClick={() => setSelected(g.slug)}
          >
            {g.title}
          </button>
        ))}
      </div>

      {!filtered.length && (
        <p role="status">
          No questions match your search. Try another keyword or select All
          services.
        </p>
      )}

      {filtered.map((g) => (
        <div className="faqSectionBox" key={g.slug} id={g.slug}>
          <div className="faqGroupHead">
            <div>
              <h2>{g.title}</h2>
              <p>{g.description}</p>
            </div>
            <Go to={pathFor(g.slug)} kind="textlink">
              Explore service
            </Go>
          </div>
          <Questions items={g.faq} />
        </div>
      ))}
    </section>
  );
}
