import Link from "next/link";
import { Icon } from "../Icons";

export interface FAQItem {
  question: string;
  answer: string;
}

export function FAQSection({ faqs }: { faqs: FAQItem[] }) {
  return (
    <section id="faq" className="grid gap-8 lg:grid-cols-[1fr_1.7fr]">
      <div className="space-y-4">
        <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">Before you start</h2>
        <p className="max-w-xs text-slate">Check the monthly cost for your team and standards in your billing country.</p>
        <Link href="/pricing" className="inline-flex items-center gap-2 font-semibold text-brand hover:underline">View pricing <Icon name="arrow" /></Link>
      </div>
      <div className="divide-y divide-ink/10 border-y border-ink/10">
        {faqs.map((faq) => (
          <details key={faq.question} className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-5 py-5 text-lg font-semibold hover:text-brand [&::-webkit-details-marker]:hidden">
              {faq.question}
              <Icon name="plus" className="size-5 shrink-0 text-brand group-open:rotate-45" />
            </summary>
            <p className="pb-5 text-slate">{faq.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
