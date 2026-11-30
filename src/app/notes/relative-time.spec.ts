import { relativeTime } from './relative-time';

const NOW = new Date('2026-11-30T12:00:00.000Z').getTime();
const ago = (ms: number) => new Date(NOW - ms).toISOString();

describe('relativeTime', () => {
  it('describes recent times in words', () => {
    expect(relativeTime(ago(20_000), NOW)).toBe('just now');
    expect(relativeTime(ago(5 * 60_000), NOW)).toBe('5 min ago');
    expect(relativeTime(ago(3 * 3_600_000), NOW)).toBe('3 hr ago');
    expect(relativeTime(ago(30 * 3_600_000), NOW)).toBe('yesterday');
    expect(relativeTime(ago(4 * 86_400_000), NOW)).toBe('4 days ago');
  });

  it('shows a date for older times, with the year when it differs', () => {
    expect(relativeTime('2026-11-01T12:00:00.000Z', NOW)).toBe('Nov 1');
    expect(relativeTime('2025-12-10T12:00:00.000Z', NOW)).toBe('Dec 10, 2025');
  });
});
