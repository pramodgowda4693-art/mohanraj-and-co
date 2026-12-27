import { notFound } from "next/navigation";
import { cache } from "react";
import { publicContent } from "../../lib/db";
import { domain, display, phoneText, instagram } from "../../lib/model";
import { Header } from "../nav";
import { Home, ServiceIndex, BusinessFinder } from "../home";
import { Consult } from "../forms";
import { Footer, About, Legal, Detail, time, consultation } from "../pages";
import { Library } from "../library";
import { Go, Whats } from "../ui";
export const dynamic = "force-dynamic";
const siteData = cache(publicContent);
type Props = { params: Promise<{ path?: string[] }> };
const pages: Record<string, string[]> = {
  about: [
    "About Us",
    "Get to know our approach to confidential online consultations and business paperwork from Hebbal Kempapura, Bengaluru.",
  ],
  services: [
    "Services",
    "Compare DSC, business registration, GST, tax filing and licensing assistance. Build a checklist for your business.",
  ],
  "knowledge-centre": [
    "Knowledge Centre",
    "Practical Indian business guides to digital signatures, token security, renewal, online filings and e-tendering.",
  ],
  contact: [
    "Contact",
    "Contact Mohanraj & Co. in Bengaluru by phone or WhatsApp, or request an online consultation from anywhere in India.",
  ],
  privacy: [
    "Privacy Policy",
    "How Mohanraj & Co. stores enquiries, handles follow-ups and responds to privacy requests.",
  ],
  cookies: [
    "Cookie preferences",
    "Choose whether to allow anonymous activity counts on the Mohanraj & Co. website.",
  ],
  terms: [
    "Terms of Use",
    "Terms for using our educational guides and requesting professional assistance.",
  ],
  disclaimer: [
    "Professional Disclaimer",
    "Understand the limitations of our guides, preparation tools and application assistance.",
  ],
};
async function resolve({ params }: Props) {
  const site = await siteData(),
    c = site.config,
    parts = (await params).path || [],
    [page, slug] = parts,
    path = parts.length ? "/" + parts.join("/") + "/" : "/";
  const article = page === "knowledge-centre",
    e = slug
      ? (article ? site.articles : site.services).find((s) => s.slug === slug)
      : undefined;
  if (
    parts.length > 2 ||
    (page && !Object.hasOwn(pages, page)) ||
    (slug && (!e || (!article && page !== "services")))
  )
    notFound();
  const title = e?.title || pages[page]?.[0] || "Home",
    seo = e?.seo || (page ? title + " | Mohanraj & Co." : c.seo),
    description = e?.meta || e?.description || pages[page]?.[1] || c.meta;
  return { site, c, page, path, article, e, title, seo, description };
}
export async function generateMetadata(props: Props) {
  const { path, article, e, seo, description } = await resolve(props);
  return {
    title: seo,
    description,
    alternates: { canonical: domain + path },
    openGraph: {
      title: seo,
      description,
      type: article && e ? "article" : "website",
      url: domain + path,
      locale: "en_IN",
      images: [{ url: domain + "/share.jpg", width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title: seo,
      description,
      images: [domain + "/share.jpg"],
    },
  };
}
export default async function Page(props: Props) {
  const { site, c, page, path, article, e, title, description } =
    await resolve(props);
  const org = {
    "@type": "Organization",
    "@id": domain + "/#firm",
    name: "Mohanraj & Co.",
    url: domain,
    logo: domain + "/assets/brand/full.webp",
    telephone: "+91" + c.phone,
    sameAs: [instagram],
    areaServed: "India",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Bengaluru",
      addressRegion: "Karnataka",
      addressCountry: "IN",
    },
  };
  const crumbs = [
    ["Home", "/"],
    ...(page ? [[pages[page][0], "/" + page + "/"]] : []),
    ...(e ? [[title, path]] : []),
  ];
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      org,
      ...(page
        ? [
            {
              "@type": "BreadcrumbList",
              itemListElement: crumbs.map(([name, p], i) => ({
                "@type": "ListItem",
                position: i + 1,
                name,
                item: domain + p,
              })),
            },
          ]
        : []),
      ...(e
        ? [
            {
              "@type": article ? "Article" : "Service",
              name: title,
              description,
              url: domain + path,
              image: domain + "/assets/" + e.image + ".webp",
              ...(article
                ? { headline: title, publisher: { "@id": org["@id"] } }
                : { provider: { "@id": org["@id"] }, areaServed: "India" }),
            },
          ]
        : []),
    ],
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replaceAll("<", "\\u003c"),
        }}
      />
      <Header
        path={path}
        phone={c.phone}
        options={site.services.map(display)}
        active={e && !article ? display(e) : undefined}
      />
      <main id="main">
        {page && (
          <nav aria-label="Breadcrumb" className="wrap crumbs">
            {crumbs.map(([name, p], i) => (
              <span key={p}>
                {i > 0 && " / "}
                {p === path ? name : <a href={p}>{name}</a>}
              </span>
            ))}
          </nav>
        )}
        {!page ? (
          <Home site={site} />
        ) : e ? (
          <Detail site={site} e={e} article={article} />
        ) : page === "services" ? (
          <>
            <ServiceIndex site={site} standalone />
            <BusinessFinder site={site} />
            <Consult site={consultation(site)} />
          </>
        ) : page === "about" ? (
          <About site={site} />
        ) : page === "contact" ? (
          <>
            <div className="wrap pageIntro">
              <div className="eyebrow">Contact</div>
              <h1>
                Speak with <em>Mohanraj &amp; Co.</em>
              </h1>
              <p>Online across India · {c.location}</p>
              <div className="actions">
                <Go to={"tel:+91" + c.phone}>{phoneText(c.phone)}</Go>
                <Whats phone={c.phone} />
              </div>
            </div>
            <Consult site={consultation(site)} />
          </>
        ) : page === "knowledge-centre" ? (
          <Library
            cards={site.articles.map((a) => ({
              slug: a.slug,
              title: a.title,
              image: a.image,
              description: a.description,
              time: time(a),
              category:
                a.topic === "digital-signature-certificate"
                  ? /tender/i.test(a.title)
                    ? "E-tendering"
                    : /token|problem/i.test(a.title)
                      ? "Tokens & support"
                      : /renewal|application/i.test(a.title)
                        ? "Applications & renewals"
                        : "DSC essentials"
                  : site.services.find((s) => s.slug === a.topic)?.title ||
                    "Business",
            }))}
          />
        ) : (
          <Legal site={site} page={page} title={title} />
        )}
      </main>
      <Footer site={site} />
    </>
  );
}
