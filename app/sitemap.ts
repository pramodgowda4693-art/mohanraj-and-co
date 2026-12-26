import { publicContent } from "../lib/db";
import { domain, pathFor, articlePath } from "../lib/model";
export const dynamic = "force-dynamic";
export default async function sitemap() {
  const s = await publicContent();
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
