import { z } from "zod";

// Reserved so a shortcut can never shadow a route this service (or a future
// one sharing the "go/" namespace) needs for itself.
export const RESERVED_SLUGS = new Set([
  "api",
  "health",
  "favicon.ico",
  "not-found",
  "static",
  "admin",
]);

const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export const slugSchema = z
  .string()
  .min(1, "Slug is required")
  .max(64, "Slug must be 64 characters or fewer")
  .toLowerCase()
  .refine((s) => SLUG_PATTERN.test(s), {
    message:
      "Slug may only contain lowercase letters, numbers, and single hyphens (no leading/trailing/double hyphens)",
  })
  .refine((s) => !RESERVED_SLUGS.has(s), {
    message: "That slug is reserved and cannot be used",
  });

export const urlSchema = z
  .string()
  .min(1, "Destination URL is required")
  .max(2048)
  .refine(
    (value) => {
      try {
        const parsed = new URL(value);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
      } catch {
        return false;
      }
    },
    { message: "Destination URL must be a valid http(s) URL" }
  );

export const createLinkSchema = z.object({
  slug: slugSchema,
  destination_url: urlSchema,
  description: z.string().max(280).optional().nullable(),
});

export type CreateLinkInput = z.infer<typeof createLinkSchema>;
