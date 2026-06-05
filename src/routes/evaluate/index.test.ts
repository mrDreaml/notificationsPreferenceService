import {
    afterAll, beforeAll, beforeEach, describe, expect, it,
} from 'vitest';
import request from 'supertest';
import { createApp } from '../../index.ts';
import pool from '../../config/db.ts';

const app = createApp();
const userId = '223e4567-e89b-12d3-a456-426614174001';

const cleanupUser = async (id: string) => {
    await pool.query('DELETE FROM individual_notification_preferences WHERE user_id = $1', [id]);
    await pool.query('DELETE FROM quiet_hours WHERE user_id = $1', [id]);
};

const setUserPreferences = (body: Record<string, unknown>) => request(app)
    .post(`/users/${userId}/preferences`)
    .send(body)
    .expect(200);

const evaluate = (body: Record<string, unknown>) => request(app)
    .post('/evaluate')
    .send(body)
    .expect(200);

const evaluatePayload = (overrides: Record<string, unknown> = {}) => ({
    userId,
    notificationType: 'marketing_email',
    channelType: 'email',
    regionType: 'EU',
    datetime: '2026-05-21T12:00:00Z',
    ...overrides,
});

beforeAll(async () => {
    await pool.query('SELECT 1');
});

beforeEach(async () => {
    await cleanupUser(userId);
});

afterAll(async () => {
    await cleanupUser(userId);
});

describe('POST /evaluate', () => {
    describe('global policies', () => {
        it('denies when a matching global policy exists', async () => {
            const response = await evaluate(evaluatePayload({
                notificationType: 'transactional_email',
                channelType: 'email',
                regionType: 'EU',
            }));

            expect(response.body).toEqual({
                decision: false,
                reason: 'blocked_by_global_policy',
            });
        });

        it('denies even when global policy row has allowed=true', async () => {
            const response = await evaluate(evaluatePayload({
                notificationType: 'transactions',
                channelType: 'push',
                regionType: 'RU',
            }));

            expect(response.body).toEqual({
                decision: false,
                reason: 'blocked_by_global_policy',
            });
        });
    });

    describe('user preferences', () => {
        it('denies marketing notifications disabled by the user while keeping transactional allowed', async () => {
            await setUserPreferences({
                quietHours: {
                    startTime: '22:00:00',
                    endTime: '08:00:00',
                },
                notifications: [
                    { notificationType: 'marketing_email', channelType: 'email', allowed: false },
                    { notificationType: 'transactional_email', channelType: 'email', allowed: true },
                ],
            });

            const marketingResponse = await evaluate(evaluatePayload({
                notificationType: 'marketing_email',
                channelType: 'email',
                regionType: 'RU',
            }));

            const transactionalResponse = await evaluate(evaluatePayload({
                notificationType: 'transactional_email',
                channelType: 'email',
                regionType: 'RU',
            }));

            expect(marketingResponse.body).toEqual({
                decision: false,
                reason: 'blocked_by_user',
            });
            expect(transactionalResponse.body).toEqual({
                decision: true,
                reason: '',
            });
        });

        it('denies when user preference is missing for the notification', async () => {
            const response = await evaluate(evaluatePayload({
                notificationType: 'marketing_email',
                channelType: 'email',
                regionType: 'RU',
            }));

            expect(response.body).toEqual({
                decision: false,
                reason: 'blocked_by_user',
            });
        });

        it('allows when user explicitly enabled the notification and no global policy matches', async () => {
            await setUserPreferences({
                quietHours: {
                    startTime: '22:00:00',
                    endTime: '08:00:00',
                },
                notifications: [
                    { notificationType: 'marketing_email', channelType: 'email', allowed: true },
                ],
            });

            const response = await evaluate(evaluatePayload({
                notificationType: 'marketing_email',
                channelType: 'email',
                regionType: 'RU',
            }));

            expect(response.body).toEqual({
                decision: true,
                reason: '',
            });
        });
    });

    describe('quiet hours', () => {
        beforeEach(async () => {
            await setUserPreferences({
                quietHours: {
                    startTime: '22:00:00',
                    endTime: '08:00:00',
                },
                notifications: [
                    { notificationType: 'marketing_email', channelType: 'push', allowed: true },
                    { notificationType: 'transactional_email', channelType: 'email', allowed: true },
                ],
            });
        });

        it('denies marketing push notifications during quiet hours', async () => {
            const response = await evaluate(evaluatePayload({
                notificationType: 'marketing_email',
                channelType: 'push',
                regionType: 'RU',
                datetime: '2026-05-21T22:30:00Z',
            }));

            expect(response.body).toEqual({
                decision: false,
                reason: 'quiet_hours',
            });
        });

        it('allows marketing push notifications outside quiet hours', async () => {
            const response = await evaluate(evaluatePayload({
                notificationType: 'marketing_email',
                channelType: 'push',
                regionType: 'RU',
                datetime: '2026-05-21T12:00:00Z',
            }));

            expect(response.body).toEqual({
                decision: true,
                reason: '',
            });
        });

        it('still allows transactional notifications during quiet hours', async () => {
            const response = await evaluate(evaluatePayload({
                notificationType: 'transactional_email',
                channelType: 'email',
                regionType: 'RU',
                datetime: '2026-05-21T23:15:00Z',
            }));

            expect(response.body).toEqual({
                decision: true,
                reason: '',
            });
        });

        it('does not apply quiet hours to non-marketing-push notifications', async () => {
            await setUserPreferences({
                quietHours: {
                    startTime: '22:00:00',
                    endTime: '08:00:00',
                },
                notifications: [
                    { notificationType: 'marketing_email', channelType: 'email', allowed: true },
                ],
            });

            const response = await evaluate(evaluatePayload({
                notificationType: 'marketing_email',
                channelType: 'email',
                regionType: 'RU',
                datetime: '2026-05-21T23:15:00Z',
            }));

            expect(response.body).toEqual({
                decision: true,
                reason: '',
            });
        });
    });

    describe('idempotency', () => {
        it('returns the same decision for repeated identical evaluate requests', async () => {
            await setUserPreferences({
                quietHours: {
                    startTime: '22:00:00',
                    endTime: '08:00:00',
                },
                notifications: [
                    { notificationType: 'marketing_email', channelType: 'email', allowed: false },
                ],
            });

            const payload = evaluatePayload({
                notificationType: 'marketing_email',
                channelType: 'email',
                regionType: 'RU',
            });

            const firstResponse = await evaluate(payload);
            const secondResponse = await evaluate(payload);

            expect(secondResponse.body).toEqual(firstResponse.body);
        });
    });
});
