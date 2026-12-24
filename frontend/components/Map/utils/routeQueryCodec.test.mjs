import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  encodeRouteQuery,
  parseRouteQuery,
  resolveTripQuery,
  buildNavigatorUrl,
  buildFullScreenNavigatorUrl
} from './routeQueryCodec.ts';

describe('routeQueryCodec: encodeRouteQuery & parseRouteQuery', () => {
  it('round-trips a full Depart At trip with coordinates, labels, budget, and departureDttm', () => {
    const input = {
      origin: [-79.87042282, 43.25923426],
      destination: [-79.40029542, 43.8197574],
      originLabel: 'Hamilton Public Library',
      destinationLabel: 'Markham Public Library - Thornhill Community Centre Branch',
      budget: 40,
      depTimeOption: 'Depart At',
      departureDttm: '2026-12-22T13:00:00.000Z'
    };

    const query = encodeRouteQuery(input);
    const parsed = parseRouteQuery(query);

    assert.deepEqual(parsed.origin, input.origin);
    assert.deepEqual(parsed.destination, input.destination);
    assert.equal(parsed.originLabel, input.originLabel);
    assert.equal(parsed.destinationLabel, input.destinationLabel);
    assert.equal(parsed.budget, 40);
    assert.equal(parsed.depTimeOption, 'Depart At');
    assert.equal(parsed.departureDttm, '2026-12-22T13:00:00.000Z');
    assert.equal(parsed.demo, false);
    assert.equal(parsed.hasTripParams, true);
  });

  it('omits departureDttm when encoding Leave Now and ignores departureDttm when parsing Leave Now', () => {
    const query = encodeRouteQuery({
      origin: [-79.87, 43.25],
      destination: [-79.4, 43.81],
      originLabel: 'Hamilton',
      destinationLabel: 'Markham',
      budget: 15,
      depTimeOption: 'Leave Now',
      departureDttm: '2026-12-22T13:00:00.000Z'
    });

    const params = new URLSearchParams(query);
    assert.equal(params.has('departureDttm'), false);
    assert.equal(params.get('depTimeOption'), 'Leave Now');

    const parsed = parseRouteQuery(
      'origin=-79.87,43.25&destination=-79.4,43.81&depTimeOption=Leave+Now&departureDttm=2026-12-22T13:00:00.000Z'
    );
    assert.equal(parsed.depTimeOption, 'Leave Now');
    assert.equal(parsed.departureDttm, undefined);
  });

  it('handles demo=true and strips demo when encoding trip params', () => {
    const parsedDemo = parseRouteQuery('?demo=true');
    assert.equal(parsedDemo.demo, true);
    assert.equal(parsedDemo.hasTripParams, false);

    const parsedDemoFalse = parseRouteQuery('?demo=false');
    assert.equal(parsedDemoFalse.demo, false);

    const encodedTrip = encodeRouteQuery({
      origin: [-79.87, 43.25],
      destination: [-79.4, 43.81],
      originLabel: 'Hamilton',
      destinationLabel: 'Markham',
      budget: 0,
      depTimeOption: 'Leave Now',
      departureDttm: null
    });
    assert.equal(new URLSearchParams(encodedTrip).has('demo'), false);
  });

  it('encodes empty default state to empty query string and bare /navigator URL', () => {
    const query = encodeRouteQuery({
      origin: null,
      destination: null,
      originLabel: '',
      destinationLabel: '',
      budget: 0,
      depTimeOption: 'Leave Now',
      departureDttm: null
    });
    assert.equal(query, '');
    assert.equal(
      buildNavigatorUrl({
        origin: null,
        destination: null,
        originLabel: '',
        destinationLabel: '',
        budget: 0,
        depTimeOption: 'Leave Now',
        departureDttm: null
      }),
      '/navigator'
    );
  });

  it('supports partial inputs such as origin-only with label', () => {
    const query = encodeRouteQuery({
      origin: [-79.87, 43.25],
      destination: null,
      originLabel: 'Hamilton',
      destinationLabel: '',
      budget: 0,
      depTimeOption: 'Leave Now',
      departureDttm: null
    });

    const parsed = parseRouteQuery(query);
    assert.deepEqual(parsed.origin, [-79.87, 43.25]);
    assert.equal(parsed.destination, undefined);
    assert.equal(parsed.originLabel, 'Hamilton');
    assert.equal(parsed.destinationLabel, undefined);
    assert.equal(parsed.budget, 0);
    assert.equal(parsed.depTimeOption, 'Leave Now');
    assert.equal(parsed.hasTripParams, true);
  });

  it('accepts Next.js searchParams record objects as well as URLSearchParams and strings', () => {
    const parsedFromRecord = parseRouteQuery({
      origin: '-79.87,43.25',
      budget: ['25', '99'],
      depTimeOption: 'Depart At',
      departureDttm: '2026-12-22T13:00:00.000Z'
    });
    assert.deepEqual(parsedFromRecord.origin, [-79.87, 43.25]);
    assert.equal(parsedFromRecord.budget, 25);
    assert.equal(parsedFromRecord.depTimeOption, 'Depart At');
    assert.equal(parsedFromRecord.departureDttm, '2026-12-22T13:00:00.000Z');
  });

  it('ignores malformed individual fields per-field while preserving valid fields', () => {
    const parsed = parseRouteQuery(
      '?origin=bad,coords&destination=-79.40,43.81&budget=-10&depTimeOption=Tomorrow&departureDttm=not-a-date&destinationLabel=Markham'
    );
    assert.equal(parsed.origin, undefined);
    assert.deepEqual(parsed.destination, [-79.4, 43.81]);
    assert.equal(parsed.destinationLabel, 'Markham');
    assert.equal(parsed.budget, undefined);
    assert.equal(parsed.depTimeOption, undefined);
    assert.equal(parsed.departureDttm, undefined);
    assert.equal(parsed.demo, false);
    assert.equal(parsed.hasTripParams, true);
  });

  it('rejects out-of-range coordinates, non-integer budgets, and invalid dates', () => {
    const parsed = parseRouteQuery(
      '?origin=200,43.25&destination=-79.4,95&budget=12.5&depTimeOption=Depart+At&departureDttm=invalid'
    );
    assert.equal(parsed.origin, undefined);
    assert.equal(parsed.destination, undefined);
    assert.equal(parsed.budget, undefined);
    assert.equal(parsed.depTimeOption, 'Depart At');
    assert.equal(parsed.departureDttm, undefined);
    assert.equal(parsed.hasTripParams, true);
  });
});

