import type { UUID } from 'crypto';
import pool from '../../config/db.ts';
import { NotificationType, ChannelType } from '../../config/db.types.ts';

export const getIndividualNotificationPrefereances = async (userId: UUID) => {
    const sql = `SELECT
        $1::uuid AS user_id,
        d.notification_type,
        d.channel_type,
        COALESCE(i.allowed, d.allowed) AS allowed
        FROM default_notification_preferences d
        LEFT JOIN individual_notification_preferences i
        ON i.user_id = $1
        AND i.notification_type = d.notification_type
        AND i.channel_type = d.channel_type
        ORDER BY d.notification_type, d.channel_type`;
    const { rows } = await pool.query(sql, [userId]);

    return rows;
};

type setIndividualNotificationPrefereancesParams = {
    userId: UUID;
    notifications: {
        notificationType: NotificationType;
        channelType: ChannelType;
        allowed: boolean;
    }[];
};

export const setIndividualNotificationPrefereances = async ({ userId, notifications }: setIndividualNotificationPrefereancesParams) => {
    if (notifications.length === 0) {
        return;
    }

    const notificationTypes = notifications.map(({ notificationType }) => notificationType);
    const channelTypes = notifications.map(({ channelType }) => channelType);
    const allowedFlags = notifications.map(({ allowed }) => allowed);

    const sql = `
        INSERT INTO individual_notification_preferences (user_id, notification_type, channel_type, allowed)
        SELECT $1, notification_type, channel_type, allowed
        FROM UNNEST($2::notification_type[], $3::channel_type[], $4::boolean[])
        AS data(notification_type, channel_type, allowed)
        ON CONFLICT (user_id, notification_type, channel_type)
        DO UPDATE SET allowed = EXCLUDED.allowed`;
    await pool.query(sql, [userId, notificationTypes, channelTypes, allowedFlags]);
};

export const getQuietHours = async (userId: UUID) => {
    const sql = `SELECT * FROM quiet_hours WHERE user_id = $1`;
    const { rows } = await pool.query(sql, [userId]);

    if (!rows[0]) {
        return null;
    }

    const { user_id: _, ...quietHours } = rows[0];
    return quietHours;
};

type SetQuietHoursParams = {
    userId: UUID;
    quietHours: {
        startTime: string;
        endTime: string;
    };
};

export const setQuietHours = async ({
    userId,
    quietHours: { startTime, endTime }
}: SetQuietHoursParams) => {
    const sql = `
        INSERT INTO quiet_hours (user_id, start_time, end_time)
        VALUES ($1, $2, $3)
        ON CONFLICT (user_id)
        DO UPDATE SET start_time = EXCLUDED.start_time, end_time = EXCLUDED.end_time`;
    await pool.query(sql, [userId, startTime, endTime]);
};