import type {
  DepTimeOption,
  ParsedRouteQuery,
  RouteQueryInput,
  RouteQueryState
} from '../types';

export type {
  DepTimeOption,
  ParsedRouteQuery,
  RouteQueryInput,
  RouteQueryState
};

const NON_NEGATIVE_INT_REGEX = /^\d+$/;
const LOCAL_SPACE_DATETIME_REGEX = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}(:\d{2})?$/;

const isValidCoordinatePair = (coords: [number, number] | null | undefined): coords is [number, number] => {
  if (!Array.isArray(coords) || coords.length !== 2) return false;
  const [lng, lat] = coords;
  return (
    typeof lng === 'number' &&
    typeof lat === 'number' &&
    Number.isFinite(lng) &&
    Number.isFinite(lat) &&
    lng >= -180 &&
    lng <= 180 &&
    lat >= -90 &&
    lat <= 90
  );
};

const parseCoordinatePair = (raw: string | null): [number, number] | null => {
  if (!raw) return null;
  const parts = raw.split(',');
  if (parts.length !== 2) return null;
  const [lngStr, latStr] = parts.map((part) => part.trim());
  if (!lngStr || !latStr) return null;

  const lng = Number(lngStr);
  const lat = Number(latStr);
  if (!isValidCoordinatePair([lng, lat])) return null;
  return [lng, lat];
};

const parseNonNegativeInt = (raw: string | null): number | null => {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!NON_NEGATIVE_INT_REGEX.test(trimmed)) return null;
  const value = Number(trimmed);
  if (!Number.isSafeInteger(value) || value < 0) return null;
  return value;
};

const isValidDepartureDttm = (raw: string | null | undefined): raw is string => {
  if (!raw) return false;
  const trimmed = raw.trim();
  if (!trimmed) return false;
  const normalized = LOCAL_SPACE_DATETIME_REGEX.test(trimmed)
    ? trimmed.replace(' ', 'T')
    : trimmed;
  const parsed = new Date(normalized);
  return !Number.isNaN(parsed.getTime());
};

const toURLSearchParams = (input: RouteQueryInput): URLSearchParams => {
  if (typeof input === 'string') {
    const query = input.startsWith('?') ? input.slice(1) : input;
    return new URLSearchParams(query);
  }
  if (input instanceof URLSearchParams) {
    return input;
  }

  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(input)) {
    if (Array.isArray(value)) {
      if (value.length > 0 && value[0] !== undefined) {
        params.set(key, value[0]);
      }
    } else if (value !== undefined) {
      params.set(key, value);
    }
  }
  return params;
};

export const serializeRouteQuery = (state: Partial<RouteQueryState>): string => {
  const params = new URLSearchParams();

  if (isValidCoordinatePair(state.origin)) {
    params.set('origin', `${state.origin[0]},${state.origin[1]}`);
  }
  if (isValidCoordinatePair(state.destination)) {
    params.set('destination', `${state.destination[0]},${state.destination[1]}`);
  }
  if (state.originLabel) {
    params.set('originLabel', state.originLabel);
  }
  if (state.destinationLabel) {
    params.set('destinationLabel', state.destinationLabel);
  }
  if (
    typeof state.budget === 'number' &&
    Number.isSafeInteger(state.budget) &&
    state.budget > 0
  ) {
    params.set('budget', String(state.budget));
  }
  if (state.depTimeOption === 'Depart At') {
    params.set('depTimeOption', 'Depart At');
    if (isValidDepartureDttm(state.departureDttm)) {
      params.set('departureDttm', state.departureDttm);
    }
  }
  if (
    typeof state.selectedRoute === 'number' &&
    Number.isSafeInteger(state.selectedRoute) &&
    state.selectedRoute >= 0
  ) {
    params.set('selectedRoute', String(state.selectedRoute));
  }
  if (state.demo === true) {
    params.set('demo', 'true');
  }

  return params.toString();
};

export const parseRouteQuery = (input: RouteQueryInput): ParsedRouteQuery => {
  const params = toURLSearchParams(input);

  const origin = parseCoordinatePair(params.get('origin'));
  const destination = parseCoordinatePair(params.get('destination'));
  const originLabel = params.get('originLabel') ?? '';
  const destinationLabel = params.get('destinationLabel') ?? '';

  const parsedBudget = parseNonNegativeInt(params.get('budget'));
  const budget = parsedBudget ?? 0;

  const rawDepTimeOption = params.get('depTimeOption');
  const hasValidDepTimeOption =
    rawDepTimeOption === 'Leave Now' || rawDepTimeOption === 'Depart At';
  const depTimeOption: DepTimeOption =
    rawDepTimeOption === 'Depart At' ? 'Depart At' : 'Leave Now';

  const rawDepartureDttm = params.get('departureDttm');
  const departureDttm =
    depTimeOption === 'Depart At' && isValidDepartureDttm(rawDepartureDttm)
      ? rawDepartureDttm.trim()
      : null;

  const selectedRoute = parseNonNegativeInt(params.get('selectedRoute'));
  const demo = params.get('demo') === 'true';

  const hasTripParams =
    origin !== null ||
    destination !== null ||
    originLabel !== '' ||
    destinationLabel !== '' ||
    parsedBudget !== null ||
    hasValidDepTimeOption ||
    selectedRoute !== null;

  return {
    origin,
    destination,
    originLabel,
    destinationLabel,
    budget,
    depTimeOption,
    departureDttm,
    selectedRoute,
    demo,
    hasTripParams
  };
};

export const buildNavigatorUrl = (
  state: Partial<RouteQueryState>,
  pathname: string = '/navigator'
): string => {
  const query = serializeRouteQuery(state);
  return query ? `${pathname}?${query}` : pathname;
};
