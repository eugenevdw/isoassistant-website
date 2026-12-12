import { siteConfig } from "../lib/site";
import { Icon } from "./Icons";

export function TrialLink({ location, compact = false }: { location: string; compact?: boolean }) {
  return (
    <a href={siteConfig.signupUrl} data-cta-location={location} className={compact ? "btn-primary btn-small" : "btn-primary"}>
      {compact ? "Start free trial" : "Start 30-day free trial"}
      <Icon name="arrow" className="h-[1.12em] w-[1.12em]" />
    </a>
  );
}