describe('routeQueryCodec: resolveTripQuery', () => {
  it('resolves bare /navigator to empty Leave Now with $0 budget (not Demo Mode)', () => {
    const resolved = resolveTripQuery('');
    assert.equal(resolved.mode, 'empty');
    assert.equal(resolved.demoMode, false);
    assert.equal(resolved.origin, null);
    assert.equal(resolved.destination, null);
    assert.equal(resolved.originLabel, '');
    assert.equal(resolved.destinationLabel, '');
    assert.equal(resolved.budget, 0);
    assert.equal(resolved.depTimeOption, 'Leave Now');
    assert.equal(resolved.departureDttm, null);
  });

  it('resolves all-malformed parameters to empty Leave Now with $0 budget rather than Demo Mode', () => {
    const resolved = resolveTripQuery('?origin=abc&budget=-5&depTimeOption=Nope');
    assert.equal(resolved.mode, 'empty');
    assert.equal(resolved.demoMode, false);
    assert.equal(resolved.origin, null);
    assert.equal(resolved.budget, 0);
    assert.equal(resolved.depTimeOption, 'Leave Now');
  });

  it('resolves ?demo=true with no trip params to Demo Mode', () => {
    const resolved = resolveTripQuery('?demo=true');
    assert.equal(resolved.mode, 'demo');
    assert.equal(resolved.demoMode, true);
  });

  it('prefers valid trip parameters over demo=true when both are present', () => {
    const resolved = resolveTripQuery('?demo=true&origin=-79.87,43.25&originLabel=Hamilton');
    assert.equal(resolved.mode, 'url');
    assert.equal(resolved.demoMode, false);
    assert.deepEqual(resolved.origin, [-79.87, 43.25]);
    assert.equal(resolved.destination, null);
    assert.equal(resolved.originLabel, 'Hamilton');
    assert.equal(resolved.budget, 0);
    assert.equal(resolved.depTimeOption, 'Leave Now');
  });
});

describe('routeQueryCodec: buildFullScreenNavigatorUrl', () => {
  const demoTrip = {
    origin: [-79.6441, 43.589],
    destination: [-79.3832, 43.6532],
    originLabel: 'Square One Shopping Centre',
    destinationLabel: 'Union Station',
    budget: 15,
    depTimeOption: 'Depart At',
    departureDttm: '2026-12-22T13:00:00.000Z'
  };

  it('returns /navigator?demo=true when Demo Mode is untouched', () => {
    const url = buildFullScreenNavigatorUrl({
      isUntouchedDemo: true,
      trip: demoTrip
    });

    assert.equal(url, '/navigator?demo=true');
  });

  it('returns query-encoded /navigator URL when trip options were modified (including partial inputs)', () => {
    const url = buildFullScreenNavigatorUrl({
      isUntouchedDemo: false,
      trip: {
        ...demoTrip,
        destination: null,
        destinationLabel: '',
        budget: 20
      }
    });

    assert.equal(
      url,
      '/navigator?origin=-79.6441%2C43.589&originLabel=Square+One+Shopping+Centre&budget=20&depTimeOption=Depart+At&departureDttm=2026-12-22T13%3A00%3A00.000Z'
    );
  });

  it('returns bare /navigator when cleared and left empty', () => {
    const url = buildFullScreenNavigatorUrl({
      isUntouchedDemo: false,
      trip: {
        origin: null,
        destination: null,
        originLabel: '',
        destinationLabel: '',
        budget: 0,
        depTimeOption: 'Leave Now',
        departureDttm: null
      }
    });

    assert.equal(url, '/navigator');
  });

  it('returns query-encoded /navigator URL when new inputs are entered after Clear', () => {
    const url = buildFullScreenNavigatorUrl({
      isUntouchedDemo: false,
      trip: {
        origin: [-79.87, 43.25],
        destination: null,
        originLabel: 'Hamilton',
        destinationLabel: '',
        budget: 0,
        depTimeOption: 'Leave Now',
        departureDttm: null
      }
    });

    assert.equal(
      url,
      '/navigator?origin=-79.87%2C43.25&originLabel=Hamilton&budget=0&depTimeOption=Leave+Now'
    );
  });
});
