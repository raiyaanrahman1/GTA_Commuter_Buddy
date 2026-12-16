export type DepTimeOption = 'Leave Now' | 'Depart At';

export interface TripUrlState {
  origin: [number, number] | null;
  destination: [number, number] | null;
  originLabel: string;
  destinationLabel: string;
  budget: number;
  depTimeOption: DepTimeOption;
  departureDttm: string;
  selectedRoute: number | null;
}

export interface ParsedTripQueryResult {
  source: 'url' | 'demo';
  state: TripUrlState;
}

const VALID_DEP_TIME_OPTIONS: ReadonlySet<string> = new Set(['Leave Now', 'Depart At']);

const formatCoords = (coords: [number, number]): string => `${coords[0]},${coords[1]}`;

const parseCoords = (raw: string | null): [number, number] | null => {
  if (!raw) return null;
  const parts = raw.split(',');
  if (parts.length !== 2) return null;
  const [lngStr, latStr] = parts;
  if (lngStr.trim() === '' || latStr.trim() === '') return null;

  const lng = Number(lngStr);
  const lat = Number(latStr);
  if (!Number.isFinite(lng) || !Number.isFinite(lat)) return null;
  if (lng < -180 || lng > 180 || lat < -90 || lat > 90) return null;

  return [lng, lat];
};

const parseBudget = (raw: string | null): number | null => {
  if (raw === null) return 0;
  if (raw.trim() === '') return null;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed < 0) return null;
  return parsed;
};

const parseDepTimeOption = (raw: string | null): DepTimeOption | null => {
  if (raw === null) return 'Leave Now';
  if (!VALID_DEP_TIME_OPTIONS.has(raw)) return null;
  return raw as DepTimeOption;
};

const parseSelectedRoute = (
  raw: string | null
): { valid: true; value: number | null } | { valid: false } => {
  if (raw === null) return { valid: true, value: null };
  if (!/^\d+$/.test(raw)) return { valid: false };
  const parsed = Number(raw);
  if (!Number.isSafeInteger(parsed) || parsed < 0) return { valid: false };
  return { valid: true, value: parsed };
};

const isValidDateString = (raw: string): boolean => {
  if (raw.trim() === '') return false;
  return !Number.isNaN(new Date(raw).getTime());
};

export const serializeTripQueryParams = (state: TripUrlState): URLSearchParams => {
  const params = new URLSearchParams();

  if (state.origin) {
    params.set('origin', formatCoords(state.origin));
  }
  if (state.destination) {
    params.set('destination', formatCoords(state.destination));
  }
  if (state.originLabel.trim() !== '') {
    params.set('originLabel', state.originLabel);
  }
  if (state.destinationLabel.trim() !== '') {
    params.set('destinationLabel', state.destinationLabel);
  }
  if (Number.isFinite(state.budget) && state.budget >= 0) {
    params.set('budget', String(state.budget));
  }
  params.set('depTimeOption', state.depTimeOption);
  if (state.depTimeOption === 'Depart At' && state.departureDttm.trim() !== '') {
    params.set('departureDttm', state.departureDttm);
  }
  if (state.selectedRoute !== null && Number.isInteger(state.selectedRoute) && state.selectedRoute >= 0) {
    params.set('selectedRoute', String(state.selectedRoute));
  }

  return params;
};

export const parseTripQueryParams = (
  input: URLSearchParams | string,
  demoFallback: TripUrlState,
  defaultLeaveNowDttm: string
): ParsedTripQueryResult => {
  const params = typeof input === 'string' ? new URLSearchParams(input) : input;
  const fallbackResult: ParsedTripQueryResult = {
    source: 'demo',
    state: { ...demoFallback }
  };

  const origin = parseCoords(params.get('origin'));
  const destination = parseCoords(params.get('destination'));
  if (!origin || !destination) {
    return fallbackResult;
  }

  const budget = parseBudget(params.get('budget'));
  if (budget === null) {
    return fallbackResult;
  }

  const depTimeOption = parseDepTimeOption(params.get('depTimeOption'));
  if (depTimeOption === null) {
    return fallbackResult;
  }

  const rawDepartureDttm = params.get('departureDttm');
  let departureDttm: string;
  if (depTimeOption === 'Depart At') {
    if (rawDepartureDttm === null || !isValidDateString(rawDepartureDttm)) {
      return fallbackResult;
    }
    departureDttm = rawDepartureDttm;
  } else {
    if (rawDepartureDttm !== null && !isValidDateString(rawDepartureDttm)) {
      return fallbackResult;
    }
    departureDttm = rawDepartureDttm ?? defaultLeaveNowDttm;
  }

  const parsedSelectedRoute = parseSelectedRoute(params.get('selectedRoute'));
  if (!parsedSelectedRoute.valid) {
    return fallbackResult;
  }

  return {
    source: 'url',
    state: {
      origin,
      destination,
      originLabel: params.get('originLabel') ?? '',
      destinationLabel: params.get('destinationLabel') ?? '',
      budget,
      depTimeOption,
      departureDttm,
      selectedRoute: parsedSelectedRoute.value
    }
  };
};
