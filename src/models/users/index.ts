import type { UUID } from 'crypto';
import pool from '../../config/db.ts';
import { NotificationType, ChannelType } from '../../config/db.types.ts';

export const getIndividualNotificationPrefereances = async (userId: UUID) => {
    const res = await pool.query('SELECT * FROM individual_notification_preferences WHERE user_id = $1', [userId]);

    return res.rows;
};

export type setIndividualNotificationPrefereancesParams = {
    userId: UUID;
    notifications: {
        notificationType: NotificationType;
        channelType: ChannelType;
        allowed: boolean;
    }[];
};

export const setIndividualNotificationPrefereances = async ({
    userId,
    notifications,
}: setIndividualNotificationPrefereancesParams) => {
    if (notifications.length === 0) {
        return;
    }

    const notificationTypes = notifications.map(({ notificationType }) => notificationType);
    const channelTypes = notifications.map(({ channelType }) => channelType);
    const allowedFlags = notifications.map(({ allowed }) => allowed);

    await pool.query(
        `INSERT INTO individual_notification_preferences (user_id, notification_type, channel_type, allowed)
         SELECT $1, notification_type, channel_type, allowed
         FROM UNNEST($2::notification_type[], $3::channel_type[], $4::boolean[])
             AS data(notification_type, channel_type, allowed)
         ON CONFLICT (user_id, notification_type, channel_type)
         DO UPDATE SET allowed = EXCLUDED.allowed`,
        [userId, notificationTypes, channelTypes, allowedFlags],
    );
};