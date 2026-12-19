
"use client";

import { useState } from "react";

type LeadCaptureFormProps = {
  monthlyLlmSpend?: number;
  estimatedMonthlySavings?: number;
};

export default function LeadCaptureForm({
  monthlyLlmSpend = 0,
  estimatedMonthlySavings = 0,
}: LeadCaptureFormProps) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [website, setWebsite] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setIsSubmitting(true);
    setMessage("");
    setIsSuccess(false);

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fullName,
          email,
          company,
          website,
          monthlyLlmSpend,
          estimatedMonthlySavings,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Could not submit your enquiry."
        );
      }

      setIsSuccess(true);
      setMessage(
        "Thank you! Your enquiry has been submitted successfully."
      );

      setFullName("");
      setEmail("");
      setCompany("");
      setWebsite("");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
      <div className="mb-6">
        <p className="text-sm font-semibold uppercase tracking-wider text-cyan-400">
          Meterline Consultation
        </p>

        <h2 className="mt-2 text-2xl font-bold text-white">
          Want to reduce your LLM costs further?
        </h2>

        <p className="mt-2 text-sm text-slate-400">
          Share your details with our team to discuss your
          estimated savings and optimization opportunities.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Honeypot field: hidden from normal users */}
        <div
          aria-hidden="true"
          className="absolute -left-[9999px] h-px w-px overflow-hidden"
        >
          <label htmlFor="lead-website">
            Leave this field empty
          </label>
          <input
            id="lead-website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(event) => setWebsite(event.target.value)}
          />
        </div>

        <div>
          <label
            htmlFor="lead-full-name"
            className="mb-2 block text-sm text-slate-300"
          >
            Full name *
          </label>

          <input
            id="lead-full-name"
            type="text"
            required
            maxLength={100}
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            placeholder="Enter your full name"
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-400"
          />
        </div>

        <div>
          <label
            htmlFor="lead-email"
            className="mb-2 block text-sm text-slate-300"
          >
            Work email *
          </label>

          <input
            id="lead-email"
            type="email"
            required
            maxLength={254}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@company.com"
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-400"
          />
        </div>

        <div>
          <label
            htmlFor="lead-company"
            className="mb-2 block text-sm text-slate-300"
          >
            Company name
          </label>

          <input
            id="lead-company"
            type="text"
            maxLength={150}
            value={company}
            onChange={(event) => setCompany(event.target.value)}
            placeholder="Your company"
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-400"
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-lg bg-cyan-500 px-5 py-3 font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting ? "Submitting..." : "Request a Consultation"}
        </button>

        {message && (
          <p
            role="status"
            className={`text-sm ${
              isSuccess ? "text-emerald-400" : "text-red-400"
            }`}
          >
            {message}
          </p>
        )}

        <p className="text-xs text-slate-500">
          By submitting, you agree that Meterline may contact you
          about your enquiry.
        </p>
      </form>
    </section>
  );
}
