
import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { supabase } from "@/src/lib/supabase";

const MAX_BODY_SIZE = 10_000;
const RATE_LIMIT = 5;
const WINDOW_MINUTES = 15;

export async function POST(request: NextRequest) {
  try {
    const contentLength = Number(
      request.headers.get("content-length") ?? 0
    );

    if (contentLength > MAX_BODY_SIZE) {
      return NextResponse.json(
        { error: "Request is too large." },
        { status: 413 }
      );
    }

    const body: unknown = await request.json();

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { error: "Invalid request body." },
        { status: 400 }
      );
    }

    const data = body as Record<string, unknown>;

    // Honeypot: legitimate users should leave this field empty.
    const website =
      typeof data.website === "string" ? data.website.trim() : "";

    if (website.length > 0) {
      return NextResponse.json(
        {
          success: true,
          message: "Your enquiry has been submitted successfully.",
        },
        { status: 201 }
      );
    }

    const fullName =
      typeof data.fullName === "string" ? data.fullName.trim() : "";

    const email =
      typeof data.email === "string"
        ? data.email.trim().toLowerCase()
        : "";

    const company =
      typeof data.company === "string" ? data.company.trim() : "";

    if (!fullName || fullName.length > 100) {
      return NextResponse.json(
        { error: "Enter a name between 1 and 100 characters." },
        { status: 400 }
      );
    }

    if (
      !email ||
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      return NextResponse.json(
        { error: "Enter a valid email address." },
        { status: 400 }
      );
    }

    if (company.length > 150) {
      return NextResponse.json(
        { error: "Company name must be 150 characters or fewer." },
        { status: 400 }
      );
    }

    const monthlySpend = data.monthlyLlmSpend;
    const estimatedSavings = data.estimatedMonthlySavings;

    if (
      monthlySpend !== undefined &&
      monthlySpend !== null &&
      (typeof monthlySpend !== "number" ||
        !Number.isFinite(monthlySpend) ||
        monthlySpend < 0 ||
        monthlySpend > 1_000_000_000)
    ) {
      return NextResponse.json(
        { error: "Invalid monthly LLM spend." },
        { status: 400 }
      );
    }

    if (
      estimatedSavings !== undefined &&
      estimatedSavings !== null &&
      (typeof estimatedSavings !== "number" ||
        !Number.isFinite(estimatedSavings) ||
        estimatedSavings < 0 ||
        estimatedSavings > 1_000_000_000)
    ) {
      return NextResponse.json(
        { error: "Invalid estimated monthly savings." },
        { status: 400 }
      );
    }

    // Rate limiting
    const rateLimitSecret = process.env.LEAD_RATE_LIMIT_SECRET;

    if (!rateLimitSecret) {
      console.error("LEAD_RATE_LIMIT_SECRET is missing.");

      return NextResponse.json(
        { error: "Server configuration error." },
        { status: 500 }
      );
    }

    const forwardedFor = request.headers.get("x-forwarded-for");
    const ipAddress = forwardedFor?.split(",")[0]?.trim();

    if (!ipAddress) {
      return NextResponse.json(
        { error: "Unable to verify request source." },
        { status: 400 }
      );
    }

    const ipHash = createHash("sha256")
      .update(`${rateLimitSecret}:${ipAddress}`)
      .digest("hex");

    const now = new Date();
    const windowStart = new Date(
      Math.floor(now.getTime() / (WINDOW_MINUTES * 60 * 1000)) *
        WINDOW_MINUTES *
        60 *
        1000
    );

    const { data: allowed, error: rateLimitError } = await supabase.rpc(
      "check_lead_rate_limit",
      {
        p_ip_hash: ipHash,
        p_window_start: windowStart.toISOString(),
        p_limit: RATE_LIMIT,
      }
    );

    if (rateLimitError) {
      console.error("Lead rate limit check failed:", rateLimitError.message);

      return NextResponse.json(
        { error: "Could not process your enquiry. Please try again." },
        { status: 500 }
      );
    }

    if (allowed !== true) {
      return NextResponse.json(
        { error: "Too many submissions. Please try again in 15 minutes." },
        {
          status: 429,
          headers: { "Retry-After": "900" },
        }
      );
    }

    // Save the lead first.
    const { data: savedLead, error } = await supabase
      .from("leads")
      .insert({
        full_name: fullName,
        email,
        company: company || null,
        monthly_llm_spend: monthlySpend ?? null,
        estimated_monthly_savings: estimatedSavings ?? null,
      })
      .select("id")
      .single();

    if (error) {
      console.error("Lead insert failed:", error.message);

      return NextResponse.json(
        { error: "Could not submit your enquiry. Please try again." },
        { status: 500 }
      );
    }

    // Send a notification email after the lead is saved.
    const resendApiKey = process.env.RESEND_API_KEY;
    const fromEmail = process.env.RESEND_FROM_EMAIL;
    const notificationEmail = process.env.LEAD_NOTIFICATION_EMAIL;

    if (!resendApiKey || !fromEmail || !notificationEmail) {
      console.error("Resend email configuration is incomplete.");
    } else {
      try {
        const resend = new Resend(resendApiKey);

        const { error: emailError } = await resend.emails.send({
          from: fromEmail,
          to: [notificationEmail],
          replyTo: email,
          subject: `New TokenWise consultation request from ${fullName}`,
          text: `
A new consultation request has been submitted through TokenWise.

Lead ID: ${savedLead.id}

Name: ${fullName}
Email: ${email}
Company: ${company || "Not provided"}

Monthly LLM Spend: ${
            monthlySpend !== undefined && monthlySpend !== null
              ? `$${monthlySpend}`
              : "Not provided"
          }

Estimated Monthly Savings: ${
            estimatedSavings !== undefined && estimatedSavings !== null
              ? `$${estimatedSavings}`
              : "Not provided"
          }
          `.trim(),
        });

        if (emailError) {
          console.error(
            "Lead notification email failed:",
            emailError.message
          );
        } else {
          console.log("Lead notification email sent:", savedLead.id);
        }
      } catch (emailError) {
        console.error("Resend request failed:", emailError);
      }
    }

    return NextResponse.json(
      {
        success: true,
        message: "Your enquiry has been submitted successfully.",
        id: savedLead.id,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Lead API error:", error);

    return NextResponse.json(
      { error: "Invalid request or server error." },
      { status: 400 }
    );
  }
}
