import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  getNextDemoDeparture,
  getRouteLabel,
  parseDepartureDate,
  shouldCommitDepartureDraft
} from './routeUtils.ts';

describe('getNextDemoDeparture', () => {
  it('returns the same Tuesday at 08:00 America/Toronto (EST) when called before 08:00 on Tuesday', () => {
    // Tuesday, Dec 15, 2026 at 07:59:59 EST (UTC-5) = 12:59:59Z
    const now = new Date('2026-12-15T12:59:59.000Z');
    assert.equal(getNextDemoDeparture(now), '2026-12-15T13:00:00.000Z');
  });

  it('rolls forward 7 days when called at exactly Tuesday 08:00:00 America/Toronto', () => {
    // Tuesday, Dec 15, 2026 at 08:00:00 EST (UTC-5) = 13:00:00Z
    const now = new Date('2026-12-15T13:00:00.000Z');
    assert.equal(getNextDemoDeparture(now), '2026-12-22T13:00:00.000Z');
  });

  it('rolls forward 7 days when called after Tuesday 08:00:00 America/Toronto', () => {
    // Tuesday, Dec 15, 2026 at 08:00:01 EST (UTC-5) = 13:00:01Z
    const now = new Date('2026-12-15T13:00:01.000Z');
    assert.equal(getNextDemoDeparture(now), '2026-12-22T13:00:00.000Z');
  });

  it('returns the upcoming Tuesday when called on other days of the week', () => {
    // Monday, Dec 14, 2026 at 22:49 EST = Tuesday, Dec 15, 2026 at 03:49Z
    const mondayNight = new Date('2026-12-15T03:49:00.000Z');
    assert.equal(getNextDemoDeparture(mondayNight), '2026-12-15T13:00:00.000Z');

    // Wednesday, Dec 16, 2026 at 10:00 EST = 15:00Z
    const wednesday = new Date('2026-12-16T15:00:00.000Z');
    assert.equal(getNextDemoDeparture(wednesday), '2026-12-22T13:00:00.000Z');
  });

  it('uses Toronto weekday even when UTC date has already crossed into Wednesday', () => {
    // Tuesday, Dec 15, 2026 at 21:00 EST = Wednesday, Dec 16, 2026 at 02:00Z
    const tuesdayLateEvening = new Date('2026-12-16T02:00:00.000Z');
    assert.equal(getNextDemoDeparture(tuesdayLateEvening), '2026-12-22T13:00:00.000Z');
  });

  it('returns 12:00:00Z during EDT (UTC-4)', () => {
    // Tuesday, Jul 7, 2026 at 07:30 EDT = 11:30Z
    const summerBefore = new Date('2026-07-07T11:30:00.000Z');
    assert.equal(getNextDemoDeparture(summerBefore), '2026-07-07T12:00:00.000Z');

    // Tuesday, Jul 7, 2026 at 08:00 EDT = 12:00Z
    const summerExact = new Date('2026-07-07T12:00:00.000Z');
    assert.equal(getNextDemoDeparture(summerExact), '2026-07-14T12:00:00.000Z');
  });

  it('handles EST to EDT spring-forward transition', () => {
    // DST starts Sunday, Mar 8, 2026 at 02:00 America/Toronto
    // Tuesday, Mar 3, 2026 at 08:00 EST = 13:00Z -> rolls to Tuesday, Mar 10, 2026 at 08:00 EDT = 12:00Z
    const tuesdayBeforeSpring = new Date('2026-03-03T13:00:00.000Z');
    assert.equal(getNextDemoDeparture(tuesdayBeforeSpring), '2026-03-10T12:00:00.000Z');

    // Saturday, Mar 7, 2026 at 12:00 EST = 17:00Z -> Tuesday, Mar 10, 2026 at 08:00 EDT = 12:00Z
    const saturdayBeforeSpring = new Date('2026-03-07T17:00:00.000Z');
    assert.equal(getNextDemoDeparture(saturdayBeforeSpring), '2026-03-10T12:00:00.000Z');
  });

  it('handles EDT to EST fall-back transition', () => {
    // DST ends Sunday, Nov 1, 2026 at 02:00 America/Toronto
    // Tuesday, Oct 27, 2026 at 08:00 EDT = 12:00Z -> rolls to Tuesday, Nov 3, 2026 at 08:00 EST = 13:00Z
    const tuesdayBeforeFall = new Date('2026-10-27T12:00:00.000Z');
    assert.equal(getNextDemoDeparture(tuesdayBeforeFall), '2026-11-03T13:00:00.000Z');

    // Saturday, Oct 31, 2026 at 12:00 EDT = 16:00Z -> Tuesday, Nov 3, 2026 at 08:00 EST = 13:00Z
    const saturdayBeforeFall = new Date('2026-10-31T16:00:00.000Z');
    assert.equal(getNextDemoDeparture(saturdayBeforeFall), '2026-11-03T13:00:00.000Z');
  });

  it('handles year-end calendar rollover', () => {
    // Tuesday, Dec 29, 2026 at 08:00 EST = 13:00Z -> Tuesday, Jan 5, 2027 at 08:00 EST = 13:00Z
    const yearEnd = new Date('2026-12-29T13:00:00.000Z');
    assert.equal(getNextDemoDeparture(yearEnd), '2027-01-05T13:00:00.000Z');
  });
});

