'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import MapDisplay from '@/components/Map/MapDisplay';

export default function NavigatorMapClient() {
  const searchParams = useSearchParams();
  const [initialQueryString] = useState(() => searchParams.toString());

  return (
    <MapDisplay
      demoMode
      syncUrlState
      initialQueryString={initialQueryString}
    />
  );
}
