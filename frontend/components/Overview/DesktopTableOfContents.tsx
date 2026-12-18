'use client';

import type { OverviewSectionItem } from './overviewSections';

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
          <ul className="space-y-1">
            {sections.map((section) => {
              const isActive = section.id === activeSectionId;
              return (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    aria-current={isActive ? 'location' : undefined}
                    onClick={(event) => {
                      event.preventDefault();
                      onSelectSection(section.id);
                    }}
                    className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                      isActive
                        ? 'bg-brand-soft font-medium text-brand-text hover:text-accent-text'
                        : 'text-ink-muted hover:bg-surface-elevated hover:text-accent-text'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`h-4 w-0.5 shrink-0 rounded-full transition-colors ${
                        isActive ? 'bg-brand' : 'bg-transparent'
                      }`}
                    />
                    <span>{section.label}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </aside>
  );
}
