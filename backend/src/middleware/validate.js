import { z } from "zod";

const locale = z.enum(["az", "en", "ru"]).default("az");
const email = z.string().trim().toLowerCase().email("Invalid email address");
const name = z
  .string()
  .trim()
  .min(2, "Name must be at least 2 characters")
  .max(120, "Name is too long");

export const contactSchema = z.object({
  name,
  email,
  company: z.string().trim().max(120).optional(),
  subject: z.string().trim().max(200).optional(),
  message: z
    .string()
    .trim()
    .min(5, "Message must be at least 5 characters")
    .max(5000, "Message is too long"),
  locale,
});

export const demoSchema = z.object({
  name,
  email,
  company: z.string().trim().max(120).optional(),
  phone: z
    .string()
    .trim()
    .max(40)
    .regex(/^[0-9+()\-\s]*$/, "Invalid phone number")
    .optional()
    .or(z.literal("")),
  plan: z.enum(["Free", "Pro", "Business", "On-Prem"]).optional(),
  message: z.string().trim().max(5000).optional(),
  locale,
});

export const newsletterSchema = z.object({
  email,
  locale,
});

export const speechTtsSchema = z.object({
  text: z.string().trim().min(1).max(500),
  profile_key: z.enum(["default_female", "default_male"]).default("default_female"),
}).strict();

/** Validate req.body against a zod schema, throwing an HttpError on failure. */
export function validate(schema, data) {
  const result = schema.safeParse(data);
  if (!result.success) {
    const details = result.error.issues.map((i) => ({
      field: i.path.join("."),
      message: i.message,
    }));
    const err = new Error("Validation failed");
    err.status = 400;
    err.details = details;
    throw err;
  }
  return result.data;
}
