'use client';

import { DesktopTableOfContents } from './DesktopTableOfContents';
import { FeaturesSection } from './FeaturesSection';
import { useActiveSection } from './hooks/useActiveSection';
import { HowItWorksSection } from './HowItWorksSection';
import { MobileTableOfContents } from './MobileTableOfContents';
import { OverviewHero } from './OverviewHero';
import { OVERVIEW_SECTIONS } from './overviewSections';
import { ProblemSection } from './ProblemSection';

const SECTION_IDS = OVERVIEW_SECTIONS.map((section) => section.id);

export function OverviewContent() {
  const { activeSectionId, jumpToSection } = useActiveSection(SECTION_IDS);

  return (
    <>
      <MobileTableOfContents
        sections={OVERVIEW_SECTIONS}
        activeSectionId={activeSectionId}
        onSelectSection={jumpToSection}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
        <div className="lg:flex lg:items-start lg:gap-10">
          <div className="min-w-0 flex-1 space-y-16 sm:space-y-20">
            <OverviewHero />
            <ProblemSection />
            <HowItWorksSection />
            <FeaturesSection />
          </div>

          <DesktopTableOfContents
            sections={OVERVIEW_SECTIONS}
            activeSectionId={activeSectionId}
            onSelectSection={jumpToSection}
          />
        </div>
      </main>
    </>
  );
}
