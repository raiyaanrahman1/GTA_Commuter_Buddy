import { useEffect, useState, type RefObject } from 'react';

const DEFAULT_VISIBILITY_THRESHOLD = 0.75;

/**
 * Latches to `true` once the referenced element reaches at least `threshold`
 * visibility in the viewport. When `enabled` is `false`, returns `true`
 * immediately without attaching an IntersectionObserver.
 */
export const useElementVisibility = (
  targetRef: RefObject<HTMLElement | null>,
  enabled: boolean,
  threshold: number = DEFAULT_VISIBILITY_THRESHOLD
): boolean => {
  const [hasBecomeVisible, setHasBecomeVisible] = useState(false);

  useEffect(() => {
    if (!enabled || hasBecomeVisible) return;

    const element = targetRef.current;
    if (!element) return;

    if (typeof IntersectionObserver === 'undefined') {
      const frameId = requestAnimationFrame(() => {
        setHasBecomeVisible(true);
      });
      return () => cancelAnimationFrame(frameId);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const isVisibleEnough = entries.some(
          (entry) => entry.isIntersecting && entry.intersectionRatio >= threshold
        );
        if (isVisibleEnough) {
          setHasBecomeVisible(true);
          observer.disconnect();
        }
      },
      { threshold }
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [targetRef, enabled, threshold, hasBecomeVisible]);

  return !enabled || hasBecomeVisible;
};
