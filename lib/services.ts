import {
  entry,
  split,
  pairs,
  dsc,
  company,
  gst,
  type Config,
  type Entry,
} from "./model";
export const config: Config = {
  phone: "9900714101",
  location: "Hebbal Kempapura, Bengaluru, Karnataka 560024, India",
  consultation:
    "Initial consultations are online. We confirm professional fees, government charges and third-party costs separately before work begins.",
  headline: "Business essentials, handled",
  accent: "with precision.",
  intro:
    "From digital signatures and business registration to GST and income tax filing, get professional guidance from Bengaluru, wherever you are in India.",
  seo: "Mohanraj & Co. | Digital Signatures, Registration & Tax in Bengaluru",
  meta: "Online assistance from Hebbal Kempapura, Bengaluru for DSC applications and renewals, company registration, GST, income tax filing and licences across India.",
  founder: "",
  profile: "",
  photo: "",
};
export const sources: Record<string, string[][]> = {
  [dsc]: [
    [
      "Controller of Certifying Authorities · Obtaining a DSC",
      "https://www.cca.gov.in/index.php/digital_signature.html",
    ],
    [
      "CCA · Organisational signatories",
      "https://www.cca.gov.in/dsc_organisational.html",
    ],
    [
      "Income Tax · Register a DSC",
      "https://www.incometax.gov.in/iec/foportal/help/how-to-register-e-filing-dsc",
    ],
    [
      "Government eProcurement · Bidder instructions",
      "https://eprocure.gov.in/eprocure/app?page=HelpForContractors&service=page",
    ],
  ],
  [company]: [
    [
      "Ministry of Corporate Affairs · Incorporation",
      "https://www.mca.gov.in/content/mca/global/en/help-faq/faqs/company-services/incorporation.html",
    ],
  ],
  [gst]: [
    [
      "GST · Normal taxpayer registration",
      "https://tutorial.gst.gov.in/userguide/registration/Apply_for_Registration_Normal_Taxpayer.htm",
    ],
    [
      "GST · GSTR-2B",
      "https://tutorial.gst.gov.in/userguide/returns/FAQ_gstr2b.htm",
    ],
  ],
  "income-tax-filing": [
    [
      "Income Tax Department · Annual Information Statement",
      "https://www.incometax.gov.in/iec/foportal/help/all-topics/e-filing-services/ais-annual-information-statement",
    ],
  ],
  "fssai-registration": [["FSSAI · FoSCoS", "https://foscos.fssai.gov.in/"]],
  "shops-and-establishments": [
    [
      "Government of Karnataka · Seva Sindhu",
      "https://sevasindhu.karnataka.gov.in/",
    ],
  ],
  "trademark-registration": [
    [
      "IP India · Trade mark filing process",
      "https://ipindia.gov.in/application-workflow/trademark-filing-process",
    ],
  ],
  "bengaluru-trade-licence": [
    ["Greater Bengaluru Authority", "https://gba.karnataka.gov.in/"],
  ],
};
export function service(
  slug: string,
  title: string,
  image: string,
  description: string,
  check: string,
  sections: string,
  faq: string,
  questions: string[][],
  wa?: string,
): Entry {
  const e = entry(title, slug);
  return {
    ...e,
    description,
    image,
    published: true,
    check: split(check),
    sections: pairs(sections),
    faq: pairs(faq),
    questions,
    wa: wa || e.wa,
    seo:
      slug === dsc
        ? "Digital Signature Certificate in Bengaluru | Class 3 DSC & Renewal"
        : title + " in Bengaluru | Mohanraj & Co.",
  };
}
import { main } from "./main";
import { other } from "./other";
export const catalogue = [
  ...main(service),
  ...other(service),
  ...split(
    "Accounting and Bookkeeping|Payroll Management|TDS Filing|Professional Tax Services|MSME / Udyam Registration Assistance|Import Export Code Assistance|Partnership Registration|LLP Registration|Startup Compliance|ROC Annual Filing|Financial Statement Preparation|Business Compliance Review|GST Reconciliation|Tax Planning|NRI Taxation|Business Closure Assistance|Corporate Compliance|Audit and Assurance",
  ).map((x) => entry(x)),
];
