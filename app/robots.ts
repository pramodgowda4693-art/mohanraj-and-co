import { domain } from "../lib/model";
export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] },
    sitemap: domain + "/sitemap.xml",
  };
}
