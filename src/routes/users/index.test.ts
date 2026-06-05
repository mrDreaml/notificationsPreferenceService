import {
    afterAll, beforeAll, beforeEach, describe, expect, it,
} from 'vitest';
import request from 'supertest';
import { createApp } from '../../index.ts';
import pool from '../../config/db.ts';

const app = createApp();
const userId = '123e4567-e89b-12d3-a456-426614174000';

const defaultNotifications = [
    { notification_type: 'marketing_email', channel_type: 'email', allowed: true },
    { notification_type: 'transactional_email', channel_type: 'email', allowed: true },
    { notification_type: 'transactional_email', channel_type: 'telegram', allowed: false },
    { notification_type: 'transactions', channel_type: 'push', allowed: true },
];

type NotificationRow = {
    user_id: string;
    notification_type: string;
    channel_type: string;
    allowed: boolean;
};

const sortNotifications = (notifications: NotificationRow[]) => [...notifications].sort((a, b) => (
    `${a.notification_type}:${a.channel_type}`.localeCompare(`${b.notification_type}:${b.channel_type}`)
));

const normalizeNotifications = (notifications: NotificationRow[]) => sortNotifications(notifications).map(({
    notification_type,
    channel_type,
    allowed,
}) => ({
    notification_type,
    channel_type,
    allowed,
}));

const cleanupUser = async (id: string) => {
    await pool.query('DELETE FROM individual_notification_preferences WHERE user_id = $1', [id]);
    await pool.query('DELETE FROM quiet_hours WHERE user_id = $1', [id]);
};

beforeAll(async () => {
    await pool.query('SELECT 1');
});

beforeEach(async () => {
    await cleanupUser(userId);
});

afterAll(async () => {
    await cleanupUser(userId);
});

describe('GET /users/:id/preferences', () => {
    it('returns default notification preferences for a new user', async () => {
        const response = await request(app)
            .get(`/users/${userId}/preferences`)
            .expect(200);

        expect(response.body.quietHours).toBeNull();
        expect(normalizeNotifications(response.body.notifications)).toEqual(defaultNotifications);
        expect(response.body.notifications).toHaveLength(defaultNotifications.length);
        response.body.notifications.forEach((notification: NotificationRow) => {
            expect(notification.user_id).toBe(userId);
        });
    });

    it('returns defaults merged with user overrides', async () => {
        await request(app)
            .post(`/users/${userId}/preferences`)
            .send({
                quietHours: {
                    startTime: '22:00:00',
                    endTime: '08:00:00',
                },
                notifications: [
                    { notificationType: 'marketing_email', channelType: 'email', allowed: false },
                ],
            })
            .expect(200);

        const response = await request(app)
            .get(`/users/${userId}/preferences`)
            .expect(200);

        expect(normalizeNotifications(response.body.notifications)).toEqual([
            { notification_type: 'marketing_email', channel_type: 'email', allowed: false },
            { notification_type: 'transactional_email', channel_type: 'email', allowed: true },
            { notification_type: 'transactional_email', channel_type: 'telegram', allowed: false },
            { notification_type: 'transactions', channel_type: 'push', allowed: true },
        ]);
        expect(response.body.quietHours).toMatchObject({
            start_time: '22:00:00',
            end_time: '08:00:00',
        });
    });
});

describe('POST /users/:id/preferences', () => {
    it('persists notification overrides without dropping other defaults', async () => {
        await request(app)
            .post(`/users/${userId}/preferences`)
            .send({
                quietHours: {
                    startTime: '23:00:00',
                    endTime: '07:00:00',
                },
                notifications: [
                    { notificationType: 'transactional_email', channelType: 'email', allowed: false },
                    { notificationType: 'transactions', channelType: 'push', allowed: false },
                ],
            })
            .expect(200);

        const response = await request(app)
            .get(`/users/${userId}/preferences`)
            .expect(200);

        expect(normalizeNotifications(response.body.notifications)).toEqual([
            { notification_type: 'marketing_email', channel_type: 'email', allowed: true },
            { notification_type: 'transactional_email', channel_type: 'email', allowed: false },
            { notification_type: 'transactional_email', channel_type: 'telegram', allowed: false },
            { notification_type: 'transactions', channel_type: 'push', allowed: false },
        ]);
    });

    it('is idempotent when the same preferences are sent twice', async () => {
        const payload = {
            quietHours: {
                startTime: '22:00:00',
                endTime: '08:00:00',
            },
            notifications: [
                { notificationType: 'marketing_email', channelType: 'email', allowed: false },
            ],
        };

        await request(app)
            .post(`/users/${userId}/preferences`)
            .send(payload)
            .expect(200);

        const firstGet = await request(app)
            .get(`/users/${userId}/preferences`)
            .expect(200);

        await request(app)
            .post(`/users/${userId}/preferences`)
            .send(payload)
            .expect(200);

        const secondGet = await request(app)
            .get(`/users/${userId}/preferences`)
            .expect(200);

        expect(normalizeNotifications(secondGet.body.notifications))
            .toEqual(normalizeNotifications(firstGet.body.notifications));
        expect(secondGet.body.quietHours).toMatchObject(firstGet.body.quietHours);
    });

    it('updates quiet hours on subsequent requests', async () => {
        await request(app)
            .post(`/users/${userId}/preferences`)
            .send({
                quietHours: {
                    startTime: '21:00:00',
                    endTime: '06:00:00',
                },
                notifications: [],
            })
            .expect(200);

        await request(app)
            .post(`/users/${userId}/preferences`)
            .send({
                quietHours: {
                    startTime: '23:30:00',
                    endTime: '09:30:00',
                },
                notifications: [],
            })
            .expect(200);

        const response = await request(app)
            .get(`/users/${userId}/preferences`)
            .expect(200);

        expect(response.body.quietHours).toMatchObject({
            start_time: '23:30:00',
            end_time: '09:30:00',
        });
        expect(normalizeNotifications(response.body.notifications)).toEqual(defaultNotifications);
    });

    it('keeps unchanged defaults when only one notification is overridden', async () => {
        await request(app)
            .post(`/users/${userId}/preferences`)
            .send({
                quietHours: {
                    startTime: '22:00:00',
                    endTime: '08:00:00',
                },
                notifications: [
                    { notificationType: 'transactional_email', channelType: 'telegram', allowed: true },
                ],
            })
            .expect(200);

        const response = await request(app)
            .get(`/users/${userId}/preferences`)
            .expect(200);

        expect(normalizeNotifications(response.body.notifications)).toEqual([
            { notification_type: 'marketing_email', channel_type: 'email', allowed: true },
            { notification_type: 'transactional_email', channel_type: 'email', allowed: true },
            { notification_type: 'transactional_email', channel_type: 'telegram', allowed: true },
            { notification_type: 'transactions', channel_type: 'push', allowed: true },
        ]);
    });
});
