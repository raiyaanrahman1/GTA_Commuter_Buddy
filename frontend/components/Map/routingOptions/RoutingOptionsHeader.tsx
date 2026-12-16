'use client';

import { IconAdjustmentsHorizontal, IconChevronDown, IconChevronUp } from '@tabler/icons-react';

interface RoutingOptionsHeaderProps {
  isMobileExpanded: boolean;
  onToggleMobileExpanded: () => void;
  onClear: () => void;
  budget: number;
  panelId: string;
}

const CLEAR_BUTTON_CLASS =
  'shrink-0 rounded-md px-2 py-0.5 text-xs font-medium text-ink-muted transition-colors hover:text-ink hover:bg-surface-elevated cursor-pointer';

export const RoutingOptionsHeader = ({
  isMobileExpanded,
  onToggleMobileExpanded,
  onClear,
  budget,
  panelId
}: RoutingOptionsHeaderProps) => {
  const clearButton = (
    <button
      type="button"
      onClick={onClear}
      className={CLEAR_BUTTON_CLASS}
    >
      Clear
    </button>
  );

  return (
    <>
      {/* Mobile collapsible header */}
      <div className="flex sm:hidden w-full items-center justify-between gap-1.5">
        <button
          type="button"
          onClick={onToggleMobileExpanded}
          aria-expanded={isMobileExpanded}
          aria-controls={panelId}
          className="flex flex-1 items-center justify-between gap-2.5 rounded-lg px-2 py-1 text-left text-sm font-bold text-ink transition-colors hover:bg-surface-elevated cursor-pointer"
        >
          <span className="inline-flex items-center gap-2">
            <IconAdjustmentsHorizontal size={16} stroke={2} className="text-brand-text shrink-0" aria-hidden="true" />
            <span>Get Directions</span>
            {!isMobileExpanded && (
              <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[11px] font-semibold text-brand-text">
                ${budget} max
              </span>
            )}
          </span>
          {isMobileExpanded ? (
            <IconChevronUp size={16} stroke={2} className="text-ink-muted shrink-0" aria-hidden="true" />
          ) : (
            <IconChevronDown size={16} stroke={2} className="text-ink-muted shrink-0" aria-hidden="true" />
          )}
        </button>
        {isMobileExpanded && clearButton}
      </div>

      {/* Desktop static header */}
      <div className="hidden sm:flex items-center justify-between gap-2">
        <h2 className="text-sm font-bold text-ink">Get Directions</h2>
        {clearButton}
      </div>
    </>
  );
};
