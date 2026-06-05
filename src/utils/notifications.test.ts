import { describe, expect, it } from 'vitest';
import {
  checkQuietHours,
  isMarketingPushNotifications,
  parseTimeToSeconds,
} from './notifications.ts';

describe('parseTimeToSeconds', () => {
  it('parses hours, minutes and seconds', () => {
    expect(parseTimeToSeconds('22:00:00')).toBe(79_200);
    expect(parseTimeToSeconds('08:30:15')).toBe(30_615);
    expect(parseTimeToSeconds('00:00:00')).toBe(0);
  });

  it('defaults seconds to zero when omitted', () => {
    expect(parseTimeToSeconds('10:15')).toBe(36_900);
  });
});

describe('checkQuietHours', () => {
  it('returns true when datetime is inside same-day quiet hours', () => {
    expect(checkQuietHours('2026-05-21T10:00:00Z', '09:00:00', '17:00:00')).toBe(true);
  });

  it('returns false when datetime is outside same-day quiet hours', () => {
    expect(checkQuietHours('2026-05-21T18:00:00Z', '09:00:00', '17:00:00')).toBe(false);
  });

  it('returns true when datetime is inside overnight quiet hours', () => {
    expect(checkQuietHours('2026-05-21T22:30:00Z', '22:00:00', '08:00:00')).toBe(true);
    expect(checkQuietHours('2026-05-21T07:00:00Z', '22:00:00', '08:00:00')).toBe(true);
  });

  it('returns false when datetime is outside overnight quiet hours', () => {
    expect(checkQuietHours('2026-05-21T15:00:00Z', '22:00:00', '08:00:00')).toBe(false);
  });
});

describe('isMarketingPushNotifications', () => {
  it('returns true only for marketing email push notifications', () => {
    expect(isMarketingPushNotifications('marketing_email', 'push')).toBe(true);
  });

  it('returns false for other notification and channel combinations', () => {
    expect(isMarketingPushNotifications('marketing_email', 'email')).toBe(false);
    expect(isMarketingPushNotifications('transactions', 'push')).toBe(false);
    expect(isMarketingPushNotifications('transactional_email', 'push')).toBe(false);
  });
});
