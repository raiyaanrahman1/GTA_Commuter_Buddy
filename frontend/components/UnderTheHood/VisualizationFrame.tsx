import Image from 'next/image';
import { IconChartDots3 } from '@tabler/icons-react';
import type { FlowVisual } from './underTheHoodSections';

interface VisualizationFrameProps {
  visual: FlowVisual;
  sizes?: string;
}

/**
 * Framed container for under-the-hood graph and rate-table visualizations.
 * Renders an unambiguous accent badge clarifying that the image is an internal
 * routing-engine diagram rather than the live application UI.
 */
export function VisualizationFrame({
  visual,
  sizes = '(max-width: 768px) 100vw, 896px',
}: VisualizationFrameProps) {
  const badgeText = visual.badgeText ?? 'Under-the-hood graph visualization (not actual UI)';

  return (
    <figure className="overflow-hidden rounded-xl border border-edge bg-surface shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-edge bg-surface-elevated px-3.5 py-2.5">
        {visual.label ? (
          <span className="text-xs font-semibold text-ink">{visual.label}</span>
        ) : (
          <span className="sr-only">Visualization diagram</span>
        )}
        <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-2.5 py-1 text-xs font-medium text-accent-text">
          <IconChartDots3 size={14} stroke={2} aria-hidden="true" />
          {badgeText}
        </span>
      </div>

      <div className="relative bg-canvas/50 p-2 sm:p-3">
        <Image
          src={visual.src}
          alt={visual.alt}
          width={visual.width}
          height={visual.height}
          sizes={sizes}
          className="h-auto w-full rounded-lg border border-edge/60 object-contain"
        />
      </div>

      <figcaption className="border-t border-edge px-3.5 py-2.5 text-xs leading-relaxed text-ink-muted sm:text-sm">
        {visual.caption}
      </figcaption>
    </figure>
  );
}
