import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Under the Hood | GTA CommuterBuddy',
  description:
    'Technical architecture and 5-step routing pipeline behind GTA CommuterBuddy.',
};

export default function UnderTheHoodPage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-6 py-16">
      <section className="rounded-2xl border border-slate-300/80 bg-white p-10 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-slate-50">
          Under the Hood
        </h1>
        <p className="mt-4 max-w-2xl text-base text-slate-600 dark:text-slate-300">
          Explore how GTA CommuterBuddy combines pre-loaded OpenStreetMap road networks, live HERE
          API traffic data, official 407 ETR rate tables, and Constrained Dijkstra&apos;s Algorithm.
        </p>
      </section>
    </main>
  );
}
