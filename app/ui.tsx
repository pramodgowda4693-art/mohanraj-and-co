import { ArrowRight, ArrowUpRight, Check, ChevronDown } from "lucide-react";
import { chat, type Entry } from "../lib/model";
export function Logo() {
  return (
    <a href="/" className="logo" aria-label="Mohanraj & Co. home">
      <img alt="" width="74" height="43" src="/assets/brand/mr.webp" />
      <img
        alt="Mohanraj & Co."
        width="175"
        height="38"
        src="/assets/brand/name.webp"
      />
    </a>
  );
}
export function WA() {
  return (
    <svg
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <path
        fillRule="evenodd"
        d="M12 1a10.9 10.9 0 0 0-9.5 16.2L1 23l5.9-1.55A10.95 10.95 0 1 0 12 1Zm0 1.9a9.05 9.05 0 1 1-4.55 16.87l-.34-.2-3.47.9.93-3.38-.23-.37A9.05 9.05 0 0 1 12 2.9Z"
      />
      <path d="M8.7 6.6c-.4 0-.76.06-1.05.38-1 1.1-1.48 2.3-.42 4.4 1.43 2.62 3.87 4.93 6.94 5.7 1.52.38 3.5-.37 3.62-2.24.02-.4-.15-.53-.46-.7l-2.18-1.03c-.33-.14-.52-.1-.72.15l-.94 1.16c-.2.25-.4.28-.7.14-1.64-.77-2.77-1.76-3.54-3.08-.17-.31-.04-.42.1-.6l.75-.96c.12-.22.13-.4.03-.66l-.94-2.27c-.11-.3-.26-.4-.49-.4Z" />
    </svg>
  );
}
export function Whats({
  phone,
  msg,
  label = "Chat on WhatsApp",
}: {
  phone: string;
  msg?: string;
  label?: string;
}) {
  return (
    <a
      className="btn outline"
      target="_blank"
      rel="noopener noreferrer"
      href={chat(phone, msg)}
    >
      <WA />
      {label}
    </a>
  );
}
export function Go({
  to,
  children,
  kind = "btn",
}: {
  to: string;
  children: React.ReactNode;
  kind?: string;
}) {
  return (
    <a className={kind} href={to}>
      {children}
      {kind === "textlink" ? <ArrowUpRight /> : <ArrowRight />}
    </a>
  );
}
export function Photo({
  src,
  alt = "",
  priority = false,
}: {
  src: string;
  alt?: string;
  priority?: boolean;
}) {
  return (
    <img
      className="photo"
      src={"/assets/" + src + ".webp"}
      alt={alt}
      width="758"
      height="502"
      loading={priority ? "eager" : "lazy"}
    />
  );
}
export function List({ items }: { items: string[] }) {
  return (
    <ul className="checks">
      {items.map((item) => (
        <li key={item}>
          <Check />
          {item}
        </li>
      ))}
    </ul>
  );
}
export function IG() {
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}
export function Questions({ items }: { items: Entry["faq"] }) {
  return (
    <div className="faq">
      {items.map(([q, a]) => (
        <details key={q} className="faq-item">
          <summary>
            <span>{q}</span>
            <ChevronDown />
          </summary>
          <div className="faq-answer">
            <p>{a}</p>
          </div>
        </details>
      ))}
    </div>
  );
}
export function label(i: number) {
  return String(i + 1).padStart(2, "0");
}
