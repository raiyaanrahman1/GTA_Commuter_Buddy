import { Suspense } from 'react';
import type { Metadata } from 'next';
import NavigatorMap from './NavigatorMap';

export const metadata: Metadata = {
  title: 'Navigator | GTA CommuterBuddy',
  description: 'Interactive budget-constrained toll route planner for the Greater Toronto Area.',
};

export default function NavigatorPage() {
  return (
    <main className="w-full h-[calc(100dvh_-_var(--navbar-height))]">
      <Suspense fallback={<div className="w-full h-full bg-surface animate-pulse" />}>
        <NavigatorMap />
      </Suspense>
    </main>
  );
}
