import { HOW_IT_WORKS_STEPS } from './overviewSections';
import { ScrollReveal } from './ScrollReveal';

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      tabIndex={-1}
      aria-labelledby="how-it-works-heading"
      className="scroll-mt-32 focus:outline-none lg:scroll-mt-24"
    >
      <ScrollReveal>
        <div className="mb-6">
          <h2
            id="how-it-works-heading"
            className="text-2xl font-bold tracking-tight text-ink sm:text-3xl"
          >
            How It Works
          </h2>
        </div>
      </ScrollReveal>

      <ol className="grid gap-4 sm:grid-cols-3 sm:gap-5">
        {HOW_IT_WORKS_STEPS.map((step, index) => (
          <li key={step.stepNumber} className="flex">
            <ScrollReveal delayMs={index * 80} className="flex w-full">
              <article className="flex w-full flex-col rounded-2xl border border-edge bg-surface p-6 shadow-xs transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-md">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-soft text-sm font-semibold text-brand-text">
                    {step.stepNumber}
                  </span>
                  <span className="text-xs font-medium uppercase tracking-wider text-ink-muted">
                    Step {step.stepNumber}
                  </span>
                </div>

                <h3 className="mt-4 text-lg font-semibold text-ink">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">{step.description}</p>
              </article>
            </ScrollReveal>
          </li>
        ))}
      </ol>
    </section>
  );
}
