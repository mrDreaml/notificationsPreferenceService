import pool from '../../config/db.ts';
import type { UUID } from 'crypto';
import type { NotificationType, ChannelType, RegionType } from '../../config/db.types.ts';

type EvaluateNotificationParams = {
    userId: UUID;
    notificationType: NotificationType;
    channelType: ChannelType;
    regionType: RegionType;
};

export const evaluateNotification = async ({ userId, notificationType, channelType, regionType }: EvaluateNotificationParams) => {
    const globalPolicySql = `
        SELECT 1
        FROM global_notification_policies
        WHERE notification_type = $1
          AND channel_type = $2
          AND region_type = $3
        LIMIT 1`;
    const globalPolicy = await pool.query(globalPolicySql, [notificationType, channelType, regionType]);

    if (globalPolicy.rowCount) {
        return { decision: false, reason: 'blocked_by_global_policy' };
    }

    const individualPreferenceSql = `
        SELECT allowed
        FROM individual_notification_preferences
        WHERE user_id = $1
          AND notification_type = $2
          AND channel_type = $3
        LIMIT 1`;
    const individualPreference = await pool.query(individualPreferenceSql, [userId, notificationType, channelType]);
    const allowed = individualPreference.rows[0]?.allowed ?? false;

    return { decision: allowed, reason: !allowed ? 'blocked_by_user' : '' };
};