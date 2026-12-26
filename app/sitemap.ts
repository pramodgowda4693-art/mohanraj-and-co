import { content } from "../lib/db";
import { domain, pathFor, articlePath } from "../lib/model";
export const dynamic = "force-dynamic";
export default function sitemap() {
  const s = content();
  return [
    "/",
    "/services/",
    "/about/",
    "/knowledge-centre/",
    "/contact/",
    "/terms/",
    "/disclaimer/",
    "/privacy/",
    "/cookies/",
    ...s.services.map((x) => pathFor(x.slug)),
    ...s.articles.map((x) => articlePath(x.slug)),
  ].map((p) => ({ url: domain + p }));
}
