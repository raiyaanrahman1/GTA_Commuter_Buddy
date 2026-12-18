export type DepTimeOption = 'Leave Now' | 'Depart At';

export interface TripQueryInput {
  origin: [number, number] | null;
  destination: [number, number] | null;
  originLabel: string;
  destinationLabel: string;
  budget: number;
  depTimeOption: string;
  departureDttm: string | null;
}

export interface ParsedRouteQuery {
  origin?: [number, number];
  destination?: [number, number];
  originLabel?: string;
  destinationLabel?: string;
  budget?: number;
  depTimeOption?: DepTimeOption;
  departureDttm?: string;
  demo: boolean;
  hasTripParams: boolean;
}

export type ResolvedTripQuery =
  | {
      mode: 'demo';
      demoMode: true;
    }
  | ({
      mode: 'url' | 'empty';
      demoMode: false;
      depTimeOption: DepTimeOption;
    } & Omit<TripQueryInput, 'depTimeOption'>);

export type QueryInputSource =
  | string
  | URLSearchParams
  | Record<string, string | string[] | undefined>;

const VALID_DEP_TIME_OPTIONS = new Set<string>(['Leave Now', 'Depart At']);
const NON_NEGATIVE_INTEGER_REGEX = /^\d+$/;
const LOCAL_SPACE_DATETIME_REGEX = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}(:\d{2})?$/;

const toURLSearchParams = (source: QueryInputSource): URLSearchParams => {
  if (typeof source === 'string') {
    return new URLSearchParams(source.startsWith('?') ? source.slice(1) : source);
  }
  if (source instanceof URLSearchParams) {
    return source;
  }
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(source)) {
    if (typeof value === 'string') {
      params.set(key, value);
    } else if (Array.isArray(value) && typeof value[0] === 'string') {
      params.set(key, value[0]);
    }
  }
  return params;
};

const parseCoords = (raw: string | null): [number, number] | undefined => {
  if (!raw) return undefined;
  const parts = raw.split(',');
  if (parts.length !== 2) return undefined;
  const [lngStr, latStr] = parts;
  if (!lngStr.trim() || !latStr.trim()) return undefined;
  const lng = Number(lngStr);
  const lat = Number(latStr);
  if (!Number.isFinite(lng) || !Number.isFinite(lat)) return undefined;
  if (lng < -180 || lng > 180 || lat < -90 || lat > 90) return undefined;
  return [lng, lat];
};

const parseBudget = (raw: string | null): number | undefined => {
  if (raw === null) return undefined;
  const trimmed = raw.trim();
  if (!NON_NEGATIVE_INTEGER_REGEX.test(trimmed)) return undefined;
  const value = Number(trimmed);
  if (!Number.isSafeInteger(value) || value < 0) return undefined;
  return value;
};

const parseDepTimeOption = (raw: string | null): DepTimeOption | undefined => {
  if (!raw || !VALID_DEP_TIME_OPTIONS.has(raw)) return undefined;
  return raw as DepTimeOption;
};

const parseValidDepartureDttm = (raw: string | null): string | undefined => {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  const normalized = LOCAL_SPACE_DATETIME_REGEX.test(trimmed)
    ? trimmed.replace(' ', 'T')
    : trimmed;
  const parsed = new Date(normalized);
  if (Number.isNaN(parsed.getTime())) return undefined;
  return trimmed;
};

const parseLabel = (raw: string | null): string | undefined => {
  if (!raw) return undefined;
  return raw.trim().length > 0 ? raw : undefined;
};

