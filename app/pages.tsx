import {
  type Entry,
  type Site,
  display,
  pathFor,
  dsc,
  company,
  articlePath,
  chat,
  phoneText,
  instagram,
} from "../lib/model";
import { sources } from "../lib/services";
import { Phone, MapPin } from "lucide-react";
import { Photo, Go, Whats, Questions, List, IG, WA } from "./ui";
import { Preferences } from "./nav";
import { Sharing } from "./library";
import { Finder, Consult } from "./forms";
import { Steps } from "./home";
export function consultation(site: Site) {
  return { config: site.config, services: site.services.map(display) };
}
export function time(e: Entry) {
  return Math.max(
    1,
    Math.ceil(
      [...e.sections.flat(), ...e.faq.flat(), ...e.check, e.description]
        .join(" ")
        .split(/\s+/).length / 190,
    ),
  );
}
function inlineBold(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) =>
    part.startsWith("**") && part.endsWith("**") ? (
      <strong key={idx}>{part.slice(2, -2)}</strong>
    ) : (
      part
    ),
  );
}
function RichBody({ text }: { text: string }) {
  const blocks = text
    .split(/\n\n+/)
    .map((b) => b.trim())
    .filter(Boolean);
  return (
    <>
      {blocks.map((block, idx) => {
        const lines = block
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean);
        if (lines.length && lines.every((l) => l.startsWith("- "))) {
          return (
            <List
              key={idx}
              items={lines.map((l) => l.slice(2).trim())}
            />
          );
        }
        if (block.startsWith("### ")) {
          return <h3 key={idx}>{block.slice(4)}</h3>;
        }
        if (block.startsWith("**") && block.endsWith("**") && !block.slice(2, -2).includes("**")) {
          return (
            <p key={idx} className="commitmentLine">
              <strong>{block.slice(2, -2)}</strong>
            </p>
          );
        }
        return <p key={idx}>{inlineBold(block)}</p>;
      })}
    </>
  );
}
function sectionAnchor(heading: string): string | undefined {
  const h = heading.toLowerCase();
  if (h.includes("private limited")) return "private-limited-company";
  if (h.includes("one person company") || h.includes("opc"))
    return "one-person-company";
  if (h.includes("limited liability partnership") || h.includes("what is an llp"))
    return "llp";
  if (h.includes("partnership firm")) return "partnership-firm";
  if (h.includes("sole proprietorship")) return "sole-proprietorship";
  if (h.includes("startup india") || h.includes("start up india"))
    return "startup-india";
  if (h.includes("fssai licence renewal")) return "fssai-renewal";
  if (h.includes("fssai licence modification")) return "fssai-modification";
  if (h.includes("trademark objection")) return "trademark-objection";
  if (h.includes("trade licence renewal")) return "bbmp-renewal";
  return undefined;
}
function Comparison() {
  return (
    <div id="comparison">
      <h2>Compare structures</h2>
      <table>
        <thead>
          <tr>
            <th>Structure</th>
            <th>Ownership</th>
            <th>Discuss first</th>
          </tr>
        </thead>
        <tbody>
          {[
            [
              "Private limited",
              "Shareholders",
              "Investment and board decisions",
            ],
            ["OPC", "One member", "Eligibility, nominee and succession"],
            ["LLP", "Partners", "Contributions and agreement"],
            ["Partnership", "Partners", "Authority and personal exposure"],
            [
              "Proprietorship",
              "One owner",
              "Personal responsibility and continuity",
            ],
          ].map((row) => (
            <tr key={row[0]}>
              {row.map((v) => (
                <td key={v}>{v}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export function Detail({
  site,
  e,
  article = false,
}: {
  site: Site;
  e: Entry;
  article?: boolean;
}) {
  const phone = site.config.phone,
    topic = article ? e.topic : e.slug,
    related = site.articles
      .filter((a) => a.slug !== e.slug)
      .sort((a, b) => Number(b.topic === topic) - Number(a.topic === topic))
      .slice(0, 3);
  const links = site.services
    .filter((s) => s.slug !== e.slug)
    .sort((a, b) => Number(b.slug === topic) - Number(a.slug === topic))
    .slice(0, 3);
  return (
    <>
      <article>
        <section className="wrap split pageIntro">
          <div>
            <div className="eyebrow">
              {article
                ? "Knowledge Centre · " + time(e) + " min read"
                : "Online assistance · Bengaluru"}
            </div>
            <h1>{e.title}</h1>
            <p>{e.description}</p>
            {article ? (
              <Sharing path={articlePath(e.slug)} phone={phone} />
            ) : (
              <div className="actions">
                <Go to="#finder">
                  {e.slug === dsc ? "Find your DSC" : "Get my checklist"}
                </Go>
                <Whats phone={phone} msg={e.wa} />
              </div>
            )}
          </div>
          <Photo src={e.image} priority />
        </section>
        {!article && (
          <div className="tint">
            <Finder
              items={[
                {
                  ...display(e),
                  questions: e.questions,
                  check: e.check,
                  faq: e.faq,
                },
              ]}
              phone={phone}
              specific
            />
          </div>
        )}
        <div className="wrap space bodyGrid">
          <aside>
            <div className="eyebrow">On this page</div>
            {e.sections.map(([h], i) => (
              <a key={i} href={"#section-" + (i + 1)}>
                {h}
              </a>
            ))}
            <a href="#prepare">Preparation checklist</a>
            <a href="#questions">Common questions</a>
            {!article && (
              <Go to="#enquire" kind="textlink">
                Request consultation
              </Go>
            )}
          </aside>
          <div className="prose">
            {e.sections.map(([h, p], i) => {
              const anchor = sectionAnchor(h);
              return (
                <section
                  key={h}
                  id={"section-" + (i + 1)}
                >
                  {anchor && <div id={anchor} className="anchorTarget" />}
                  <h2>{h}</h2>
                  <RichBody text={p} />
                  {topic === company && !article && i === 5 && <Comparison />}
                </section>
              );
            })}
            <div className="tint inset" id="prepare">
              <h3>Preparation checklist</h3>
              <List items={e.check} />
            </div>
            <div className="faqSectionBox" id="questions">
              <div className="eyebrow">FAQs</div>
              <h2>
                {topic === company && !article
                  ? "Frequently Asked Questions"
                  : "Common questions"}
              </h2>
              <Questions items={e.faq} />
            </div>
            {sources[topic] && (
              <>
                <h3>Official references</h3>
                {sources[topic].map(([t, url]) => (
                  <div key={t}>
                    <Go to={url} kind="textlink">
                      {t}
                    </Go>
                  </div>
                ))}
              </>
            )}
            <p className="note">
              For general guidance. Check the current authority instructions for
              your circumstances. Illustrative examples do not describe client
              outcomes.
            </p>
          </div>
        </div>
      </article>
      <div className="dark">
        <div className="wrap split space related">
          <div>
            <h3>Related services</h3>
            {links.map((s) => (
              <Go key={s.slug} to={pathFor(s.slug)} kind="textlink">
                {s.title}
              </Go>
            ))}
          </div>
          <div>
            <h3>
              {topic === dsc ? "Further reading" : "Digital signing guides"}
            </h3>
            {related.map((a) => (
              <Go key={a.slug} to={articlePath(a.slug)} kind="textlink">
                {a.title}
              </Go>
            ))}
          </div>
        </div>
      </div>
      <Consult
        site={consultation(site)}
        active={
          article
            ? site.services.filter((s) => s.slug === topic).map(display)[0]
            : display(e)
        }
      />
    </>
  );
}
export function About({ site }: { site: Site }) {
  const c = site.config;
  return (
    <>
      <section className="wrap split pageIntro">
        <div>
          <div className="eyebrow">About Mohanraj &amp; Co.</div>
          <h1>
            Professional Guidance. <em>Trusted Relationships.</em>
          </h1>
          <p>
            Mohanraj &amp; Co is a professional firm focused on audit support,
            taxation, accounting and business compliance services.
          </p>
          <p>
            We work with businesses, entrepreneurs and individuals to simplify
            financial responsibilities and navigate regulatory requirements
            with confidence.
          </p>
          <Go to="/services/">Our services</Go>
        </div>
        <Photo
          src="office"
          alt="Illustrative meeting space in natural light"
          priority
        />
      </section>
      <section className="tint">
        <div className="wrap space">
          <div className="aboutIntro">
            <div>
              <div className="eyebrow">Who We Are</div>
              <h2>
                Service beyond <em>formalities.</em>
              </h2>
            </div>
            <div className="prose">
              <p>
                Mohanraj &amp; Co is a professional firm focused on audit
                support, taxation, accounting and business compliance services.
              </p>
              <p>
                We work with businesses, entrepreneurs and individuals to
                simplify financial responsibilities and navigate regulatory
                requirements with confidence.
              </p>
              <p>
                We believe that professional service goes beyond completing
                formalities. It requires understanding client needs, maintaining
                accuracy, providing practical guidance and building
                relationships based on trust.
              </p>
              <p>
                Our approach is guided by integrity, attention to detail and a
                commitment to delivering dependable professional assistance.
              </p>
            </div>
          </div>
          <div className="missionVision">
            <div className="mvCard">
              <div className="eyebrow">Our Mission</div>
              <p>
                To provide reliable and organised professional services that
                simplify financial and regulatory responsibilities while helping
                businesses and individuals make informed decisions.
              </p>
            </div>
            <div className="mvCard darkCard">
              <div className="eyebrow">Our Vision</div>
              <p>
                To build Mohanraj &amp; Co into a trusted professional services
                firm recognised for integrity, service quality, transparency and
                long-term client relationships.
              </p>
            </div>
          </div>
        </div>
      </section>
      <section className="wrap space">
        <div className="eyebrow">Our Core Values</div>
        <h2>
          What guides our <em>work.</em>
        </h2>
        <div className="valuesGrid">
          {[
            [
              "Integrity",
              "We believe in honesty, transparency and responsible professional conduct.",
            ],
            [
              "Accuracy",
              "We emphasise attention to detail, proper documentation and reliable processes.",
            ],
            [
              "Commitment",
              "We value our clients’ time and strive to provide dependable assistance.",
            ],
            [
              "Confidentiality",
              "We handle client information and documents with care and responsibility.",
            ],
            [
              "Professional Excellence",
              "We continuously strive to improve our knowledge, processes and service standards.",
            ],
          ].map(([h, p], i) => (
            <div className="coreValueCard" key={h}>
              <small>{String(i + 1).padStart(2, "0")}</small>
              <h3>{h}</h3>
              <p>{p}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="tint">
        <div className="wrap space split aboutApproach">
          <div>
            <div className="eyebrow">Our Professional Approach</div>
            <h2>
              Structured for your <em>requirements.</em>
            </h2>
            <p>
              Every client has different requirements. We take a structured
              approach to understanding those requirements and providing suitable
              assistance.
            </p>
            <p>
              Our focus is on clear communication, organised documentation,
              timely follow-up and practical solutions.
            </p>
          </div>
          <div className="whyBox">
            <div className="eyebrow">Why Mohanraj &amp; Co?</div>
            <List
              items={[
                "Client-focused professional assistance.",
                "Clear and practical guidance.",
                "Organised documentation and processes.",
                "Responsive communication.",
                "Responsible handling of client information.",
                "Continued support for business compliance requirements.",
              ]}
            />
          </div>
        </div>
      </section>
      {c.founder && c.photo && c.profile && (
        <section className="wrap space split">
          <img className="photo" src={c.photo} alt={c.founder} />
          <div>
            <small>Founder</small>
            <h2>{c.founder}</h2>
            <p>{c.profile}</p>
          </div>
        </section>
      )}
      <Steps />
      <div className="dark">
        <div className="wrap space split">
          <div>
            <div className="eyebrow">Our Commitment</div>
            <h2>Trust earned through consistent service.</h2>
          </div>
          <div>
            <p>
              We believe that trust is earned through consistent service,
              professional responsibility and transparent communication.
            </p>
            <p>
              At Mohanraj &amp; Co, we aim to be a dependable partner in your
              business journey.
            </p>
            <p className="commitmentSign">
              <strong>MOHANRAJ &amp; CO</strong>
            </p>
            <Go to="/contact/">Discuss your requirements</Go>
          </div>
        </div>
      </div>
    </>
  );
}
export const policies: Record<string, string[][]> = {
  privacy: [
    [
      "Information you choose to share",
      "The enquiry form records your name, mobile, selected service, optional email, contact preference and message, plus a reference, submission time and consent record. Questionnaire answers stay in the page until you choose to use them in a message or submit a callback request. Keep identification numbers, credentials, financial records and documents out of the form.",
    ],
    [
      "Use and access",
      "Mohanraj & Co. uses these details to reply and track follow-up. The protected dashboard stores status, notes and follow-up dates. Authorised administrators can export records. The site stores enquiries in a server database until an administrator removes them. Hosting backups may retain earlier copies. If email alerts are enabled, Resend receives an enquiry reference and the notification address.",
    ],
    [
      "External services",
      "Calling or opening WhatsApp uses your device or another provider. A WhatsApp link sends its prepared text to WhatsApp when opened. You choose whether to send it to the firm. External sites have their own privacy practices.",
    ],
    [
      "Site operation",
      "The server counts requests for abuse prevention using a temporary hashed network identifier when a trusted proxy is configured. Hosting providers may keep access logs. See cookie preferences for optional anonymous counts.",
    ],
    [
      "Your choices",
      "To ask about access, corrections, withdrawal of consent or deletion, contact the firm by phone with your reference. We may need to verify the request and consider any records that must be retained.",
    ],
  ],
  terms: [
    [
      "Using this site",
      "Use this website for lawful enquiries and general information. Submit only details you are authorised to share. Do not interfere with the site or attempt to access another person’s records.",
    ],
    [
      "Engagement and costs",
      "An enquiry or introductory conversation does not appoint the firm or complete a filing. Confirm scope, responsibilities and fees before work starts. Professional work, government charges and third-party costs are separate.",
    ],
    [
      "Your responsibilities",
      "Check the accuracy of information before approving a submission. Monitor official communications and applicable dates. External systems and their availability are controlled by their operators.",
    ],
  ],
  disclaimer: [
    [
      "General information",
      "Guides, examples and checklists are educational. They cannot establish eligibility or provide a legal, tax or investment opinion on your circumstances. Confirm current rules and obtain appropriate advice before acting.",
    ],
    [
      "Decisions and outcomes",
      "Authorities decide registrations, processing and approvals. Licensed Certifying Authorities issue DSCs. Mohanraj & Co. provides application assistance. No particular timing, approval or saving is guaranteed.",
    ],
    [
      "Illustrations",
      "Architectural and workplace images are illustrative. They do not depict the firm’s office, team or clients.",
    ],
  ],
  cookies: [
    [
      "Essential storage",
      "The homepage uses session storage to play the logo animation once per browser session. An administrator who signs in receives an eight-hour authentication cookie. Public browsing does not require an advertising cookie.",
    ],
    [
      "Optional activity counts",
      "If you opt in, this browser stores your preference. The site counts phone and WhatsApp clicks, service visits, form starts, saved enquiries and completed finders by day. Counts contain no form values, answers or visitor identifiers. You can switch off future counts here.",
    ],
  ],
};
export function Legal({
  site,
  page,
  title,
}: {
  site: Site;
  page: string;
  title: string;
}) {
  return (
    <div className="wrap space prose legal">
      <h1>{title}</h1>
      {policies[page].map(([t, p]) => (
        <section key={t}>
          <h2>{t}</h2>
          <p>{p}</p>
        </section>
      ))}
      {page === "cookies" && <Preferences />}
      <Go to="/contact/" kind="textlink">
        Contact Mohanraj &amp; Co.
      </Go>
    </div>
  );
}
export function Footer({ site }: { site: Site }) {
  const c = site.config;
  return (
    <footer className="dark">
      <div className="wrap">
        <div className="foot">
          <div className="footBrand">
            <a href="/" className="footLogo">
              <img
                alt="Mohanraj & Co. — Integrity. Insight. Excellence."
                width="200"
                height="136"
                src="/assets/brand/full.webp"
              />
            </a>
            <div className="footTag">
              Audit <b>•</b> Taxation <b>•</b> Compliance <b>•</b> Advisory
            </div>
            <p className="footBlurb">
              Dependable professional guidance for businesses, entrepreneurs and
              individuals across India.
            </p>
          </div>
          <div className="footCol">
            <strong>Explore</strong>
            <a href="/about/">About Us</a>
            <a href="/services/">Services</a>
            <a href="/knowledge-centre/">Knowledge Centre</a>
            <a href="/contact/">Contact</a>
          </div>
          <div className="footCol">
            <strong>Services</strong>
            {site.services.slice(0, 4).map((s) => (
              <a key={s.slug} href={pathFor(s.slug)}>
                {s.title}
              </a>
            ))}
          </div>
          <div className="footCol footContact">
            <strong>Get in touch</strong>
            <div className="footInfo">
              <MapPin aria-hidden />
              <span>{c.location}</span>
            </div>
            <a href={"tel:+91" + c.phone}>
              <Phone aria-hidden />
              <span>{phoneText(c.phone)}</span>
            </a>
            <a href={chat(c.phone)} target="_blank" rel="noopener noreferrer">
              <WA />
              <span>WhatsApp</span>
            </a>
            <a
              href={instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="footSocial"
            >
              <IG />
              <span>Instagram (@mohan_raj_co)</span>
            </a>
          </div>
        </div>
        <div className="fine">
          <span className="fineCopy">
            © 2026 Mohanraj &amp; Co. All rights reserved.
          </span>
          <div className="fineLinks">
            <a href="/privacy/">Privacy Policy</a>
            <a href="/terms/">Terms of Use</a>
            <a href="/disclaimer/">Professional Disclaimer</a>
            <a href="/cookies/">Cookie preferences</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
