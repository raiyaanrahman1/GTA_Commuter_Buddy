import { IconCpu, IconInfoCircle } from '@tabler/icons-react';
import { ScrollReveal } from '@/components/Overview/ScrollReveal';

export function ArchitectureIntroSection() {
  return (
    <section aria-labelledby="under-the-hood-heading">
      <ScrollReveal>
        <div className="rounded-2xl border border-edge bg-surface p-6 shadow-xs transition-colors sm:p-10">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-text">
              <IconCpu size={20} stroke={1.9} aria-hidden="true" />
            </span>
            <span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand-text">
              Architecture &amp; Routing Engine
            </span>
          </div>

          <h1
            id="under-the-hood-heading"
            className="mt-4 text-3xl font-bold tracking-tight text-ink sm:text-4xl"
          >
            Under the Hood
          </h1>

          <p className="mt-4 max-w-3xl text-base leading-relaxed text-ink-muted sm:text-lg">
            GTA CommuterBuddy pairs real-time traffic routing from the{' '}
            <strong className="font-semibold text-ink">HERE API</strong> with{' '}
            <strong className="font-semibold text-ink">
              Constrained Dijkstra&apos;s Algorithm
            </strong>{' '}
            running over pre-loaded{' '}
            <strong className="font-semibold text-ink">OpenStreetMap (OSMnx)</strong> road
            networks. Instead of brute-forcing every street in the Greater Toronto Area, the
            engine builds a compact, traffic-weighted candidate graph for each trip and finds the
            fastest toll/non-toll combination within your budget.
          </p>

          <aside
            aria-label="v1 scope and limitations"
            className="mt-6 rounded-xl border border-edge bg-surface-elevated p-4 sm:p-5"
          >
            <div className="flex items-start gap-3">
              <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent-text">
                <IconInfoCircle size={18} stroke={1.9} aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-sm font-semibold text-ink">
                  v1 Scope &amp; Limitations
                </h2>
                <ul className="mt-2 list-disc space-y-1.5 pl-4 text-sm leading-relaxed text-ink-muted">
                  <li>
                    <strong className="font-medium text-ink">Reduced candidate graph:</strong>{' '}
                    Routing runs on a simplified graph built from 3 HERE candidate corridors and
                    thinned 407 ETR interchanges, so results are fast and practical rather than a
                    guaranteed global optimum across every road in the GTA.
                  </li>
                  <li>
                    <strong className="font-medium text-ink">Light vehicles only:</strong> Toll
                    calculations currently support light vehicles (cars, SUVs, and small trucks)
                    using official Highway 407 ETR rate charts.
                  </li>
                </ul>
              </div>
            </div>
          </aside>
        </div>
      </ScrollReveal>
    </section>
  );
}
