export interface OverviewSectionItem {
  id: 'overview' | 'the-problem' | 'how-it-works' | 'features';
  label: string;
}

export interface HowItWorksStep {
  stepNumber: number;
  title: string;
  description: string;
}

export type FeatureIconName = 'coin' | 'clock' | 'map-pin' | 'route';

export interface OverviewFeatureItem {
  title: string;
  description: string;
  icon: FeatureIconName;
  accent: 'brand' | 'accent';
}

export const OVERVIEW_SECTIONS: readonly OverviewSectionItem[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'the-problem', label: 'The Problem' },
  { id: 'how-it-works', label: 'How It Works' },
  { id: 'features', label: 'Features' },
] as const;

export const HOW_IT_WORKS_STEPS: readonly HowItWorksStep[] = [
  {
    stepNumber: 1,
    title: 'Enter your trip & budget',
    description:
      "Pick your start, destination, departure time, and the maximum toll you're willing to pay.",
  },
  {
    stepNumber: 2,
    title: 'We compare toll & toll-free options',
    description:
      'GTA CommuterBuddy checks live or predicted traffic along the 407 ETR and nearby toll-free roads.',
  },
  {
    stepNumber: 3,
    title: 'Get your best route',
    description:
      'You get the fastest combination of 407 entrances, exits, and local roads that stays within your budget.',
  },
] as const;

export const OVERVIEW_FEATURES: readonly OverviewFeatureItem[] = [
  {
    title: 'Budget-Constrained Toll Routing',
    description:
      'Set your exact toll budget and find the fastest mix of Highway 407 ETR and non-toll roads.',
    icon: 'coin',
    accent: 'brand',
  },
  {
    title: 'Live & Predictive Traffic',
    description:
      'Choose Leave Now for real-time traffic or Depart At to plan ahead using historical traffic models.',
    icon: 'clock',
    accent: 'accent',
  },
  {
    title: 'Smart Search & Current Location',
    description:
      'Quickly find addresses or places with autocomplete, or tap "Use Current Location" to start from where you are.',
    icon: 'map-pin',
    accent: 'brand',
  },
  {
    title: 'Interactive Route Summaries & Auto-Refresh',
    description:
      'Compare route times and toll costs visually with animated paths and automatic refreshes that keep travel times up to date.',
    icon: 'route',
    accent: 'accent',
  },
] as const;
