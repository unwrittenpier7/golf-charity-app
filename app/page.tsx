import { DashboardPreview } from "@/components/marketing/DashboardPreview";
import { FeatureGrid } from "@/components/marketing/FeatureGrid";
import { HeroSection } from "@/components/marketing/HeroSection";
import { ImpactPanel } from "@/components/marketing/ImpactPanel";
import { SiteHeader } from "@/components/marketing/SiteHeader";

export default function LandingPage() {
  return (
    <main className="pb-12">
      <SiteHeader />
      <HeroSection />
      <FeatureGrid />
      <ImpactPanel />
      <DashboardPreview />
    </main>
  );
}
