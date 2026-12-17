import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  serializeRouteQuery,
  parseRouteQuery,
  buildNavigatorUrl
} from './routeQueryCodec.ts';

describe('routeQueryCodec', () => {
  it('round-trips a full Depart At trip state including coordinates, labels, budget, departure time, and selected route', () => {
    const state = {
      origin: [-79.87042282, 43.25923426],
      destination: [-79.40029542, 43.8197574],
      originLabel: 'Hamilton Public Library',
      destinationLabel: 'Markham Public Library - Thornhill Community Centre Branch',
      budget: 40,
      depTimeOption: 'Depart At',
      departureDttm: '2026-12-22T13:00:00.000Z',
      selectedRoute: 1,
      demo: false
    };

    const encoded = serializeRouteQuery(state);
    const params = new URLSearchParams(encoded);
    assert.equal(params.get('origin'), '-79.87042282,43.25923426');
    assert.equal(params.get('destination'), '-79.40029542,43.8197574');
    assert.equal(params.get('originLabel'), 'Hamilton Public Library');
    assert.equal(params.get('destinationLabel'), 'Markham Public Library - Thornhill Community Centre Branch');
    assert.equal(params.get('budget'), '40');
    assert.equal(params.get('depTimeOption'), 'Depart At');
    assert.equal(params.get('departureDttm'), '2026-12-22T13:00:00.000Z');
    assert.equal(params.get('selectedRoute'), '1');
    assert.equal(params.has('demo'), false);

    const decoded = parseRouteQuery(`?${encoded}`);
    assert.deepEqual(decoded, {
      ...state,
      hasTripParams: true
    });
  });

  it('serializes an empty default state to an empty query string and bare /navigator URL', () => {
    const emptyState = {
      origin: null,
      destination: null,
      originLabel: '',
      destinationLabel: '',
      budget: 0,
      depTimeOption: 'Leave Now',
      departureDttm: '2026-12-22T13:00:00.000Z',
      selectedRoute: null,
      demo: false
    };

    assert.equal(serializeRouteQuery(emptyState), '');
    assert.equal(buildNavigatorUrl(emptyState), '/navigator');
  });

  it('omits departureDttm when serializing in Leave Now mode and ignores departureDttm when parsing in Leave Now mode', () => {
    const encoded = serializeRouteQuery({
      origin: [-79.87, 43.25],
      destination: [-79.4, 43.81],
      depTimeOption: 'Leave Now',
      departureDttm: '2026-12-22T13:00:00.000Z',
      budget: 15,
      selectedRoute: 0
    });

    const params = new URLSearchParams(encoded);
    assert.equal(params.has('departureDttm'), false);
    assert.equal(params.get('selectedRoute'), '0');
    assert.equal(params.get('budget'), '15');

    const decodedFromLeaveNow = parseRouteQuery(
      '?origin=-79.87,43.25&depTimeOption=Leave+Now&departureDttm=2026-12-22T13:00:00.000Z'
    );
    assert.equal(decodedFromLeaveNow.depTimeOption, 'Leave Now');
    assert.equal(decodedFromLeaveNow.departureDttm, null);
    assert.deepEqual(decodedFromLeaveNow.origin, [-79.87, 43.25]);
    assert.equal(decodedFromLeaveNow.hasTripParams, true);

    const decodedImplicitLeaveNow = parseRouteQuery('?departureDttm=2026-12-22T13:00:00.000Z');
    assert.equal(decodedImplicitLeaveNow.depTimeOption, 'Leave Now');
    assert.equal(decodedImplicitLeaveNow.departureDttm, null);
    assert.equal(decodedImplicitLeaveNow.hasTripParams, false);
  });

  it('omits selectedRoute when null and preserves 0-based index 0', () => {
    const withNull = serializeRouteQuery({
      origin: [-79.87, 43.25],
      selectedRoute: null
    });
    assert.equal(new URLSearchParams(withNull).has('selectedRoute'), false);

    const withZero = serializeRouteQuery({
      origin: [-79.87, 43.25],
      selectedRoute: 0
    });
    assert.equal(new URLSearchParams(withZero).get('selectedRoute'), '0');
    assert.equal(parseRouteQuery(withZero).selectedRoute, 0);
  });

  it('handles demo=true with no trip params and alongside trip params', () => {
    const demoOnlyEncoded = serializeRouteQuery({ demo: true });
    assert.equal(demoOnlyEncoded, 'demo=true');

    const demoOnlyParsed = parseRouteQuery('?demo=true');
    assert.equal(demoOnlyParsed.demo, true);
    assert.equal(demoOnlyParsed.hasTripParams, false);

    const demoWithTripParsed = parseRouteQuery('?demo=true&origin=-79.87,43.25');
    assert.equal(demoWithTripParsed.demo, true);
    assert.equal(demoWithTripParsed.hasTripParams, true);
    assert.deepEqual(demoWithTripParsed.origin, [-79.87, 43.25]);

    assert.equal(parseRouteQuery('?demo=false').demo, false);
    assert.equal(parseRouteQuery('?demo=1').demo, false);
  });

  it('handles missing and partial parameters gracefully without falling back to Demo Mode', () => {
    const emptyParsed = parseRouteQuery('');
    assert.deepEqual(emptyParsed, {
      origin: null,
      destination: null,
      originLabel: '',
      destinationLabel: '',
      budget: 0,
      depTimeOption: 'Leave Now',
      departureDttm: null,
      selectedRoute: null,
      demo: false,
      hasTripParams: false
    });

    const partial = parseRouteQuery('?origin=-79.3832,43.6532&originLabel=Toronto');
    assert.deepEqual(partial.origin, [-79.3832, 43.6532]);
    assert.equal(partial.originLabel, 'Toronto');
    assert.equal(partial.destination, null);
    assert.equal(partial.destinationLabel, '');
    assert.equal(partial.budget, 0);
    assert.equal(partial.depTimeOption, 'Leave Now');
    assert.equal(partial.departureDttm, null);
    assert.equal(partial.selectedRoute, null);
    assert.equal(partial.demo, false);
    assert.equal(partial.hasTripParams, true);
  });

  it('ignores malformed individual fields per-field while preserving valid sibling fields', () => {
    const mixed = parseRouteQuery(
      '?origin=not-a-coord&destination=-79.4,43.81&destinationLabel=Markham&budget=-25&depTimeOption=Teleport&departureDttm=not-a-date&selectedRoute=1.5'
    );

    assert.equal(mixed.origin, null);
    assert.deepEqual(mixed.destination, [-79.4, 43.81]);
    assert.equal(mixed.destinationLabel, 'Markham');
    assert.equal(mixed.budget, 0);
    assert.equal(mixed.depTimeOption, 'Leave Now');
    assert.equal(mixed.departureDttm, null);
    assert.equal(mixed.selectedRoute, null);
    assert.equal(mixed.demo, false);
    assert.equal(mixed.hasTripParams, true);
  });

  it('rejects out-of-range coordinates, non-integer budgets/indices, and invalid dates without falling back to Demo Mode', () => {
    const allBad = parseRouteQuery(
      '?origin=181,43.6&destination=-79.4,95&budget=12.5&depTimeOption=Depart+At&departureDttm=invalid&selectedRoute=-1'
    );

    assert.equal(allBad.origin, null);
    assert.equal(allBad.destination, null);
    assert.equal(allBad.budget, 0);
    assert.equal(allBad.depTimeOption, 'Depart At');
    assert.equal(allBad.departureDttm, null);
    assert.equal(allBad.selectedRoute, null);
    assert.equal(allBad.demo, false);

    const completelyInvalid = parseRouteQuery(
      '?origin=abc,def&destination=1,2,3&budget=free&depTimeOption=Soon&selectedRoute=two'
    );
    assert.equal(completelyInvalid.origin, null);
    assert.equal(completelyInvalid.destination, null);
    assert.equal(completelyInvalid.budget, 0);
    assert.equal(completelyInvalid.depTimeOption, 'Leave Now');
    assert.equal(completelyInvalid.selectedRoute, null);
    assert.equal(completelyInvalid.demo, false);
    assert.equal(completelyInvalid.hasTripParams, false);
  });

  it('accepts URLSearchParams and Next.js searchParams records including array values', () => {
    const fromParams = parseRouteQuery(new URLSearchParams({ budget: '25', selectedRoute: '2' }));
    assert.equal(fromParams.budget, 25);
    assert.equal(fromParams.selectedRoute, 2);
    assert.equal(fromParams.hasTripParams, true);

    const fromRecord = parseRouteQuery({
      origin: ['-79.87,43.25', '-79.00,43.00'],
      budget: '0',
      demo: undefined
    });
    assert.deepEqual(fromRecord.origin, [-79.87, 43.25]);
    assert.equal(fromRecord.budget, 0);
    assert.equal(fromRecord.demo, false);
    assert.equal(fromRecord.hasTripParams, true);
  });
});
