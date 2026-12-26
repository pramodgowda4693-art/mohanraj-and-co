import { ArrowDown, ArrowRight, FileSignature, Compass } from "lucide-react";
import { type Site, pathFor, dsc, display, chat } from "../lib/model";
import { Photo, Go, label, WA, Questions } from "./ui";
import { Discover } from "./discover";
import { Consult, Finder } from "./forms";
export function ServiceIndex({
  site,
  standalone = false,
}: {
  site: Site;
  standalone?: boolean;
}) {
  const H = standalone ? "h1" : "h2";
  return (
    <section className="wrap space" id="services">
      <div className="eyebrow">Our services</div>
      <div className="sectionhead">
        <H>
          What can we help you <em>with?</em>
        </H>
        <a href="#finder" className="textlink">
          <Compass />
          Find the right service
          <ArrowRight />
        </a>
      </div>
      <Discover
        services={site.services.map((s) => ({
          ...display(s),
          image: s.image,
          description: s.description,
          check: s.check,
        }))}
        phone={site.config.phone}
      />
    </section>
  );
}
export function Steps() {
  return (
    <section className="wrap space">
      <div className="eyebrow">How it works</div>
      <h2>
        From first call to <em>follow-up.</em>
      </h2>
      <ol className="timeline">
        {[
          "Tell us what you need.",
          "Discuss your situation online.",
          "Get a preparation checklist.",
          "Agree on scope and fees.",
          "Work through the process together.",
          "Review the outcome and next steps.",
        ].map((t, i) => (
          <li key={t}>
            <small>{label(i)}</small>
            {t}
          </li>
        ))}
      </ol>
      <p>
        We assist with the agreed work. Government departments and issuing
        authorities make the final decisions.
      </p>
    </section>
  );
}
export function BusinessFinder({ site }: { site: Site }) {
  return (
    <Finder
      phone={site.config.phone}
      items={site.services.map((s) => ({
        ...display(s),
        check: s.check,
        faq: s.faq.slice(0, 1),
        questions: s.questions,
      }))}
    />
  );
}
export function Home({ site }: { site: Site }) {
  const { config: c, services } = site,
    flag = services.find((s) => s.slug === dsc);
  return (
    <>
      <div suppressHydrationWarning className="intro" aria-hidden>
        <img width="300" height="204" alt="" src="/assets/brand/full.webp" />
        <svg viewBox="0 0 300 204">
          <path d="M83 128 Q124 84 202 60 Q255 18 195 7" />
        </svg>
      </div>
      <script
        dangerouslySetInnerHTML={{
          __html:
            "try{if(!location.hash&&!sessionStorage.mrVisit&&!matchMedia('(prefers-reduced-motion:reduce)').matches){sessionStorage.mrVisit='1';document.querySelector('.intro').classList.add('play')}}catch{}",
        }}
      />
      <section className="hero">
        <div className="architecture">
          <picture>
            <source
              media="(max-width:760px)"
              type="image/avif"
              srcSet="/assets/facade.avif"
            />
            <img
              src="/assets/hero1280.webp"
              srcSet="/assets/hero720.webp 720w, /assets/hero1280.webp 1280w"
              sizes="(max-width: 760px) 100vw, 53vw"
              alt="Curved glass façade in warm evening light"
              fetchPriority="high"
              width="1280"
              height="1280"
            />
          </picture>
          <svg
            viewBox="0 0 1000 1000"
            preserveAspectRatio="none"
            className="curve"
            aria-hidden
          >
            <path
              fill="var(--porcelain)"
              d="M0 0H410 C239 278 367 748 0 1000Z"
            />
            <path className="sweep" d="M-60 1010 C380 788 162 320 460 -10" />
          </svg>
          <svg
            viewBox="0 0 400 70"
            preserveAspectRatio="none"
            className="wave"
            aria-hidden
          >
            <path fill="var(--porcelain)" d="M0 0H400V6Q206 80 0 37Z" />
            <path className="sweep" d="M-10 33Q204 99 410 4" />
          </svg>
        </div>
        <div className="wrap heroInside">
          <div className="eyebrow">
            Taxation <b>·</b> Registration <b>·</b> Compliance
          </div>
          <h1>
            {c.headline} <em>{c.accent}</em>
          </h1>
          <p>{c.intro}</p>
          <div className="actions">
            <Go to="#enquire">
              <span className="wideLabel">Request a Consultation</span>
              <span className="shortLabel">Consult us</span>
            </Go>
            <a
              href={chat(c.phone)}
              className="btn outline"
              target="_blank"
              rel="noreferrer"
            >
              <WA />
              <span className="wideLabel">Chat on WhatsApp</span>
              <span className="shortLabel">WhatsApp</span>
            </a>
          </div>
          {flag && (
            <a className="dscPrompt" href={pathFor(dsc)}>
              <FileSignature />
              <span>
                Need a Digital Signature Certificate?{" "}
                <strong>
                  Explore DSC assistance <ArrowRight />
                </strong>
              </span>
            </a>
          )}
        </div>
        <a href="#services" className="down" aria-label="Scroll to services">
          <ArrowDown />
        </a>
      </section>
      <ServiceIndex site={site} />
      {flag && (
        <section className="dark">
          <div className="wrap split space">
            <Photo src="token" alt="USB signing token on a leather desk pad" />
            <div>
              <div className="eyebrow">Digital signatures</div>
              <h2>
                Your digital signature.
                <br />
                <em>Your next business step.</em>
              </h2>
              <p>
                Signing a company filing, submitting a bid or renewing an
                expiring certificate? We help you prepare for verification with
                a licensed Certifying Authority, which issues the DSC.
              </p>
              <div className="actions">
                <Go to={pathFor(dsc) + "#finder"}>Check DSC requirements</Go>
                <Go to={pathFor(dsc)} kind="textlink">
                  DSC guide
                </Go>
              </div>
            </div>
          </div>
        </section>
      )}
      <Steps />
      <section className="tint">
        <div className="wrap space split cases">
          <div>
            <div className="eyebrow">Practical examples</div>
            <h2>
              What’s worth checking <em>before you file?</em>
            </h2>
            <p>
              Explore five situations where a short conversation can change what
              you prepare.
            </p>
          </div>
          <Questions
            items={[
              [
                "Two founders plan to raise capital",
                "An informal split may leave voting rights unclear when an investor arrives. Map ownership, contributions and decisions first. We can compare structures with you before you reserve a name.",
              ],
              [
                "A director’s certificate has expired",
                "A token may still appear on the computer after the certificate expires. Check the dates and filing portal now. We can help organise renewal and a test of the replacement.",
              ],
              [
                "A purchase is missing from GST records",
                "Booking an invoice twice to match a statement can distort credit. Compare the supplier reference, period and any credit notes. We can help prepare a reconciliation before you contact the supplier.",
              ],
              [
                "A freelancer also earned a salary",
                "Relying on one employer statement can leave out project income. Match invoices with settlements. We can help separate fees, reimbursements and deductions before filing.",
              ],
              [
                "A home kitchen starts supplying shops",
                "Production and packaging may change the relevant food category. List each site and activity. We can compare the list with FoSCoS before you select a route.",
              ],
            ]}
          />
        </div>
      </section>
      <BusinessFinder site={site} />
      <Consult site={{ config: c, services: services.map(display) }} />
    </>
  );
}
