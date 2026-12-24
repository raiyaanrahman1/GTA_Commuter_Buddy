import type { Metadata } from 'next';
import { ArchitectureIntroSection } from '@/components/UnderTheHood/ArchitectureIntroSection';
import { EngineeringFeaturesSection } from '@/components/UnderTheHood/EngineeringFeaturesSection';
import { TechnicalFlowSection } from '@/components/UnderTheHood/TechnicalFlowSection';

export const metadata: Metadata = {
  title: 'Under the Hood | GTA CommuterBuddy',
  description:
    'Technical architecture, v1 scope, 5-step routing pipeline, and engineering features behind GTA CommuterBuddy.',
};

export default function UnderTheHoodPage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col space-y-16 px-4 py-12 sm:space-y-20 sm:px-6 sm:py-16">
      <ArchitectureIntroSection />
      <TechnicalFlowSection />
      <EngineeringFeaturesSection />
    </main>
  );
}
