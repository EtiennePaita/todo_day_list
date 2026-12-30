import { describe, expect, it } from 'vitest';
import { describeDay, formatShortDay, isDay, msUntilTomorrow, shiftDay, toDay } from './dates';

describe('dates', () => {
  it('uses the local day just after midnight, when UTC is still on the day before', () => {
    expect(toDay(new Date('2026-12-30T23:30:00Z'))).toBe('2026-12-31');
  });

  it('shifts days across daylight saving changes and year ends', () => {
    expect(shiftDay('2026-03-28', 1)).toBe('2026-03-29');
    expect(shiftDay('2026-03-29', 1)).toBe('2026-03-30');
    expect(shiftDay('2026-10-25', 1)).toBe('2026-10-26');
    expect(shiftDay('2026-12-31', 1)).toBe('2027-01-01');
  });

  it('waits 23 or 25 hours until tomorrow on daylight saving days', () => {
    const hour = 3_600_000;
    expect(msUntilTomorrow(new Date(2026, 2, 29))).toBe(23 * hour);
    expect(msUntilTomorrow(new Date(2026, 9, 25))).toBe(25 * hour);
  });

  it('rejects days that do not exist', () => {
    expect(isDay('2026-02-29')).toBe(false);
    expect(isDay('2028-02-29')).toBe(true);
    expect(isDay('30/12/2026')).toBe(false);
  });

  it('names days in French', () => {
    expect(describeDay('2026-12-30', '2026-12-30')).toEqual({
      title: 'Aujourd’hui',
      detail: 'mercredi 30',
    });
    expect(describeDay('2026-12-31', '2026-12-30').title).toBe('Demain');
    expect(describeDay('2027-03-30', '2026-12-30')).toEqual({
      title: '30 mars',
      detail: 'mardi, 2027',
    });
    expect(formatShortDay('2026-12-28', '2026-12-30')).toBe('28 déc.');
  });
});
