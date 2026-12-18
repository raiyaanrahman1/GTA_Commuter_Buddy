export interface FlowVisual {
  src: string;
  alt: string;
  width: number;
  height: number;
  label?: string;
  caption: string;
  badgeText?: string;
}

export interface TechnicalFlowStep {
  stepNumber: number;
  title: string;
  description: string;
  visual?: FlowVisual;
}

export type EngineeringFeatureIconName =
  | 'network'
  | 'database'
  | 'shield'
  | 'gps'
  | 'search'
  | 'layers';

export interface EngineeringFeatureItem {
  title: string;
  description: string;
  icon: EngineeringFeatureIconName;
  accent: 'brand' | 'accent';
}

export const PRELOADED_STARTUP_VISUALS: readonly FlowVisual[] = [
  {
    src: '/initial_GTA_graph.jpg',
    alt: 'Raw OpenStreetMap road network graph of the Greater Toronto Area before filtering',
    width: 2772,
    height: 1592,
    label: 'Before — Raw OSMnx Road Network',
    caption: 'Dense initial OpenStreetMap street graph extracted for the Greater Toronto Area.',
    badgeText: 'Under-the-hood graph visualization (not actual UI)',
  },
  {
    src: '/preloaded_graph.jpg',
    alt: 'Pre-loaded GTA Graph of major intersections and 407 Toll Graph interchanges held in memory',
    width: 2770,
    height: 1586,
    label: 'After — Pre-loaded GTA & 407 Toll Graphs',
    caption:
      'Filtered GTA Graph (major intersections) and 407 Toll Graph (interchanges indexed by reference distance) cached in memory on startup.',
    badgeText: 'Under-the-hood graph visualization (not actual UI)',
  },
] as const;

export const TECHNICAL_FLOW_STEPS: readonly TechnicalFlowStep[] = [
  {
    stepNumber: 1,
    title: 'Build the User Route Graph',
    description:
      'Query the HERE API for 3 candidate routes and map their polylines onto the 407 Toll Graph and GTA Graph. If no candidate qualifies as a Budget-Eligible Route, the engine returns immediately.',
    visual: {
      src: '/user_route_graph.jpg',
      alt: 'User Route Graph mapping 3 HERE API candidate polylines onto the pre-loaded road network',
      width: 1174,
      height: 1092,
      caption:
        'Candidate route polylines projected onto nearby 407 Toll Graph interchanges and GTA Graph nodes.',
      badgeText: 'Under-the-hood graph visualization (not actual UI)',
    },
  },
  {
    stepNumber: 2,
    title: 'Simplify into a Connected Graph',
    description:
      'Thin 407 toll nodes to at least 5 km spacing to keep the search space compact, then connect nearby non-toll GTA nodes to their closest Highway 407 ETR interchanges.',
    visual: {
      src: '/connected_graph.jpg',
      alt: 'Simplified Connected Graph with thinned toll nodes and local connector edges',
      width: 1288,
      height: 1094,
      caption:
        'Thinned toll interchanges (≥ 5 km spacing) linked to adjacent non-toll corridor nodes.',
      badgeText: 'Under-the-hood graph visualization (not actual UI)',
    },
  },
  {
    stepNumber: 3,
    title: 'Real-Time Edge Weights',
    description:
      'Query the HERE API between graph waypoints to populate live traffic durations (Leave Now) or predictive historical travel times (Depart At) as directed edge weights.',
  },
  {
    stepNumber: 4,
    title: 'Official 407 ETR Toll Pricing',
    description:
      'Compute exact segment toll costs directly from official 407 ETR light-vehicle rate tables (time-of-day, direction, and zone) rather than relying on potentially outdated third-party estimates.',
    visual: {
      src: '/407_toll_rates.jpg',
      alt: 'Official 407 ETR light-vehicle toll rate chart used for segment cost calculation',
      width: 2420,
      height: 1236,
      caption:
        'Official 407 ETR light-vehicle rate schedule used to price each highway segment accurately.',
      badgeText: 'Under-the-hood graph visualization (not actual UI)',
    },
  },
  {
    stepNumber: 5,
    title: "Constrained Dijkstra's Algorithm",
    description:
      "Run a budget-constrained Dijkstra's search over the weighted Connected Graph to find the shortest-duration path whose cumulative toll cost stays within the user's Commute Budget.",
    visual: {
      src: '/best_route.jpg',
      alt: "Final evaluated best-route graph selected by Constrained Dijkstra's Algorithm",
      width: 1106,
      height: 1032,
      caption:
        'Optimal combination of 407 ETR entrances, exits, and toll-free roads under budget.',
      badgeText: 'Under-the-hood graph visualization (not actual UI)',
    },
  },
] as const;

export const ENGINEERING_FEATURES: readonly EngineeringFeatureItem[] = [
  {
    title: 'Pre-Loaded In-Memory Road Networks',
    description:
      'OSMnx GTA Graph and 407 Toll Graph are extracted and cached in memory before any user request arrives.',
    icon: 'network',
    accent: 'brand',
  },
  {
    title: 'Sliding TTL Route Cache',
    description:
      'Backend SlidingTTLCache avoids recomputing identical route and traffic requests within a 5-minute sliding window.',
    icon: 'database',
    accent: 'accent',
  },
  {
    title: 'Redis-Backed Rate Limiting',
    description:
      'FastAPI, SlowAPI, and Redis enforce per-client request limits to protect upstream HERE API routing quotas.',
    icon: 'shield',
    accent: 'brand',
  },
  {
    title: 'Geolocation Accuracy Caching',
    description:
      'Frontend checks GPS accuracy and movement thresholds before re-querying device location.',
    icon: 'gps',
    accent: 'accent',
  },
  {
    title: 'Custom Mapbox Search UI',
    description:
      'Built directly on Mapbox Search JS for cleaner, theme-consistent address and POI autocomplete.',
    icon: 'search',
    accent: 'brand',
  },
  {
    title: 'Modular Architecture & Automated Tests',
    description:
      'Separated routing engine, FastAPI service layer, and typed Next.js frontend hooks with automated test coverage.',
    icon: 'layers',
    accent: 'accent',
  },
] as const;
