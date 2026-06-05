import pool from '../../config/db.ts';
import type { UUID } from 'crypto';
import type { NotificationType, ChannelType, RegionType } from '../../config/db.types.ts';

type EvaluateNotificationParams = {
    userId: UUID;
    payload: {
        notificationType: NotificationType;
        channelType: ChannelType;
        regionType: RegionType;
        datetime: string;
    };
};

export const evaluateNotification = async ({ userId, payload }: EvaluateNotificationParams) => {
    const { notificationType, channelType, regionType, datetime } = payload;

    const sql = ``;
    const res = await pool.query(sql, [userId, notificationType, channelType, regionType, datetime]);

    return res;
};