'use client';

import type { OverviewSectionItem } from './overviewSections';

interface TableOfContentsLinksProps {
  sections: readonly OverviewSectionItem[];
  activeSectionId: OverviewSectionItem['id'];
  onSelectSection: (id: OverviewSectionItem['id']) => void;
  linkPaddingClassName?: string;
}

export function TableOfContentsLinks({
  sections,
  activeSectionId,
  onSelectSection,
  linkPaddingClassName = 'px-2.5 py-2',
}: TableOfContentsLinksProps) {
  return (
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
              className={`flex items-center gap-2.5 rounded-lg ${linkPaddingClassName} text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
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
  );
}
