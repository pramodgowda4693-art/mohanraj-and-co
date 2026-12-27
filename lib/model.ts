export const domain = "https://mohanrajandco.com";
export type Entry = {
  slug: string;
  title: string;
  description: string;
  image: string;
  seo: string;
  meta: string;
  published: boolean;
  sections: string[][];
  check: string[];
  faq: string[][];
  topic: string;
  wa: string;
  questions: string[][];
};
export type Config = {
  phone: string;
  location: string;
  consultation: string;
  intro: string;
  headline: string;
  accent: string;
  seo: string;
  meta: string;
  founder: string;
  profile: string;
  photo: string;
};
export type Option = Pick<Entry, "slug" | "title" | "wa">;
export type Site = { config: Config; services: Entry[]; articles: Entry[] };
export const statuses = [
  "New",
  "Contacted",
  "Follow-up",
  "In Progress",
  "Converted",
  "Closed",
];
export type Enquiry = {
  id: string;
  name: string;
  phone: string;
  email: string;
  method: string;
  service: string;
  message: string;
  status: string;
  notes: string;
  follow: string;
  created: string;
};
export const pathFor = (s: string) => "/services/" + s + "/";
export const articlePath = (s: string) => "/knowledge-centre/" + s + "/";
export const instagram =
  "https://www.instagram.com/mohan_raj_co?utm_source=qr&dmpr=bGsyeWkyZjl4dnV5";
export const general =
  "Hello Mohanraj & Co., I came across your website and would like to discuss my business requirements. Could you please assist me?";
export const chat = (phone: string, msg = general) =>
  "https://wa.me/91" + phone + "?text=" + encodeURIComponent(msg);
export const phoneText = (phone: string) =>
  "+91 " + phone.slice(0, 5) + " " + phone.slice(5);
export const dsc = "digital-signature-certificate";
export const company = "company-registration";
export const gst = "gst-registration";
export const display = (s: Entry): Option => ({
  slug: s.slug,
  title: s.title,
  wa: s.wa,
});
export const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
export const split = (s: string) => s.split("|");
export const pairs = (s: string) =>
  split(s)
    .filter(Boolean)
    .map((p) => p.split("~"));
export function entry(title: string, slug = slugify(title)): Entry {
  return {
    title,
    slug,
    description: "",
    image: "office",
    published: false,
    seo: "",
    meta: "",
    check: [],
    faq: [],
    sections: [],
    topic: "",
    wa:
      "Hello Mohanraj & Co., could we discuss " +
      title +
      " and the next steps?",
    questions: [],
  };
}
