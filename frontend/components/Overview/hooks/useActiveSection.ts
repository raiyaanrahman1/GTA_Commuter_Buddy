'use client';

import { useCallback, useEffect, useState } from 'react';

export interface UseActiveSectionResult<T extends string> {
  activeSectionId: T;
  jumpToSection: (id: T) => void;
}

/**
 * Tracks which section ID is currently active in the viewport using IntersectionObserver.
 * Falls back to the first section on initial render and handles top/bottom scroll boundaries.
 */
export function useActiveSection<T extends string>(
  sectionIds: readonly T[],
): UseActiveSectionResult<T> {
  const [activeSectionId, setActiveSectionId] = useState<T>(sectionIds[0]);

  useEffect(() => {
    if (sectionIds.length === 0) return;

    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const visibleRatios = new Map<string, number>();

    const applyScrollBoundary = (): boolean => {
      if (window.scrollY <= 24) {
        setActiveSectionId(sectionIds[0]);
        return true;
      }

      const scrolledToBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24;
      if (scrolledToBottom) {
        const lastId = sectionIds[sectionIds.length - 1];
        if ((visibleRatios.get(lastId) ?? 0) > 0) {
          setActiveSectionId(lastId);
          return true;
        }
      }

      return false;
    };

    const pickActiveSection = () => {
      if (applyScrollBoundary()) return;

      let bestId: T | null = null;
      let bestRatio = 0;

      for (const id of sectionIds) {
        const ratio = visibleRatios.get(id) ?? 0;
        if (ratio > bestRatio) {
          bestRatio = ratio;
          bestId = id;
        }
      }

      if (bestId !== null) {
        setActiveSectionId(bestId);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          visibleRatios.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
        }
        pickActiveSection();
      },
      {
        rootMargin: '-20% 0px -45% 0px',
        threshold: [0, 0.1, 0.25, 0.5, 0.75, 1],
      },
    );

    for (const el of elements) {
      observer.observe(el);
    }

    const handleScrollBoundary = () => {
      applyScrollBoundary();
    };

    window.addEventListener('scroll', handleScrollBoundary, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', handleScrollBoundary);
    };
  }, [sectionIds]);

  const jumpToSection = useCallback((id: T) => {
    const target = document.getElementById(id);
    if (!target) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
    target.focus({ preventScroll: true });
    setActiveSectionId(id);
  }, []);

  return { activeSectionId, jumpToSection };
}
