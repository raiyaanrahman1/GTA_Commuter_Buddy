import Link from 'next/link';

export default function OverviewPage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-6 py-16 text-center">
      <div className="w-full rounded-2xl border border-slate-300/80 bg-white p-10 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-slate-50">
          Faster GTA commutes, without blowing your toll budget.
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-base text-slate-600 dark:text-slate-300">
          GTA CommuterBuddy helps Greater Toronto Area drivers find the fastest mix of Highway 407
          ETR and toll-free roads that fits their exact trip budget—using real-time or scheduled
          traffic.
        </p>
        <div className="mt-8 flex items-center justify-center gap-3">
          <Link
            href="/navigator"
            className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700"
          >
            Try It Out
          </Link>
        </div>
      </div>
    </main>
  );
}
