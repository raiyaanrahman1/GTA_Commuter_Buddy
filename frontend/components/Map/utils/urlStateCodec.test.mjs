import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  serializeTripQueryParams,
  parseTripQueryParams
} from './urlStateCodec.ts';
import {
  DEMO_ORIGIN_COORDS,
  DEMO_DESTINATION_COORDS,
  DEMO_ORIGIN_LABEL,
  DEMO_DESTINATION_LABEL,
  DEMO_BUDGET_DOLLARS
} from './demoConfig.ts';
import { getNextDemoDeparture } from './routeUtils.ts';

const DEMO_FALLBACK = {
  origin: DEMO_ORIGIN_COORDS,
  destination: DEMO_DESTINATION_COORDS,
  originLabel: DEMO_ORIGIN_LABEL,
  destinationLabel: DEMO_DESTINATION_LABEL,
  budget: DEMO_BUDGET_DOLLARS,
  depTimeOption: 'Depart At',
  departureDttm: getNextDemoDeparture(new Date('2026-12-16T15:00:00.000Z')),
  selectedRoute: null
};

const DEFAULT_LEAVE_NOW_DTTM = '2026-12-16T10:00';

describe('urlStateCodec', () => {
  it('round-trips a complete Depart At trip state including selectedRoute', () => {
    const input = {
      origin: [-79.87042282, 43.25923426],
      destination: [-79.40029542, 43.8197574],
      originLabel: 'Hamilton Public Library',
      destinationLabel: 'Markham Public Library - Thornhill Community Centre Branch',
      budget: 25.5,
      depTimeOption: 'Depart At',
      departureDttm: '2026-12-22T13:00:00.000Z',
      selectedRoute: 1
    };

    const params = serializeTripQueryParams(input);
    const parsed = parseTripQueryParams(params, DEMO_FALLBACK, DEFAULT_LEAVE_NOW_DTTM);

    assert.equal(parsed.source, 'url');
    assert.deepEqual(parsed.state, input);
  });

  it('round-trips a Leave Now trip state, omitting departureDttm and null selectedRoute', () => {
    const input = {
      origin: [-79.3832, 43.6532],
      destination: [-79.6441, 43.589],
      originLabel: 'Toronto City Hall & Square',
      destinationLabel: 'Square One, Mississauga',
      budget: 0,
      depTimeOption: 'Leave Now',
      departureDttm: '2026-12-16T09:30',
      selectedRoute: null
    };

    const params = serializeTripQueryParams(input);
    assert.equal(params.has('departureDttm'), false);
    assert.equal(params.has('selectedRoute'), false);

    const parsed = parseTripQueryParams(`?${params.toString()}`, DEMO_FALLBACK, DEFAULT_LEAVE_NOW_DTTM);
    assert.equal(parsed.source, 'url');
    assert.deepEqual(parsed.state, {
      ...input,
      departureDttm: DEFAULT_LEAVE_NOW_DTTM
    });
  });

  it('falls back to Demo Mode defaults when query parameters are absent', () => {
    const parsedEmpty = parseTripQueryParams('', DEMO_FALLBACK, DEFAULT_LEAVE_NOW_DTTM);
    assert.equal(parsedEmpty.source, 'demo');
    assert.deepEqual(parsedEmpty.state, DEMO_FALLBACK);

    const parsedBlankParams = parseTripQueryParams(new URLSearchParams(), DEMO_FALLBACK, DEFAULT_LEAVE_NOW_DTTM);
    assert.equal(parsedBlankParams.source, 'demo');
    assert.deepEqual(parsedBlankParams.state, DEMO_FALLBACK);
  });

  it('hydrates minimal valid origin and destination with safe defaults for omitted optional params', () => {
    const parsed = parseTripQueryParams(
      'origin=-79.3832,43.6532&destination=-79.6441,43.589',
      DEMO_FALLBACK,
      DEFAULT_LEAVE_NOW_DTTM
    );

    assert.equal(parsed.source, 'url');
    assert.deepEqual(parsed.state, {
      origin: [-79.3832, 43.6532],
      destination: [-79.6441, 43.589],
      originLabel: '',
      destinationLabel: '',
      budget: 0,
      depTimeOption: 'Leave Now',
      departureDttm: DEFAULT_LEAVE_NOW_DTTM,
      selectedRoute: null
    });
  });

  it('falls back to Demo Mode defaults for partial parameters missing origin or destination', () => {
    const onlyOrigin = parseTripQueryParams('origin=-79.3832,43.6532&budget=20', DEMO_FALLBACK, DEFAULT_LEAVE_NOW_DTTM);
    assert.equal(onlyOrigin.source, 'demo');
    assert.deepEqual(onlyOrigin.state, DEMO_FALLBACK);

    const onlyDestination = parseTripQueryParams('destination=-79.6441,43.589', DEMO_FALLBACK, DEFAULT_LEAVE_NOW_DTTM);
    assert.equal(onlyDestination.source, 'demo');
    assert.deepEqual(onlyDestination.state, DEMO_FALLBACK);

    const onlyBudget = parseTripQueryParams('budget=15&depTimeOption=Leave+Now', DEMO_FALLBACK, DEFAULT_LEAVE_NOW_DTTM);
    assert.equal(onlyBudget.source, 'demo');
    assert.deepEqual(onlyBudget.state, DEMO_FALLBACK);
  });

  it('falls back to Demo Mode defaults for malformed coordinate values', () => {
    const malformedCases = [
      'origin=abc&destination=-79.6441,43.589',
      'origin=-79.3832&destination=-79.6441,43.589',
      'origin=-200,43.6532&destination=-79.6441,43.589',
      'origin=-79.3832,95&destination=-79.6441,43.589',
      'origin=-79.3832,43.6532&destination=,43.589',
      'origin=-79.3832,43.6532&destination=NaN,43.589'
    ];

    for (const query of malformedCases) {
      const parsed = parseTripQueryParams(query, DEMO_FALLBACK, DEFAULT_LEAVE_NOW_DTTM);
      assert.equal(parsed.source, 'demo', `Expected demo fallback for: ${query}`);
      assert.deepEqual(parsed.state, DEMO_FALLBACK);
    }
  });

  it('falls back to Demo Mode defaults for malformed budget, departure, or selectedRoute values', () => {
    const base = 'origin=-79.3832,43.6532&destination=-79.6441,43.589';
    const malformedCases = [
      `${base}&budget=abc`,
      `${base}&budget=-5`,
      `${base}&budget=`,
      `${base}&budget=Infinity`,
      `${base}&depTimeOption=Tomorrow`,
      `${base}&depTimeOption=Depart+At`,
      `${base}&depTimeOption=Depart+At&departureDttm=not-a-date`,
      `${base}&depTimeOption=Leave+Now&departureDttm=invalid`,
      `${base}&selectedRoute=-1`,
      `${base}&selectedRoute=1.5`,
      `${base}&selectedRoute=abc`,
      `${base}&selectedRoute=`
    ];

    for (const query of malformedCases) {
      const parsed = parseTripQueryParams(query, DEMO_FALLBACK, DEFAULT_LEAVE_NOW_DTTM);
      assert.equal(parsed.source, 'demo', `Expected demo fallback for: ${query}`);
      assert.deepEqual(parsed.state, DEMO_FALLBACK);
    }
  });
});
