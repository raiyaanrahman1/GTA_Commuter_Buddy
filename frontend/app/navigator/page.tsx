import type { Metadata } from 'next';
import MapDisplay from '@/components/Map/MapDisplay';
import { resolveTripQuery } from '@/components/Map/utils/routeQueryCodec';

export const metadata: Metadata = {
  title: 'Navigator | GTA CommuterBuddy',
  description: 'Interactive budget-constrained toll route planner for the Greater Toronto Area.',
};

interface NavigatorPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function NavigatorPage({ searchParams }: NavigatorPageProps) {
  const resolvedSearchParams = await searchParams;
  const initialQuery = resolveTripQuery(resolvedSearchParams);
  const mountKey = JSON.stringify(initialQuery);

  return (
    <main className="w-full h-[calc(100dvh_-_var(--navbar-height))]">
      <MapDisplay
        key={mountKey}
        initialQuery={initialQuery}
        syncUrl
      />
    </main>
  );
}
