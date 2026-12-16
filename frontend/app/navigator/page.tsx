import type { Metadata } from 'next';
import MapDisplay from '@/components/Map/MapDisplay';

export const metadata: Metadata = {
  title: 'Navigator | GTA CommuterBuddy',
  description: 'Interactive budget-constrained toll route planner for the Greater Toronto Area.',
};

interface NavigatorPageProps {
  searchParams: Promise<{ demo?: string | string[] }>;
}

export default async function NavigatorPage({ searchParams }: NavigatorPageProps) {
  const { demo } = await searchParams;
  const demoMode = demo === 'true';

  return (
    <main className="w-full h-[calc(100dvh_-_var(--navbar-height))]">
      <MapDisplay key={demoMode ? 'demo' : 'default'} demoMode={demoMode} />
    </main>
  );
}
