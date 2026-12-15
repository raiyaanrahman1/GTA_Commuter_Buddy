import type { Metadata } from 'next';
import MapDisplay from '@/components/Map/MapDisplay';

export const metadata: Metadata = {
  title: 'Navigator | GTA CommuterBuddy',
  description: 'Interactive budget-constrained toll route planner for the Greater Toronto Area.',
};

export default function NavigatorPage() {
  return (
    <main className="w-full h-[calc(100dvh_-_var(--navbar-height))]">
      <MapDisplay />
    </main>
  );
}
