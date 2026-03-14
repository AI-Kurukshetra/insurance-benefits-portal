import HeroSection from "../../components/marketing/HeroSection";
import StatsBar from "../../components/marketing/StatsBar";
import FeaturesGrid from "../../components/marketing/FeaturesGrid";
import CTASection from "../../components/marketing/CTASection";

export default function MarketingPage() {
  return (
    <div>
      <HeroSection />
      <StatsBar />
      <FeaturesGrid />
      <CTASection />
    </div>
  );
}
