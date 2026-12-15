import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Under the Hood | GTA CommuterBuddy',
  description:
    'Technical architecture and 5-step routing pipeline behind GTA CommuterBuddy.',
};

export default function UnderTheHoodPage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-6 py-16">
      <section className="rounded-2xl border border-edge bg-surface p-10 shadow-sm">
        <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          Under the Hood
        </h1>
        <p className="mt-4 max-w-2xl text-base text-ink-muted">
          Explore how GTA CommuterBuddy combines pre-loaded OpenStreetMap road networks, live HERE
          API traffic data, official 407 ETR rate tables, and Constrained Dijkstra&apos;s Algorithm.
        </p>
      </section>
    </main>
  );
}
