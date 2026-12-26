"use client";
import { useState, useEffect } from "react";
import { articlePath, chat, domain } from "../lib/model";
import { Go, Photo, WA } from "./ui";
type Card = {
  slug: string;
  title: string;
  description: string;
  image: string;
  time: number;
  category: string;
};
export function Library({ cards }: { cards: Card[] }) {
  const [q, search] = useState(""),
    [topic, choose] = useState("");
  const results = cards.filter(
    (c) =>
      (!topic || topic === c.category) &&
      (c.title + " " + c.description + " " + c.category)
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  );
  return (
    <section className="wrap space">
      <div className="eyebrow">Practical guides</div>
      <h1>
        Knowledge <em>Centre</em>
      </h1>
      <div className="two search">
        <input
          aria-label="Search guides"
          placeholder="Search articles"
          type="search"
          value={q}
          onChange={(e) => search(e.target.value)}
        />
        <select
          aria-label="Filter by topic"
          value={topic}
          onChange={(e) => choose(e.target.value)}
        >
          <option value="">All topics</option>
          {Array.from(new Set(cards.map((c) => c.category))).map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </div>
      {!results.length && (
        <p role="status">
          No articles match. Try another topic or a shorter search.
        </p>
      )}
      {results.map((c, i) => (
        <article key={c.slug} className={i ? "story" : "story lead"}>
          {i === 0 && <Photo src={c.image} priority />}
          <div>
            <small>
              {!i && !q && !topic ? "Featured · " : ""}
              {c.category} · {c.time} min read
            </small>
            <h2>
              <a href={articlePath(c.slug)}>{c.title}</a>
            </h2>
            <p>{c.description}</p>
            <Go kind="textlink" to={articlePath(c.slug)}>
              Read guide
            </Go>
          </div>
        </article>
      ))}
    </section>
  );
}
export function Sharing({ path, phone }: { path: string; phone: string }) {
  const [copied, set] = useState(false),
    [progress, update] = useState(0);
  useEffect(() => {
    function read() {
      update(
        100 *
          Math.min(
            1,
            scrollY /
              Math.max(
                1,
                (document.querySelector("article")?.getBoundingClientRect()
                  .bottom || 0) +
                  scrollY -
                  innerHeight,
              ),
          ),
      );
    }
    read();
    addEventListener("scroll", read, { passive: true });
    return () => removeEventListener("scroll", read);
  }, []);
  return (
    <div className="actions">
      <div className="reading" style={{ width: progress + "%" }} />
      <button
        className="textlink"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(domain + path);
            set(true);
          } catch {
            prompt("Copy article URL", domain + path);
          }
        }}
      >
        {copied ? "Copied" : "Copy article link"}
      </button>
      <a
        className="textlink"
        target="_blank"
        rel="noreferrer"
        href={"https://wa.me/?text=" + encodeURIComponent(domain + path)}
      >
        <WA />
        Share article
      </a>
    </div>
  );
}
