import type { Metadata } from 'next';
import MapDisplay from '@/components/Map/MapDisplay';
import { parseRouteQuery, serializeRouteQuery } from '@/components/Map/utils/routeQueryCodec';

export const metadata: Metadata = {
  title: 'Navigator | GTA CommuterBuddy',
  description: 'Interactive budget-constrained toll route planner for the Greater Toronto Area.',
};

interface NavigatorPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function NavigatorPage({ searchParams }: NavigatorPageProps) {
  const resolvedSearchParams = await searchParams;
  const parsedQuery = parseRouteQuery(resolvedSearchParams);
  const demoMode = !parsedQuery.hasTripParams && parsedQuery.demo;
  const initialQueryKey = demoMode
    ? 'demo'
    : parsedQuery.hasTripParams
      ? serializeRouteQuery(parsedQuery)
      : 'default';

  return (
    <main className="w-full h-[calc(100dvh_-_var(--navbar-height))]">
      <MapDisplay
        key={initialQueryKey}
        demoMode={demoMode}
        initialQueryState={parsedQuery.hasTripParams ? parsedQuery : undefined}
        syncUrl
      />
    </main>
  );
}
