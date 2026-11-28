import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-helpers";
import { sendEmail } from "@/lib/mailer";

export async function POST(req) {
  const { session, errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json().catch(() => ({}));
    const to = body.to || session.user.email;

    const result = await sendEmail({
      to,
      subject: "Test Email — ATELIER NOIR",
      html: `<div style="font-family:sans-serif;padding:24px;"><h2>SMTP Configuration Verified</h2><p>Your automated email system for <strong>ATELIER NOIR</strong> is working properly.</p></div>`,
    });

    if (result?.skipped) {
      return NextResponse.json(
        { error: "SMTP Username and App Password are not configured yet. Save them first." },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true, sentTo: to });
  } catch (error) {
    console.error("Test email failed:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to send test email." },
      { status: 500 }
    );
  }
}
