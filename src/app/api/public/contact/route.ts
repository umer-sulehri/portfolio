import { NextResponse } from "next/server";
import { checkRateLimit, createRecord } from "@/lib/db/repository";
import { sha256 } from "@/lib/auth/crypto";
import { getClientIp, verifySameOrigin } from "@/lib/auth/session";
import {
  contactInquirySchema,
  sanitizePlainText,
} from "@/lib/validation/schemas";

export async function POST(request: Request) {
  if (!(await verifySameOrigin(request))) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  const ip = await getClientIp();
  const maxReq = Number(process.env.CONTACT_RATE_LIMIT_MAX || 5);
  const windowMin = Number(process.env.CONTACT_RATE_LIMIT_WINDOW_MINUTES || 15);
  const rl = await checkRateLimit(`contact:${sha256(ip)}`, maxReq, windowMin);

  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many messages sent recently. Please try again later." },
      { status: 429 }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = contactInquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Please check your inputs." },
      { status: 400 }
    );
  }

  // Honeypot spam protection: silently pretend success if bot filled hidden field
  if (parsed.data.website_url && parsed.data.website_url.trim().length > 0) {
    return NextResponse.json({ ok: true });
  }

  await createRecord("contact_inquiries", {
    name: sanitizePlainText(parsed.data.name),
    email: parsed.data.email.trim().toLowerCase(),
    company: sanitizePlainText(parsed.data.company),
    inquiry_type: parsed.data.inquiry_type,
    subject: sanitizePlainText(parsed.data.subject),
    message: sanitizePlainText(parsed.data.message),
    status: "new",
    is_read: false,
    internal_notes: "",
    ip_hash: sha256(ip),
    user_agent: (request.headers.get("user-agent") || "").slice(0, 200),
  });

  return NextResponse.json({
    ok: true,
    message: "Thank you. Your inquiry has been received.",
  });
}
