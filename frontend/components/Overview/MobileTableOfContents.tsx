'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { IconChevronDown, IconList } from '@tabler/icons-react';
import type { OverviewSectionItem } from './overviewSections';

interface MobileTableOfContentsProps {
  sections: readonly OverviewSectionItem[];
  activeSectionId: OverviewSectionItem['id'];
  onSelectSection: (id: OverviewSectionItem['id']) => void;
}

export function MobileTableOfContents({
  sections,
  activeSectionId,
  onSelectSection,
}: MobileTableOfContentsProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownId = useId();
  const toggleButtonRef = useRef<HTMLButtonElement>(null);

  const activeSection =
    sections.find((section) => section.id === activeSectionId) ?? sections[0];

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        toggleButtonRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  return (
    <div className="sticky top-[var(--navbar-height)] z-40 border-b border-edge bg-surface/95 backdrop-blur-md lg:hidden">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <button
          ref={toggleButtonRef}
          type="button"
          aria-expanded={isOpen}
          aria-controls={dropdownId}
          onClick={() => setIsOpen((prev) => !prev)}
          className="flex w-full cursor-pointer items-center justify-between gap-3 py-2.5 text-left text-sm transition-colors hover:text-accent-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          <span className="flex min-w-0 items-center gap-2">
            <IconList size={16} stroke={1.9} className="shrink-0 text-ink-muted" aria-hidden="true" />
            <span className="truncate text-ink-muted">
              On this page:{' '}
              <span className="font-medium text-brand-text">{activeSection.label}</span>
            </span>
          </span>

          <IconChevronDown
            size={16}
            stroke={1.9}
            aria-hidden="true"
            className={`shrink-0 text-ink-muted transition-transform duration-200 ${
              isOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        {isOpen && (
          <nav
            id={dropdownId}
            aria-label="Page sections"
            className="border-t border-edge/80 py-2"
          >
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
                        setIsOpen(false);
                        onSelectSection(section.id);
                      }}
                      className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                        isActive
                          ? 'bg-brand-soft font-medium text-brand-text hover:text-accent-text'
                          : 'text-ink-muted hover:bg-surface-elevated hover:text-accent-text'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`h-4 w-0.5 shrink-0 rounded-full ${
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
        )}
      </div>
    </div>
  );
}
