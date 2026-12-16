import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  serializeRouteUrlState,
  parseRouteUrlState,
} from './routeUrlState.ts';
import {
  DEMO_ORIGIN_COORDS,
  DEMO_DESTINATION_COORDS,
  DEMO_ORIGIN_LABEL,
  DEMO_DESTINATION_LABEL,
  DEMO_BUDGET_DOLLARS,
} from './demoConfig.ts';

const DEMO_DEFAULTS = {
  origin: DEMO_ORIGIN_COORDS,
  destination: DEMO_DESTINATION_COORDS,
  originLabel: DEMO_ORIGIN_LABEL,
  destinationLabel: DEMO_DESTINATION_LABEL,
  budget: DEMO_BUDGET_DOLLARS,
  depTimeOption: 'Depart At',
  departureDttm: '2026-12-15T13:00:00.000Z',
  selectedRoute: null,
};

describe('routeUrlState codec', () => {
  it('round-trips a full trip state with Depart At and selectedRoute', () => {
    const input = {
      origin: [-79.3832, 43.6532],
      destination: [-79.6441, 43.589],
      originLabel: 'Toronto City Hall',
      destinationLabel: 'Square One Shopping Centre',
      budget: 25,
      depTimeOption: 'Depart At',
      departureDttm: '2026-12-20T14:30:00.000Z',
      selectedRoute: 1,
    };

    const query = serializeRouteUrlState(input);
    const parsed = parseRouteUrlState(query, DEMO_DEFAULTS);

    assert.equal(parsed.isDemo, false);
    assert.deepEqual(parsed.state, input);
  });

  it('round-trips a Leave Now trip with null selectedRoute and empty labels', () => {
    const input = {
      origin: [-79.5, 43.7],
      destination: [-79.2, 43.8],
      originLabel: '',
      destinationLabel: '',
      budget: 0,
      depTimeOption: 'Leave Now',
      departureDttm: '2026-12-15T18:00:00.000Z',
      selectedRoute: null,
    };

    const query = serializeRouteUrlState(input);
    const parsed = parseRouteUrlState(`?${query}`, DEMO_DEFAULTS);

    assert.equal(parsed.isDemo, false);
    assert.deepEqual(parsed.state.origin, input.origin);
    assert.deepEqual(parsed.state.destination, input.destination);
    assert.equal(parsed.state.originLabel, '');
    assert.equal(parsed.state.destinationLabel, '');
    assert.equal(parsed.state.budget, 0);
    assert.equal(parsed.state.depTimeOption, 'Leave Now');
    assert.equal(parsed.state.selectedRoute, null);
  });

  it('falls back to Demo Mode defaults when query string is empty', () => {
    const parsed = parseRouteUrlState('', DEMO_DEFAULTS);
    assert.equal(parsed.isDemo, true);
    assert.deepEqual(parsed.state, DEMO_DEFAULTS);
  });

  it('falls back to Demo Mode defaults when origin or destination is missing (partial params)', () => {
    const onlyOrigin = parseRouteUrlState('origin=-79.38,43.65&budget=15', DEMO_DEFAULTS);
    assert.equal(onlyOrigin.isDemo, true);
    assert.deepEqual(onlyOrigin.state, DEMO_DEFAULTS);

    const onlyBudget = parseRouteUrlState('budget=30&depTimeOption=Leave+Now', DEMO_DEFAULTS);
    assert.equal(onlyBudget.isDemo, true);
    assert.deepEqual(onlyBudget.state, DEMO_DEFAULTS);
  });

  it('falls back to Demo Mode defaults when origin or destination is malformed or out of range', () => {
    const cases = [
      'origin=abc,def&destination=-79.4,43.8',
      'origin=-79.4,43.8&destination=not-coords',
      'origin=181,43.6&destination=-79.4,43.8',
      'origin=-79.4,95&destination=-79.4,43.8',
      'origin=-79.4&destination=-79.4,43.8',
      'origin=,&destination=-79.4,43.8',
      'origin=-79.4,43.8,10&destination=-79.4,43.8',
    ];

    for (const query of cases) {
      const parsed = parseRouteUrlState(query, DEMO_DEFAULTS);
      assert.equal(parsed.isDemo, true, `Expected demo fallback for: ${query}`);
      assert.deepEqual(parsed.state, DEMO_DEFAULTS);
    }
  });

  it('safely defaults malformed optional parameters while preserving valid origin and destination', () => {
    const query = [
      'origin=-79.38,43.65',
      'destination=-79.64,43.58',
      'budget=not-a-number',
      'depTimeOption=InvalidMode',
      'departureDttm=not-a-date',
      'selectedRoute=-3',
    ].join('&');

    const parsed = parseRouteUrlState(query, DEMO_DEFAULTS);
    assert.equal(parsed.isDemo, false);
    assert.deepEqual(parsed.state.origin, [-79.38, 43.65]);
    assert.deepEqual(parsed.state.destination, [-79.64, 43.58]);
    assert.equal(parsed.state.budget, 0);
    assert.equal(parsed.state.depTimeOption, 'Leave Now');
    assert.equal(parsed.state.selectedRoute, null);
    assert.ok(!Number.isNaN(Date.parse(parsed.state.departureDttm)));
  });

  it('clamps negative or out-of-range budget and non-integer selectedRoute', () => {
    const query = 'origin=-79.38,43.65&destination=-79.64,43.58&budget=-10&selectedRoute=1.5';
    const parsed = parseRouteUrlState(query, DEMO_DEFAULTS);
    assert.equal(parsed.isDemo, false);
    assert.equal(parsed.state.budget, 0);
    assert.equal(parsed.state.selectedRoute, null);
  });
});
