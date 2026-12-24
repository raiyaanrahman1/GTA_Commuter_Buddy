import {
  IconCurrentLocation,
  IconDatabase,
  IconLayersSubtract,
  IconNetwork,
  IconSearch,
  IconShieldCheck,
} from '@tabler/icons-react';
import { ScrollReveal } from '@/components/Overview/ScrollReveal';
import {
  ENGINEERING_FEATURES,
  type EngineeringFeatureIconName,
} from './underTheHoodSections';

interface EngineeringFeatureIconProps {
  icon: EngineeringFeatureIconName;
}

function EngineeringFeatureIcon({ icon }: EngineeringFeatureIconProps) {
  switch (icon) {
    case 'network':
      return <IconNetwork size={20} stroke={1.9} aria-hidden="true" />;
    case 'database':
      return <IconDatabase size={20} stroke={1.9} aria-hidden="true" />;
    case 'shield':
      return <IconShieldCheck size={20} stroke={1.9} aria-hidden="true" />;
    case 'gps':
      return <IconCurrentLocation size={20} stroke={1.9} aria-hidden="true" />;
    case 'search':
      return <IconSearch size={20} stroke={1.9} aria-hidden="true" />;
    case 'layers':
      return <IconLayersSubtract size={20} stroke={1.9} aria-hidden="true" />;
  }
}

export function EngineeringFeaturesSection() {
  return (
    <section id="engineering-features" aria-labelledby="engineering-features-heading">
      <ScrollReveal>
        <div className="mb-6">
          <h2
            id="engineering-features-heading"
            className="text-2xl font-bold tracking-tight text-ink sm:text-3xl"
          >
            Engineering Features
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink-muted sm:text-base">
            Supporting infrastructure across the backend API, caching layer, and Mapbox-powered
            frontend.
          </p>
        </div>
      </ScrollReveal>

      <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
        {ENGINEERING_FEATURES.map((feature, index) => {
          const isBrand = feature.accent === 'brand';
          return (
            <ScrollReveal key={feature.title} delayMs={index * 60} className="flex">
              <article className="flex w-full flex-col rounded-2xl border border-edge bg-surface p-6 shadow-xs transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-md">
                <span
                  className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                    isBrand ? 'bg-brand-soft text-brand-text' : 'bg-accent-soft text-accent-text'
                  }`}
                >
                  <EngineeringFeatureIcon icon={feature.icon} />
                </span>

                <h3 className="mt-4 text-lg font-semibold text-ink">{feature.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  {feature.description}
                </p>
              </article>
            </ScrollReveal>
          );
        })}
      </div>
    </section>
  );
}
