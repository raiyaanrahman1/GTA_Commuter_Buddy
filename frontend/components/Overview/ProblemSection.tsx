import { IconAlertTriangle } from '@tabler/icons-react';
import { ScrollReveal } from './ScrollReveal';

export function ProblemSection() {
  return (
    <section
      id="the-problem"
      tabIndex={-1}
      aria-labelledby="the-problem-heading"
      className="scroll-mt-32 focus:outline-none lg:scroll-mt-24"
    >
      <ScrollReveal>
        <div className="rounded-2xl border border-edge bg-surface p-6 shadow-xs transition-colors sm:p-8">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent-text">
              <IconAlertTriangle size={20} stroke={1.9} aria-hidden="true" />
            </span>
            <h2
              id="the-problem-heading"
              className="text-2xl font-bold tracking-tight text-ink sm:text-3xl"
            >
              The Problem
            </h2>
          </div>

          <div className="mt-5 space-y-4 text-base leading-relaxed text-ink-muted">
            <p>
              Rush hour in the GTA can be gruelling, and public transit isn&apos;t always
              practical for every commute. Highway 407 ETR can save significant time, but
              per-kilometer tolls add up fast.
            </p>
            <p>
              Existing apps don&apos;t solve the trade-off: standard maps like Google Maps only
              show the fastest toll route regardless of cost, and dedicated toll calculators
              won&apos;t let you set a dollar limit. That leaves commuters stuck doing clunky
              manual trial-and-error with highway waypoints and the 407 trip calculator.
            </p>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}
