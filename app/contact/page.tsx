import { ConversionActions } from "../components/sections/ConversionActions";
import Link from "next/link";
import { ContactForm } from "./ContactForm";
import { Container } from "../components/layout/Container";
import { siteConfig } from "../lib/site";

export const dynamic = "force-static";

export default function ContactPage() {
  return (
    <Container className="space-y-16">
      <section className="space-y-5">
        <span className="tag">Contact</span>
        <h1 className="text-4xl font-semibold tracking-tight text-ink md:text-5xl">
          Talk to us about ISO Assistant
        </h1>
        <p className="max-w-2xl text-lg text-slate">
          Request a guided walkthrough, try it with your team or send us a question below.
        </p>
        <ConversionActions location="contact" />
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="card space-y-4">
          <h2 className="text-2xl font-semibold text-ink">Send us a message</h2>
          <p className="text-sm text-slate">
            Use the form below to send us a question or enquiry about ISO Assistant.
          </p>
          <ContactForm />
        </div>
        <div className="space-y-6">
          <div className="card space-y-4">
            <h3 className="text-lg font-semibold text-ink">Contact details</h3>
            <p className="text-sm text-slate">
              You can also contact us directly by email or telephone if you prefer.
            </p>
            <div className="space-y-3 text-sm text-slate">
              <p>
                Email:{" "}
                <a className="font-semibold text-ink" href={`mailto:${siteConfig.email}`}>
                  {siteConfig.email}
                </a>
              </p>
              <p>
                Tel:{" "}
                <a className="font-semibold text-ink" href={siteConfig.phoneHref}>
                  {siteConfig.phoneDisplay}
                </a>
              </p>
            </div>
            <a className="block font-semibold text-brand hover:underline" href={siteConfig.whatsappUrl}>Chat on WhatsApp</a>
            <Link
              href="/pricing"
              className="inline-flex items-center text-sm font-semibold text-ink"
            >
              View pricing
            </Link>
          </div>
        </div>
      </section>
    </Container>
  );
}
