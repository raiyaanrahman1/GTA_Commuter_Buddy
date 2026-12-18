import { FeaturesSection } from '@/components/Overview/FeaturesSection';
import { HowItWorksSection } from '@/components/Overview/HowItWorksSection';
import { OverviewHero } from '@/components/Overview/OverviewHero';
import { ProblemSection } from '@/components/Overview/ProblemSection';

export default function OverviewPage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col space-y-16 px-4 py-12 sm:space-y-20 sm:px-6 sm:py-16">
      <OverviewHero />
      <ProblemSection />
      <HowItWorksSection />
      <FeaturesSection />
    </main>
  );
}
