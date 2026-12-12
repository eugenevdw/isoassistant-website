"use client";

import { FormEvent, useRef, useState } from "react";
import { trackAnalyticsEvent } from "../lib/analytics";
import { measureAdsLead } from "../lib/ads-measurement";
import { siteConfig } from "../lib/site";
import { Icon } from "../components/Icons";

export function ContactForm({ intent = "enquiry" }: { intent?: "enquiry" | "demo" }) {
  const isDemo = intent === "demo";
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState("");
  const started = useRef(false);
  const leadSource = isDemo ? "demo_request_form" : "contact_form";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "submitting") return;
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    setStatus("submitting");
    setFeedback("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, intent })
      });
      const result = await response.json();
      if (!response.ok || !result.ok) {
        setStatus("error");
        setFeedback(result.error || "We couldn’t send your request. Please try again.");
        return;
      }
      form.reset();
      setStatus("success");
      setFeedback(result.message || "Thank you for getting in touch.");
      if (result.leadCreated === true) {
        trackAnalyticsEvent("generate_lead", { lead_source: leadSource });
        measureAdsLead();
      }
      started.current = false;
    } catch {
      setStatus("error");
      setFeedback("We couldn’t send your request. Please try again.");
    }
  }

  if (isDemo && status === "success") {
    return (
      <div role="status" className="space-y-2 rounded-xl bg-emerald-50 p-5 text-emerald-900">
        <Icon name="check" className="size-7" />
        <h3 className="text-lg font-semibold">Demo requested</h3>
        <p>Thank you. We’ll email you to arrange a time for your walkthrough.</p>
      </div>
    );
  }

  const additionalFields = (
    <>
      <label className="block text-sm font-semibold">
        Company (optional)
        <input name="company" autoComplete="organization" className="form-field font-normal" />
      </label>
      <label className="block text-sm font-semibold">
        {isDemo ? "What would you like to see? (optional)" : "Message"}
        <textarea
          name="message" required={!isDemo} rows={isDemo ? 3 : 6}
          className="form-field font-normal"
          placeholder={isDemo ? "For example, tracking corrective actions for ISO 9001" : "Tell us what you want help with, your industry, or which standard you are working toward."}
        />
      </label>
    </>
  );

  return (
    <form method="post" onSubmit={handleSubmit} className="space-y-4" onInput={() => {
      if (started.current) return;
      started.current = true;
      trackAnalyticsEvent("lead_form_start", { lead_source: leadSource });
    }}>
      <fieldset disabled={status === "submitting"} className="space-y-4">
        <div className={isDemo ? "space-y-4" : "grid gap-4 md:grid-cols-2"}>
          <label className="block text-sm font-semibold">
            Name
            <input required name="name" autoComplete="name" className="form-field font-normal" />
          </label>
          <label className="block text-sm font-semibold">
            Email
            <input required name="email" type="email" autoComplete="email" className="form-field font-normal" />
          </label>
        </div>
        <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
        {isDemo ? (
          <details className="space-y-4">
            <summary className="cursor-pointer py-1 text-sm font-semibold text-brand">Add company or topics (optional)</summary>
            {additionalFields}
          </details>
        ) : additionalFields}
        <button type="submit" className={isDemo ? "btn-primary w-full" : "btn-primary"}>
          {status === "submitting" ? "Sending…" : isDemo ? "Request a demo" : "Send message"}
          <Icon name="arrow" />
        </button>
      </fieldset>
      {status === "error" && (
        <p role="alert" className="text-sm text-rose-800">{feedback}{" "}
          <a href={`mailto:${siteConfig.email}`} className="underline">Email us directly</a>
        </p>
      )}
      {status === "success" && <p role="status" className="text-sm text-emerald-700">{feedback}</p>}
    </form>
  );
}