export const parseRouteQuery = (source: QueryInputSource): ParsedRouteQuery => {
  const params = toURLSearchParams(source);

  const origin = parseCoords(params.get('origin'));
  const destination = parseCoords(params.get('destination'));
  const originLabel = parseLabel(params.get('originLabel'));
  const destinationLabel = parseLabel(params.get('destinationLabel'));
  const budget = parseBudget(params.get('budget'));
  const depTimeOption = parseDepTimeOption(params.get('depTimeOption'));
  const departureDttm =
    depTimeOption === 'Depart At'
      ? parseValidDepartureDttm(params.get('departureDttm'))
      : undefined;
  const demo = params.get('demo') === 'true';

  const hasTripParams =
    origin !== undefined ||
    destination !== undefined ||
    originLabel !== undefined ||
    destinationLabel !== undefined ||
    budget !== undefined ||
    depTimeOption !== undefined ||
    departureDttm !== undefined;

  return {
    origin,
    destination,
    originLabel,
    destinationLabel,
    budget,
    depTimeOption,
    departureDttm,
    demo,
    hasTripParams
  };
};

export const encodeRouteQuery = (input: TripQueryInput): string => {
  const normalizedOption: DepTimeOption =
    input.depTimeOption === 'Depart At' ? 'Depart At' : 'Leave Now';
  const normalizedBudget =
    Number.isFinite(input.budget) && input.budget >= 0 ? Math.floor(input.budget) : 0;
  const hasOriginLabel = input.originLabel.trim().length > 0;
  const hasDestinationLabel = input.destinationLabel.trim().length > 0;
  const validDttm =
    normalizedOption === 'Depart At' ? parseValidDepartureDttm(input.departureDttm) : undefined;

  const isEmptyDefault =
    input.origin === null &&
    input.destination === null &&
    !hasOriginLabel &&
    !hasDestinationLabel &&
    normalizedBudget === 0 &&
    normalizedOption === 'Leave Now';

  if (isEmptyDefault) {
    return '';
  }

  const params = new URLSearchParams();
  if (input.origin) {
    params.set('origin', `${input.origin[0]},${input.origin[1]}`);
  }
  if (input.destination) {
    params.set('destination', `${input.destination[0]},${input.destination[1]}`);
  }
  if (hasOriginLabel) {
    params.set('originLabel', input.originLabel);
  }
  if (hasDestinationLabel) {
    params.set('destinationLabel', input.destinationLabel);
  }
  params.set('budget', String(normalizedBudget));
  params.set('depTimeOption', normalizedOption);
  if (validDttm) {
    params.set('departureDttm', validDttm);
  }

  return params.toString();
};

export interface FullScreenNavigatorUrlOptions {
  isUntouchedDemo: boolean;
  trip: TripQueryInput;
  pathname?: string;
}

export const buildNavigatorUrl = (input: TripQueryInput, pathname: string = '/navigator'): string => {
  const query = encodeRouteQuery(input);
  return query ? `${pathname}?${query}` : pathname;
};

/**
 * Builds the Full Screen handoff URL: preserves Demo Mode (?demo=true) while demo inputs
 * are untouched, otherwise encodes the current trip inputs (or bare /navigator when cleared).
 */
export const buildFullScreenNavigatorUrl = ({
  isUntouchedDemo,
  trip,
  pathname = '/navigator'
}: FullScreenNavigatorUrlOptions): string => {
  if (isUntouchedDemo) {
    return `${pathname}?demo=true`;
  }
  return buildNavigatorUrl(trip, pathname);
};

export const resolveTripQuery = (source: QueryInputSource): ResolvedTripQuery => {
  const parsed = parseRouteQuery(source);

  if (parsed.hasTripParams) {
    const depTimeOption: DepTimeOption = parsed.depTimeOption ?? 'Leave Now';
    return {
      mode: 'url',
      demoMode: false,
      origin: parsed.origin ?? null,
      destination: parsed.destination ?? null,
      originLabel: parsed.originLabel ?? '',
      destinationLabel: parsed.destinationLabel ?? '',
      budget: parsed.budget ?? 0,
      depTimeOption,
      departureDttm: depTimeOption === 'Depart At' ? (parsed.departureDttm ?? null) : null
    };
  }

  if (parsed.demo) {
    return {
      mode: 'demo',
      demoMode: true
    };
  }

  return {
    mode: 'empty',
    demoMode: false,
    origin: null,
    destination: null,
    originLabel: '',
    destinationLabel: '',
    budget: 0,
    depTimeOption: 'Leave Now',
    departureDttm: null
  };
};
