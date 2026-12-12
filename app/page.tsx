import type { Metadata } from "next";
import Link from "next/link";
import { FAQSection } from "./components/sections/FAQSection";
import { Container } from "./components/layout/Container";
import { homepageFaqs } from "./lib/faqs";
import { ProductTour } from "./components/sections/ProductTour";
import { ClosingSection, ConversionActions } from "./components/sections/ConversionActions";
import { Icon } from "./components/Icons";
import { ProductScreenshot } from "./components/ProductScreenshot";
import { RequestDemoLink } from "./components/RequestDemoLink";

const standards = [
  ["9001", "shield", "Quality"],
  ["14001", "leaf", "Environment"],
  ["45001", "helmet", "Health & safety"],
  ["13485", "health", "Medical devices"],
  ["22000", "food", "Food safety"],
  ["IMS", "layers", "Integrated"]
] as const;

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "ISO Assistant | ISO Management Software for Small Businesses",
  description:
    "ISO Assistant helps small businesses manage incidents, NCRs, documents, training, risks, calibration, maintenance and audit evidence in one ISO management system."
};

const recordCards = [
  {
    title: "Incidents and corrective actions",
    description:
      "Log incidents, assign actions, track deadlines and keep follow-up evidence together."
  },
  {
    title: "NCRs and root cause analysis",
    description:
      "Manage non-conformances, root cause notes, corrective actions and closure evidence."
  },
  {
    title: "SOPs and work instructions",
    description:
      "Control documents with numbering, revisions, approvals and PDF export for audit evidence."
  },
  {
    title: "Training records",
    description:
      "Keep training evidence visible so people know which procedures and responsibilities apply."
  },
  {
    title: "Objectives",
    description:
      "Track management-system objectives, owners, progress and supporting records."
  },
  {
    title: "Calibration and maintenance",
    description:
      "Maintain equipment records, schedules, service evidence and overdue follow-up."
  },
  {
    title: "Risks and opportunities",
    description:
      "Record risks, opportunities, assigned actions and review evidence in one place."
  },
  {
    title: "Audit evidence",
    description:
      "Organise records auditors usually ask for instead of hunting through folders and email."
  }
];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: homepageFaqs.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: faq.answer
    }
  }))
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <div className="-mt-12 bg-white">
        <section className="hero relative">
          <div className="relative mx-auto grid max-w-[1248px] items-center gap-10 px-5 py-8 sm:px-6 sm:py-14 lg:grid-cols-[0.98fr_1.02fr] lg:gap-8 lg:py-16 xl:py-[4.5rem]">
            <div className="mx-auto max-w-xl lg:mx-0">
              <p className="tag mb-5"><span className="h-0.5 w-6 bg-brand" />ISO software for small teams</p>
              <h1 className="text-[min(9.45vw,3.75rem)] font-bold leading-[1.1] tracking-[-0.045em] lg:text-[min(4.9vw,4rem)]">
                <span className="block">Stay audit-ready</span> without the <span className="block text-brand">spreadsheets.</span>
              </h1>
              <p className="mb-7 mt-5 max-w-[31rem] text-lg leading-relaxed text-slate sm:text-xl">
                Manage ISO documents, corrective actions and audit evidence in one place. See who owns each task and what’s overdue.
              </p>
              <ConversionActions location="home_hero" />
            </div>
            <ProductTour />
          </div>
        </section>
        <section id="standards" aria-label="Supported standards" className="border-y border-ink/10">
          <div className="mx-auto grid max-w-[1248px] grid-cols-2 gap-y-6 px-5 py-7 sm:grid-cols-3 lg:grid-cols-6 lg:py-8">
            {standards.map(([code, icon, label]) => (
              <Link key={code} href={code === "IMS" ? "/ims-software" : `/iso-${code}-software`}
                className="group flex items-center justify-center gap-2.5 lg:border-l lg:border-ink/10 lg:first:border-0">
                <Icon name={icon} className="size-6 shrink-0 text-brand sm:size-8" />
                <div className="w-[6.8rem]">
                  <h2 className="text-sm font-semibold tracking-tight group-hover:text-brand sm:text-base">{code === "IMS" ? code : `ISO ${code}`}</h2>
                  <p className="text-sm text-slate">{label}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
      <Container className="space-y-16 pt-16 lg:space-y-24 lg:pt-24">
        <section className="grid items-center gap-10 lg:grid-cols-[1fr_1.04fr]">
          <div className="space-y-5">
            <p className="tag">Inside ISO Assistant</p>
            <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">Follow a finding from your last audit to closure</h2>
            <ol className="space-y-4 pb-2">
              {[
                ["Record the finding", "Capture what went wrong and investigate the root cause."],
                ["Assign a corrective action", "Give a teammate a due date and let email reminders handle the follow-up."],
                ["Keep the evidence", "Link the updated procedure and training record, then check that the fix worked."]
              ].map(([title, copy], index) => (
                <li key={title} className="flex items-start gap-4">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-blue-100 font-semibold text-brand">{index + 1}</span>
                  <div>
                    <h3 className="font-semibold">{title}</h3>
                    <p className="mt-1 text-slate">{copy}</p>
                  </div>
                </li>
              ))}
            </ol>
            <RequestDemoLink location="home_workflow" />
            <p className="text-sm text-slate">We’ll show you how it works. No account required.</p>
          </div>
          <figure className="min-w-0 overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-soft">
            <ProductScreenshot
              src="/images/product/current/iso-9001-ncr-root-cause.png"
              alt="5 Whys analysis and corrective actions linked to a work instruction and training record"
              aspectRatio="950 / 820"
              sizes="(min-width: 1024px) 550px, calc(100vw - 48px)"
            />
            <figcaption className="border-t border-ink/10 p-4 text-sm text-slate">Example ISO 9001 non-conformance report · Select image to enlarge</figcaption>
          </figure>
        </section>
        <section id="modules" className="space-y-8">
          <div className="space-y-3">
            <span className="tag">Modules</span>
            <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">Keep the records auditors ask for</h2>
          </div>
          <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
            {recordCards.map((card) => (
              <div key={card.title} className="border-t border-ink/15 pt-5">
                <h3 className="font-semibold text-ink">{card.title}</h3>
                <p className="mt-2 text-slate">{card.description}</p>
              </div>
            ))}
          </div>
          <Link href="/features" className="inline-flex items-center gap-2 font-semibold text-brand hover:underline">
            Explore all features <Icon name="arrow" />
          </Link>
        </section>
        <FAQSection faqs={homepageFaqs} />
        <ClosingSection location="home_bottom" />
      </Container>
    </>
  );
}
