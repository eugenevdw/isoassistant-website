import { RequestDemoLink } from "../RequestDemoLink";
import { TrialLink } from "../TrialLink";
import { Icon } from "../Icons";

export function ConversionActions({ location }: { location: string }) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col flex-wrap gap-3 min-[480px]:flex-row">
        <TrialLink location={location} />
        <RequestDemoLink location={location} />
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm font-medium text-slate max-[355px]:gap-x-2 max-[355px]:text-[13px] sm:text-[15px]">
        {["No credit card required", "5 users included"].map((label) => (
          <span key={label} className="inline-flex items-center gap-1.5">
            <Icon name="check" className="h-4 w-4 stroke-[3] text-emerald-600" />{label}
          </span>
        ))}
      </div>
    </div>
  );
}

export function ClosingSection({ location }: { location: string }) {
  return (
    <section className="rounded-3xl bg-ink px-6 py-12 text-center text-white md:px-12">
      <h2 className="text-3xl font-semibold tracking-tight">Try it with your next audit finding</h2>
      <p className="mx-auto mb-7 mt-3 max-w-xl text-lg text-blue-100">
        Start a free trial without a credit card, or have us walk you through your workflow. You don’t need an account for a demo.
      </p>
      <div className="flex flex-col flex-wrap justify-center gap-3 sm:flex-row">
        <TrialLink location={location} />
        <RequestDemoLink location={location} />
      </div>
    </section>
  );
}
