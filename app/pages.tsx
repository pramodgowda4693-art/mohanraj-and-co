import {
  type Entry,
  type Site,
  display,
  pathFor,
  dsc,
  company,
  gst,
  articlePath,
  chat,
  phoneText,
} from "../lib/model";
import { sources } from "../lib/services";
import { Photo, Go, Whats, Questions, List, label } from "./ui";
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
            {e.sections.map(([h, p], i) => (
              <section key={h} id={"section-" + (i + 1)}>
                <h2>{h}</h2>
                <p>{p}</p>
                {topic === company && !article && i === 2 && <Comparison />}
              </section>
            ))}
            <div className="tint inset" id="prepare">
              <h3>Preparation checklist</h3>
              <List items={e.check} />
            </div>
            <h2 id="questions">Common questions</h2>
            <Questions items={e.faq} />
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
            The people behind your <em>business paperwork.</em>
          </h1>
          <p>
            Based in Hebbal Kempapura, Bengaluru, we help individuals,
            entrepreneurs and businesses across India with digital signatures,
            registration, taxation and compliance.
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
          <div className="eyebrow">Our approach</div>
          {[
            [
              "Integrity.",
              "We explain what the work includes, what it costs and which decisions rest with an authority. For a DSC application, that starts with identifying the licensed issuer.",
              "token",
            ],
            [
              "Insight.",
              "We start with the decision behind the form. A founder comparing structures needs to talk about ownership and investment before choosing a name.",
              "office",
            ],
            [
              "Excellence.",
              "We organise the details that matter after submission too. Keep the acknowledgement, check the issued record and identify the next review date.",
              "tax",
            ],
          ].map(([h, p, img], i) => (
            <div className="value" key={h}>
              <small>{label(i)}</small>
              <h2>{h}</h2>
              <p>{p}</p>
              <Photo src={img} />
            </div>
          ))}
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
          <h2>Confidentiality starts with the first call.</h2>
          <div>
            <p>
              Tell us the type of work and any practical constraints. Keep
              documents and credentials private. If evidence is needed later,
              agree on the purpose and appropriate channel first.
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
          <a href="/">
            <img
              alt="Mohanraj & Co. — Integrity. Insight. Excellence."
              width="210"
              height="143"
              src="/assets/brand/full.webp"
            />
          </a>
          <div>
            <strong>Explore</strong>
            <a href="/about/">About Us</a>
            <a href="/services/">Services</a>
            <a href="/knowledge-centre/">Knowledge Centre</a>
            <a href="/contact/">Contact</a>
          </div>
          <div>
            <strong>Services</strong>
            {site.services.slice(0, 4).map((s) => (
              <a key={s.slug} href={pathFor(s.slug)}>
                {s.title}
              </a>
            ))}
          </div>
          <div>
            <strong>Get in touch</strong>
            <p>{c.location}</p>
            <a href={"tel:+91" + c.phone}>{phoneText(c.phone)}</a>
            <a href={chat(c.phone)}>WhatsApp</a>
          </div>
        </div>
        <div className="fine">
          © Mohanraj &amp; Co.<a href="/privacy/">Privacy Policy</a>
          <a href="/terms/">Terms of Use</a>
          <a href="/disclaimer/">Professional Disclaimer</a>
          <a href="/cookies/">Cookie preferences</a>
        </div>
      </div>
    </footer>
  );
}
