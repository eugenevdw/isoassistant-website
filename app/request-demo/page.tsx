import type { Metadata } from "next";
import { Container } from "../components/layout/Container";
import { Icon } from "../components/Icons";
import { ContactForm } from "../contact/ContactForm";
import { siteConfig } from "../lib/site";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Request a demo | ISO Assistant",
  description: "Request a guided walkthrough of ISO Assistant for your business. See the workflows that matter to you, ask questions and explore the fit without creating an account."
};

export default function RequestDemoPage() {
  return (
    <Container className="max-sm:-mt-6">
      <section className="mx-auto grid max-w-5xl items-center gap-5 lg:grid-cols-2 lg:gap-16 lg:py-8">
        <div className="space-y-2 sm:space-y-4">
          <p className="tag">Guided walkthrough</p>
          <h1 className="text-4xl font-semibold tracking-tight md:text-5xl">Request a demo</h1>
          <p className="text-lg text-slate">See how ISO Assistant fits your team’s daily work. We’ll email you to arrange a time. No account required.</p>
        </div>
        <div className="card space-y-4 p-5 sm:p-8 lg:col-start-2 lg:row-span-2">
          <h2 className="text-xl font-semibold">Where can we reach you?</h2>
          <ContactForm intent="demo" />
          <p className="text-sm text-slate">We’ll use your details to respond to your request. <a href="https://app.isoassistant.com/privacy" className="underline underline-offset-4">Privacy Policy</a></p>
        </div>
        <div className="space-y-5 lg:-mt-8">
          <h2 className="text-xl font-semibold">What we can show you</h2>
          <ul className="space-y-3 text-slate">
            {["Track a finding from your last audit to closure.", "Approve a revised procedure and link training records.", "Choose the standards and seats your team needs."].map(example =>
              <li key={example} className="flex items-start gap-2"><Icon name="check" className="mt-0.5 size-5 shrink-0 text-emerald-600" />{example}</li>
            )}
          </ul>
          <p className="border-t border-ink/10 pt-5 text-slate">Prefer to explore on your own? <a href={siteConfig.signupUrl} data-cta-location="demo_page" className="font-semibold text-brand hover:underline">Start a 30-day free trial</a> without a credit card.</p>
        </div>
      </section>
    </Container>
  );
}