describe('parseDepartureDate', () => {
  it('returns null for null, empty, or invalid strings', () => {
    assert.equal(parseDepartureDate(null), null);
    assert.equal(parseDepartureDate(''), null);
    assert.equal(parseDepartureDate('not-a-date'), null);
  });

  it('parses UTC ISO strings accurately', () => {
    const parsed = parseDepartureDate('2026-12-22T13:00:00.000Z');
    assert.ok(parsed instanceof Date);
    assert.equal(parsed.toISOString(), '2026-12-22T13:00:00.000Z');
  });

  it('parses Mantine space-separated local datetime strings identically to ISO local strings', () => {
    const fromSpace = parseDepartureDate('2026-12-22 08:00:00');
    const fromIsoLocal = parseDepartureDate('2026-12-22T08:00:00');
    assert.ok(fromSpace instanceof Date);
    assert.ok(fromIsoLocal instanceof Date);
    assert.equal(fromSpace.getTime(), fromIsoLocal.getTime());
  });
});

describe('shouldCommitDepartureDraft', () => {
  it('returns false when draft is null', () => {
    assert.equal(shouldCommitDepartureDraft(null, new Date('2026-12-22T13:00:00.000Z')), false);
    assert.equal(shouldCommitDepartureDraft(null, null), false);
  });

  it('returns true when committed is null and draft is present', () => {
    assert.equal(shouldCommitDepartureDraft(new Date('2026-12-22T13:00:00.000Z'), null), true);
  });

  it('compares timestamps accurately', () => {
    const d1 = new Date('2026-12-22T13:00:00.000Z');
    const d2 = new Date('2026-12-22T13:00:00.000Z');
    const d3 = new Date('2026-12-22T13:05:00.000Z');
    assert.equal(shouldCommitDepartureDraft(d1, d2), false);
    assert.equal(shouldCommitDepartureDraft(d1, d3), true);
  });
});

describe('getRouteLabel', () => {
  it('labels zero or missing toll cost as Non-Toll Route for both best and potential routes', () => {
    assert.equal(getRouteLabel('best', 0, 1240), 'Non-Toll Route');
    assert.equal(getRouteLabel('best', undefined, 1240), 'Non-Toll Route');
    assert.equal(getRouteLabel('potential', 0, 1240), 'Non-Toll Route');
    assert.equal(getRouteLabel('potential', undefined, 1240), 'Non-Toll Route');
  });

  it('labels the best route as Hybrid Route only when rounded cents are > 0 and < exact max toll cost', () => {
    assert.equal(getRouteLabel('best', 600, 1240), 'Hybrid Route');
    assert.equal(getRouteLabel('best', 1240, 1240), 'Toll Route');
    assert.equal(getRouteLabel('best', 1240.4, 1240.1), 'Toll Route');
    assert.equal(getRouteLabel('best', 0.4, 1240), 'Non-Toll Route');
    assert.equal(getRouteLabel('best', 500, 0), 'Toll Route');
  });

  it('never labels a non-best route as Hybrid Route', () => {
    assert.equal(getRouteLabel('potential', 600, 1240), 'Toll Route');
    assert.equal(getRouteLabel('potential', 1240, 1240), 'Toll Route');
  });
});
