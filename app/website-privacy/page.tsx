import type { Metadata } from "next";
import { AnalyticsPreferencesButton } from "../components/analytics/Analytics";

export const metadata: Metadata = {
  title: "Website privacy and cookies | ISO Assistant",
  description: "Manage optional analytics, Google Ads personalisation and ChatGPT Ads measurement on the ISO Assistant website.",
};

export default function WebsitePrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-7 px-6 leading-7 text-slate [&_a]:text-brand [&_a]:underline [&_a]:underline-offset-4 [&_h2]:mb-2 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-ink">
      <header className="space-y-4">
        <h1 className="text-3xl font-semibold text-ink">Website privacy and cookies</h1>
        <p>This notice forms part of the <a href="https://app.isoassistant.com/privacy">ISO Assistant Privacy Policy</a>. It explains how Mercator Projects Pty Ltd uses cookies on the public website, including www.isoassistant.com and isoassistant.com.</p>
        <p>You can use the site without optional cookies. We store your choices in this browser for up to one year. You can change them here or in the footer.</p>
        <AnalyticsPreferencesButton className="rounded-lg bg-ink px-5 py-3 font-semibold text-white" />
      </header>
      <section>
        <h2>Analytics</h2>
        <p>With your permission, Google Analytics uses first-party cookies to count visits and measure how people use our website. We can link the source of your visit to a trial and any later subscription. Choosing Analytics only keeps both advertising options off.</p>
      </section>
      <section className="space-y-3">
        <h2>Google Ads and remarketing</h2>
        <p>If you also select Google Ads, we and Google may use our first-party Analytics cookies together with Google’s third-party advertising cookies and device identifiers. We use this information to measure advertising and share audiences with Google Ads so you may see personalised ISO Assistant ads on other sites and services.</p>
        <p>Google signals can associate site activity with information from signed-in Google accounts that allow personalised ads. This supports cross-device measurement, remarketing and aggregate reports on demographics and interests. Our 30-day website visitor audience excludes recognised signups, buyers and app users. The website choice does not enable ad personalisation in the ISO Assistant app.</p>
        <p>Learn <a href="https://policies.google.com/technologies/partner-sites">how Google uses information from partner sites</a>. You can turn off personalised ads in <a href="https://myadcenter.google.com/">My Ad Center</a>, review or delete activity in <a href="https://myactivity.google.com/">My Activity</a>, or install the <a href="https://tools.google.com/dlpage/gaoptout">Google Analytics opt-out browser add-on</a>.</p>
      </section>
      <section>
        <h2>ChatGPT Ads measurement</h2>
        <p>This is a separate choice. If selected, OpenAI can receive page views, successful enquiries, demo requests and trial signups as events. It may use ad click references and securely hashed contact details to match events to ads.</p>
      </section>
      <section>
        <h2>Changing your mind</h2>
        <p>Use Cookie preferences and choose Decline all to stop future optional tracking. To keep one ad service, leave only that service selected and save your selection. Changing your choice does not erase data already processed. Check your choices on each browser and device. For privacy questions, contact <a href="mailto:info@isoassistant.com">info@isoassistant.com</a>.</p>
      </section>
    </article>
  );
}
