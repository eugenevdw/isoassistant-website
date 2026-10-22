import { SeoLandingPage } from "../components/sections/SeoLandingPage";
import { seoLandingPages } from "../lib/seoLandingPages";

export const dynamic = "force-static";

export const metadata = seoLandingPages["qms-software"].metadata;

export default function QMSSoftwarePage() {
  return <SeoLandingPage page={seoLandingPages["qms-software"]} />;
}
