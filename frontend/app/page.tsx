import Link from 'next/link';

export default function OverviewPage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-6 py-20 text-center">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-4xl font-bold tracking-tight text-ink sm:text-5xl">
          Faster GTA commutes, without blowing your toll budget.
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-ink-muted sm:text-lg">
          GTA CommuterBuddy helps Greater Toronto Area drivers find the fastest mix of Highway 407
          ETR and toll-free roads that fits their exact trip budget—using real-time or scheduled
          traffic.
        </p>
        <div className="mt-8 flex items-center justify-center gap-3">
          <Link
            href="/navigator"
            className="inline-flex items-center justify-center rounded-lg bg-brand px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            Try It Out
          </Link>
        </div>
      </div>
    </main>
  );
}
