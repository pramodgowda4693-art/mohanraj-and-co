import { split, dsc, company, gst } from "./model";
export const main = (s: typeof import("./services").service) => [
  s(
    dsc,
    "Digital Signature Certificates",
    "token",
    "A Digital Signature Certificate (DSC) links a verified identity to a public key. We help individuals and authorised signatories prepare for new applications, renewals and portal registration.",
    "The portal and action you need to complete|The signer’s role and how it is recorded|Current certificate expiry and USB token model, if available|Access to your own registered mobile and email",
    "What does a DSC do?~When you digitally sign a filing, your signing key creates a signature tied to that document. A recipient can use the certificate to check the signature and whether the signed content has changed. A pasted signature image cannot provide this check. A valid signature alone cannot establish that a director had authority to enter a contract. Keep the authorisation record alongside the signed file.|Individual or organisation DSC~An individual may need to sign in a personal capacity. A person acting for a business may need a certificate that also records an organisational affiliation. Identify the precise role requested by the receiving system. A director filing a company form and an employee submitting a tender for the same company may need different evidence. The subscriber retains control of their signing key.|Class 3 and the USB token~If a portal specifies Class 3, read the full instructions for applicant type and certificate purpose. A bid may have separate signing and encryption requirements. Ask the licensed issuer whether your existing cryptographic USB token is supported before ordering hardware. Confirm the operating system and official driver too. A normal USB storage stick cannot substitute for a signing token.|Company, GST and income tax filings~For an MCA filing, check the role recorded against the user account and whether the certificate needs association. For GST, review the authorised signatory shown in the relevant registration. For income tax, check the current e-Filing instructions for registering or re-registering a DSC. A certificate recognised on one site may still need a separate setup on another. Keep time for a test on the computer you intend to use.|E-tendering and DGFT~Read the invitation and the specific portal instructions together. Note the bidder entity, intended signatory, certificate purpose and any enrolment step. Check whether the token is already mapped to a different account before attempting registration. For a trade filing, identify the DGFT service by name so that the discussion can focus on that transaction.|New DSC applications and identity checks~We help you compare the stated portal requirement with the available application routes and organise evidence. Select a licensed Certifying Authority, review its current checklist and complete verification directly through its approved process. Depending on the route, the issuer may ask for further identity or organisational checks. Only a licensed Certifying Authority can issue your certificate. Mohanraj & Co. assists with preparation and renewal.|DSC renewal and validity~Check the validity dates on the certificate itself. A working token can contain an expired certificate. If the subscriber, business name or role has changed, raise this before seeking renewal. Confirm the new validity period with the issuer and leave time for verification. Once issued, check the new certificate on each portal, including any update to an existing account association.|When signing fails~First identify where the process stops. If the computer cannot see the token, confirm hardware and official driver support. If the signer appears but the portal declines it, check the selected certificate, dates, registered role and signing utility. Record the wording of the error without including personal identifiers. Repeatedly guessing a PIN may lock the device. Contact the issuer promptly if a token is lost or its security is in doubt.",
    "Can I apply from Hebbal or elsewhere in India?~We can discuss your requirement online from Bengaluru. The licensed issuer determines which verification methods are available to you.|Can someone else sign for me?~Keep the token and PIN under your control. Your adviser can explain the steps while you review and sign the correct document yourself.|Does renewal update every portal?~Check each account. A portal may require you to register the replacement certificate even where the signer is unchanged.|Can you promise the certificate before a bid closes?~No. Verification, issuance and portal availability sit with other parties. Share your intended submission window early.",
    [
      split(
        "What do you need?|New Digital Signature|Renewal|Existing DSC Support|I am not sure",
      ),
      split(
        "Who will use the certificate?|Individual|Director|Business|Organisation|Other authorised signatory",
      ),
      split(
        "Where will you use it?|MCA|GST|Income Tax|Government Tender|DGFT|Other",
      ),
      split("Do you have an existing USB token?|Yes|No|Unsure"),
    ],
    "Hello Mohanraj & Co., I am interested in obtaining a Digital Signature Certificate. Could you please explain the application process and requirements?",
  ),
  s(
    company,
    "Company Registration",
    "office",
    "Starting alone, with a co-founder or with investors? Compare ownership, decision-making and recurring work before choosing a business structure.",
    "Proposed activities and two or three name options|Founders, contributions and responsibility for decisions|Registered office location and occupancy arrangement|Plans for investment, hiring and new locations",
    "Start with the people~Write down who will contribute funds, who can sign and what happens if someone leaves. Two founders may agree on an equal split and still disagree about borrowing or bringing in another owner. Discuss reserved decisions and an exit process before anyone commits money. We help convert that discussion into questions for the appropriate incorporation professional.|Private limited company or OPC~A private limited company can suit a team that expects to issue shares. Separate the rights of owners from the duties of directors and ask who will maintain the company records. A solo founder considering a One Person Company should check eligibility, nominee arrangements and the effect of bringing in another owner. Both routes involve continuing work after incorporation.|LLP, partnership or proprietorship~An LLP combines a separate entity with an agreement between partners. Compare contribution, profit share and designated partner responsibilities. In an ordinary partnership, discuss authority and personal exposure under the deed. A proprietorship centres ownership and responsibility on one individual. These are comparison routes for a consultation. Confirm which filings are included before engaging anyone.|Choosing a name~Shortlist names that distinguish the proposed business and fit its activities. Search similar spellings as well as exact matches. Company name availability and trade mark protection are separate questions. If the name matters to packaging or a product launch, review both before ordering materials. Keep an alternative ready in case the first choice is unavailable.|The registered office~Identify who can allow use of the premises and receive official correspondence. Check that the unit, building and locality agree across occupancy records, owner permission and any supporting bill requested. For a shared office ask exactly which documents the operator can provide. A verbal assurance about mail handling can leave a gap when the application is assembled.|From proposal to filing~We review the founders’ outline, identify missing evidence and plan the sequence for names, signatures and incorporation. Consult the Ministry of Corporate Affairs instructions for SPICe+ and linked filings. Review the final spelling, ownership figures and business objects before signing. Approval and any request for clarification come from the registering authority.|After incorporation~Assign a person to preserve the incorporation documents and maintain a calendar for accounts, decisions, filings and tax reviews. Check bank arrangements, capital commitments and any activity-specific licence before trading. If a director changes or the office moves, check which records need an update. An incorporation certificate alone does not cover every operating permission.",
    "Can I decide purely on the cost of registration?~Compare recurring record keeping, governance, funding and exit costs as well. A lower filing cost may leave more work later.|Can a rented address be used?~Review the occupancy agreement, permissions, supporting evidence and applicable use restrictions for the premises.|Will you guarantee our preferred name?~The authority decides. We help prepare alternatives and flag conflicts for review.",
    [
      split(
        "Who will own the business?|Just me|Two or more founders|Still deciding",
      ),
      split(
        "How do you expect to fund it?|Own funds|Partner contributions|Outside investment|Unsure",
      ),
      split(
        "What matters most today?|Simple administration|Limited liability|Sharing ownership|Future expansion",
      ),
    ],
    "Hello Mohanraj & Co., I am planning to register a business and would like to discuss the available options.",
  ),
  s(
    gst,
    "GST Registration and Filing",
    "tax",
    "We help new and registered businesses map their supplies, prepare registration information and reconcile invoices before filing GST returns.",
    "Sales channels, supply types and operating states|Business constitution and premises records|Sales, purchase and adjustment registers for the period|Earlier returns and unresolved differences, if registered",
    "When to review registration~A seller adding an online channel or opening a warehouse in another state should review its position before the first transaction. Describe what you sell, who buys it, where goods move and how the platform settles payments. Turnover is only one part of the discussion. We organise these facts so the relevant conditions can be checked for your business.|Preparing an application~Separate the legal name from the name displayed at the shop. Match the constitution, place of business and authorised signatory against current records. Where premises are shared, establish which arrangement supports occupation. Check the portal for the verification route and follow instructions through the official account. The department may seek clarification before deciding.|Return filing as a routine~Close the sales register for the period, mark cancelled invoices and record credit or debit notes separately. Compare the outward supply details with the books before reviewing liability and payments. Check the applicable return cycle for your registration. Keep the filed copy and acknowledgement with a working paper explaining significant corrections.|Input tax credit and reconciliation~Compare purchase entries with the relevant portal statement, including GSTR-2B where applicable. Match the supplier, invoice reference, date and tax separately. A credit note can explain why the statement is lower than the purchase register. Presence in a statement alone cannot settle eligibility. Mark doubtful entries for review before including them in a claim.|What happens to a missing invoice?~Consider a purchase booked at month end that appears later in the supplier record. Retain the original entry, note the mismatch and follow up with the supplier. Check subsequent statements and record exactly when the difference was resolved. Adding a second purchase to force a match can duplicate both the expense and potential credit.|Changes and closure~When a location, signatory or activity changes, compare the registration record with the new position. Check whether an amendment or a different application is appropriate. If operations stop, review outstanding returns, stock and liabilities before seeking cancellation. Keep track of the effective date and remaining steps after an order.",
    "Do I need GST just because a client asks?~Describe the activity, locations and proposed contract. Review liability and any voluntary route separately from the customer’s commercial preference.|Can I file from bank credits alone?~Bank receipts may include advances and transfers. Reconcile them with invoices and adjustments to identify the underlying supplies.|Who approves cancellation?~The tax authority decides. We help organise records and flag items for attention.",
    [
      split(
        "What do you need?|New registration|Return filing|Amendment|Cancellation",
      ),
      split("What do you supply?|Goods|Services|Both"),
      split(
        "Where do you operate?|One state|Multiple states|Online marketplace",
      ),
    ],
    "Hello Mohanraj & Co., I would like assistance with GST registration or filing. Please share the next steps.",
  ),
  s(
    "income-tax-filing",
    "Income Tax Filing",
    "tax",
    "Prepare a complete income record across employment, freelance work, business receipts and investments before selecting a return.",
    "Income sources and the year being reviewed|Employer statements and records of tax deducted|Invoices, expense records and payment summaries|Interest, investment transactions and prior returns",
    "Salary and a change of employer~If you changed jobs, collect statements from each employer. Check the period covered, any previous salary carried into a later statement and tax already deducted. Adding the two totals without checking overlap can duplicate earnings. Keep a note of reimbursements and benefits that need explanation.|Freelancers and professionals~Match each invoice with the actual settlement. A platform may deduct a fee and a client may withhold tax. Break out gross fees, charges and the net receipt before attempting to total income. Separate transfers between your own accounts from client payments and retain evidence for expenses that include personal use.|Business owners~Identify which receipts belong to you and which belong to a separate business. Compare the year-end books with bank movements and outstanding invoices. List drawings, loans and large asset purchases separately for review. Ask about the records and return category appropriate to your activity before committing to a filing route.|Investments and multiple income sources~Include interest, rent and occasional assignments in the first inventory. For a sale of investments or property, gather acquisition and disposal records, relevant costs and any corporate actions. A sale value in a statement is only one part of a capital gains calculation. Seek a specific review if assets were inherited, held overseas or transferred between accounts.|Compare and verify~We help organise the source records against available tax information, including the Annual Information Statement. Investigate missing or unfamiliar entries and keep a record of any feedback. Review the proposed return, payment position and verification step. Save the acknowledgement and monitor subsequent communications. Processing and refunds are determined by the department.",
    "Is my employer statement enough?~Check other income, tax payments and investment activity for the whole year, even if one job accounts for most earnings.|What if an entry looks wrong?~Compare the date, reporting party and original record. Use the relevant official correction or feedback process and retain supporting evidence.",
    [
      split(
        "Which income should we start with?|Salary|Freelance or professional|Business|Several sources",
      ),
      split("Did you sell investments or property?|Yes|No|Unsure"),
    ],
  ),
];
