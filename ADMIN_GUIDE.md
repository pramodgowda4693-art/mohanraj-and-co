# Dashboard guide

## Start a session
Open /admin/ on the same host as the public site. Sign in with the configured administrator email and password. The cookie lasts eight hours. Use Sign out on shared devices. For password setup or rotation, run npm run admin on a trusted machine and restart with the updated verifier. Changing the account or verifier invalidates older sessions.

## Work an enquiry
1. Review New and Follow-up. Search by name, phone, reference or note, or narrow the list by service, status and date received in India. Refresh to load recent requests.
2. Select an enquiry and check the preferred contact method. A phone link opens your dialler. WhatsApp opens a draft for your review. Send it only when appropriate. Contact details for email are shown when supplied.
3. Record concise internal notes, set a follow-up date and choose New, Contacted, Follow-up, In Progress, Converted or Closed. Save the enquiry. Dates are reminders in the record. They do not dispatch messages or calendar alerts.
4. Export CSV downloads the filtered set including notes. Formula-like entries are escaped. Protect exports as confidential business records and delete unneeded copies. Delete enquiry requires explicit confirmation and removes the active row permanently. Check the reference carefully.
5. Keep credentials, identity numbers, tax documents and banking details out of notes. Follow the approved retention process for the database, backups and exports.

## Edit pages
Use Services & FAQs or Articles to select an existing record or create a new draft. Each new title generates a stable URL. Put each section or FAQ on its own line. Separate heading and paragraph, or question and answer, with a vertical bar. Enter checklist items on separate lines. For a finder, use a question followed by at least two choices separated by vertical bars. Avoid vertical bars within the prose itself.

Complete the introduction, body, checklist and FAQ. Services also require the finder and a safe WhatsApp message. For articles choose the related service. Review the SEO title and meta description. Keep the publication box clear to save an unpublished draft. Saving an already live entry with that box cleared removes its public URL. Live updates appear on the next request. There is no separate revision history. Back up before major changes.

Keep the existing DSC, company and GST section order aligned with the navigation anchors in app/nav.tsx. Confirm page links after editing. The 18 potential services and 22 further articles start unpublished. Confirm scope, current requirements and necessary qualifications before publishing. Edit the home heading, contact number, locality, introduction, SEO and consultation wording under Website & contact. Enter the ten-digit mobile without +91. Keep the locality general. A founder profile appears only after a name, profile and approved photo path such as /assets/founder.webp are supplied. Place the approved file in the deployed public/assets directory first.

## Review engagement
The opt-in totals show call and WhatsApp clicks, service visits, form starts, successful submissions and completed finders. These counts represent browser events. A click cannot tell you whether a message was sent. Use saved enquiries as the contact record.
