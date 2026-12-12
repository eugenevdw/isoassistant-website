import { ConversionActions, ClosingSection } from "../components/sections/ConversionActions";
import { headers } from "next/headers";
import { Container } from "../components/layout/Container";
import { getCountryCode } from "../lib/pricing";
import { RegionalPriceCards } from "./RegionalPriceCards";
import { billingCountries } from "../lib/billing-countries";
import { TalkToEugene } from "../components/sections/TalkToEugene";

export const dynamic = "force-dynamic";

export default function PricingPage() {
  const countryCode = getCountryCode(headers());

  return (
    <Container className="space-y-10">
      <section className="space-y-5">
        <span className="tag">Pricing</span>
        <h1 className="text-4xl font-semibold tracking-tight md:text-5xl">Try ISO Assistant free for 30 days</h1>
        <p className="max-w-2xl text-lg text-slate">
          Try it with your team, then choose a monthly subscription to continue.
          Check your local pricing below or request a walkthrough before you decide.
        </p>
        <ConversionActions location="pricing_hero" />
      </section>

      <RegionalPriceCards initialCountry={countryCode} countries={billingCountries} />

      <ClosingSection location="pricing_bottom" />
      <TalkToEugene />
    </Container>
  );
}
