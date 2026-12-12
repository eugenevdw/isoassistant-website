import Link from "next/link";
import { Icon } from "./Icons";

export function RequestDemoLink({ location, className }: { location: string; className?: string }) {
  return (
    <Link href="/request-demo" data-cta-kind="demo" data-cta-location={location} className={className ?? "btn-secondary"}>
      {!className && <Icon name="calendar" className="h-[1.12em] w-[1.12em]" />}
      Request a demo
    </Link>
  );
}
