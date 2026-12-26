import { z } from "zod";
export const sensitive =
  /(?:\d[ -]?){12}|\b[a-z]{5}\d{4}[a-z]\b|\b(?:aadhaar|aadhar|otp|password|pin|pan|private key|account number|card number)\s*(?:is|[:=-])?\s*\w*\d|\b(?:password|otp|private key|passcode|pin)\s*(?:is\b|[:=-])|-----BEGIN/i;
export const enquiry = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Please enter your full name.")
      .max(90)
      .regex(/^[\p{L}\p{M} .’'-]+$/u, "Please use your name only."),
    phone: z
      .string()
      .trim()
      .max(22)
      .transform((s) => s.replace(/[ -]/g, "").replace(/^\+91/, ""))
      .pipe(
        z
          .string()
          .regex(
            /^[6-9]\d{9}$/,
            "Enter a 10-digit Indian mobile number, with or without +91.",
          ),
      ),
    service: z.string().min(1, "Choose a service.").max(100),
    email: z.union([z.literal(""), z.email("Enter a valid email address.")]),
    method: z.enum(["Any", "Phone", "WhatsApp", "Email"]),
    message: z
      .string()
      .trim()
      .max(700)
      .refine(
        (s) => !sensitive.test(s),
        "Remove identity numbers, credentials and sensitive details.",
      ),
    consent: z.literal("on", {
      error: "Please confirm that we may contact you.",
    }),
    company_url: z.literal(""),
    key: z.uuid(),
  })
  .refine((v) => v.method !== "Email" || !!v.email, {
    path: ["email"],
    message: "Add an email address or choose another contact method.",
  });
