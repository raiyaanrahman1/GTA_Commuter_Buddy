'use client';

import Link from 'next/link';
import { IconMaximize } from '@tabler/icons-react';

interface FullScreenOverlayButtonProps {
  href: string;
}

export const FullScreenOverlayButton = ({ href }: FullScreenOverlayButtonProps) => {
  return (
    <Link
      href={href}
      aria-label="Open map in full screen"
      className="absolute bottom-8 right-3 z-10 inline-flex items-center gap-1.5 rounded-xl border border-edge bg-surface/90 px-3 py-2 text-xs font-semibold text-ink shadow-lg backdrop-blur-md transition-colors hover:bg-surface-elevated focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:top-5 sm:bottom-auto sm:right-5 sm:px-3.5 sm:text-sm"
    >
      <IconMaximize size={16} stroke={2} aria-hidden="true" />
      <span>Full Screen</span>
    </Link>
  );
};
