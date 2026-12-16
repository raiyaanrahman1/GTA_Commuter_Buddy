export type DepartureTimeOption = 'Leave Now' | 'Depart At';

export interface TripUrlState {
  origin: [number, number];
  destination: [number, number];
  originLabel: string;
  destinationLabel: string;
  budget: number;
  depTimeOption: DepartureTimeOption;
  departureDttm: string;
  selectedRoute: number | null;
}

export type ParsedRouteUrlState =
  | { isDemo: true; state: TripUrlState }
  | { isDemo: false; state: TripUrlState };

const MAX_BUDGET_DOLLARS = 200;

const parseCoordinates = (raw: string | null): [number, number] | null => {
  if (!raw) return null;
  const parts = raw.split(',');
  if (parts.length !== 2) return null;
  if (parts[0].trim() === '' || parts[1].trim() === '') return null;

  const lng = Number(parts[0]);
  const lat = Number(parts[1]);
  if (!Number.isFinite(lng) || !Number.isFinite(lat)) return null;
  if (lng < -180 || lng > 180 || lat < -90 || lat > 90) return null;

  return [lng, lat];
};

const parseBudget = (raw: string | null): number => {
  if (!raw || raw.trim() === '') return 0;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed < 0) return 0;
  return Math.min(MAX_BUDGET_DOLLARS, parsed);
};

const parseDepTimeOption = (raw: string | null): DepartureTimeOption => {
  return raw === 'Depart At' ? 'Depart At' : 'Leave Now';
};

const parseDepartureDttm = (raw: string | null, depTimeOption: DepartureTimeOption): string => {
  if (depTimeOption === 'Depart At' && raw && raw.trim() !== '') {
    const timestamp = Date.parse(raw);
    if (!Number.isNaN(timestamp)) {
      return new Date(timestamp).toISOString();
    }
  }
  return new Date().toISOString();
};

const parseSelectedRoute = (raw: string | null): number | null => {
  if (!raw || raw.trim() === '') return null;
  const parsed = Number(raw);
  if (!Number.isInteger(parsed) || parsed < 0) return null;
  return parsed;
};

/**
 * Serializes a complete trip state into URL query parameters (without leading '?').
 */
export const serializeRouteUrlState = (state: TripUrlState): string => {
  const params = new URLSearchParams();
  params.set('origin', `${state.origin[0]},${state.origin[1]}`);
  params.set('destination', `${state.destination[0]},${state.destination[1]}`);

  if (state.originLabel) {
    params.set('originLabel', state.originLabel);
  }
  if (state.destinationLabel) {
    params.set('destinationLabel', state.destinationLabel);
  }

  params.set('budget', String(state.budget));
  params.set('depTimeOption', state.depTimeOption);

  if (state.depTimeOption === 'Depart At' && state.departureDttm) {
    params.set('departureDttm', state.departureDttm);
  }

  if (state.selectedRoute !== null) {
    params.set('selectedRoute', String(state.selectedRoute));
  }

  return params.toString();
};

/**
 * Parses URL query parameters into trip state, falling back to Demo Mode defaults
 * when required coordinates are missing, partial, or malformed.
 */
export const parseRouteUrlState = (
  search: string | URLSearchParams,
  demoDefaults: TripUrlState
): ParsedRouteUrlState => {
  const params = typeof search === 'string'
    ? new URLSearchParams(search.startsWith('?') ? search.slice(1) : search)
    : search;

  const origin = parseCoordinates(params.get('origin'));
  const destination = parseCoordinates(params.get('destination'));

  if (!origin || !destination) {
    return {
      isDemo: true,
      state: { ...demoDefaults },
    };
  }

  const depTimeOption = parseDepTimeOption(params.get('depTimeOption'));

  return {
    isDemo: false,
    state: {
      origin,
      destination,
      originLabel: params.get('originLabel') ?? '',
      destinationLabel: params.get('destinationLabel') ?? '',
      budget: parseBudget(params.get('budget')),
      depTimeOption,
      departureDttm: parseDepartureDttm(params.get('departureDttm'), depTimeOption),
      selectedRoute: parseSelectedRoute(params.get('selectedRoute')),
    },
  };
};
