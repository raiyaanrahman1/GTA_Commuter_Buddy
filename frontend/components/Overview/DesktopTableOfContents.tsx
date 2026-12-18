'use client';

import type { OverviewSectionItem } from './overviewSections';
import { TableOfContentsLinks } from './TableOfContentsLinks';

interface DesktopTableOfContentsProps {
  sections: readonly OverviewSectionItem[];
  activeSectionId: OverviewSectionItem['id'];
  onSelectSection: (id: OverviewSectionItem['id']) => void;
}

export function DesktopTableOfContents({
  sections,
  activeSectionId,
  onSelectSection,
}: DesktopTableOfContentsProps) {
  return (
    <aside
      aria-label="Table of contents"
      className="hidden lg:block lg:w-56 lg:shrink-0"
    >
      <div className="sticky top-[calc(var(--navbar-height)+2rem)] rounded-2xl border border-edge bg-surface/90 p-4 shadow-xs backdrop-blur-md">
        <p className="px-2.5 text-xs font-semibold uppercase tracking-wider text-ink-muted">
          On this page
        </p>

        <nav aria-label="Page sections" className="mt-3">
          <TableOfContentsLinks
            sections={sections}
            activeSectionId={activeSectionId}
            onSelectSection={onSelectSection}
          />
        </nav>
      </div>
    </aside>
  );
}
