import { z } from "zod";

export function sanitizePlainText(input: string): string {
  return input
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim();
}

export function sanitizeUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("/")) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
    return "";
  } catch {
    return "";
  }
}

export const setupAdminSchema = z.object({
  email: z.string().email("Valid email is required").max(160),
  full_name: z.string().min(2, "Full name is required").max(120),
  password: z
    .string()
    .min(10, "Password must be at least 10 characters")
    .max(128),
  setupToken: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().email("Valid email is required").max(160),
  password: z.string().min(1, "Password is required").max(128),
});

export const contactInquirySchema = z.object({
  name: z.string().min(2, "Please enter your name").max(120),
  email: z.string().email("Please enter a valid email address").max(160),
  company: z.string().max(120).optional().default(""),
  inquiry_type: z
    .enum([
      "general",
      "engineering",
      "project_management",
      "freelance",
      "job_opportunity",
      "speaking",
      "community_partnership",
      "collaboration",
    ])
    .optional()
    .default("general"),
  subject: z.string().min(3, "Please enter a subject").max(200),
  message: z
    .string()
    .min(10, "Please share a few more details (at least 10 characters)")
    .max(5000),
  website_url: z.string().optional().default(""), // Honeypot trap
});

export const statusEnum = z.enum(["draft", "published", "archived"]);
export const blogStatusEnum = z.enum([
  "draft",
  "published",
  "scheduled",
  "archived",
]);
