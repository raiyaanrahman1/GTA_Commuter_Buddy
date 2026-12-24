import { IconGitBranch } from '@tabler/icons-react';
import { ScrollReveal } from '@/components/Overview/ScrollReveal';
import { VisualizationFrame } from './VisualizationFrame';
import { PRELOADED_STARTUP_VISUALS, TECHNICAL_FLOW_STEPS } from './underTheHoodSections';

export function TechnicalFlowSection() {
  return (
    <section id="technical-flow" aria-labelledby="technical-flow-heading">
      <ScrollReveal>
        <div className="mb-6">
          <h2
            id="technical-flow-heading"
            className="text-2xl font-bold tracking-tight text-ink sm:text-3xl"
          >
            Technical Flow
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink-muted sm:text-base">
            Road networks are pre-loaded once when the backend boots, then each route request flows
            through a 5-step graph construction and constrained shortest-path pipeline.
          </p>
        </div>
      </ScrollReveal>

      <div className="space-y-6">
        <ScrollReveal>
          <article className="rounded-2xl border border-edge bg-surface p-6 shadow-xs transition-colors sm:p-8">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand-text">
                <IconGitBranch size={17} stroke={2} aria-hidden="true" />
              </span>
              <span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold uppercase tracking-wider text-brand-text">
                Pre-loaded on Startup
              </span>
            </div>

            <h3 className="mt-4 text-xl font-semibold text-ink">
              In-Memory GTA Graph &amp; 407 Toll Graph
            </h3>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink-muted sm:text-base">
              Before any user request arrives, the backend uses OSMnx to extract the{' '}
              <strong className="font-medium text-ink">GTA Graph</strong> (major road
              intersections) and the{' '}
              <strong className="font-medium text-ink">407 Toll Graph</strong> (Highway 407 ETR
              interchanges indexed by reference distance) and holds both graphs in memory.
            </p>

            <div className="mt-6 grid gap-5 lg:grid-cols-2">
              {PRELOADED_STARTUP_VISUALS.map((visual) => (
                <VisualizationFrame
                  key={visual.src}
                  visual={visual}
                  sizes="(max-width: 1024px) 100vw, 520px"
                />
              ))}
            </div>
          </article>
        </ScrollReveal>

        <ol className="space-y-6">
          {TECHNICAL_FLOW_STEPS.map((step) => (
            <li key={step.stepNumber}>
              <ScrollReveal>
                <article className="rounded-2xl border border-edge bg-surface p-6 shadow-xs transition-colors sm:p-8">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-soft text-sm font-semibold text-brand-text">
                      {step.stepNumber}
                    </span>
                    <span className="text-xs font-semibold uppercase tracking-wider text-brand-text">
                      Step {step.stepNumber}
                    </span>
                  </div>

                  <h3 className="mt-4 text-xl font-semibold text-ink">{step.title}</h3>
                  <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink-muted sm:text-base">
                    {step.description}
                  </p>

                  {step.visual ? (
                    <div className="mt-6 max-w-3xl">
                      <VisualizationFrame
                        visual={step.visual}
                        sizes="(max-width: 768px) 100vw, 768px"
                      />
                    </div>
                  ) : null}
                </article>
              </ScrollReveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
