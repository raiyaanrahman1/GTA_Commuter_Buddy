import Link from 'next/link';
import { IconArrowRight, IconBrandGithub } from '@tabler/icons-react';
import MapDisplay from '@/components/Map/MapDisplay';
import { GITHUB_REPO_URL } from '@/components/Navbar/navLinks';

export function OverviewHero() {
  return (
    <section
      id="overview"
      aria-labelledby="overview-hero-heading"
      className="flex w-full flex-col items-center text-center"
    >
      <div className="mx-auto flex min-h-[calc(66dvh-var(--navbar-height)-3rem)] max-w-3xl flex-col items-center justify-center sm:min-h-[calc(66dvh-var(--navbar-height)-4rem)]">
        <h1
          id="overview-hero-heading"
          className="text-4xl font-bold tracking-tight text-ink sm:text-5xl"
        >
          Faster GTA commutes, without blowing your toll budget.
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-ink-muted sm:text-lg">
          GTA CommuterBuddy helps Greater Toronto Area drivers find the fastest mix of Highway 407
          ETR and toll-free roads that fits their exact trip budget—using real-time or scheduled
          traffic.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/navigator?demo=true"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            <span>Try It Out</span>
            <IconArrowRight size={16} stroke={2} aria-hidden="true" />
          </Link>

          <a
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-edge bg-surface px-5 py-2.5 text-sm font-medium text-ink shadow-sm transition-colors hover:bg-surface-elevated focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            <IconBrandGithub size={18} stroke={1.75} aria-hidden="true" />
            <span>View GitHub</span>
          </a>
        </div>
      </div>

      <div className="mt-10 w-full rounded-2xl border border-edge bg-surface p-1.5 shadow-lg sm:mt-12 sm:p-2">
        <div className="relative h-[min(600px,75dvh)] w-full overflow-clip rounded-xl border border-edge/60 text-left">
          <MapDisplay
            demoMode
            gateAnimationUntilVisible
            showFullScreenButton
          />
        </div>
      </div>
    </section>
  );
}
